// The maker of patches: a change to one record of the game, operation by operation, and the files that carry it.
// The checks are those of the file checker; what the number becomes is worked out as the game does it.
import { readJson } from '../../lib/check/json.ts';
import { OPS_MOST, checkPatches } from '../../lib/check/patches.ts';
import { Desk, type FieldRule, type Fields, type Json, type KindRule, type Rules, isPackId, isTable } from '../../lib/check/types.ts';
import { pretty } from '../../lib/pretty.ts';
import { address, button, el, lang, load, must, picker, say } from './kit.ts';
import { binder } from './sheet.ts';

interface Row {
  at: HTMLElement;
  field: HTMLSelectElement;
  op: HTMLSelectElement;
  value: HTMLInputElement;
  after: HTMLElement;
}
type Op = { op: string; field?: string; value?: Json };
const out = must('[data-out]');

const isNumber = (f: FieldRule): boolean => f.type === 'integer' || f.type === 'number';
const isList = (f: FieldRule): boolean => f.type === 'string list' || f.type === 'any';
/** What may be done to a field: the game refuses the rest. */
function opsOf(f: FieldRule): string[] {
  const tags = f.name === 'tags' ? ['add_tag', 'remove_tag'] : [];
  if (f.patch === 'extend') return isList(f) ? ['append', ...tags.slice(0, 1)] : [];
  return ['set', ...(isNumber(f) ? ['add', 'subtract', 'multiply', 'clamp'] : []), ...(isList(f) ? ['append', 'remove', 'replace'] : []), ...tags];
}
const HINTS: Record<string, [string, string]> = {
  set: ['the new value', 'el valor nuevo'],
  add: ['a number', 'un número'],
  subtract: ['a number', 'un número'],
  multiply: ['a number, such as 1.2', 'un número, como 1.2'],
  clamp: ['lowest, highest', 'mínimo, máximo'],
  append: ['what is added', 'lo que se añade'],
  remove: ['what is taken out', 'lo que se quita'],
  replace: ['old -> new', 'viejo -> nuevo'],
  add_tag: ['a tag', 'una etiqueta'],
  remove_tag: ['a tag', 'una etiqueta'],
};
/** What was written, as JSON when it is JSON and as a text otherwise. */
function read(text: string): Json {
  try {
    return JSON.parse(text) as Json;
  } catch {
    return text;
  }
}
function valueOf(op: string, text: string): Json | undefined {
  const t = text.trim();
  if (op === 'clamp') {
    const [min, max] = t.split(',').map((x) => (x.trim() === '' ? undefined : Number(x)));
    return { ...(min !== undefined && { min }), ...(max !== undefined && { max }) };
  }
  if (op === 'replace') {
    const [old, now] = t.split('->').map((x) => read(x.trim()));
    return { old: old ?? '', new: now ?? '' };
  }
  if (op === 'add_tag' || op === 'remove_tag') return t;
  return t === '' ? undefined : read(t);
}
/** The value after one operation, as the game works it out; undefined when only the game can tell. */
function apply(f: FieldRule, now: Json | undefined, o: Op): Json | undefined {
  const v = o.value;
  if (o.op === 'set') return v ?? null;
  if (isNumber(f)) {
    if (typeof now !== 'number') return undefined;
    if (o.op === 'clamp') {
      const c = isTable(v) ? v : {};
      return typeof c.min === 'number' && now < c.min ? c.min : typeof c.max === 'number' && now > c.max ? c.max : now;
    }
    if (typeof v !== 'number') return undefined;
    const r = o.op === 'add' ? now + v : o.op === 'subtract' ? now - v : now * v;
    return f.type === 'integer' ? Math.sign(r) * Math.round(Math.abs(r)) : r;
  }
  const list = Array.isArray(now) ? now : now === undefined || now === null ? [] : undefined;
  if (!list) return undefined;
  const same = (a: Json, b: Json | undefined): boolean => JSON.stringify(a) === JSON.stringify(b);
  if (o.op === 'append' || o.op === 'add_tag') return list.some((x) => same(x, v)) && o.op === 'add_tag' ? list : [...list, v ?? null];
  if (o.op === 'remove' || o.op === 'remove_tag') return list.filter((x) => !same(x, v));
  const r = isTable(v) ? v : {};
  return list.map((x) => (same(x, r.old) ? (r.new ?? null) : x));
}
const told = (v: Json | undefined): string => (v === undefined ? say('not set', 'sin valor') : typeof v === 'string' ? v : JSON.stringify(v));

function start(rules: Rules): void {
  const form = must<HTMLFormElement>('form');
  const kindBox = must<HTMLSelectElement>('[name="kind"]', form);
  const mod = must<HTMLInputElement>('[name="mod"]', form);
  const list = must('[data-ops]');
  const state = must('[data-state]');
  const book = binder();
  out.replaceChildren(book.at);
  const files = new Map<string, Promise<{ records: { id: string; data: Fields }[] } | undefined>>();
  let kind = rules.kinds[0] as KindRule;
  let target = '';
  let base: Fields = {};
  let rows: Row[] = [];
  const open = (): FieldRule[] => kind.fields.filter((f) => f.patch !== 'fixed' && f.name !== 'id' && opsOf(f).length);

  function fill(r: Row, op?: string): void {
    const f = kind.fields.find((x) => x.name === r.field.value);
    r.op.replaceChildren(...(f ? opsOf(f) : []).map((o) => el('option', '', o)));
    if (op && f && opsOf(f).includes(op)) r.op.value = op;
    hint(r);
  }
  function hint(r: Row): void {
    r.value.placeholder = say(...(HINTS[r.op.value] ?? ['', '']));
  }
  function add(field?: string, op?: string, value = ''): void {
    const fields = open();
    if (!fields.length || rows.length >= OPS_MOST) return;
    const r: Row = { at: el('div', 'op'), field: el('select', 'field mono'), op: el('select', 'field mono'), value: el('input', 'field mono'), after: el('p', 'hint') };
    r.field.append(...fields.map((f) => el('option', '', f.name)));
    r.field.value = field && fields.some((f) => f.name === field) ? field : (fields.find((f) => isNumber(f))?.name ?? (fields[0] as FieldRule).name);
    r.field.setAttribute('aria-label', say('Field', 'Campo'));
    r.op.setAttribute('aria-label', say('Operation', 'Operación'));
    r.value.setAttribute('aria-label', say('Value', 'Valor'));
    r.value.value = value;
    r.value.spellcheck = false;
    r.value.autocomplete = 'off';
    fill(r, op);
    r.field.addEventListener('change', () => fill(r));
    r.op.addEventListener('change', () => hint(r));
    const away = button(say('Remove', 'Quitar'), () => {
      rows = rows.filter((x) => x !== r);
      r.at.remove();
      show();
    }, 'quiet');
    r.at.append(el('div', 'op-line', r.field, r.op, r.value, away), r.after);
    rows.push(r);
    list.append(r.at);
  }
  function show(): void {
    const ops: Op[] = rows.map((r) => {
      const tag = r.op.value.endsWith('_tag');
      const value = valueOf(r.op.value, r.value.value);
      return { op: r.op.value, ...(!tag && { field: r.field.value }), ...(value !== undefined && { value }) };
    });
    const file = 'data/patches.json';
    const text = pretty({ patches: [{ target_kind: kind.id, target_id: target, operations: ops as Json }] });
    const desk = new Desk(rules, lang);
    if (target && ops.length) checkPatches(desk, file, readJson(text, lang), undefined, (JSON.parse(text) as Fields).patches ?? null);
    // Each operation works on what the one before it left.
    const now = new Map<string, Json | undefined>();
    rows.forEach((r, i) => {
      const f = kind.fields.find((x) => x.name === r.field.value);
      const blank = r.value.value.trim() === '';
      const wrong = blank ? undefined : desk.problems.find((p) => p.text.includes(`operations[${i}]`));
      const was = now.has(r.field.value) ? now.get(r.field.value) : (base[r.field.value] ?? f?.default);
      const is = f && !wrong && !blank ? apply(f, was, ops[i] as Op) : undefined;
      if (is !== undefined) now.set(r.field.value, is);
      r.after.className = wrong ? 'hint wrong' : 'hint';
      r.after.textContent = wrong ? wrong.text.replace(/^.*operations\[\d+\]: /, '') : `${is === undefined ? `${say('Now', 'Ahora')}: ${told(was)}` : `${told(was)} → ${told(is)}`}${f?.doc ? ` · ${f.doc}` : ''}`;
      r.value.classList.toggle('bad', !!wrong);
    });
    const right = isPackId(mod.value) && mod.value !== 'core';
    mod.classList.toggle('bad', !right);
    const pack: Json = { id: mod.value, version: '0.1.0', api: 1, affects: [kind.class], dependencies: { core: '^0.1.0' } };
    book.show(new Map([[file, text], ['pack.json', pretty(pack)]]));
    const whole = desk.problems.filter((p) => !p.text.includes('operations['));
    const blanks = rows.some((r) => r.value.value.trim() === '');
    const red = rows.some((r) => r.value.classList.contains('bad'));
    state.replaceChildren(
      !target
        ? el('p', 'small sans', say('Choose the record to change.', 'Elige el registro que quieres cambiar.'))
        : !ops.length
          ? el('p', 'small sans', say('Add at least one operation.', 'Añade al menos una operación.'))
          : blanks
            ? el('p', 'small sans', say('Write the value of each operation.', 'Escribe el valor de cada operación.'))
            : whole.length || red || !right
              ? el('p', 'small sans', say('Still to be put right: ', 'Queda por arreglar: '), el('b', '', [...whole.map((p) => p.text), ...(red ? [say('the operations in red', 'las operaciones en rojo')] : []), ...(right ? [] : [say('the id of your mod', 'el id de tu mod')])].join('; ')), '.')
            : el('p', 'small sans', say('Well written. Add these files to your mod; if it already has a data/patches.json, add this patch to its list. Other mods may change the same record: the Launcher tells you when two of them cannot be put in order.', 'Bien escrito. Añade estos archivos a tu mod; si ya tiene un data/patches.json, añade este parche a su lista. Otros mods pueden cambiar el mismo registro: el Launcher te avisa cuando dos de ellos no se pueden ordenar.')),
    );
    address({ kind: kind.id, id: target, ops: rows.length && target ? JSON.stringify(rows.map((r) => [r.field.value, r.op.value, r.value.value])) : undefined });
  }
  async function choose(id: string, record?: string, ops?: [string, string, string][]): Promise<void> {
    kind = rules.kinds.find((k) => k.id === id && k.patch !== false) ?? (rules.kinds.find((k) => k.id === 'core:food') as KindRule);
    kindBox.value = kind.id;
    target = '';
    base = {};
    rows = [];
    list.replaceChildren();
    const ids = rules.ids[kind.id] ?? [];
    const input = el('input', 'field');
    input.id = 'target';
    must('[data-pick]', form).replaceChildren(input);
    const take = async (x: string, first?: [string, string, string][]): Promise<void> => {
      if (!files.has(kind.file)) files.set(kind.file, load(`/reference/${kind.file}.json`, state));
      const asked = kind;
      const found = (await files.get(kind.file))?.records.find((r) => r.id === x);
      if (asked !== kind) return;
      target = x;
      base = found?.data ?? {};
      if (first) for (const [f, o, v] of first) add(f, o, v);
      else if (!rows.length) add();
      show();
    };
    const pick = picker(input, ids.map(([x, n, p]) => ({ id: x, n, k: x, ...(p ? { p } : {}) })), (o) => void take(o.id));
    const known = record && ids.some(([x]) => x === record) ? record : '';
    pick.show(known);
    if (known) await take(known, ops);
    else show();
  }
  kindBox.addEventListener('change', () => void choose(kindBox.value));
  must('[data-add]').addEventListener('click', () => {
    add();
    show();
  });
  form.addEventListener('input', (e) => {
    if ((e.target as HTMLElement).id !== 'target' && e.target !== kindBox) show();
  });
  form.addEventListener('submit', (e) => e.preventDefault());
  const asked = new URLSearchParams(location.search);
  let ops: [string, string, string][] | undefined;
  try {
    const v = JSON.parse(asked.get('ops') ?? 'null') as unknown;
    if (Array.isArray(v) && v.every((x) => Array.isArray(x) && x.length === 3 && x.every((y) => typeof y === 'string'))) ops = v as [string, string, string][];
  } catch {
    ops = undefined;
  }
  void choose(asked.get('kind') ?? 'core:food', asked.get('id') ?? undefined, ops);
}

const rules = await load<Rules>(`/data/rules.${lang}.json`, out);
if (rules) start(rules);

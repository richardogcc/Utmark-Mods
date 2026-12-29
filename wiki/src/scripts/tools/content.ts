// The explorer of content for Lua: one record as a script reads it, a search over its kind, and the lines of Lua for
// both. Nothing is run here: what is shown comes from the documented version of the game, with no mods.
import type { FieldRule, Fields, Json, KindRule, Rules } from '../../lib/check/types.ts';
import { address, button, el, lang, link, load, must, picker, say } from './kit.ts';
import { sheet } from './sheet.ts';

interface Known {
  id: string;
  name: { en: string; es: string };
  data: Fields;
}
const out = must('[data-out]');
const told = (v: Json | undefined): string => (v === undefined || v === null ? 'nil' : typeof v === 'string' ? v : JSON.stringify(v));
const q = (s: string): string => JSON.stringify(s);
const POLICY: Record<string, [string, string]> = {
  free: ['any operation', 'cualquier operación'],
  extend: ['only added to', 'solo añadir'],
  fixed: ['not by a patch', 'no con un parche'],
};
const isNumber = (f: FieldRule): boolean => f.type === 'integer' || f.type === 'number';
const isText = (f: FieldRule): boolean => f.type === 'string' || f.type === 'id' || f.type === 'i18n key';
const valueOf = (rec: Known, f: FieldRule): Json | undefined => rec.data[f.name] ?? f.default;
/** The comparisons of utmark.content.find that suit a field. */
const waysOf = (f: FieldRule): string[] => (isNumber(f) ? ['max', 'min', 'is'] : f.type === 'string list' ? ['has'] : isText(f) || f.type === 'bool' ? ['is'] : []);

/** How a field is told in a line of the log, and what that line would say. The sandbox has no tostring. */
function tell(f: FieldRule, at: string, v: Json | undefined): [lua: string, says: string] | undefined {
  if (f.type === 'bool') return [`(${at} and "yes" or "no")`, v ? 'yes' : 'no'];
  if (f.type === 'string list') return [`#${at} .. " in the list"`, `${Array.isArray(v) ? v.length : 0} in the list`];
  if (!isNumber(f) && !isText(f)) return undefined;
  return [f.required || f.default !== undefined ? at : `(${at} or "nil")`, told(v)];
}

function start(rules: Rules): void {
  const form = must<HTMLFormElement>('form');
  const kindBox = must<HTMLSelectElement>('[name="kind"]', form);
  const files = new Map<string, Promise<{ records: Known[] } | undefined>>();
  const [permission = '', , since = ''] = rules.functions['content.get'] ?? [];
  let kind = rules.kinds[0] as KindRule;
  let all: Known[] = [];
  let rec: Known | undefined;
  let chosen = new Set<string>();
  const follow = { names: true, named: true };
  const seek = { field: '', way: '', value: '' };
  const reading = el('div');
  const finding = el('div');
  const seen = (): HTMLElement => el('p', 'small sans faint', say(`What it would say with Utmark ${rules.game} and no mods. A session with mods may give other values.`, `Lo que diría con Utmark ${rules.game} y sin mods. Una partida con mods puede dar otros valores.`));
  const preview = (lines: string[]): HTMLElement => el('figure', 'code sheet', el('figcaption', '', el('span', 'name', say('Expected in the log', 'Esperado en el registro'))), el('pre', 'shiki', el('code', '', lines.join('\n'))));

  function read(): void {
    if (!rec) return;
    const r = rec;
    const lines = [`-- ${say(`Reads «${r.name.en}» as the game has it, after the patches of every mod.`, `Lee «${r.name.es}» tal como lo tiene el juego, después de los parches de todos los mods.`)}`, 'local u = utmark', 'local c = u.content', 'u.events.on("world.start", function()', `    local rec = c.get(${q(kind.id)}, ${q(r.id)})`, '    if not rec then return end'];
    const says: string[] = [];
    for (const f of kind.fields.filter((x) => chosen.has(x.name))) {
      const t = tell(f, `rec.${f.name}`, valueOf(r, f));
      if (!t) continue;
      lines.push(`    u.log.info(${q(`${f.name}: `)} .. ${t[0]})`);
      says.push(`${f.name}: ${t[1]}`);
    }
    const ref = kind.fields.find((f) => f.ref && typeof r.data[f.name] === 'string');
    if (follow.names && ref?.ref) {
      lines.push(`    -- ${say(`The record that «${ref.name}» names, whole, with those that go with it.`, `El registro que nombra «${ref.name}», entero, con los que van con él.`)}`, `    local named = c.resolve(${q(ref.ref)}, rec.${ref.name})`, `    if named then u.log.info(${q(`${ref.name}: `)} .. rec.${ref.name}) end`);
      says.push(`${ref.name}: ${told(r.data[ref.name])}`);
    }
    if (follow.named) {
      lines.push(`    local uses = c.referenced_by(${q(kind.id)}, ${q(r.id)})`, '    if uses then u.log.info(uses.total .. " records name it") end');
      says.push(say('… records name it (the Relations tool lists them)', '… records name it (la herramienta Relaciones los enumera)'));
    }
    reading.replaceChildren(sheet('scripts/main.lua', `${lines.join('\n')}\nend)\n`), preview(says), seen());
  }
  function find(): void {
    const f = kind.fields.find((x) => x.name === seek.field);
    const text = seek.value.trim();
    if (!f || !text) return finding.replaceChildren(el('p', 'small sans faint', say('Write a value to search for.', 'Escribe un valor que buscar.')));
    const value: Json = isNumber(f) ? Number(text) : f.type === 'bool' ? text === 'true' : text;
    if (typeof value === 'number' && !Number.isFinite(value)) return finding.replaceChildren(el('p', 'small sans faint', say('A number is expected.', 'Se espera un número.')));
    const lit = typeof value === 'string' ? q(value) : String(value);
    const shown = tell(f, `found.rows[i].${f.name}`, undefined);
    const lines = [
      `-- ${say(`The ${kind.many.toLowerCase()} whose «${f.name}» fits, 16 at a time.`, `Los registros de «${kind.many}» cuyo «${f.name}» cumple, de 16 en 16.`)}`,
      'local u = utmark',
      'local c = u.content',
      'u.events.on("world.start", function()',
      `    local found = c.find(${q(kind.id)}, { where = { ${f.name} = ${seek.way === 'is' ? lit : `{ ${seek.way} = ${lit} }`} }, fields = { ${q(f.name)} }, limit = 16 })`,
      '    for i = 1, #found.rows do',
      `        u.log.info(found.rows[i].id${shown ? ` .. ": " .. ${shown[0]}` : ''})`,
      '    end',
      '    u.log.info(found.total .. " in all")',
      'end)',
    ];
    const fits = (v: Json | undefined): boolean => (seek.way === 'has' ? Array.isArray(v) && v.includes(value) : seek.way === 'is' ? v === value : typeof v === 'number' && (seek.way === 'max' ? v <= (value as number) : v >= (value as number)));
    const rows = all.filter((r) => fits(valueOf(r, f))).toSorted((a, b) => (a.id < b.id ? -1 : 1));
    const says = [...rows.slice(0, 16).map((r) => `${r.id}${shown ? `: ${tell(f, '', valueOf(r, f))?.[1]}` : ''}`), `${rows.length} in all`];
    finding.replaceChildren(sheet('scripts/main.lua', `${lines.join('\n')}\n`), preview(says), seen());
  }
  function show(): void {
    if (!rec) return;
    const r = rec;
    const rows = kind.fields.map((f) => {
      const v = r.data[f.name];
      const walk = f.ref && typeof v === 'string' && rules.ids[f.ref]?.some(([x]) => x === v);
      const tick = el('input');
      tick.type = 'checkbox';
      tick.checked = chosen.has(f.name);
      tick.disabled = !tell(f, '', undefined);
      tick.setAttribute('aria-label', say(`Read ${f.name} in the script`, `Leer ${f.name} en el script`));
      tick.addEventListener('change', () => {
        if (tick.checked) chosen.add(f.name);
        else chosen.delete(f.name);
        read();
      });
      return el(
        'tr',
        '',
        el('td', '', tick),
        el('td', '', el('code', '', f.name), f.doc ? el('p', 'small sans faint', f.doc) : false),
        el('td', '', f.type),
        el('td', 'mono', walk ? button(told(v), () => void choose(f.ref as string, v as string), 'quiet') : v !== undefined && v !== null && v !== '' ? told(v) : el('span', 'faint', told(f.default))),
        el('td', '', say(...(POLICY[kind.patch === false ? 'fixed' : (f.patch ?? 'free')] as [string, string]))),
      );
    });
    const head = el('tr', '', ...[say('Read', 'Leer'), say('Field', 'Campo'), say('Type', 'Tipo'), say('Value', 'Valor'), say('A patch may', 'Un parche puede')].map((t) => el('th', '', t)));
    for (const th of head.children) th.setAttribute('scope', 'col');
    const can = [
      say('read and listed by every script', 'lo lee y lo enumera cualquier script'),
      kind.closed ? say('the game keeps a fixed list: no new ones', 'el juego tiene una lista fija: no se añaden') : say('a mod can add its own or a variant of this one', 'un mod puede añadir los suyos o una variante de este'),
      kind.patch === false ? say('not changed by patches', 'no se cambia con parches') : say('changed by patches, field by field', 'se cambia con parches, campo a campo'),
    ];
    const box = (key: 'names' | 'named', text: string): HTMLElement => {
      const i = el('input');
      i.type = 'checkbox';
      i.checked = follow[key];
      i.addEventListener('change', () => {
        follow[key] = i.checked;
        read();
      });
      return el('label', 'tick', i, ' ', el('span', '', text));
    };
    const fields = kind.fields.filter((f) => f.name !== 'id' && waysOf(f).length);
    const [fieldBox, wayBox, valueBox] = [el('select', 'field mono'), el('select', 'field mono'), el('input', 'field mono')];
    fieldBox.append(...fields.map((f) => el('option', '', f.name)));
    const ways = (): void => {
      const f = fields.find((x) => x.name === fieldBox.value);
      wayBox.replaceChildren(...(f ? waysOf(f) : []).map((w) => el('option', '', w)));
      valueBox.placeholder = f && isNumber(f) ? say('a number', 'un número') : f?.type === 'bool' ? 'true / false' : (f?.one_of?.join(', ') ?? say('a text', 'un texto'));
    };
    const first = fields.find(isNumber) ?? fields[0];
    if (first) fieldBox.value = fields.some((f) => f.name === seek.field) ? seek.field : first.name;
    ways();
    if ([...wayBox.options].some((o) => o.value === seek.way)) wayBox.value = seek.way;
    const picked = fields.find((f) => f.name === fieldBox.value);
    valueBox.value = seek.value || (picked && isNumber(picked) ? told(valueOf(r, picked)) : '');
    for (const [b, t] of [[fieldBox, say('Field', 'Campo')], [wayBox, say('Comparison', 'Comparación')], [valueBox, say('Value', 'Valor')]] as const) b.setAttribute('aria-label', t);
    const again = (): void => {
      Object.assign(seek, { field: fieldBox.value, way: wayBox.value, value: valueBox.value });
      find();
    };
    fieldBox.addEventListener('change', () => (ways(), again()));
    wayBox.addEventListener('change', again);
    valueBox.addEventListener('input', again);
    const ask = `?kind=${encodeURIComponent(kind.id)}&id=${encodeURIComponent(r.id)}`;
    out.replaceChildren(
      el('h2', '', r.name[lang], ' ', el('small', 'mono', r.id)),
      el('p', 'small sans', `${kind.one}: ${can.join('; ')}. ${permission ? say(`Permission: ${permission}.`, `Permiso: ${permission}.`) : say('utmark.content needs no permission', 'utmark.content no necesita permiso')}${say(`, works on the server and on the client, since Lua API ${since}.`, `, funciona en el servidor y en el cliente, desde la API de Lua ${since}.`)}`),
      el('div', 'scroll', el('table', '', el('thead', '', head), el('tbody', '', ...rows))),
      el('p', 'small sans faint', say('Values in grey are those the game uses when the record does not give the field. An underlined value is another record: press it to go there.', 'Los valores en gris son los que usa el juego cuando el registro no da el campo. Un valor subrayado es otro registro: púlsalo para ir a él.')),
      el('h2', '', say('Read this record', 'Leer este registro')),
      el('p', 'small sans', kind.fields.some((f) => f.ref && typeof r.data[f.name] === 'string') ? box('names', say('Follow the record it names', 'Seguir el registro que nombra')) : '', ' ', box('named', say('Count what names it', 'Contar qué lo nombra'))),
      reading,
      el('h2', '', say(`Search among the ${all.length} of its kind`, `Buscar entre los ${all.length} de su tipo`)),
      fields.length ? el('div', 'op-line', fieldBox, wayBox, valueBox) : el('p', 'small sans faint', say('This kind has no field to search by.', 'Este tipo no tiene ningún campo por el que buscar.')),
      finding,
      el(
        'p',
        'small sans',
        ...(kind.patch === false ? [] : [link(`../patch/${ask}`, '', say('Change it with a patch', 'Cambiarlo con un parche')), ' · ']),
        link(`../record/?kind=${encodeURIComponent(kind.id)}&from=${encodeURIComponent(r.id)}`, '', say('Write another like it', 'Escribir otro como este')),
        ' · ',
        link(`../relations/?id=${encodeURIComponent(r.id)}`, '', say('What names it', 'Qué lo nombra')),
        ' · ',
        link(kind.url, '', say('The kind in the encyclopedia', 'El tipo en la enciclopedia')),
      ),
    );
    read();
    if (fields.length) again();
    address({ kind: kind.id, id: r.id });
  }
  async function choose(id: string, record?: string): Promise<void> {
    kind = rules.kinds.find((k) => k.id === id) ?? (rules.kinds.find((k) => k.id === 'core:food') as KindRule);
    kindBox.value = kind.id;
    Object.assign(seek, { field: '', way: '', value: '' });
    const ids = rules.ids[kind.id] ?? [];
    const input = el('input', 'field');
    input.id = 'record';
    must('[data-pick]', form).replaceChildren(input);
    const take = async (x: string): Promise<void> => {
      if (!files.has(kind.file)) files.set(kind.file, load(`/reference/${kind.file}.json`, out));
      const asked = kind;
      const file = await files.get(kind.file);
      const found = file?.records.find((r) => r.id === x);
      if (asked !== kind || !file || !found) return;
      all = file.records;
      rec = found;
      chosen = new Set(kind.fields.filter((f) => isNumber(f) && typeof found.data[f.name] === 'number').slice(0, 2).map((f) => f.name));
      show();
    };
    const pick = picker(input, ids.map(([x, n, p]) => ({ id: x, n, k: x, ...(p ? { p } : {}) })), (o) => void take(o.id));
    const first = record && ids.some(([x]) => x === record) ? record : ids[0]?.[0];
    if (!first) return out.replaceChildren(el('p', 'small sans', say('The game has no record of this kind to show.', 'El juego no tiene ningún registro de este tipo que mostrar.')));
    pick.show(first);
    await take(first);
  }
  kindBox.addEventListener('change', () => void choose(kindBox.value));
  form.addEventListener('submit', (e) => e.preventDefault());
  const asked = new URLSearchParams(location.search);
  void choose(asked.get('kind') ?? 'core:food', asked.get('id') ?? 'core:food.raw_meat');
}

const rules = await load<Rules>(`/data/rules.${lang}.json`, out);
if (rules) start(rules);

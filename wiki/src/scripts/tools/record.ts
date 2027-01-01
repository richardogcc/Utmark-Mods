// The editor of records: a form made from the fields of the kind, and the files that come out of it.
import { type RecordFile, depthIssue, editRecord, formData } from '../../lib/check/record-file.ts';
import { recordFiles } from './record-file.ts';
import { checkRecord, checkRefs } from '../../lib/check/records.ts';
import { Desk, type FieldRule, type Fields, type Json, type KindRule, type Rules, isPackId, seasonList, spaceOf } from '../../lib/check/types.ts';
import { pretty } from '../../lib/pretty.ts';
import { type Control, control, takes } from './fields.ts';
import { address, el, lang, load, must, picker, say } from './kit.ts';
import { calendarField, colourField } from './plant-palette.ts';
import { habitat } from './habitat.ts';
import { swimmers } from './swimmers.ts';
import { binder } from './sheet.ts';

interface Known {
  id: string;
  name: { en: string; es: string };
  description?: { en: string; es: string };
  data: Fields;
}
const out = must('[data-out]');
const rules = await load<Rules>(`/data/rules.${lang}.json`, out);
if (rules) start(rules);

function start(rules: Rules): void {
  const form = must<HTMLFormElement>('form');
  const field = <T extends HTMLElement = HTMLInputElement>(name: string): T => must<T>(`[name="${name}"]`, form);
  const kindBox = field<HTMLSelectElement>('kind');
  const [mod, slug] = [field('mod'), field('slug')];
  const boxes = must('[data-fields]');
  const from = must('[data-from]');
  const replace = field('replace');
  const panel = must('[data-habitat]');
  const state = must('[data-state]');
  const pool = must<HTMLDetailsElement>('[data-swimmers]');
  swimmers(pool);
  const book = binder();
  out.replaceChildren(book.at);
  const files = new Map<string, Promise<{ records: Known[] } | undefined>>();
  async function find(k: KindRule, id: string) {
    if (!files.has(k.file)) files.set(k.file, load(`/reference/${k.file}.json`, state));
    const data = await files.get(k.file);
    if (!data) files.delete(k.file);
    return data?.records.find(r => r.id === id);
  }
  let kind = rules.kinds[0] as KindRule;
  let base: Known | undefined;
  let made: { f: FieldRule; c: Control; text?: [en: HTMLInputElement, es: HTMLInputElement]; hint: HTMLElement }[] = [];

  let local: { start: Fields; doc: RecordFile; row: RecordFile['rows'][number]; update?: (rec: Fields) => void } | undefined;
  let draft: { kind: KindRule; fields: Node[]; made: typeof made } | undefined;
  const header = must<HTMLFieldSetElement>('fieldset', form);
  const localRows = recordFiles(rules, async (k, id) => (await find(k, id))?.data, (doc, i = 0) => {
    header.hidden = !!doc;
    if (doc) {
      if (!draft) {
        draft = { kind, fields: [...boxes.childNodes], made };
        header.disabled = true;
      }
      const row = doc.rows[i]!;
      local = { doc, row, start: formData(row) };
      kind = row.kind;
      pool.hidden = !kind.id.startsWith('core:marine_');
      if (pool.hidden) pool.open = false;
      form_();
    } else if (draft) {
      local = undefined;
      header.disabled = false;
      ({ kind, made } = draft);
      boxes.replaceChildren(...draft.fields);
      draft = undefined;
      pool.hidden = !kind.id.startsWith('core:marine_');
      show();
    }
  });

  /** The texts of a record that is copied: only its name and its description are known here. */
  const textOf = (f: FieldRule, l: 'en' | 'es'): string => (f.name === 'name' || f.name === 'title' ? base?.name[l] : /^(description|desc|text)$/.test(f.name) ? base?.description?.[l] : '') ?? '';
  function draw(f: FieldRule): HTMLElement {
    const hint = el('p', 'hint wrong');
    hint.id = `w-${f.name}`;
    hint.hidden = true;
    const about = el('p', 'hint', f.doc, takes(kind, f, rules) ? el('span', '', `${f.doc ? ' · ' : ''}${takes(kind, f, rules)}`) : false);
    if (!local && f.type === 'i18n key') {
      const [en, es] = (['en', 'es'] as const).map((l) => {
        const i = el('input', 'field');
        i.lang = l;
        i.value = textOf(f, l);
        i.setAttribute('aria-label', `${f.name}, ${l === 'en' ? say('in English', 'en inglés') : say('in Spanish', 'en español')}`);
        i.placeholder = l === 'en' ? say('In English', 'En inglés') : say('In Spanish', 'En español');
        return i;
      }) as [HTMLInputElement, HTMLInputElement];
      made.push({ f, c: { at: en, value: () => undefined }, text: [en, es], hint });
      return el('div', 'one', el('code', '', f.name), el('div', 'pairs', en, es), about, hint);
    }
    const c = control(rules, kind, f, local?.start ?? base?.data ?? {}, show);
    made.push({ f, c, hint });
    const label = el('label', f.type === 'bool' ? 'tick' : '', ...(f.type === 'bool' ? [c.at, el('code', '', f.name)] : [el('code', '', f.name)]));
    if (c.at.id) label.htmlFor = c.at.id;
    if (local?.row.base && local.row.data[f.name] === undefined && local.row.base[f.name] !== undefined)
      about.append(el('span', '', say(' · initial value from ', ' · valor inicial de ') + local.row.data.derive));
    const field = seasonList(f) ? calendarField(c, f, panel, rules) : colourField(kind, f.name, c.at);
    return el('div', 'one', label, f.type === 'bool' ? false : field, about, hint);
  }
  function form_(): void {
    made = [];
    const has = (f: FieldRule): boolean => {
      const v = (local?.start ?? base?.data)?.[f.name];
      return f.required === true || (v !== undefined && v !== '' && JSON.stringify(v) !== JSON.stringify(f.default) && !(Array.isArray(v) && !v.length && !seasonList(f)));
    };
    const first = kind.fields.filter(has).map(draw);
    const rest = kind.fields.filter((f) => !has(f)).map(draw);
    const more = el('details', '', el('summary', '', rest.length === 1 ? say('One more field, optional', 'Un campo más, opcional') : say(`The other ${rest.length} fields, all optional`, `Los otros ${rest.length} campos, todos opcionales`)), ...rest);
    boxes.replaceChildren(...first, ...(rest.length ? [more] : []));
    show();
  }
  function record(): { rec: Fields; texts: Record<'en' | 'es', Record<string, string>> } {
    const own = `${mod.value}:${slug.value}`;
    const over = replace.checked && base;
    const rec: Fields = { id: local?.row.id ?? (over ? over.id : own) };
    const texts = { en: {} as Record<string, string>, es: {} as Record<string, string> };
    for (const { f, c, text } of made) {
      if (!text) {
        const v = c.value();
        if (v !== undefined) rec[f.name] = v;
        continue;
      }
      const [en, es] = [text[0].value.trim(), text[1].value.trim()];
      const kept = base?.data[f.name];
      if (over && kept !== undefined && en === textOf(f, 'en') && es === textOf(f, 'es')) {
        if (kept !== '') rec[f.name] = kept;
      } else if (en || es) {
        const key = `${mod.value}:${kind.id.slice(5)}.${over ? over.id.slice(over.id.indexOf(':') + 1) : slug.value}.${f.name}`;
        rec[f.name] = key;
        if (en) texts.en[key] = en;
        if (es) texts.es[key] = es;
      }
    }
    return { rec, texts };
  }
  function show(): void {
    replace.disabled = !base;
    slug.disabled = replace.checked && !!base;
    const { rec, texts } = record();
    const file = `data/${kind.file.replace(/-/g, '_')}.json`;
    const wrong = new Map<string, string>();
    const no = (at: string, en: string, es: string): void => {
      const name = at.split('/')[0] ?? at;
      if (!wrong.has(name)) wrong.set(name, say(en, es));
    };
    const namespace = local ? spaceOf(local.row.id) : mod.value;
    const has = (k: string, id: string): boolean => spaceOf(id) === namespace || !!rules.ids[k]?.some(([x]) => x === id);
    checkRecord(kind, rec, no, (id) => has('core:item', id));
    checkRefs(new Desk(rules, lang), kind, rec, no, has);
    for (const { f, c, text, hint } of made) {
      const fault = c.fault?.() ?? (text && !text[0].value.trim() && text[1].value.trim() ? say('Write it in English too: it is the text that is always there.', 'Escríbelo también en inglés: es el texto que siempre está.') : undefined);
      if (fault) wrong.set(f.name, fault);
      const t = wrong.get(f.name);
      hint.hidden = !t;
      hint.textContent = t ?? '';
      const at = text?.[0] ?? c.at;
      at.classList.toggle('bad', !!t);
      at.setAttribute('aria-invalid', String(!!t));
      at.setAttribute('aria-describedby', hint.id);
    }
    if (local) {
      local.update ??= editRecord(local.row.data, rec, local.row.base);
      localRows.disabled = book.at.hidden = wrong.size > 0;
      if (!wrong.size) {
        local.update(rec);
        // Keep the row selector available to fix a linked species or body.
        const issue = depthIssue(local.doc, lang);
        if (issue) {
          book.at.hidden = true;
          state.textContent = issue;
          habitat(panel, kind, rec, false, rules);
          return;
        }
        book.show(new Map([[local.doc.file, pretty(local.doc.data)]]));
      }
      habitat(panel, kind, rec, !wrong.size, rules);
      state.textContent = wrong.size ? say('Correct these fields to continue. ', 'Corrige estos campos para continuar. ') + [...wrong.keys()].join(', ')
        : say('Save the entire data file. Keep your manifest and translations. Validate the pack with utmark-mod.',
          'Guarda el archivo de datos completo. Conserva el manifiesto y las traducciones. Valida el paquete con utmark-mod.');
      return;
    }
    book.at.hidden = false;
    for (const [i, right] of [[mod, isPackId(mod.value) && mod.value !== 'core'], [slug, slug.disabled || /^[a-z0-9_.-]+$/.test(slug.value)]] as const) {
      i.classList.toggle('bad', !right);
      if (!right) wrong.set(i === mod ? 'mod' : 'id', say('lower case letters, digits and underscores', 'minúsculas, cifras y guiones bajos'));
    }
    const pack: Json = { id: mod.value, version: '0.1.0', api: 1, affects: [kind.class], dependencies: { core: '^0.1.0' }, ...(replace.checked && base ? { overrides: [base.id] } : {}) };
    const made_ = new Map([[file, pretty({ [kind.id]: [rec] })]]);
    for (const l of ['en', 'es'] as const) if (Object.keys(texts[l]).length) made_.set(`i18n/${l}.json`, pretty(texts[l]));
    book.show(made_.set('pack.json', pretty(pack)));
    habitat(panel, kind, rec, !wrong.size, rules);
    state.replaceChildren(
      ...(wrong.size
        ? [el('p', 'small sans', say('Still to be put right: ', 'Queda por arreglar: '), el('b', '', [...wrong.keys()].join(', ')), '.')]
        : [el('p', 'small sans', say('Well written. Add these files to your mod; if it already has a pack.json, copy only what is missing there.', 'Bien escrito. Añade estos archivos a tu mod; si ya tiene un pack.json, copia de este solo lo que le falte.'))]),
    );
    address({ kind: kind.id, from: base?.id, replace: replace.checked && base ? '1' : undefined });
  }
  async function choose(id: string, start?: string): Promise<void> {
    kind = rules.kinds.find((k) => k.id === id) ?? (rules.kinds.find((k) => k.id === 'core:item') as KindRule);
    kindBox.value = kind.id;
    pool.hidden = !kind.id.startsWith('core:marine_');
    if (pool.hidden) pool.open = false;
    base = undefined;
    const list = rules.ids[kind.id] ?? [];
    from.hidden = !list.length;
    const input = el('input', 'field');
    input.id = 'from';
    must('[data-pick]', from).replaceChildren(input);
    const take = async (x: string): Promise<void> => {
      const asked = kind;
      const found = await find(asked, x);
      if (local || asked !== kind) return;
      base = found;
      form_();
    };
    const pick = picker(input, [{ id: '', n: say('Nothing: start blank', 'Nada: empezar en blanco') }, ...list.map(([x, n, p]) => ({ id: x, n, k: x, ...(p ? { p } : {}) }))], (o) => void take(o.id));
    const known = start && list.some(([x]) => x === start) ? start : '';
    pick.show(known);
    if (known) await take(known);
    else form_();
  }
  kindBox.addEventListener('change', () => void choose(kindBox.value));
  form.addEventListener('input', (e) => {
    if ((e.target as HTMLElement).id !== 'from' && e.target !== kindBox) show();
  });
  form.addEventListener('submit', (e) => e.preventDefault());
  const asked = new URLSearchParams(location.search);
  replace.checked = asked.has('replace');
  void choose(asked.get('kind') ?? 'core:item', asked.get('from') ?? undefined);
}

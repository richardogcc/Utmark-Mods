// data/*.json and i18n/*.json: every record against the fields of its kind, and the texts that they name.
import { pigment, rgb, withLookDefaults } from '../plant-look.ts';
import { checkFlora, floraRefs } from './flora.ts';
import { checkBodyDepth, checkSpecies } from './marine.ts';
import type { Read } from './json.ts';
import type { Pack } from './manifests.ts';
import { type Target, checkPatches, checkTargets } from './patches.ts';
import { type Desk, type FieldRule, type Fields, type Json, type KindRule, isId, isTable, seasonList, size, spaceOf } from './types.ts';

export interface Named {
  kind: string;
  id: string;
  rec: Fields;
  file: string;
  line: number | undefined;
}
export type No = (field: string, en: string, es: string) => void;

/** One value against its field. The same answer serves an editor beside a box. */
export function checkField(f: FieldRule, v: Json, no: No): void {
  const range = `${f.min ?? ''}..${f.max ?? ''}`;
  const out = (n: number): boolean => (f.min !== undefined && n < f.min) || (f.max !== undefined && n > f.max);
  if (f.type === 'bool') {
    if (typeof v !== 'boolean') no(f.name, 'write true or false, without quotes', 'escribe true o false, sin comillas');
  } else if (f.type === 'integer' || f.type === 'number') {
    if (typeof v !== 'number' || (f.type === 'integer' && !Number.isInteger(v))) no(f.name, f.type === 'integer' ? 'a whole number without quotes is expected' : 'a number without quotes is expected', f.type === 'integer' ? 'se espera un entero sin comillas' : 'se espera un número sin comillas');
    else if (out(v)) no(f.name, `${v} is outside ${range}`, `${v} se sale de ${range}`);
  } else if (f.type === 'string') {
    if (typeof v !== 'string') no(f.name, 'a text in quotes is expected', 'se espera un texto entre comillas');
    else if (f.one_of && !f.one_of.includes(v)) no(f.name, `«${v}» is not one of ${f.one_of.join(', ')}`, `«${v}» no es uno de ${f.one_of.join(', ')}`);
    else if (out(size(v))) no(f.name, `the length must be in ${range}`, `la longitud debe estar en ${range}`);
  } else if (f.type === 'id' || f.type === 'i18n key') {
    if (!isId(v)) no(f.name, 'an id such as my_mod:thing is expected, in lower case', 'se espera un id como mi_mod:cosa, en minúsculas');
  } else if (f.type === 'string list') {
    if (!Array.isArray(v) || v.some((x) => typeof x !== 'string')) no(f.name, 'a list of texts is expected', 'se espera una lista de textos');
    else if (out(v.length)) no(f.name, `it must have ${range} entries`, `debe tener ${range} entradas`);
  }
}

/** Lists of { item, count }: of 1 to 8 different items, except where the game accepts an empty one. */
export const AMOUNTS: Record<string, string[]> = {
  'core:item': ['salvage_returns'],
  'core:recipe': ['inputs', 'outputs'],
  'core:piece': ['cost'],
  'core:producer': ['inputs', 'outputs'],
  'core:dish': ['inputs', 'outputs'],
};
const EMPTY_TOO = ['core:producer/inputs', 'core:dish/inputs'];

export function checkRecord(kind: KindRule, rec: Fields, no: No, item: (id: string) => boolean): void {
  // A variant writes only what differs from its base, and null takes an optional field away: the rest is the base's.
  const variant = rec.derive !== undefined;
  for (const [k, v] of Object.entries(rec)) {
    if (k === 'id' || k === 'derive') continue;
    const f = kind.fields.find((x) => x.name === k);
    if (!f) no(k, `«${kind.one}» has no such field`, `«${kind.one}» no tiene ese campo`);
    else if (variant && v === null) f.required && no(k, 'it is required and cannot be taken away', 'es obligatorio y no se puede quitar');
    else if (kind.id === 'core:plant_look' && pigment(k) && !rgb(v))
      no(k, 'use a colour such as #43762a', 'usa un color como #43762a');
    else checkField(f, v, no);
  }
  if (variant) return;
  for (const f of kind.fields) if (f.required && rec[f.name] === undefined) no(f.name, 'it is required and is missing', 'es obligatorio y falta');
  for (const k of AMOUNTS[kind.id] ?? []) {
    const list = rec[k];
    if (list === undefined || (Array.isArray(list) && !list.length && EMPTY_TOO.includes(`${kind.id}/${k}`))) continue;
    if (!Array.isArray(list) || !list.length || list.length > 8) {
      no(k, 'a list of 1 to 8 { "item", "count" } is expected', 'se espera una lista de 1 a 8 { "item", "count" }');
      continue;
    }
    const seen = new Set<Json | undefined>();
    list.forEach((x, i) => {
      const at = `${k}/${i}`;
      if (!isTable(x) || Object.keys(x).some((y) => y !== 'item' && y !== 'count')) return no(at, '{ "item", "count" } is expected and nothing else', 'se espera { "item", "count" } y nada más');
      if (!isId(x.item)) no(at, 'the id of an item is expected', 'se espera el id de un objeto');
      else if (!item(x.item)) no(at, `there is no item «${x.item}»`, `no hay ningún objeto «${x.item}»`);
      if (seen.has(x.item)) no(at, 'the item is listed twice', 'el objeto está dos veces');
      seen.add(x.item);
      if (!Number.isInteger(x.count) || Number(x.count) < 1 || Number(x.count) > 9999) no(at, 'count is a whole number from 1 to 9999', 'count es un entero de 1 a 9999');
    });
  }
  together(kind.id, rec, no);
  if (kind.id === 'core:marine_species') checkSpecies(rec, no);
  if (kind.id === 'core:plant_look') {
    const look = withLookDefaults(kind, rec);
    for (const [part, count] of [['flower', 'flowers'], ['leaf', 'leaves'], ['fruit', 'fruits']] as const) {
      if ((look[part] === 'none') !== (look[count] === 0))
        no(count, `use zero with ${part} set to none and a positive count otherwise`,
          `usa cero si ${part} vale none y una cantidad positiva en los demás casos`);
    }
  }
  if (kind.id === 'core:flora') checkFlora(kind, rec, no);
  if (kind.id === 'core:item') {
    if (isId(rec.spoils_to) && !item(rec.spoils_to)) no('spoils_to', `there is no item «${rec.spoils_to}»`, `no hay ningún objeto «${rec.spoils_to}»`);
    if (Array.isArray(rec.salvage_returns) && rec.salvage_returns.some((x) => isTable(x) && x.item === rec.id)) no('salvage_returns', 'it must give other items, not itself', 'debe dar otros objetos, no él mismo');
  }
}
/** The rules between fields of the kinds that are written most often. */
function together(kind: string, r: Fields, no: No): void {
  const n = (k: string): number => Number(r[k] ?? 0);
  if (kind === 'core:item') {
    if (Array.isArray(r.tags) && r.tags.some((t) => !/^[a-z_]+$/.test(String(t)))) no('tags', 'they use lower case letters and _', 'usan minúsculas y _');
    if (n('durability') > 0 && (r.stack_max ?? 1) !== 1) no('durability', 'only an item with stack_max 1 wears', 'solo se desgasta un objeto con stack_max 1');
    if (n('fresh_hours') > 0 !== (r.spoils_to !== undefined)) no(r.spoils_to === undefined ? 'fresh_hours' : 'spoils_to', 'fresh_hours and spoils_to go together', 'fresh_hours y spoils_to van juntos');
    if (n('fresh_hours') > 0 && n('durability') > 0) no('fresh_hours', 'an item that wears cannot spoil', 'un objeto que se desgasta no puede estropearse');
    if (r.salvage_station !== undefined && r.salvage_returns === undefined) no('salvage_station', 'it needs salvage_returns', 'necesita salvage_returns');
  } else if (kind === 'core:recipe') {
    if (r.stand_in && (r.station ?? 'none') === 'none') no('stand_in', 'the recipe needs no station', 'la receta no necesita puesto');
  } else if (kind === 'core:piece') {
    const s = String(r.shape);
    if (n('size_x_mm') > 8000 || n('size_z_mm') > 8000) no('size_x_mm', 'a piece of a mod measures at most 8000 mm in width and depth', 'una pieza de un mod mide como mucho 8000 mm de ancho y de fondo');
    if ((r.station ?? 'none') !== 'none' && n('station_radius_mm') <= 0) no('station', 'a station needs station_radius_mm', 'un puesto necesita station_radius_mm');
    if ((s === 'chest') !== n('storage_slots') > 0) no('storage_slots', 'a chest needs slots, and only a chest has them', 'un arcón necesita huecos, y solo un arcón los tiene');
    if ((s === 'ward_stone') !== n('ward_mm') > 0) no('ward_mm', 'a ward stone needs a radius, and only it has one', 'una piedra protectora necesita un radio, y solo ella lo tiene');
  }
}

/** The records of one data file. */
export function checkData(d: Desk, file: string, read: Read, pack: Pack | undefined, seen: Set<string>, targets: Target[] = []): Named[] {
  const out: Named[] = [];
  if (!isTable(read.value)) {
    d.no(file, 1, 'it must be an object { "kind": [ records ] }', 'debe ser un objeto { "tipo": [ registros ] }');
    return out;
  }
  for (const [id, list] of Object.entries(read.value)) {
    if (id === 'patches') {
      targets.push(...checkPatches(d, file, read, pack, list));
      continue;
    }
    const kind = d.rules.kinds.find((k) => k.id === id);
    const line = read.line(id);
    if (!kind) d.no(file, line, `there is no kind of record «${id}»`, `no hay ningún tipo de registro «${id}»`);
    else if (pack && !pack.affects.includes(kind.class)) d.no(file, line, `«${id}» needs "${kind.class}" in the "affects" of pack.json`, `«${id}» necesita "${kind.class}" en el "affects" de pack.json`);
    if (!kind) continue;
    if (!Array.isArray(list)) {
      d.no(file, line, `«${id}» must be a list of records in brackets`, `«${id}» debe ser una lista de registros entre corchetes`);
      continue;
    }
    list.forEach((rec, i) => {
      const at = `${id}/${i}`;
      const where = read.line(at);
      if (!isTable(rec)) return d.no(file, where, 'a record in braces is expected', 'se espera un registro entre llaves');
      const name = String(rec.id ?? '?');
      if (!isId(rec.id)) d.no(file, read.line(`${at}/id`) ?? where, 'the record needs an "id" such as my_mod:thing, in lower case', 'el registro necesita un "id" como mi_mod:cosa, en minúsculas');
      else if (pack && spaceOf(name) !== pack.id && !pack.overrides.includes(name))
        d.no(file, where, `«${name}» is not of this mod: its ids start with «${pack.id}:». To replace a record, name it in the "overrides" of pack.json`, `«${name}» no es de este mod: sus ids empiezan por «${pack.id}:». Para sustituir un registro, nómbralo en el "overrides" de pack.json`);
      if (seen.has(`${id}|${name}`)) d.no(file, where, `«${name}» is there twice`, `«${name}» está dos veces`);
      seen.add(`${id}|${name}`);
      out.push({ kind: id, id: name, rec, file, line: where });
    });
  }
  return out;
}

/** What a record names must exist: in the game, in this mod or in one that cannot be known here. */
export function checkRefs(d: Desk, kind: KindRule, rec: Fields, no: No, has: (kind: string, id: string) => boolean): void {
  if (kind.id === 'core:flora') floraRefs(rec, no, has);
  for (const f of kind.fields) {
    const v = rec[f.name];
    if (seasonList(f) && Array.isArray(v)) v.forEach((id, i) => {
      if (typeof id === 'string' && (!isId(id) || !has('core:season', id)))
        no(f.name + '/' + i, 'unknown season «' + id + '»', 'estación desconocida «' + id + '»');
    });
    if (f.type !== 'id' || !f.ref || !isId(v)) continue;
    const of = d.rules.kinds.find((k) => k.id === f.ref);
    if (of && !has(f.ref, v)) no(f.name, `there is no «${v}» among «${of.one}»`, `no hay ningún «${v}» entre «${of.one}»`);
  }
}

/** The fields of all the records, once every file has been read: a recipe may name an item of another file. */
export function checkAll(d: Desk, all: Named[], reads: Map<string, Read>, pack: Pack | undefined, english: Set<string>, targets: Target[] = []): void {
  const has = (kind: string, id: string): boolean => !!d.rules.ids[kind]?.some(([x]) => x === id) || all.some((r) => r.kind === kind && r.id === id);
  // What belongs to a dependency cannot be known here.
  const others = (pack?.dependencies ?? []).filter((x) => x !== 'core');
  const far = (id: string): boolean => others.includes(spaceOf(id));
  checkTargets(d, targets, has, far);
  const bodies = new Map(all.filter(r => r.kind === 'core:marine_body' && r.rec.derive === undefined).map(r => [r.id, r.rec]));
  for (const r of all) {
    const kind = d.rules.kinds.find((k) => k.id === r.kind);
    if (!kind) continue;
    const i = (reads.get(r.file)?.value as Fields)[r.kind] as Json[];
    const n = i.indexOf(r.rec);
    const no: No = (field, en, es) => {
      const line = reads.get(r.file)?.line(`${r.kind}/${n}/${field}`) ?? r.line;
      const at = field.replace(/\/(\d+)/g, '[$1]');
      d.no(r.file, line, `${r.id} · ${at}: ${en}`, `${r.id} · ${at}: ${es}`);
    };
    checkRecord(kind, r.rec, no, (id) => has('core:item', id) || far(id));
    if (r.rec.derive !== undefined) {
      const base = r.rec.derive;
      if (kind.closed) no('derive', `the game keeps the records of «${kind.many}» it has and no more`, `el juego mantiene los registros de «${kind.many}» que tiene y ninguno más`);
      else if (!isId(base) || base === r.id) no('derive', `"derive" names another record of ${kind.id}`, `"derive" nombra otro registro de ${kind.id}`);
      else if (!has(r.kind, base) && !far(base)) no('derive', `there is no «${base}» among «${kind.many}» to start from`, `no hay ningún «${base}» entre «${kind.many}» del que partir`);
      if (pack && spaceOf(r.id) !== pack.id) no('derive', 'a variant is a record of this mod: give it an id of your own', 'una variante es un registro de este mod: ponle un id propio');
    }
    if (r.rec.derive === undefined) checkBodyDepth(r.rec, kind, bodies, no);
    checkRefs(d, kind, r.rec, no, (k, id) => has(k, id) || far(id));
    for (const f of kind.fields) {
      const v = r.rec[f.name];
      if (!isId(v)) continue;
      if (f.type === 'i18n key' && pack && spaceOf(v) === pack.id && !english.has(v)) no(f.name, `the text «${v}» is not in i18n/en.json`, `el texto «${v}» no está en i18n/en.json`);
    }
  }
}

export function checkTexts(d: Desk, reads: Map<string, Read>, pack: Pack | undefined): Set<string> {
  const keys = (l: string): string[] => {
    const v = reads.get(`i18n/${l}.json`)?.value;
    return isTable(v) ? Object.keys(v) : [];
  };
  for (const l of ['en', 'es']) {
    const file = `i18n/${l}.json`;
    const read = reads.get(file);
    if (!read) continue;
    if (!isTable(read.value)) {
      d.no(file, 1, 'it must be a flat object { "key": "text" }', 'debe ser un objeto plano { "clave": "texto" }');
      continue;
    }
    for (const [k, v] of Object.entries(read.value)) {
      if (!isId(k) || (pack && spaceOf(k) !== pack.id)) d.no(file, read.line(k), `the key «${k}» must start with «${pack?.id ?? 'my_mod'}:»`, `la clave «${k}» debe empezar por «${pack?.id ?? 'mi_mod'}:»`);
      if (typeof v !== 'string' || !v) d.no(file, read.line(k), `«${k}» needs a text that is not empty`, `«${k}» necesita un texto que no esté vacío`);
    }
  }
  const [en, es] = [keys('en'), keys('es')];
  for (const k of es) if (!en.includes(k)) d.no('i18n/es.json', reads.get('i18n/es.json')?.line(k), `«${k}» has no English text in en.json`, `«${k}» no tiene texto en inglés en en.json`);
  for (const k of en) if (!es.includes(k)) d.look('i18n/es.json', undefined, `«${k}» is missing: the English text will be read`, `falta «${k}»: se leerá el texto en inglés`);
  return new Set(en);
}

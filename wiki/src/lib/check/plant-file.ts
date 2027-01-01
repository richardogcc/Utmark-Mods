// A local data file, never a pack or a source of scripts. Keep the author's
// identifiers, order, translation keys and explicit defaults on export.
import { readJson, JsonError } from './json.ts';
import { checkRecord } from './records.ts';
import { type Fields, type Json, type KindRule, type Lang, type Rules, isId, isTable, size, spaceOf } from './types.ts';

export const botanicalBytes = 64 * 1024;
type Row = { kind: KindRule; data: Fields; id: string };
export type BotanicalFile = { data: Fields; rows: Row[]; file: string };

export function openPlants(source: string, file: string, rules: Rules, lang: Lang): BotanicalFile {
  const say = (en: string, es: string) => lang === 'es' ? es : en;
  if (size(source) > botanicalBytes) throw new Error(say('Choose a file up to 64 KiB.', 'Elige un archivo de hasta 64 KiB.'));
  const read = readJson(source, lang);
  const data = read.value;
  // JS cannot round-trip oversized JSON integers in free-form values.
  JSON.stringify(data, (_, v) => {
    if (typeof v === 'number' && (!Number.isFinite(v) || (Number.isInteger(v) && !Number.isSafeInteger(v))))
      throw new Error(say('A number cannot be represented exactly.', 'Un número no se puede representar con precisión.'));
    return v;
  });
  const format = say('Choose a data file containing core:flora or core:plant_look.',
    'Elige un archivo de datos que contenga core:flora o core:plant_look.');
  if (!isTable(data)) throw new Error(format);
  const rows: Row[] = [];
  for (const [type, records] of Object.entries(data)) {
    const kind = rules.kinds.find(k => k.id === type);
    if (!kind || !Array.isArray(records))
      throw new JsonError(read.line(type) ?? 1, format);
    // Native starters can also include journal achievements and items.
    if (!['core:flora', 'core:plant_look'].includes(type)) continue;
    const seen = new Set<string>();
    for (const [i, rec] of records.entries()) {
      const path = type + '/' + i;
      const line = read.line(path) ?? 1;
      if (!isTable(rec) || !isId(rec.id) || spaceOf(rec.id) === 'core' || rec.derive !== undefined)
        throw new JsonError(line, say('Choose complete records of your own mod, without derive or core overrides.',
          'Elige registros completos de tu mod, sin derive ni sustituciones de core.'));
      const id = rec.id;
      if (seen.has(id)) throw new JsonError(line, say('Repeated record ', 'Registro repetido ') + id);
      seen.add(id);
      checkRecord(kind, rec, (key, en, es) => {
        throw new JsonError(read.line(path + '/' + key) ?? line, id + ' · ' + key + ' · ' + say(en, es));
      }, () => true);
      // The record form uses commas between ids. Never split a value
      // entered as a single string when loading somebody else's data.
      for (const f of kind.fields) {
        const value = rec[f.name];
        if (f.type === 'string list' && Array.isArray(value) &&
            value.some(x => typeof x === 'string' && (!x || x.trim() !== x || /[,\r\n]/.test(x) || x === '[]'))) {
          throw new JsonError(line, f.name + say(' cannot be represented in this form.', ' no se puede representar en este formulario.'));
        }
      }
      rows.push({ kind, data: rec, id });
    }
  }
  if (!rows.length) throw new Error(format);
  return { data, rows, file: /^[a-z0-9_.-]+\.json$/i.test(file) ? file : 'plants.json' };
}

// Controls may elide defaults, empty lists and false. Only write changes
// relative to the controls as originally displayed for this selection.
export function editPlant(original: Fields, shown: Fields) {
  const initial = { ...original };
  return (rec: Fields) => {
    for (const key of new Set([...Object.keys(original), ...Object.keys(shown), ...Object.keys(rec)])) {
      if (key === 'id') continue;
      const value: Json | undefined = JSON.stringify(shown[key]) === JSON.stringify(rec[key]) ? initial[key] : rec[key];
      if (value === undefined) delete original[key];
      else original[key] = value;
    }
  };
}

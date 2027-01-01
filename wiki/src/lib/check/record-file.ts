// A local data file, never a pack or a source of scripts. Keep the author's
// identifiers, order, translation keys and explicit defaults on export.
import { readJson, JsonError } from './json.ts';
import { checkBodyDepth } from './marine.ts';
import { checkRecord } from './records.ts';
import { type Fields, type Json, type KindRule, type Lang, type Rules, isId, isTable, size, spaceOf } from './types.ts';

export const recordBytes = 64 * 1024;
type Row = { kind: KindRule; data: Fields; id: string; base?: Fields };
export type RecordFile = { data: Fields; rows: Row[]; file: string };

export function openRecords(source: string, file: string, rules: Rules, lang: Lang): RecordFile {
  const say = (en: string, es: string) => lang === 'es' ? es : en;
  if (size(source) > recordBytes) throw new Error(say('Choose a file up to 64 KiB.', 'Elige un archivo de hasta 64 KiB.'));
  const read = readJson(source, lang);
  const data = read.value;
  // JS cannot round-trip oversized JSON integers in free-form values.
  JSON.stringify(data, (_, v) => {
    if (typeof v === 'number' && (!Number.isFinite(v) || (Number.isInteger(v) && !Number.isSafeInteger(v))))
      throw new Error(say('A number cannot be represented exactly.', 'Un número no se puede representar con precisión.'));
    return v;
  });
  const format = say('Choose a plant or marine data file.',
    'Elige un archivo de datos de plantas o fauna marina.');
  if (!isTable(data)) throw new Error(format);
  const rows: Row[] = [];
  for (const [type, records] of Object.entries(data)) {
    const kind = rules.kinds.find(k => k.id === type);
    if (!kind || !Array.isArray(records))
      throw new JsonError(read.line(type) ?? 1, format);
    // Native starters can also include journal achievements and items.
    if (!['core:flora', 'core:plant_look', 'core:marine_body', 'core:marine_species', 'core:marine_habitat'].includes(type)) continue;
    const seen = new Set<string>();
    for (const [i, rec] of records.entries()) {
      const path = type + '/' + i;
      const line = read.line(path) ?? 1;
      if (!isTable(rec) || !isId(rec.id) || spaceOf(rec.id) === 'core' ||
          (rec.derive !== undefined && (!isId(rec.derive) || spaceOf(rec.derive) !== 'core')))
        throw new JsonError(line, say('Use your own records, optionally derived from core. Overrides are not supported.',
          'Usa registros de tu mod, completos o derivados de core. No se admiten sustituciones.'));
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
  return { data, rows, file: /^[a-z0-9_.-]+\.json$/i.test(file) ? file : 'records.json' };
}

// Match the loader's top-level override and null removal. Never flatten
// inherited data into the exported file or let the input select a URL.
export function formData(row: Row): Fields {
  if (!row.base) return row.data;
  const fields = { ...row.base, ...row.data };
  delete fields.derive;
  for (const [k, v] of Object.entries(row.data)) if (v === null) delete fields[k];
  return fields;
}

export async function resolveRecords(doc: RecordFile, lang: Lang,
  find: (kind: KindRule, id: string) => Promise<Fields | undefined>) {
  for (const row of doc.rows) {
    const id = row.data.derive;
    if (typeof id !== 'string') continue;
    const base = await find(row.kind, id);
    if (!base) throw new Error((lang === 'es' ? 'No se encontró la base ' : 'Missing base ') + id);
    row.base = base;
    checkRecord(row.kind, formData(row), (key, en, es) => {
      throw new Error(row.id + ' · ' + key + ' · ' + (lang === 'es' ? es : en));
    }, () => true);
  }
}

export function depthIssue(doc: RecordFile, lang: Lang) {
  const bodies = new Map(doc.rows.filter(r => r.kind.id === 'core:marine_body').map(r => [r.id, formData(r)]));
  if (!bodies.size) return;
  for (const row of doc.rows) {
    let issue: string | undefined;
    checkBodyDepth(formData(row), row.kind, bodies, (key, en, es) => {
      issue ??= row.id + ' · ' + key + ' · ' + (lang === 'es' ? es : en);
    });
    if (issue) return issue;
  }
  return undefined;
}

// Controls may elide defaults, empty lists and false. Only write changes
// relative to the controls as originally displayed for this selection.
export function editRecord(original: Fields, shown: Fields, base?: Fields) {
  const initial = { ...original };
  return (rec: Fields) => {
    for (const key of new Set([...Object.keys(original), ...Object.keys(shown), ...Object.keys(rec)])) {
      if (key === 'id' || key === 'derive') continue;
      const value: Json | undefined = JSON.stringify(shown[key]) === JSON.stringify(rec[key])
        ? initial[key] : rec[key] === undefined && base?.[key] !== undefined ? null : rec[key];
      if (value === undefined) delete original[key];
      else original[key] = value;
    }
  };
}

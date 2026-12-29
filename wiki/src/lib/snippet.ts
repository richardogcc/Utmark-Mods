// The JSON a creator starts from: a record as the game has it, without the fields that only repeat a default.
import { type Entry, type FieldDecl, type Fields, type Json, kindDecl, short } from './data.ts';

const same = (a: Json | undefined, b: Json | undefined): boolean => JSON.stringify(a) === JSON.stringify(b);

export function trimmed(e: Entry): Fields {
  const decl = kindDecl(e.kind);
  const by = new Map(decl.fields.map((f) => [f.name, f] as [string, FieldDecl]));
  const out: Fields = { id: e.rec.id };
  for (const f of decl.fields) {
    const v = e.rec[f.name];
    if (v === undefined || same(v, by.get(f.name)?.default)) continue;
    out[f.name] = v;
  }
  return out;
}

const PACK = 'my_mod';
/** The same record under an id and texts of the creator's own pack. */
export function variant(e: Entry): Fields {
  const rec = trimmed(e);
  const own = `${PACK}:${short(e.rec.id)}`;
  const out: Fields = { ...rec, id: own };
  for (const f of kindDecl(e.kind).fields) {
    const v = out[f.name];
    if (f.type === 'i18n key' && typeof v === 'string' && v) out[f.name] = `${PACK}:${short(v)}`;
  }
  return out;
}

const flat = (v: Json): string => {
  if (Array.isArray(v)) return v.length ? `[${v.map(flat).join(', ')}]` : '[]';
  if (typeof v === 'object' && v !== null)
    return `{ ${Object.entries(v).map(([k, x]) => `${JSON.stringify(k)}: ${flat(x)}`).join(', ')} }`;
  return JSON.stringify(v);
};
/** JSON with short lists and tables kept on one line, as people write it. */
export function json(v: Json, indent = ''): string {
  const one = flat(v);
  if (indent && one.length + indent.length <= 78) return one;
  const deeper = `${indent}  `;
  if (Array.isArray(v)) return `[\n${v.map((x) => deeper + json(x, deeper)).join(',\n')}\n${indent}]`;
  if (typeof v === 'object' && v !== null)
    return `{\n${Object.entries(v).map(([k, x]) => `${deeper}${JSON.stringify(k)}: ${json(x, deeper)}`).join(',\n')}\n${indent}}`;
  return one;
}

/** The lines of Lua that read a record, with a number of its own when it has one. */
export function luaRead(e: Entry, note: string): string {
  const decl = kindDecl(e.kind);
  const f = decl.fields.find((x) => (x.type === 'integer' || x.type === 'number') && typeof e.rec[x.name] === 'number');
  return [
    `-- ${note}`,
    'utmark.events.on("world.start", function()',
    `    local rec = utmark.content.get(${JSON.stringify(e.kind)}, ${JSON.stringify(e.rec.id)})`,
    f ? `    if rec then utmark.log.info(${JSON.stringify(`${f.name}: `)} .. rec.${f.name}) end` : `    if rec then utmark.log.info(${JSON.stringify(`${e.rec.id} is loaded`)}) end`,
    'end)',
  ].join('\n');
}

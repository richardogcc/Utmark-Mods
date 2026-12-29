// JSON as a person would write it: short things on one line, long ones opened.
import type { Json } from './check/types.ts';

const WIDE = 96;
function flat(v: Json): string {
  if (Array.isArray(v)) return v.length ? `[${v.map(flat).join(', ')}]` : '[]';
  if (typeof v === 'object' && v !== null) {
    const all = Object.entries(v).map(([k, x]) => `${JSON.stringify(k)}: ${flat(x)}`);
    return all.length ? `{ ${all.join(', ')} }` : '{}';
  }
  return JSON.stringify(v);
}
function write(v: Json, pad: string, before: number, open: boolean): string {
  const line = flat(v);
  if (typeof v !== 'object' || v === null || line === '{}' || line === '[]' || (!open && pad.length + before + line.length <= WIDE)) return line;
  const inside = `${pad}  `;
  const rows = Array.isArray(v) ? v.map((x) => inside + write(x, inside, 0, false)) : Object.entries(v).map(([k, x]) => `${inside}${JSON.stringify(k)}: ${write(x, inside, k.length + 4, false)}`);
  return Array.isArray(v) ? `[\n${rows.join(',\n')}\n${pad}]` : `{\n${rows.join(',\n')}\n${pad}}`;
}
/** The outermost object is always opened. */
export const pretty = (v: Json): string => `${write(v, '', 0, true)}\n`;

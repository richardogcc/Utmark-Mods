// Who names whom: every id inside every record, resolved to the record it means and indexed both ways.
import { type Entry, type Json, allEntries, isTable, withId } from './data.ts';

export interface Link {
  from: Entry;
  to: Entry;
  /** Where the id stands, as `inputs[].item`. */
  path: string;
  /** How many, when the id stands beside a count. */
  count?: number;
}

function resolve(from: Entry, path: string, id: string): Entry | undefined {
  const found = withId(id).filter((e) => e !== from);
  if (found.length < 2) return found[0];
  const last = path.replace(/\[\]/g, '').split('.').pop();
  const wanted = last === 'recipe' ? 'core:recipe' : 'core:item';
  return found.find((e) => e.kind === wanted) ?? found[0];
}

const out = new Map<Entry, Link[]>();
const into = new Map<Entry, Link[]>();
function add(link: Link): void {
  const seen = out.get(link.from) ?? [];
  if (seen.some((l) => l.to === link.to && l.path === link.path)) return;
  out.set(link.from, [...seen, link]);
  into.set(link.to, [...(into.get(link.to) ?? []), link]);
}
function walk(from: Entry, path: string, v: Json, beside?: Json): void {
  if (Array.isArray(v)) for (const x of v) walk(from, `${path}[]`, x);
  else if (isTable(v))
    for (const [k, x] of Object.entries(v)) {
      const to = k.includes(':') ? resolve(from, path, k) : undefined;
      if (to) add({ from, to, path });
      walk(from, path ? `${path}.${k}` : k, x, v.count);
    }
  else if (typeof v === 'string' && v.includes(':')) {
    const to = resolve(from, path, v);
    if (to) add({ from, to, path, count: typeof beside === 'number' ? beside : undefined });
  }
}
for (const e of allEntries())
  for (const [k, v] of Object.entries(e.rec)) if (k !== 'id' && k !== 'name' && k !== 'title') walk(e, k, v);

export const linksFrom = (e: Entry): Link[] => out.get(e) ?? [];
export const linksTo = (e: Entry): Link[] => into.get(e) ?? [];
export const allLinks = (): Link[] => [...out.values()].flat();

/** Records of a kind that name this one, optionally only at some paths. */
export const usedBy = (e: Entry, kind: string, ...paths: string[]): Link[] =>
  linksTo(e).filter((l) => l.from.kind === kind && (!paths.length || paths.some((p) => l.path.startsWith(p))));

export interface Amount {
  item: string;
  count: number;
}
export const amounts = (v: Json | undefined): Amount[] =>
  Array.isArray(v)
    ? v.filter(isTable).map((x) => ({ item: String(x.item), count: typeof x.count === 'number' ? x.count : 1 }))
    : [];

// What changed between two documented versions, worked out from their snapshots and never written by hand.
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { type Fields, type Json, type Rec, meta, read } from './data.ts';

interface Snapshot {
  game: string;
  kinds?: { id: string; fields: { name: string }[] }[] | null;
  records: Record<string, Rec[]>;
}
export interface FieldChange {
  field: string;
  before: Json | undefined;
  after: Json | undefined;
}
export interface KindChange {
  kind: string;
  added: string[];
  removed: string[];
  changed: { id: string; fields: FieldChange[] }[];
}
export interface Step {
  from: string;
  to: string;
  kinds: KindChange[];
}

const order = (v: string): number[] => (v.match(/\d+/g) ?? []).map(Number);
export const byVersion = (a: string, b: string): number => {
  const [x, y] = [order(a), order(b)];
  for (let i = 0; i < Math.max(x.length, y.length); i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) - (y[i] ?? 0);
  return 0;
};
export const documented: string[] = readdirSync(join(process.cwd(), 'src', 'data', 'snapshots'))
  .map((f) => f.replace(/\.json$/, ''))
  .sort(byVersion);
if (!documented.includes(meta.game)) throw new Error(`there is no snapshot of ${meta.game}`);
export const snapshot = (version: string): Snapshot => read<Snapshot>(`snapshots/${version}.json`);

const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);

export function compareRecords(kind: string, before: Rec[], after: Rec[]): KindChange {
  const old = new Map(before.map((r) => [r.id, r]));
  const now = new Map(after.map((r) => [r.id, r]));
  const changed: KindChange['changed'] = [];
  for (const [id, r] of now) {
    const o = old.get(id) as Fields | undefined;
    if (!o || same(o, r)) continue;
    const names = [...new Set([...Object.keys(o), ...Object.keys(r)])].sort();
    changed.push({ id, fields: names.filter((f) => !same(o[f], r[f])).map((f) => ({ field: f, before: o[f], after: r[f] })) });
  }
  return { kind, added: [...now.keys()].filter((id) => !old.has(id)), removed: [...old.keys()].filter((id) => !now.has(id)), changed };
}

export function between(from: string, to: string): Step {
  const [a, b] = [snapshot(from), snapshot(to)];
  const names = [...new Set([...Object.keys(a.records), ...Object.keys(b.records)])].sort();
  const kinds = names.map((k) => compareRecords(k, a.records[k] ?? [], b.records[k] ?? []));
  return { from, to, kinds: kinds.filter((k) => k.added.length + k.removed.length + k.changed.length > 0) };
}
/** Every step from one documented version to the next, the newest first. */
export const steps = (): Step[] =>
  documented
    .slice(1)
    .map((to, i) => between(documented[i] as string, to))
    .reverse();

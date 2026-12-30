// Where the sectors of a wheel are, with the game's own sums: angles in degrees, 0 up and clockwise; distances in dp
// from the centre. The first ring takes `per_ring` sectors and a second ring the rest of the page.
import { band } from './gauge.ts';

export interface Slice {
  from: number;
  sweep: number;
  inner: number;
  outer: number;
}
export interface Rings {
  inner: number;
  outer: number;
  gap: number;
  turn: number;
  /** Sectors of each ring, from the hub outwards. */
  counts: number[];
}
export function slices(r: Rings): Slice[] {
  const used = r.counts.filter((c) => c > 0).length;
  if (!used) return [];
  const wide = (r.outer - r.inner) / used;
  const out: Slice[] = [];
  let from = r.inner;
  for (const count of r.counts) {
    if (count <= 0) continue;
    const each = 360 / count;
    const gap = count > 1 ? r.gap : 0;
    for (let i = 0; i < count; i++) out.push({ from: r.turn + each * i - 0.5 * (each - gap), sweep: each - gap, inner: from, outer: from + wide });
    from += wide;
  }
  return out;
}
/** Where the picture of a slice goes. */
export function middle(s: Slice): { x: number; y: number } {
  const a = ((s.from + 0.5 * s.sweep) * Math.PI) / 180;
  const r = 0.5 * (s.inner + s.outer);
  return { x: r * Math.sin(a), y: -r * Math.cos(a) };
}
/** The room across a slice at that place: whether a name fits. */
export function chord(s: Slice): number {
  const r = 0.5 * (s.inner + s.outer);
  return s.sweep >= 180 ? 2 * r : 2 * r * Math.sin((0.5 * s.sweep * Math.PI) / 180);
}
export const slicePath = (s: Slice): string => band(0, 0, s.outer, s.outer - s.inner, s.from, s.sweep);

/** The pages a list of sectors makes: what does not fit in the rings goes on to another page. */
export function pagesOf<T>(sectors: T[], perRing: number, rings: number): T[][] {
  const room = Math.max(perRing * rings, 1);
  const out: T[][] = [];
  for (let i = 0; i < sectors.length; i += room) out.push(sectors.slice(i, i + room));
  return out.length ? out : [[]];
}
/** The sectors of each ring of one page. */
export const counts = (onPage: number, perRing: number): number[] => [Math.min(onPage, perRing), Math.max(onPage - perRing, 0)];

// Which fish takes the hook: the same sum that the game does, so that the fishing guide can say it before the cast.
export type Period = 'dawn' | 'day' | 'dusk' | 'night';
/** The hours at which each part of the day begins, for the fish. */
export const HOURS: readonly (readonly [Period, from: number, to: number])[] = [
  ['dawn', 4, 8],
  ['day', 8, 18],
  ['dusk', 18, 22],
  ['night', 22, 4],
];
export interface Species {
  id: string;
  active: string;
  /** How common it is in each water. */
  weight: Record<string, number>;
  min: number;
  /** Zero when no water is too deep for it. */
  max: number;
  seasons: Record<string, number>;
}
export const atItsHour = (active: string, p: Period): boolean => (active === 'dawn_dusk' ? p === 'dawn' || p === 'dusk' : active === p);
export interface Cast {
  water: string;
  depth: number;
  period: Period;
  season: string;
  /** What the bait does for each species, in per cent; without bait, all the same. */
  favours?: Record<string, number>;
}
/** The share of the bites of each species, from 0 to 1, the likeliest first. Those that do not live there are left out. */
export function bites(all: Species[], c: Cast): { id: string; share: number }[] {
  const lives = (f: Species): number => (c.depth < f.min || (f.max > 0 && c.depth > f.max) ? 0 : (f.weight[c.water] ?? 0));
  const rows = all.map((f) => ({ f, w: Math.trunc((lives(f) * (f.seasons[c.season] ?? 100)) / 100) }));
  // Where the season would leave no fish at all, the season does not count.
  const any = rows.some((r) => r.w > 0);
  const sums = rows.map(({ f, w }) => {
    const liked = Math.trunc(((any ? w : lives(f)) * (c.favours?.[f.id] ?? 100)) / 100);
    return { id: f.id, w: atItsHour(f.active, c.period) ? liked * 2 : liked };
  });
  const total = sums.reduce((s, x) => s + x.w, 0);
  return sums.filter((x) => x.w > 0).map((x) => ({ id: x.id, share: x.w / total })).toSorted((a, b) => b.share - a.share);
}

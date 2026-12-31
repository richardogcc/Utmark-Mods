// Shared by the static field guide and the editor. Only declared base crops
// belong here. Tool drops, bonuses and the state of a saved plant stay in game.
import type { Fields } from './check/types.ts';

export const handPicked = (r: Fields) => r.kind !== 'tree' && !r.strike_work;
export const standing = (r: Fields, season: string) => !Array.isArray(r.stands_in) || !r.stands_in.length || r.stands_in.includes(season);

export function multiplier(r: Fields, item: string, season: string): number | undefined {
  const times = r.season_times as Record<string, Record<string, number>> | undefined;
  return times?.[item]?.[season];
}

/** Repeated ids in flora are units. Other kinds use the separate item/count format. */
export function yieldCounts(r: Fields) {
  const counts = new Map<string, number>();
  if (Array.isArray(r.yields)) for (const id of r.yields) {
    if (typeof id === 'string') counts.set(id, (counts.get(id) ?? 0) + 1);
  }
  return counts;
}

export function seasonalCrop(r: Fields, season: string, goods: Map<string, number>) {
  const present = standing(r, season);
  const crop = !present || !handPicked(r) ? [] : [...goods].flatMap(([id, count]) => {
    const units = count * (multiplier(r, id, season) ?? 1);
    return units > 0 ? [{ id, units }] : [];
  });
  return { present, crop };
}

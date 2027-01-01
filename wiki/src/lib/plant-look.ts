import type { Fields, KindRule } from './check/types.ts';

export const pigment = (name: string) => /^(?:stem_colour|(?:leaf|fruit)_colour(?:_2)?|autumn_colour|flower_colour|flower_centre|unripe_colour)$/.test(name);
export const rgb = (v: unknown): v is string => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);

export function withLookDefaults(kind: KindRule, rec: Fields): Fields {
  const look = { ...rec };
  for (const f of kind.fields) if (look[f.name] === undefined && f.default !== undefined) look[f.name] = f.default;
  return look;
}

// The species knows whether it holds a standing crop. A look alone
// can only offer the fruit calendar of an unpicked decorative plant.
export function seasonalLook(look: Fields, season: string, crop?: boolean) {
  const inSeason = (key: string) => {
    const ids = look[key];
    return Array.isArray(ids) && ids.includes(season);
  };
  const fruit = look.fruit !== 'none';
  const adorned = fruit && (crop ?? inSeason('fruit_in'));
  const bloom = !adorned && look.flower !== 'none' && inSeason('flower_in');
  const green = fruit && !adorned && !bloom && inSeason('unripe_in');
  const foliage = inSeason('winter_in') ? look.winter
    : look.autumn_colour && inSeason('autumn_in') ? 'autumn' : 'evergreen';
  return { adorned, bloom, green, foliage };
}

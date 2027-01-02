import { readFileSync } from 'node:fs';
import { meaning } from './sky-notes.ts';
import { original, print } from './playground/sky.ts';
import type { Fields, Lang } from './data.ts';

interface Rule {
  type?: string;
  properties?: Record<string, Rule>;
  additionalProperties?: Rule | false;
  items?: Rule;
  enum?: string[];
  const?: number;
  minimum?: number;
  maximum?: number;
  minItems?: number;
  maxItems?: number;
  maxProperties?: number;
  maxLength?: number;
}

export const schema: Rule = JSON.parse(readFileSync('../sdk/lua/schemas/sky.schema.json', 'utf8'));
const layers: Record<string, number> = {
  root: 61, sun: 61, moon: 61, red_moon: 61, stars: 63, milky_way: 63, constellations: 63,
  aurora: 63, aurora_seasons: 63, solar_eclipse: 64, lunar_eclipse: 64, comet: 64, omens: 64,
  bodies: 65, body_adjustments: 68, profiles: 66, sources: 67, texture_sources: 67, atmosphere: 67, atmosphere_layers: 67,
};

function since(group: string, key: string) {
  const first = layers[group];
  if (!first) throw Error('Missing sky reader version for ' + group);
  if (group === 'root' || first > 61) return first;
  return ['size_multiplier', 'horizon_multiplier', 'brightness', 'halo_multiplier'].includes(key) ? 61 : 62;
}

function shape(r: Rule, lang: Lang): string {
  if (r.enum) return r.enum.join(' / ');
  if (r.const !== undefined) return 'integer · ' + r.const;
  const type = r.type ?? '';
  const names: Record<string, string> = { number: 'número', integer: 'entero', array: 'lista', object: 'objeto', string: 'texto' };
  const label = lang === 'es' ? names[type] : type;
  if (r.minimum !== undefined) return label + ' · ' + r.minimum + ' – ' + r.maximum;
  if (r.maxItems) return label + ' · ' + (r.minItems ?? 0) + ' – ' + r.maxItems;
  return r.maxLength ? label + ' ≤ ' + r.maxLength : label!;
}

export function groups(lang: Lang) {
  const top = schema.properties!;
  const root = Object.fromEntries(Object.entries(top).filter(([, rule]) => !rule.items && !rule.properties && !rule.additionalProperties));
  const names = Object.keys(top).filter(k => !(k in root));
  return ['root', ...names].map(id => {
    const rule = id === 'root' ? { properties: root } : top[id]!;
    const object = rule.items || rule.additionalProperties || rule;
    const fields = Object.entries(object.properties!);
    if (id === 'atmosphere_layers') {
      for (const [k,v] of Object.entries(object.properties!.when!.properties!)) fields.push(['when.' + k, v]);
    }
    const rows = fields.map(([key, r]) => {
      const field = id === 'profiles' ? ['—', 'Numeric overrides for this layer', 'Cambios numéricos de esta capa'] as const
        : meaning(id === 'body_adjustments' ? 'bodies' : id, key);
      return { key, shape: shape(r, lang), initial: id === 'body_adjustments' ? (lang === 'es' ? 'Heredado' : 'Inherited') : field[0], note: field[lang === 'es' ? 2 : 1], since: since(id, key) };
    });
    return { id, rows, limit: rule.maxItems ?? rule.maxProperties, since: since(id, 'brightness') };
  });
}

// Copyable, complete documents. The adjacent published SDK checks these in tests.
const star = { id: 'my_sky:oar', name: { en: 'Oar', es: 'Remo' }, stars: [[330, 42, 1.3], [346, 56, 1.5]] };
const ice = { id: 'my_sky:ice', type: 'moon', name: { en: 'Ice', es: 'Hielo' } };
const eclipse = { peak_day: 5, peak_hour: 18 };
const examples: Record<string, Fields> = {
  root: {}, moon: { size_multiplier: 2 }, sun: { size_multiplier: 3, tint_b: .6 },
  red_moon: { size_multiplier: 12, tint_g: .35 }, stars: { density: 1.2, twinkle: .08 },
  milky_way: { intensity: .6, width_deg: 15 }, constellations: star,
  aurora: { body_hue_deg: 160, intensity: 1.2 }, aurora_seasons: { 'core:season.vetr': { curtains: 3 } },
  solar_eclipse: eclipse, lunar_eclipse: { ...eclipse, peak_hour: 22 },
  comet: { peak_day: 20, nights: 3 }, omens: { shower_chance: .25, meteor_tail: 1.5 },
  sources: { sun: 'core:original', aurora: 'core:original' },
  texture_sources: { moon: 'core:original' },
  atmosphere: { minute: 1080, horizon_r: 1.4, horizon_b: .6, haze_mix: .5 },
  atmosphere_layers: { when: { weather: 'fog', biome: 'ocean' }, keys: [{ minute: 300, fog_r: .75, fog_b: 1.2 }] },
  body_adjustments: { 'my_sky:ice': { radius_deg: 4, tilt_deg: 20 } },
  bodies: ice, profiles: { 'my_sky:dusk': { sun: { tint_b: .7 } } },
};
export function sample(group: string): string {
  const value = examples[group];
  if (!value) throw Error('Missing example for ' + group);
  if (group === 'root') return print(original());
  if (group === 'body_adjustments') return print({ ...original(), bodies: [ice], [group]: value });
  return print({ ...original(), [group]: schema.properties![group]?.items ? [value] : value });
}

export const complete = print({
  ...original(), moon: { size_multiplier: 10, relief: 1.25 }, sun: examples.sun!,
  stars: examples.stars!, milky_way: examples.milky_way!, aurora: examples.aurora!,
  solar_eclipse: eclipse, omens: examples.omens!,
  atmosphere: [{ minute: 720 }, examples.atmosphere!, { minute: 1260 }],
  constellations: [{ ...star, lines: [[0, 1]] }],
  bodies: [{ ...ice, radius_deg: 2 }, { id: 'my_sky:amber', name: { en: 'Amber', es: 'Ámbar' },
    type: 'ringed', radius_deg: 6, right_ascension_deg: 355, declination_deg: 22,
    ring_opening_deg: 23, ring_extent: 1.8, tint_b: .5 }],
});

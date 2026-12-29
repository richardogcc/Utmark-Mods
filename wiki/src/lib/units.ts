// The game's own units, told as a person would say them. The number of the record is always kept beside it.
import type { Json, Lang } from './data.ts';

const nf = (l: Lang, digits = 2): Intl.NumberFormat =>
  new Intl.NumberFormat(l === 'es' ? 'es-ES' : 'en-GB', { maximumFractionDigits: digits, useGrouping: 'min2' } as Intl.NumberFormatOptions);
export const num = (l: Lang, n: number, digits = 2): string => nf(l, digits).format(n);

export const TICKS = 30;
/** A day of the world lasts 40 minutes of play. */
export const DAY_REAL_S = 2400;

export function seconds(l: Lang, s: number): string {
  if (s < 60) return `${num(l, s, 1)} s`;
  if (s < 3600) {
    const m = Math.floor(s / 60);
    const r = Math.round(s % 60);
    return r ? `${m} min ${r} s` : `${m} min`;
  }
  const h = Math.floor(s / 3600);
  const m = Math.round((s % 3600) / 60);
  return m ? `${h} h ${m} min` : `${h} h`;
}
/** Minutes of the world, and what they take to play. */
export function worldMinutes(l: Lang, m: number): string {
  const days = m / 1440;
  const world =
    days >= 1
      ? l === 'es'
        ? `${num(l, days)} ${days === 1 ? 'día' : 'días'} del mundo`
        : `${num(l, days)} world ${days === 1 ? 'day' : 'days'}`
      : l === 'es'
        ? `${num(l, m / 60)} h del mundo`
        : `${num(l, m / 60)} world h`;
  const real = seconds(l, (m * DAY_REAL_S) / 1440);
  return l === 'es' ? `${world}, ${real} de juego` : `${world}, ${real} of play`;
}

// Vital points are kept in thousandths and the names of these fields do not tell it.
const POINTS: Record<string, string[]> = {
  food: ['satiety', 'health', 'hydration'],
  vessel: ['sip'],
  water: ['gulp'],
  weapon: ['damage', 'stamina'],
  tool: ['stamina'],
  bow: ['damage_min', 'damage_max', 'stamina'],
  rod: ['cast_stamina', 'fight_stamina_per_kg'],
  effect: ['health_regen', 'stamina_max'],
  fauna: ['health', 'bite_damage', 'slam_damage'],
  wilds: ['fist_damage', 'fist_stamina'],
};

/** Whole numbers that only mean yes or no. */
const FLAGS = new Set(['fauna.quarry', 'piece.tent', 'piece.carved', 'weapon.iron']);

/** The human reading of a value, or nothing when the number already says it. */
export function human(l: Lang, kind: string, field: string, v: Json | undefined): string | undefined {
  if (typeof v !== 'number' || (v === 0 && /(_ticks|^ticks|_ms|minutes|_hours|_days|_s|^seconds)$/.test(field))) return undefined;
  const k = kind.replace('core:', '');
  if (FLAGS.has(`${k}.${field}`)) return v ? (l === 'es' ? 'Sí' : 'Yes') : 'No';
  const ends = (s: string): boolean => field.endsWith(s);
  const plain = !/_(milli|mc|mm|mms|ticks|g|pct|ms|per_km)$/.test(field);
  if (POINTS[k]?.includes(field) || (k === 'vitals' && plain))
    return l === 'es' ? `${num(l, v / 1000, 3)} puntos` : `${num(l, v / 1000, 3)} points`;
  if (field === 'grams_min' || field === 'grams_max') return v >= 1000 ? `${num(l, v / 1000)} kg` : `${num(l, v)} g`;
  if (ends('_ticks') || field === 'ticks') return seconds(l, v / TICKS);
  if (ends('_mms2')) return `${num(l, v / 1000)} m/s²`;
  if (ends('_mms')) return `${num(l, v / 1000)} m/s`;
  if (ends('_mm')) return `${num(l, v / 1000)} m`;
  if (ends('_cm')) return `${num(l, v / 100)} m`;
  if (ends('_dm')) return `${num(l, v / 10)} m`;
  if (ends('_mc')) return `${num(l, v / 1000)} °C`;
  if (ends('_g')) return v >= 1000 ? `${num(l, v / 1000)} kg` : `${num(l, v)} g`;
  if (ends('_pct')) return `${num(l, v)} %`;
  if (ends('_milli') || ends('_permille')) return `${num(l, v / 10)} %`;
  if (ends('_dps')) return `${num(l, v)}°/s`;
  if (ends('_deg')) return `${num(l, v)}°`;
  if (ends('_deg_s')) return `${num(l, v)}°/s`;
  if (ends('_ms')) return seconds(l, v / 1000);
  if (field === 'minutes' || ends('_minutes')) return worldMinutes(l, v);
  if (field === 'seconds' || ends('_s')) return seconds(l, v);
  if (ends('_hours')) return worldMinutes(l, v * 60);
  if (ends('_days')) return worldMinutes(l, v * 1440);
  if (ends('_m')) return `${num(l, v)} m`;
  return undefined;
}

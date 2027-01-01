// The facts of a thing that matter to whoever plays: a few, with plain labels and plain units. The values are those of the
// reference; what only serves whoever writes mods (tags, categories, the names of shapes) stays there.
import { facets } from '../context.ts';
import { type Entry, type Lang, entries, valueText, withId } from '../data.ts';
import { drawn, facts } from '../facts.ts';
import { pick } from '../ui.ts';
import { DAY_REAL_S, TICKS, human, num, seconds } from '../units.ts';
import { bedScenery, fieldKind } from './plant-kind.ts';
import { title } from './words.ts';

export interface Row {
  /** The field that the row comes from. */
  field?: string;
  label: string;
  text: string;
  /** The number behind it, to compare one thing with another. */
  n?: number;
  /** What the value names, when it has a page. */
  to?: Entry;
}
const SHOWN: Record<string, readonly string[]> = {
  item: ['weight_g', 'stack_max', 'durability', 'fresh_hours'],
  weapon: ['damage', 'reach_mm', 'cooldown_ticks', 'stamina', 'sweep_deg', 'guard_milli'],
  bow: ['damage_max', 'draw_ticks', 'stamina'],
  tool: ['swing_ticks', 'stamina', 'reach_mm'],
  food: ['satiety', 'hydration', 'health', 'effect'],
  wearable: ['slot', 'insulation_mc', 'wet_insulation_pct', 'protection_pct', 'burden_g', 'footing_pct'],
  vessel: ['sips', 'sip'],
  rod: ['max_cast_mm', 'cast_stamina', 'snap_wear'],
  bait: ['speed_milli', 'favours'],
  piece: ['size_x_mm', 'size_z_mm', 'size_y_mm', 'refund_milli', 'storage_slots', 'comfort'],
  dish: ['utensil', 'seconds', 'burn_s', 'water'],
  producer: ['piece', 'minutes', 'capacity', 'water'],
  recipe: ['station', 'ticks', 'stand_in'],
  flora: ['kind', 'height_mm', 'strike_tools', 'regrow_days', 'alt_max_cm'],
  fauna: ['behaviour', 'health', 'bite_damage', 'run_mms', 'sight_mm', 'group_max'],
  livestock: ['product', 'product_days', 'tame_feeds', 'breed_days', 'grow_days'],
  fish: ['active', 'waters', 'grams_min', 'grams_max', 'min_depth_mm', 'max_depth_mm'],
  region: ['biome', 'air_mc', 'wind_milli', 'damp_milli', 'mist_milli', 'squall', 'find_item'],
  profession: ['yard', 'deals', 'mends'],
  effect: ['duration_s', 'stacking', 'health_regen', 'stamina_max', 'stamina_regen_milli', 'satiety_drain_milli', 'warmth_mc', 'land_find_milli'],
};
/** A label that says it better here than in the reference. */
const LABEL: Record<string, readonly [string, string]> = {
  'item.durability': ['Lasts', 'Aguanta'],
  'item.stack_max': ['In one slot', 'En un hueco'],
  'weapon.stamina': ['Breath of each blow', 'Aliento de cada golpe'],
  'tool.stamina': ['Breath of each blow', 'Aliento de cada golpe'],
  'bow.stamina': ['Breath of each shot', 'Aliento de cada disparo'],
  'bow.damage_max': ['Damage at full strength', 'Daño a plena fuerza'],
  'bow.draw_ticks': ['Takes to draw or aim', 'Tarda en tensar o apuntar'],
  'rod.cast_stamina': ['Breath of a cast', 'Aliento de un lance'],
  'food.satiety': ['Fills', 'Llena'],
  'food.hydration': ['Quenches', 'Quita la sed'],
  'food.health': ['Heals', 'Cura'],
  'piece.refund_milli': ['You get back', 'Recuperas'],
  'region.air_mc': ['Air, against the usual', 'Aire, frente a lo normal'],
  'region.wind_milli': ['Wind, against the usual', 'Viento, frente a lo normal'],
  'region.damp_milli': ['Damp, against the usual', 'Humedad, frente a lo normal'],
  'region.mist_milli': ['Mist, against the usual', 'Niebla, frente a lo normal'],
  'fauna.behaviour': ['When it sees you, it', 'Al verte'],
  'fauna.group_max': ['Together, at most', 'Juntos, como mucho'],
  'fauna.bite_damage': ['Its blow takes', 'Su golpe quita'],
  'bait.speed_milli': ['Fish bite', 'Los peces pican'],
  'fish.active': ['It bites', 'Pica'],
  'fish.waters': ['In', 'Vive en'],
  'fish.min_depth_mm': ['Water at least this deep', 'Fondo mínimo'],
  'fish.max_depth_mm': ['And at most', 'Fondo máximo'],
  'fish.grams_min': ['The smallest', 'El más pequeño'],
  'fish.grams_max': ['The largest', 'El más grande'],
  'flora.alt_max_cm': ['Maximum elevation', 'Altitud máxima'],
  'flora.kind': ['It is', 'Es'],
  'profession.mends': ['Mends things of', 'Repara cosas de'],
  'dish.water': ['Water', 'Agua'],
  'effect.stamina_max': ['Most breath', 'Aliento máximo'],
  'effect.stamina_regen_milli': ['Getting your breath back', 'Recuperar el aliento'],
  'effect.satiety_drain_milli': ['Hunger', 'Hambre'],
  'effect.warmth_mc': ['Warmth', 'Calor'],
  'effect.land_find_milli': ['Finds of each land', 'Hallazgos de cada tierra'],
  'producer.piece': ['Made in', 'Se hace en'],
};
const MADE_NEAR = new Set(['core:piece', 'core:item', 'core:effect', 'core:region', 'core:fish', 'core:fauna', 'core:profession', 'core:flora']);
const signed = (l: Lang, v: number, unit: string): string => `${v > 0 ? '+' : v < 0 ? '−' : ''}${num(l, Math.abs(v))} ${unit}`;

function value(l: Lang, k: string, field: string, v: unknown, e: Entry): string | undefined {
  const p = (en: string, es: string): string => pick(l, en, es);
  const n = typeof v === 'number' ? v : 0;
  switch (`${k}.${field}`) {
    case 'item.durability':
      return p(`${num(l, n)} uses`, `${num(l, n)} usos`);
    case 'item.fresh_hours': {
      const days = n / 24;
      return `${days >= 1 ? p(`${num(l, days, 1)} world ${days === 1 ? 'day' : 'days'}`, `${num(l, days, 1)} ${days === 1 ? 'día' : 'días'} del mundo`) : p(`${num(l, n)} world hours`, `${num(l, n)} horas del mundo`)} (${seconds(l, (n * DAY_REAL_S) / 24)})`;
    }
    case 'bait.speed_milli':
      return n === 1000 ? p('at the usual pace', 'al ritmo de siempre') : p(`${num(l, n / 1000)} times as fast`, `${num(l, n / 1000)} veces más deprisa`);
    case 'region.air_mc':
    case 'effect.warmth_mc':
    case 'wearable.insulation_mc':
      return signed(l, n / 1000, '°C');
    case 'region.wind_milli':
    case 'region.damp_milli':
    case 'region.mist_milli':
    case 'effect.stamina_regen_milli':
    case 'effect.satiety_drain_milli':
    case 'effect.land_find_milli':
      return n === 1000 ? undefined : signed(l, (n - 1000) / 10, '%');
    case 'effect.health_regen':
      return p(`${signed(l, (n / 1000) * 60, 'points a minute')}`, `${signed(l, (n / 1000) * 60, 'puntos por minuto')}`);
    case 'effect.stamina_max':
      return signed(l, n / 1000, p('points', 'puntos'));
    case 'tool.swing_ticks':
    case 'weapon.cooldown_ticks':
      return p(`${num(l, n / TICKS, 1)} s`, `${num(l, n / TICKS, 1)} s`);
    case 'rod.snap_wear':
      return p(`${num(l, n)} uses`, `${num(l, n)} usos`);
    case 'livestock.product_days':
    case 'livestock.breed_days':
    case 'livestock.grow_days':
    case 'flora.regrow_days':
      return p(`${num(l, n)} world ${n === 1 ? 'day' : 'days'}`, `${num(l, n)} ${n === 1 ? 'día' : 'días'} del mundo`);
    case 'producer.water':
    case 'dish.water':
      return p(`${num(l, n)} ${n === 1 ? 'sip' : 'sips'}`, `${num(l, n)} ${n === 1 ? 'trago' : 'tragos'}`);
    case 'livestock.tame_feeds':
      return p(`${num(l, n)} times`, `${num(l, n)} veces`);
    case 'fauna.group_max':
      return n > 1 ? num(l, n) : undefined;
    default:
      return typeof v === 'number' ? (human(l, e.kind, field, v) ?? num(l, v)) : undefined;
  }
}
const BEAST: Record<string, readonly [string, string]> = { prey: ['runs away', 'huye'], predator: ['attacks', 'ataca'] };
const word = (l: Lang, s: string): string => BEAST[s]?.[l === 'es' ? 1 : 0] ?? valueText[s]?.[l] ?? s;

export function ledger(l: Lang, e: Entry): Row[] {
  const k = e.kind.slice(5);
  const keep = SHOWN[k] ?? [];
  const out: Row[] = [];
  const all = facts(l, e);
  for (const field of keep) {
    const f = all.find((x) => x.field.name === field);
    if (!f) continue;
    // A boar runs, and yet it charges whoever comes too close.
    if (field === 'behaviour' && e.rec.charge_mm) {
      out.push({ field, label: pick(l, 'When it sees you, it', 'Al verte'), text: pick(l, 'runs away, or charges if you come too close', 'huye, o embiste si te acercas demasiado') });
      continue;
    }
    if (k === 'item' && field === 'durability' && ((e.rec.tags as string[]) ?? []).includes('heat_stone')) continue;
    // Seabed sites use water depth. The raw pack limit is not a land elevation.
    if (field === 'alt_max_cm' && bedScenery(e)) continue;
    if (field === 'strike_tools' && !e.rec.strike_work) continue;
    const say = LABEL[`${k}.${field}`];
    const label = say ? say[l === 'es' ? 1 : 0] : f.label;
    if (k === 'flora' && field === 'kind') {
      out.push({ field, label, text: word(l, fieldKind(e)) });
      continue;
    }
    if (typeof f.value === 'number' || typeof f.value === 'boolean') {
      const text = typeof f.value === 'boolean' ? pick(l, 'Yes', 'Sí') : value(l, k, field, f.value, e);
      if (text) out.push({ field, label, text, ...(typeof f.value === 'number' && { n: f.value }) });
      continue;
    }
    if (f.value && !Array.isArray(f.value) && typeof f.value === 'object') {
      out.push({ field, label, text: drawn(l, f.value) });
      continue;
    }
    const list = (Array.isArray(f.value) ? f.value : [f.value]).filter((x) => typeof x === 'string');
    const only = list.length === 1 ? withId(list[0] as string).find((x) => MADE_NEAR.has(x.kind)) : undefined;
    const text = list.map((x) => { const r = withId(x)[0]; return r ? title(l, r) : word(l, x); }).join(', ');
    if (text) out.push({ field, label, text, ...(only && { to: only }) });
  }
  if (k === 'festival') out.push({ label: pick(l, 'It lasts', 'Dura'), text: pick(l, `from day ${e.rec.from_day}, ${moment(l, e.rec.from)}, to day ${e.rec.to_day}, ${moment(l, e.rec.to)}`, `del día ${e.rec.from_day}, ${moment(l, e.rec.from)}, al día ${e.rec.to_day}, ${moment(l, e.rec.to)}`) });
  if (k === 'profession') out.splice(1, 0, { label: pick(l, 'At work', 'Atiende'), text: pick(l, `from ${e.rec.from}:00 to ${e.rec.to}:00`, `de ${e.rec.from}:00 a ${e.rec.to}:00`) });
  return out;
}
const MOMENTS: Record<string, readonly [string, string]> = { sunrise: ['at sunrise', 'al salir el sol'], sunset: ['at sunset', 'al ponerse el sol'], '24:00': ['at midnight', 'a medianoche'], '12:00': ['at midday', 'a mediodía'] };
const moment = (l: Lang, v: unknown): string => MOMENTS[String(v)]?.[l === 'es' ? 1 : 0] ?? pick(l, `at ${v}`, `a las ${v}`);
export interface Sheet {
  title: string;
  rows: Row[];
}
const AS: Record<string, readonly [string, string]> = {
  tool: ['As a tool', 'Como herramienta'],
  weapon: ['As a weapon', 'Como arma'],
  bow: ['When you shoot or throw it', 'Al disparar o lanzarla'],
  food: ['When you eat or drink it', 'Al comerlo o beberlo'],
  wearable: ['When you wear it', 'Al llevarlo puesto'],
  vessel: ['Filled with water', 'Lleno de agua'],
  rod: ['On the water', 'En el agua'],
  bait: ['On the hook', 'En el anzuelo'],
};
/** What the thing is besides a thing in the bag: a tool, a weapon, a meal… */
export const sheets = (l: Lang, e: Entry): Sheet[] =>
  facets(e).flatMap((f) => {
    const as = AS[f.kind.slice(5)];
    const rows = as ? ledger(l, f) : [];
    return as && rows.length ? [{ title: as[l === 'es' ? 1 : 0], rows }] : [];
  });
export const isIron = (e: Entry): boolean => ((e.rec.tags as string[] | undefined) ?? []).includes('iron');
export const livestockOf = (beast: Entry): Entry | undefined => entries('core:livestock').find((x) => x.rec.species === beast.rec.id);

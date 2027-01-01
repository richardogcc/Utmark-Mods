// The public flora schema gives each field's limits and defaults. These rules relate fields.
import { type Fields, type Json, type KindRule, isId, isTable } from './types.ts';
import type { No } from './records.ts';

const ground = new Set(['stone', 'dirt', 'grass', 'sand', 'gravel', 'snow', 'cliff_rock']);
const biomes = new Set(['ocean', 'coastal_plains', 'temperate_forest', 'boreal_forest', 'wetland_valley', 'alpine_tundra', 'snowy_peaks', 'archipelago_coast']);
const hosts = new Set(['tree', 'shrub', 'rock', 'driftwood']);

export function floraNumbers(kind: KindRule, rec: Fields) {
  return (key: string): number => {
    const v = rec[key] === undefined ? kind.fields.find((f) => f.name === key)?.default : rec[key];
    return typeof v === 'number' ? v : NaN;
  };
}

function times(rec: Fields, visit: (item: string, seasons: Json, path: string) => void): void {
  if (isTable(rec.season_times)) {
    for (const [item, seasons] of Object.entries(rec.season_times)) visit(item, seasons, 'season_times/' + item);
  }
}

export function checkFlora(kind: KindRule, rec: Fields, no: No): void {
  const n = floraNumbers(kind, rec);
  const pair = (lo: string, hi: string) => {
    if (n(lo) > n(hi)) no(lo, 'must not exceed ' + hi, 'no puede superar ' + hi);
  };
  pair('alt_min_cm', 'alt_max_cm');
  pair('colony_size_min', 'colony_size_max');
  for (const k of ['slope', 'moisture', 'scale', 'canopy', 'exposure', 'warmth', 'damp']) pair(k + '_min_milli', k + '_max_milli');
  if (n('canopy_start_mm') > 0 && n('canopy_start_mm') >= n('height_mm'))
    no('canopy_start_mm', 'the crown must begin below height_mm', 'la copa debe empezar por debajo de height_mm');
  if (rec.kind && rec.kind !== 'tree') {
    for (const key of ['tree_regrowth', 'village_outskirts_keep_milli']) {
      if (rec[key] !== undefined) no(key, 'only trees can set ' + key, 'solo los árboles admiten ' + key);
    }
  }
  if (rec.layer && rec.layer !== 'small') {
    if (rec.overlay === 2) no('overlay', '2 requires layer small', 'el valor 2 requiere la capa small');
    if (n('colony_per_cell_milli') > 0) no('colony_per_cell_milli', 'colonies require layer small', 'las colonias requieren la capa small');
  }
  if (rec.colony_marsh_damp_milli !== undefined &&
      (!(n('colony_per_cell_milli') > 0) || !(n('moisture_min_milli') > 0) || rec.colony_on_host === true))
    no('colony_marsh_damp_milli', 'use positive colony_per_cell_milli and moisture_min_milli without colony_on_host',
      'usa colony_per_cell_milli y moisture_min_milli positivos sin colony_on_host');
  if (rec.colony_on_host === true && (!Array.isArray(rec.colony_near) || !rec.colony_near.length))
    no('colony_near', 'name a host for colony_on_host', 'indica un anfitrión para colony_on_host');
  if (rec.keeps_plant === true && (n('regrow_days') <= 0 || n('strike_work') > 0 || rec.kind === 'tree'))
    no('keeps_plant', 'requires regrow_days above zero and excludes trees and struck deposits', 'requiere regrow_days positivo y excluye árboles y depósitos que se golpean');
  const yields = Array.isArray(rec.yields) ? rec.yields : [];
  if (rec.bonus_rain_milli !== undefined && (!yields.length || !rec.gather_bonus || !(n('gather_bonus_milli') > 0)))
    no('bonus_rain_milli', 'supply yields, gather_bonus and a positive gather_bonus_milli', 'indica yields, gather_bonus y un gather_bonus_milli positivo');
  const reap = [!!rec.reap_tag, !!rec.reap_item, n('reap_count') > 0];
  if (reap.some(Boolean) && !reap.every(Boolean)) no('reap_item', 'set reap_item, reap_tag and reap_count together', 'indica juntos reap_item, reap_tag y reap_count');
  if (Array.isArray(rec.materials) && (!rec.materials.length || rec.materials.some((v) => typeof v === 'string' && !ground.has(v))))
    no('materials', 'choose at least one ground material from ' + [...ground].join(', '), 'elige al menos un suelo entre ' + [...ground].join(', '));
  if (rec.biomes !== undefined) {
    if (!isTable(rec.biomes)) no('biomes', 'use an object of biome weights', 'usa un objeto con los pesos por bioma');
    else for (const [id, weight] of Object.entries(rec.biomes)) {
      if (!biomes.has(id)) no('biomes/' + id, 'unknown biome ' + id, 'bioma desconocido ' + id);
      if (typeof weight !== 'number' || !Number.isInteger(weight) || weight < 0 || weight > 3000)
        no('biomes/' + id, id + ' needs an integer from 0 to 3000', id + ' necesita un entero de 0 a 3000');
    }
  }
  if (rec.season_times !== undefined && !isTable(rec.season_times))
    no('season_times', 'use an object keyed by item id', 'usa un objeto con los identificadores de los objetos recolectados como claves');
  times(rec, (item, seasons, path) => {
    if (!yields.includes(item)) no(path, item + ' is missing from yields', item + ' falta en yields');
    if (!isTable(seasons)) return no(path, 'group multipliers by season for ' + item, 'agrupa los multiplicadores por estación para ' + item);
    for (const [season, v] of Object.entries(seasons)) {
      if (typeof v !== 'number' || !Number.isInteger(v) || v < 0 || v > 4)
        no(path + '/' + season, season + ' needs an integer from 0 to 4', season + ' necesita un entero de 0 a 4');
    }
  });
}

export function floraRefs(rec: Fields, no: No, has: (kind: string, id: string) => boolean): void {
  const ref = (path: string, kind: string, id: Json | undefined) => {
    if (typeof id === 'string' && (!isId(id) || !has(kind, id))) no(path, 'unknown ' + kind + ' «' + id + '»', 'no existe «' + id + '» en ' + kind);
  };
  for (const field of ['gather_bonus', 'gather_second', 'strike_bonus', 'reap_item']) {
    if (rec[field]) ref(field, 'core:item', rec[field]);
  }
  for (const [field, kind] of [['yields', 'core:item'], ['colony_near', 'core:flora']] as const) {
    const ids = rec[field];
    if (Array.isArray(ids)) ids.forEach((v, i) => {
      if (field !== 'colony_near' || typeof v !== 'string' || !hosts.has(v)) ref(field + '/' + i, kind, v);
    });
  }
  times(rec, (_, seasons, path) => {
    if (isTable(seasons)) for (const id of Object.keys(seasons)) ref(path + '/' + id, 'core:season', id);
  });
}

// Same two settings as the public flora inspector. Round to integer thousandths
// before counting the last possible attempt. All species share the same slots.
export function colonyRate(rate: number, dense: boolean) {
  return Math.floor(rate * (dense ? 1650 : 1000) / 1000);
}
export const colonySlots = 96;
export function colonyBudget(rate: number, size: number) {
  const peak = (dense: boolean) => Math.ceil(colonyRate(rate, dense) / 1000) * size;
  return { default_peak: peak(false), dense_peak: peak(true), shared_slots: colonySlots };
}

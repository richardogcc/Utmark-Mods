// The published game's seasons and unpicked plants. No saved state, terrain or hidden drops.
import { type Entry, type Json, type Lang, entries, find } from '../data.ts';
import { pick } from '../ui.ts';
import { title } from './words.ts';

export const year = entries('core:season').toSorted((a, b) => Number(a.rec.first_day) - Number(b.rec.first_day));
const includes = (ids: Json | undefined, id: string): boolean => Array.isArray(ids) && ids.includes(id);
export function cropTimes(plant: Entry, item: string, season: string): number | undefined {
  const times = plant.rec.season_times as Record<string, Record<string, number>> | undefined;
  return times?.[item]?.[season];
}

/** Repeated ids in flora are units. Other kinds use the separate item/count format. */
export function plantGoods(plant: Entry) {
  const counts = new Map<string, number>();
  for (const id of plant.rec.yields as string[]) counts.set(id, (counts.get(id) ?? 0) + 1);
  return [...counts].flatMap(([id, count]) => {
    const item = find('core:item', id);
    return item ? [{ item, count }] : [];
  });
}

export function plantYear(e: Entry) {
  const r = e.rec;
  const look = find('core:plant_look', r.look)?.rec;
  const goods = plantGoods(e);
  const byHand = r.kind !== 'tree' && !r.strike_work;
  return year.map((season) => {
    const id = season.rec.id;
    const present = !Array.isArray(r.stands_in) || !r.stands_in.length || includes(r.stands_in, id);
    const crop = !present || !byHand ? [] : goods.flatMap(({ item, count }) => {
      const units = count * (cropTimes(e, item.rec.id, id) ?? 1);
      return units > 0 ? [{ item, units }] : [];
    });
    // The full plant shows a ripe crop before flowers, then unripe fruit.
    const fruit = present && !!look && look.fruit !== 'none';
    const adorned = fruit && (r.keeps_plant ? crop.length > 0 : includes(look?.fruit_in, id));
    const bloom = present && !adorned && !!look && look.flower !== 'none' && includes(look.flower_in, id);
    const green = fruit && !adorned && !bloom && includes(look?.unripe_in, id);
    const ripe = adorned && crop.length > 0;
    const detail = adorned && !ripe ? String(look?.fruit) : '';
    return { season, present, crop, ripe, bloom, green, detail };
  });
}

export function plantCalendar(lang: Lang, e: Entry) {
  const rows = plantYear(e);
  // A fixed resource already has its own yield list.
  if (!rows.some((r) => !r.present || r.ripe || r.green || r.bloom || r.detail) && !Object.keys(e.rec.season_times ?? {}).length) return [];
  return rows.map(({ season, present, crop, ripe, bloom, green, detail }) => {
    const stage = !present ? pick(lang, 'Out of season', 'Fuera de temporada')
      : ripe ? pick(lang, 'Ripe fruit', 'Fruto maduro')
      : bloom ? pick(lang, 'In bloom', 'En flor')
      : green ? pick(lang, 'Unripe fruit', 'Fruto verde')
      : detail === 'berry' ? pick(lang, 'Decorative berries', 'Bayas decorativas')
      : detail === 'pod' ? pick(lang, 'Seed pods', 'Cápsulas con semillas')
      : detail === 'cotton' ? pick(lang, 'Tufts of down', 'Penachos de pelusa')
      : detail ? pick(lang, 'Seed heads', 'Espigas con semillas')
      : pick(lang, 'Present', 'Presente');
    const items = crop.map(({ item, units }) => units + ' × ' + title(lang, item));
    if (present && !items.length) items.push(pick(lang, 'Nothing to gather', 'Sin cosecha'));
    return { season, text: [stage, ...items].join(' · ') };
  });
}

/** One token per season and activity. A combined filter must match the same season. */
export function activityTags(e: Entry): string {
  return plantYear(e).flatMap(({ season, present, crop, bloom, ripe }) =>
    [present && 'present', crop.length > 0 && 'gather', bloom && 'bloom', ripe && 'ripe']
      .filter(Boolean).map((activity) => season.slug + '/' + activity),
  ).join(' ');
}

// The published game's seasons and unpicked plants. No saved state, terrain or hidden drops.
import { type Both, type Entry, type Json, type Lang, entries, find, read } from '../data.ts';
import { pick } from '../ui.ts';
import { colours, fieldColour } from './field-colour.ts';
import { harvestUses } from './harvest.ts';
import { secret } from './secrets.ts';
import { sayPlain, title } from './words.ts';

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

export const byHand = (e: Entry) => e.rec.kind !== 'tree' && !e.rec.strike_work;
export function plantUses(e: Entry) {
  return e.kind === 'core:flora' && byHand(e) ? harvestUses(e, plantGoods(e).map(({ item }) => item)) : [];
}

export function plantYear(e: Entry) {
  const r = e.rec;
  const look = find('core:plant_look', r.look)?.rec;
  const goods = plantGoods(e);
  return year.map((season) => {
    const id = season.rec.id;
    const present = !Array.isArray(r.stands_in) || !r.stands_in.length || includes(r.stands_in, id);
    const crop = !present || !byHand(e) ? [] : goods.flatMap(({ item, count }) => {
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
    const colour = fieldColour(!present ? undefined : look?.habit === 'cap' ? look.leaf_colour :
      bloom ? look?.flower_colour : adorned ? look?.fruit_colour : green ? look?.unripe_colour : undefined);
    return { season, present, crop, ripe, bloom, green, detail, colour };
  });
}

export function plantCalendar(lang: Lang, e: Entry) {
  const rows = plantYear(e);
  // A fixed resource already has its own yield list.
  if (!rows.some((r) => !r.present || r.ripe || r.green || r.bloom || r.detail) && !Object.keys(e.rec.season_times ?? {}).length) return [];
  return rows.map(({ season, present, crop, ripe, bloom, green, detail, colour }) => {
    const stage = !present ? pick(lang, 'Out of season', 'Fuera de temporada')
      : ripe ? pick(lang, 'Ripe fruit', 'Fruto maduro')
      : bloom ? pick(lang, 'In bloom', 'En flor')
      : green ? pick(lang, 'Unripe fruit', 'Fruto inmaduro')
      : detail === 'berry' ? pick(lang, 'Decorative berries', 'Bayas decorativas')
      : detail === 'pod' ? pick(lang, 'Seed pods', 'Cápsulas con semillas')
      : detail === 'cotton' ? pick(lang, 'Tufts of down', 'Penachos de pelusa')
      : detail ? pick(lang, 'Seed heads', 'Espigas con semillas')
      : pick(lang, 'Present', 'Presente');
    const items = crop.map(({ item, units }) => units + ' × ' + title(lang, item));
    if (present && !items.length) items.push(pick(lang, 'Nothing to gather', 'Sin cosecha'));
    return { season, text: [stage, colour && colours[colour][lang], ...items].filter(Boolean).join(' · ') };
  });
}

/** One token per season and activity. A combined filter must match the same season. */
export function activityTags(e: Entry): string {
  return plantYear(e).flatMap(({ season, present, crop, bloom, ripe, colour }) =>
    [present && 'present', crop.length > 0 && 'gather', bloom && 'bloom', ripe && 'ripe', colour && 'colour-' + colour,
      ...new Set(harvestUses(e, crop.map(({ item }) => item)).flatMap(({ links }) => [...links.keys()]))]
      .filter(Boolean).map((activity) => season.slug + '/' + activity),
  ).join(' ');
}

interface Clues { regions: string[]; traits: string[] }
const clues = read<{ habitats: Record<string, Clues> }>('generated/player.json').habitats;
const flora = entries('core:flora').filter((e) => !secret(e));
export const categories = [...new Set(flora.map(({ rec }) => String(rec.kind)))].sort();
export const regions = entries('core:region').filter((e) => !secret(e));
const inRegion = (plant: Entry, region: Entry) => clues[plant.rec.id]?.regions.includes(String(region.rec.biome));
export function regionFinds(region: Entry) {
  return region.kind === 'core:region' ? flora.filter((e) => inRegion(e, region)) : [];
}
export const suggestedRegions = regions.filter((e) => regionFinds(e).length);
export const habitatKeys = [...new Set(flora.flatMap((e) => clues[e.rec.id]?.traits ?? []))].sort();
export const habitatName = (l: Lang, key: string) => sayPlain(l, 'botany.' + key);

export function habitat(e: Entry) {
  if (e.kind !== 'core:flora' || secret(e)) return;
  const traits = clues[e.rec.id]?.traits ?? [];
  const places = regions.filter((region) => inRegion(e, region));
  // A colony can name an individual species or an entire kind. Hosts come from the base scatter.
  const near = Number(e.rec.colony_per_cell_milli) > 0 ? e.rec.colony_near as string[] : [];
  const hosts = near.length ? flora.filter(({ rec }) =>
    Number(rec.density_milli) > 0 && (near.includes(rec.id) || near.includes(String(rec.kind)))) : [];
  if (!traits.length && !places.length && !hosts.length) return;
  return { traits, places, hosts };
}

export function siteTags(e: Entry) {
  const hints = clues[e.rec.id];
  if (e.kind !== 'core:flora' || secret(e)) return;
  return ['kind/' + e.rec.kind, ...(hints?.regions ?? []), ...(hints?.traits ?? [])].join(' ');
}

export const plantPictures = read<Record<string, Both & { day: number }>>('editorial/plant-pictures.json');
export function fieldPicture(lang: Lang, e: Entry) {
  if (e.kind !== 'core:flora' || secret(e)) return;
  const shot = plantPictures[e.rec.id];
  if (!shot) return;
  const season = year.findLast((s) => Number(s.rec.first_day) <= shot.day);
  if (!season) return;
  const caption = title(lang, season) + pick(lang, ' in Utmark · Day ', ' en Utmark · Día ') + shot.day;
  return { name: 'plants-' + e.slug, alt: title(lang, e) + '. ' + shot[lang], caption };
}

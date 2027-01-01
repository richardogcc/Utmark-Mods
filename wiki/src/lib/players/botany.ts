// The published game's seasons and unpicked plants. No saved state, terrain or hidden drops.
import { type Both, type Entry, type Lang, entries, find, read } from '../data.ts';
import { handPicked, multiplier, seasonalCrop, yieldCounts } from '../plant-crop.ts';
import { seasonalLook } from '../plant-look.ts';
import { usedBy } from '../relations.ts';
import { pick } from '../ui.ts';
import { colours, fieldColour } from './field-colour.ts';
import { browseDiet, browseLinks, harvestActivities, harvestUses } from './harvest.ts';
import { bedScenery, fieldKind } from './plant-kind.ts';
import { secret } from './secrets.ts';
import { sayPlain, title } from './words.ts';

export const year = entries('core:season').toSorted((a, b) => Number(a.rec.first_day) - Number(b.rec.first_day));
export function cropTimes(plant: Entry, item: string, season: string): number | undefined {
  return multiplier(plant.rec, item, season);
}

export function plantGoods(plant: Entry) {
  if (bedScenery(plant)) return [];
  return [...yieldCounts(plant.rec)].flatMap(([id, count]) => {
    const item = find('core:item', id);
    return item ? [{ item, count }] : [];
  });
}

export const byHand = (e: Entry) => !bedScenery(e) && handPicked(e.rec);
/** Hired hands rank the crop after matching a chest. Zero reserves it for players. */
export function foragePriority(e: Entry) {
  if (e.kind !== 'core:flora' || !byHand(e) || secret(e) || !Array.isArray(e.rec.yields) || !e.rec.yields.length) return;
  return Number(e.rec.hand_priority ?? 1);
}

export function plantUses(e: Entry) {
  return e.kind === 'core:flora' && byHand(e) ? harvestUses(e, plantGoods(e).map(({ item }) => item)) : [];
}

export function plantYear(e: Entry) {
  const r = e.rec;
  const look = find('core:plant_look', r.look)?.rec;
  const goods = bedScenery(e) ? new Map<string, number>() : yieldCounts(r);
  return year.map((season) => {
    const id = season.rec.id;
    const { present, crop: raw } = seasonalCrop(r, id, goods);
    const crop = raw.flatMap(({ id, units }) => {
      const item = find('core:item', id);
      return item ? [{ item, units }] : [];
    });
    const heath = present && r.look === 'heather' && heatherBloom.includes(id);
    const { adorned, bloom, green } = present && look
      ? seasonalLook(look, id, r.keeps_plant ? crop.length > 0 : undefined)
      : { adorned: false, bloom: heath, green: false };
    const ripe = adorned && crop.length > 0;
    const detail = adorned && !ripe ? String(look?.fruit) : '';
    // The procedural spikes range from mauve to rose and lilac in the game.
    const colour = heath ? 'pink' as const : fieldColour(!present ? undefined : look?.habit === 'cap' ? look.leaf_colour :
      bloom ? look?.flower_colour : adorned ? look?.fruit_colour : green ? look?.unripe_colour : undefined);
    return { season, present, crop, ripe, bloom, green, detail, colour };
  });
}

// A grazer uses pasture before it considers the farm's stores or a wild crop.
export function browseSeasons(e: Entry, other: Entry, rows?: ReturnType<typeof plantYear>) {
  const diet = browseDiet(e, other);
  if (!diet) return [];
  const plant = e.kind === 'core:flora' ? e : other;
  return (rows ?? plantYear(plant)).flatMap(({ season, crop }) =>
    crop.length && (!diet.rec.grazes || season.rec.id === 'core:season.vetr') ? [season] : []);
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

// Match only the requested item, never a reward or a chance find. Stock and
// daily rotation can narrow these choices in a particular settlement.
export function plantErrands(e: Entry, rows?: ReturnType<typeof plantYear>) {
  if (e.kind !== 'core:flora' || !byHand(e) || secret(e)) return [];
  const calendar = rows ?? plantYear(e);
  return plantGoods(e).flatMap(({ item }) => secret(item) ? [] :
    usedBy(item, 'core:errand', 'wanted').flatMap(({ from: order, count }) => {
      if (!count || secret(order)) return [];
      const skip = order.rec.not_in;
      const seasons = calendar.flatMap(({ season, crop }) =>
        (!Array.isArray(skip) || !skip.includes(season.rec.id)) && crop.some((c) => c.item === item) ? [season] : []);
      return seasons.length ? [{ item, count, order, seasons }] : [];
    }));
}

/** One token per season and activity. A combined filter must match the same season. */
export function activityTags(e: Entry): string {
  const hired = (foragePriority(e) ?? 0) > 0;
  const rows = plantYear(e);
  const errands = plantErrands(e, rows);
  const browse = browseLinks(e).flatMap((animal) => browseSeasons(e, animal, rows));
  return rows.flatMap(({ season, present, crop, bloom, ripe, colour }) =>
    [present && 'present', crop.length > 0 && 'gather', hired && crop.length > 0 && 'forage',
      errands.some(({ seasons }) => seasons.includes(season)) && 'errand',
      browse.includes(season) && 'browse', bloom && 'bloom', ripe && 'ripe', colour && 'colour-' + colour,
      ...harvestActivities(e, crop.map(({ item }) => item))]
      .filter(Boolean).map((activity) => season.slug + '/' + activity),
  ).join(' ');
}

interface Clues { regions: string[]; traits: string[] }
const { habitats: clues, rules: { heather_bloom: heatherBloom } } =
  read<{ habitats: Record<string, Clues>; rules: { heather_bloom: string[] } }>('generated/player.json');
const flora = entries('core:flora').filter((e) => !secret(e));
export const categories = [...new Set(flora.map(fieldKind))].sort();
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
  return ['kind/' + fieldKind(e), ...(hints?.regions ?? []), ...(hints?.traits ?? [])].join(' ');
}

export const plantPictures = read<Record<string, Both & { day: number }>>('editorial/plant-pictures.json');
export function fieldPicture(lang: Lang, e: Entry) {
  if (e.kind !== 'core:flora' || secret(e)) return;
  const shot = plantPictures[e.rec.id];
  if (!shot) return;
  const season = year.findLast((s) => Number(s.rec.first_day) <= shot.day);
  if (!season) return;
  const caption = title(lang, season) + pick(lang, ' in Utmark · Day ', ' en Utmark · Día ') + shot.day;
  return { season: season.slug, name: 'plants-' + e.slug, alt: title(lang, e) + '. ' + shot[lang], caption };
}

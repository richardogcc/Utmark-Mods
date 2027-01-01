// Public uses of gathered items in Utmark. A garden input need not grow the plant it came from.
import { type Entry, entries, find } from '../data.ts';
import { amounts, usedBy } from '../relations.ts';
import { secret } from './secrets.ts';

export const uses = {
  food: { en: 'Food in Utmark', es: 'Alimento en Utmark' },
  harmful: { en: 'Harmful if eaten in Utmark', es: 'Perjudicial al comerlo en Utmark' },
  sell: { en: 'Can sell for silver', es: 'Se puede vender por plata' },
  dish: { en: 'Used in cooking', es: 'Para cocinar' },
  garden: { en: 'For the garden', es: 'Para el huerto' },
  dye: { en: 'Blue dye ingredients', es: 'Ingredientes del pigmento azul' },
  arrangement: { en: 'Bouquet or crown ingredients', es: 'Ingredientes de ramos o coronas' },
  dressing: { en: 'For dressings', es: 'Para vendajes' },
} as const;
type Use = keyof typeof uses;

// Match the product rather than a recipe name. Different recipes can make the same item.
const crafts = new Map<string, Use>([
  ['core:dressing', 'dressing'], ['core:blue_dye', 'dye'],
  ['core:wild_bouquet', 'arrangement'], ['core:flower_crown', 'arrangement'],
]);

function usesOf(item: Entry) {
  const links = new Map<Use, Entry[]>();
  if (secret(item)) return links;
  // A ware can be offered for sale even when there is no seasonal errand.
  if (usedBy(item, 'core:ware', 'item').some(({ from }) => !secret(from))) {
    links.set('sell', usedBy(item, 'core:region', 'prized').map(({ from }) => from).filter((region) => !secret(region)));
  }
  const food = usedBy(item, 'core:food', 'item').find(({ from }) => !secret(from))?.from;
  if (food) {
    const effect = find('core:effect', food.rec.effect);
    if (Number(food.rec.health) < 0 || effect?.rec.harmful) {
      links.set('harmful', effect && !secret(effect) ? [effect] : []);
    } else if (!food.rec.effect || (effect && !secret(effect))) links.set('food', []);
  }
  for (const kind of ['core:dish', 'core:producer', 'core:recipe']) {
    for (const { from } of usedBy(item, kind, 'inputs')) {
      if (secret(from)) continue;
      const key = kind === 'core:dish' ? 'dish' : from.rec.piece === 'core:garden_plot' ? 'garden' :
        crafts.get(amounts(from.rec.outputs)[0]?.item ?? '');
      if (!key) continue;
      const list = links.get(key) ?? [];
      if (!list.includes(from)) list.push(from);
      links.set(key, list);
    }
  }
  return links;
}

function possibleExtras(plant: Entry, base: Entry[]) {
  const extra = new Set<Entry>();
  for (const field of ['gather_bonus', 'gather_second']) {
    if (!(Number(plant.rec[field + '_milli']) > 0)) continue;
    const item = find('core:item', plant.rec[field]);
    if (item && !secret(item) && !base.includes(item)) extra.add(item);
  }
  return [...extra];
}

export function harvestUses(plant: Entry, base: Entry[]) {
  if (!base.length || secret(plant)) return [];
  return [...base, ...possibleExtras(plant, base)].map((item) => ({
    item, bonus: !base.includes(item), links: usesOf(item),
  })).filter(({ links }) => links.size > 0);
}

// Match a garden's main product to a normal yield in this season. A seed
// returned for replanting or an unrelated crop (onion seed on ferns) is not enough.
export function harvestActivities(plant: Entry, base: Entry[]) {
  const rows = harvestUses(plant, base);
  const tags = new Set<string>(rows.flatMap(({ links }) => [...links.keys()]));
  if (rows.some(({ links }) => links.get('garden')?.some(({ rec }) => {
    const product = amounts(rec.outputs)[0]?.item;
    return base.some(item => item.rec.id === product && !secret(item));
  }))) tags.add('cultivate');
  return tags;
}

// Keep both directions in the diet order used by the game. A feed item is not a wild plant.
const diets = new Map<Entry, Map<Entry, Entry>>();
for (const stock of entries('core:livestock')) {
  if (secret(stock) || !Array.isArray(stock.rec.browse)) continue;
  for (const id of stock.rec.browse) {
    const plant = find('core:flora', id);
    if (!plant || secret(plant)) continue;
    for (const role of ['species', 'young']) {
      const animal = find('core:fauna', stock.rec[role]);
      if (!animal || secret(animal)) continue;
      for (const [from, to] of [[plant, animal], [animal, plant]] as const) {
        if (!diets.has(from)) diets.set(from, new Map());
        diets.get(from)!.set(to, stock);
      }
    }
  }
}

export const browseLinks = (e: Entry) => [...(diets.get(e)?.keys() ?? [])];
export const browseDiet = (e: Entry, other: Entry) => diets.get(e)?.get(other);

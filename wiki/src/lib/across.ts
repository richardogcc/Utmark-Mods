// The page of the other area that is about the same thing, so that whoever plays and whoever writes mods can change sides
// without losing the thread. Names in, names out: routes.ts turns them into addresses.
import { type Area, areaOf } from './address.ts';
import { type Lang, entries, find, kindBySlug, kindOf } from './data.ts';
import { SHELVES, SHELF_IDS, playerName, shelfOf, slugIn } from './players/names.ts';
import { page } from './routes.ts';

/** Chapters of the guide beside pages of the portal: [guide, portal]. The first of each side is the one that is used. */
const TWINS: readonly (readonly [player: string, creator: string])[] = [
  ['players', 'creators'],
  ['players/survival', 'mechanics/survival'],
  ['players/resources', 'mechanics/world-generation'],
  ['players/inventory', 'mechanics/inventories'],
  ['players/crafting', 'mechanics/crafting'],
  ['players/building', 'mechanics/building'],
  ['players/felling-and-mining', 'mechanics/woodcutting'],
  ['players/felling-and-mining', 'mechanics/mining'],
  ['players/fishing', 'mechanics/fishing'],
  ['players/hunting', 'mechanics/hunting'],
  ['players/farming', 'mechanics/farming'],
  ['players/farming', 'mechanics/livestock'],
  ['players/cooking', 'mechanics/cooking'],
  ['players/exploration', 'mechanics/regions'],
  ['players/weather', 'mechanics/weather'],
  ['players/combat', 'reference/weapons'],
  ['players/settlements', 'mechanics/trade'],
  ['players/settlements', 'mechanics/economy'],
  ['players/hired-hands', 'mechanics/hired-hands'],
  ['players/automation', 'mechanics/hired-hands'],
  ['players/journal', 'mechanics/quests'],
  ['players/achievements', 'reference/achievements'],
  ['players/runes', 'mechanics/runes'],
  ['players/mythology', 'mechanics/mythology'],
  ['players/multiplayer', 'mechanics/multiplayer'],
  ['players/skills', 'mechanics/skills'],
  ['players/mods', 'mods'],
  ['players/mods', 'publishing'],
  ['players/launcher', 'versions'],
  ['players/tools', 'tools'],
  ['players/tools/crafting', 'tools/calculator'],
  ['players/tools/equipment', 'tools/compare'],
  ['players/first-days', 'getting-started'],
  ['players/first-days', 'tutorials'],
];
const toPlayer = new Map<string, string>();
const toCreator = new Map<string, string>();
for (const [p, c] of TWINS) {
  if (!toCreator.has(p)) toCreator.set(p, c);
  if (!toPlayer.has(c)) toPlayer.set(c, p);
}

/** The page about the same thing in the other area, or nothing if only its first page is left. */
export function twinOf(name: string): string | undefined {
  const parts = name.split('/');
  if (areaOf(name) === 'players') {
    const known = toCreator.get(name);
    if (known) return known;
    const [, shelf = '', slug] = parts;
    const s = SHELVES[shelf as keyof typeof SHELVES];
    if (!s) return undefined;
    if (!slug) return s.kinds[0] && `reference/${kindOf(s.kinds[0]).slug}`;
    if (shelf === 'skills') return 'mechanics/skills';
    for (const k of s.kinds) for (const e of entries(k)) if (slugIn(e) === slug) return `reference/${kindOf(k).slug}/${e.slug}`;
    return undefined;
  }
  const known = toPlayer.get(name);
  if (known) return known;
  if (parts[0] !== 'reference') return undefined;
  const kind = kindBySlug(parts[1] ?? '');
  if (!kind) return undefined;
  const slug = parts[2];
  if (!slug) return shelfOf(kind) && `players/${shelfOf(kind)}`;
  const e = entries(kind).find((x) => x.slug === slug);
  if (!e) return undefined;
  // What a tool, a weapon or a food says of an item is told on the page of the item.
  const item = find('core:item', e.rec.item);
  return playerName(e) ?? (item && playerName(item));
}
export interface Side {
  area: Area;
  href: string;
  /** Whether it is the page about the same thing, and not just the way in. */
  same: boolean;
}
/** Both sides of the switch in the head of every page. */
export function sides(l: Lang, name: string): { players: Side; creators: Side } {
  const here = areaOf(name);
  const twin = here && twinOf(name);
  const side = (area: Area): Side => (here === area ? { area, href: page(l, name), same: true } : { area, href: page(l, twin ?? area), same: !!twin });
  return { players: side('players'), creators: side('creators') };
}
export const knownTwins = TWINS;
export const shelfIds = SHELF_IDS;

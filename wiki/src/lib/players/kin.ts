// What surrounds a thing for whoever plays: what makes it, where its materials come from, what it costs to mend and what does
// its work better.
import { facets } from '../context.ts';
import { type Entry, type Fields, type Lang, entries, find } from '../data.ts';
import { type Mention, mentions } from '../phrases.ts';
import { type Amount, amounts } from '../relations.ts';
import { pick } from '../ui.ts';
import { plantCalendar, year } from './botany.ts';
import { bedScenery } from './plant-kind.ts';
import { isIron } from './ledger.ts';
import { secret } from './secrets.ts';

const n = (r: Fields, f: string): number => (typeof r[f] === 'number' ? (r[f] as number) : 0);
const tags = (e: Entry): string[] => (e.rec.tags as string[] | undefined) ?? [];
export const MAKERS = ['core:recipe', 'core:dish', 'core:producer'] as const;
export const makersOf = (id: string): Entry[] => MAKERS.flatMap((k) => entries(k)).filter((m) => amounts(m.rec.outputs).some((o) => o.item === id));

/** Links that say something to a player. What only ties two files together is left to the reference. */
const FILES = new Set(['As a tool', 'As a weapon', 'As a bow', 'As food', 'As clothing', 'As a vessel', 'As a fishing rod', 'As bait', 'Craft it', 'Cook it', 'Produce it', 'Closed by', 'Leads to', 'Comes before', 'Pieces in it', 'Counts for achievements', 'As a reward']);
export function ways(e: Entry, way: 'get' | 'use' | 'other'): Mention[] {
  const groups = mentions(e).filter((m) => m.way === way && !FILES.has(m.en));
  if (way !== 'get') return groups;
  return groups.flatMap((m) => {
    const links = m.links.filter(({ from }) => !bedScenery(from));
    return links.length ? [{ ...m, links }] : [];
  });
}
/** In a few words, where a material comes from: the first two ways, and what in the world gives it. */
export function whence(id: string): Mention[] {
  const e = find('core:item', id);
  if (!e) return [];
  const all = ways(e, 'get').filter((m) => !m.links.every((x) => x.from.kind === 'core:region' || x.from.kind === 'core:errand'));
  const first = all.filter((m) => m.en !== 'Take apart');
  return (first.length || makersOf(id).length ? first : all).slice(0, 2);
}

export interface Mending {
  forge: boolean;
  /** What it costs when it is worn out. Half worn, about half of this. */
  cost: Amount[];
}
/** A thing is mended with a share of its recipe: at the most a half of each ingredient, and always one of the first. */
export function mending(e: Entry): Mending | undefined {
  if (!n(e.rec, 'durability') || tags(e).includes('heat_stone')) return undefined;
  const recipe = entries('core:recipe').find((r) => amounts(r.rec.outputs)[0]?.item === e.rec.id);
  if (!recipe) return undefined;
  const cost = amounts(recipe.rec.inputs).map((a, i) => ({ ...a, count: Math.max(Math.round(a.count / 2), i ? 0 : 1) })).filter((a) => a.count > 0);
  return { forge: isIron(e), cost };
}
/** Whetstones hone what cuts, wherever one is. */
export const hones = (e: Entry): boolean => n(e.rec, 'durability') > 0 && ['knife', 'axe', 'spear', 'sword'].some((t) => tags(e).includes(t));

const WORK = ['chop', 'mine', 'dig', 'cut'];
/** What two things of the same trade are measured by. */
function worth(e: Entry): [trade: string, value: number] | undefined {
  const of = (k: string): Entry | undefined => facets(e).find((x) => x.kind === `core:${k}`);
  const shield = tags(e).includes('shield') && of('weapon');
  if (shield) return ['shield', n(shield.rec, 'guard_milli')];
  const tool = of('tool');
  const does = tool && WORK.toSorted((a, b) => n(tool.rec, b) - n(tool.rec, a))[0];
  if (tool && does && n(tool.rec, does)) return [does, n(tool.rec, does)];
  const bow = of('bow');
  if (bow && !bow.rec.thrown) return ['bow', n(bow.rec, 'damage_max')];
  const weapon = of('weapon');
  if (weapon) return ['weapon', n(weapon.rec, 'damage')];
  const worn = of('wearable');
  if (worn) return [`${worn.rec.slot}${n(worn.rec, 'protection_pct') ? 'armour' : ''}`, n(worn.rec, 'protection_pct') || n(worn.rec, 'insulation_mc')];
  const vessel = of('vessel');
  return vessel && ['vessel', n(vessel.rec, 'sips')];
}
/** What does the same work better, the nearest step up first. */
export function better(e: Entry): Entry[] {
  const mine = worth(e);
  if (!mine) return [];
  return entries('core:item')
    .flatMap((x) => {
      const w = x !== e && !secret(x) && worth(x);
      return w && w[0] === mine[0] && w[1] > mine[1] ? [{ x, v: w[1] }] : [];
    })
    .toSorted((a, b) => a.v - b.v)
    .slice(0, 3)
    .map((a) => a.x);
}
/** How a year of four seasons treats a fish, a plant or a workshop, in words. */
export function seasons(l: Lang, e: Entry): { season: Entry; text: string }[] {
  if (e.kind === 'core:flora') return plantCalendar(l, e);
  const by = e.rec.season_pct as Record<string, number> | undefined;
  if (!by || !Object.keys(by).length) return [];
  const words = (v: number): string =>
    v === 0 ? pick(l, 'nothing', 'nada') : v < 50 ? pick(l, 'hardly at all', 'casi nada') : v < 90 ? pick(l, 'less than usual', 'menos que de costumbre') : v <= 110 ? pick(l, 'as usual', 'como de costumbre') : v < 180 ? pick(l, 'more than usual', 'más que de costumbre') : pick(l, 'much more than usual', 'mucho más que de costumbre');
  return year.map((season) => ({ season, text: words(by[season.rec.id] ?? 100) }));
}
/** What a region has more and less of. */
export const beasts = (region: Entry): { beast: Entry; times: number }[] =>
  ((region.rec.beasts as { milli: number; species: string }[] | undefined) ?? []).flatMap((b) => {
    const beast = find('core:fauna', b.species);
    return beast ? [{ beast, times: b.milli / 1000 }] : [];
  });

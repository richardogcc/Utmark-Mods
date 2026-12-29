// What a blow comes to, told as people ask it: how many it takes. The sums are those of the game and the numbers its records.
import { type Entry, type Fields, entries, find, read, spoiler } from '../data.ts';
import { secret } from './secrets.ts';

const { fell_work } = read<{ rules: { fell_work: [number, number, number] } }>('generated/player.json').rules;
const n = (r: Fields, f: string, none = 0): number => (typeof r[f] === 'number' ? (r[f] as number) : none);

interface Edge {
  damage: number;
  blunt: number;
  pierce: number;
  iron: boolean;
}
/** The damage that reaches a creature: each one takes cuts, points and weight in its own measure, and the dead fear iron. */
export function damageTo(w: Edge, beast: Entry): number {
  const v = (f: string): number => n(beast.rec, f, 1000);
  const chop = 1000 - w.blunt - w.pierce;
  const d = (w.damage * (chop * v('vuln_chop_milli') + w.blunt * v('vuln_blunt_milli') + w.pierce * v('vuln_pierce_milli'))) / 1e6;
  return w.iron ? (d * v('vuln_iron_milli')) / 1000 : d;
}
export const blowsOn = (w: Edge, beast: Entry): number => Math.ceil(n(beast.rec, 'health') / damageTo(w, beast) - 1e-9);

/** The creatures that give the measure of a weapon, from the easiest to the hardest. */
const MEASURE = ['mountain_hare', 'wolf', 'red_deer', 'wild_boar', 'draugr'].map((s) => find('core:fauna', `core:${s}`)).filter((e) => e !== undefined);
export interface Blow {
  beast: Entry;
  /** Blows with it in the hand, and arrows or throws at full draw, for what does both. */
  hand?: number;
  far?: number;
}
export const weaponOf = (item: Entry): Entry | undefined => entries('core:weapon').find((w) => w.rec.item === item.rec.id);
export const bowOf = (item: Entry): Entry | undefined => entries('core:bow').find((w) => w.rec.item === item.rec.id);
export const toolOf = (item: Entry): Entry | undefined => entries('core:tool').find((w) => w.rec.item === item.rec.id);
const edge = (w: Entry): Edge => ({ damage: n(w.rec, 'damage'), blunt: n(w.rec, 'blunt_milli'), pierce: n(w.rec, 'pierce_milli'), iron: n(w.rec, 'iron') > 0 });
export function blows(item: Entry): Blow[] {
  const w = weaponOf(item);
  const b = bowOf(item);
  if (secret(item) || (!w && !b)) return [];
  const far = b && { damage: n(b.rec, 'damage_max'), blunt: 0, pierce: 1000, iron: ((item.rec.tags as string[] | undefined) ?? []).includes('iron') };
  return MEASURE.map((beast) => ({ beast, ...(w && !(b && !b.rec.thrown) && { hand: blowsOn(edge(w), beast) }), ...(far && { far: blowsOn(far, beast) }) }));
}
/** Swings to fell a small, a grown and a great tree. */
export function swings(item: Entry): [number, number, number] | undefined {
  const chop = n(toolOf(item)?.rec ?? {}, 'chop');
  return chop ? (fell_work.map((x) => Math.ceil(x / chop)) as [number, number, number]) : undefined;
}
const STRIKE: Record<string, string[]> = { mine: ['mine'], dig: ['dig'], cut: ['cut'], mine_or_dig: ['mine', 'dig'] };
/** What a tool breaks on the ground, and the blows that one of the usual size takes. */
export function breaks(item: Entry): { what: Entry; blows: number }[] {
  const t = toolOf(item);
  if (!t) return [];
  return entries('core:flora').flatMap((what) => {
    const work = n(what.rec, 'strike_work');
    const power = Math.max(...(STRIKE[String(what.rec.strike_tools)] ?? []).map((f) => n(t.rec, f)), 0);
    return work && power ? [{ what, blows: Math.ceil(work / power) }] : [];
  });
}
/** The other way round: what to kill it with. Weapons that anybody can make, fewest blows first. */
export function against(beast: Entry): { item: Entry; hand?: number; far?: number }[] {
  const out = entries('core:item').flatMap((item) => {
    if (secret(item) || spoiler(item)) return [];
    const w = weaponOf(item);
    const b = bowOf(item);
    const shield = ((item.rec.tags as string[] | undefined) ?? []).includes('shield');
    if (shield || (!w && !b)) return [];
    const far = b && { damage: n(b.rec, 'damage_max'), blunt: 0, pierce: 1000, iron: ((item.rec.tags as string[] | undefined) ?? []).includes('iron') };
    return [{ item, ...(w && !(b && !b.rec.thrown) && { hand: blowsOn(edge(w), beast) }), ...(far && { far: blowsOn(far, beast) }) }];
  });
  return out.toSorted((x, y) => Math.min(x.hand ?? 99, x.far ?? 99) - Math.min(y.hand ?? 99, y.far ?? 99));
}

// Which parts the page of a thing has, so that its index and its body never disagree.
import { type Entry, type Fields, type Lang, valueText } from '../data.ts';
import { amounts } from '../relations.ts';
import { pick } from '../ui.ts';
import { against, blows, breaks, swings } from './blows.ts';
import { browseLinks } from './harvest.ts';
import { habitat, regionFinds } from './botany.ts';
import { MAKERS, better, makersOf, mending, seasons, ways } from './kin.ts';
import { livestockOf } from './ledger.ts';
import { notes } from './notes.ts';

export type PartId = 'make' | 'get' | 'habitat' | 'use' | 'blows' | 'yields' | 'browse' | 'keep' | 'seasons' | 'for' | 'mend' | 'better' | 'state' | 'tips' | 'more';
const TITLE: Record<PartId, readonly [string, string]> = {
  make: ['How to make it', 'Cómo se hace'],
  get: ['Where to get it', 'Dónde se consigue'],
  habitat: ['Where to look', 'Dónde buscar'],
  use: ['How to use it', 'Cómo se usa'],
  blows: ['What its blows do', 'Lo que hacen sus golpes'],
  yields: ['What it gives', 'Lo que da'],
  browse: ['Livestock that feed here', 'Animales de cría que comen aquí'],
  keep: ['Keeping it', 'Cómo se cría'],
  seasons: ['Through the year', 'A lo largo del año'],
  for: ['What it is good for', 'Para qué sirve'],
  mend: ['When it wears out', 'Cuando se gasta'],
  better: ['Better ones', 'Otros mejores'],
  state: ['What to do about it', 'Qué hacer'],
  tips: ['Advice', 'Consejos'],
  more: ['Read on', 'Sigue leyendo'],
};
/** A record that is itself a way of making, or a piece that is built. */
export function making(e: Entry): { own: boolean; from: Entry[]; out?: string } {
  if ((MAKERS as readonly string[]).includes(e.kind)) {
    const out = (e.rec.outputs as Fields[] | undefined)?.[0]?.item;
    return { own: true, from: [e], ...(typeof out === 'string' && { out }) };
  }
  if (e.kind === 'core:piece') return { own: true, from: amounts(e.rec.cost).length ? [e] : [] };
  return { own: false, from: e.kind === 'core:item' ? makersOf(e.rec.id) : [] };
}
export function parts(e: Entry): PartId[] {
  const n = notes(e);
  const item = e.kind === 'core:item';
  const has: Record<PartId, boolean> = {
    make: making(e).from.length > 0,
    get: ways(e, 'get').length > 0,
    habitat: !!habitat(e) || regionFinds(e).length > 0,
    use: n.uses.length > 0,
    state: !!n.why,
    blows: e.kind === 'core:fauna' ? against(e).length > 0 : item && (blows(e).length > 0 || !!swings(e) || breaks(e).length > 0),
    yields: e.kind === 'core:flora' ? Array.isArray(e.rec.yields) && e.rec.yields.length > 0 : amounts(e.rec.yields).length > 0,
    browse: browseLinks(e).length > 0,
    keep: !!livestockOf(e),
    seasons: seasons('en', e).length > 0,
    for: ways(e, 'use').length + ways(e, 'other').length > 0,
    mend: item && !!mending(e),
    better: item && better(e).length > 0,
    tips: n.tips.length > 0,
    more: n.see.length > 0,
  };
  return (Object.keys(TITLE) as PartId[]).filter((k) => has[k]);
}
export function titleOf(l: Lang, e: Entry, id: PartId): string {
  if (id === 'browse' && e.kind === 'core:fauna') return pick(l, 'Wild plants it eats', 'Plantas silvestres que come');
  if (id === 'habitat' && e.kind === 'core:region') return pick(l, 'Things to look for', 'Qué buscar');
  if (id === 'blows' && e.kind === 'core:fauna') return pick(l, 'How to bring it down', 'Con qué abatirlo');
  if (id === 'make' && e.kind === 'core:piece') return pick(l, 'What it takes to build', 'Qué hace falta para construirlo');
  if (id === 'get' && e.kind === 'core:effect') return pick(l, 'What causes it', 'Qué lo provoca');
  if (id === 'for' && e.kind !== 'core:item' && e.kind !== 'core:piece') return pick(l, 'Where it matters', 'Dónde cuenta');
  return pick(l, ...TITLE[id]);
}
export const tocOf = (l: Lang, e: Entry): { id: string; text: string }[] => parts(e).map((id) => ({ id, text: titleOf(l, e, id) }));
export const word = (l: Lang, s: unknown): string => valueText[String(s)]?.[l] ?? String(s);

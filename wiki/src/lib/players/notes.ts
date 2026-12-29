// What the guide adds to the data of a thing: how it is used, advice, and the chapters where it is told at length.
// The rules of src/data/editorial/player-notes.json fit a record by its id, its family (states), a tag, what else it is (facet) or its shape.
import { facets } from '../context.ts';
import { type Both, type Entry, type Lang, read } from '../data.ts';
import { keyOf, type Part } from './words.ts';

interface Rule {
  on: string;
  use?: Both;
  tip?: Both[];
  see?: string[];
  why?: Both;
  cure?: Both;
  avoid?: Both;
}
export const rules = read<Rule[]>('editorial/player-notes.json');
/** Everything that a rule can fit a record by. */
export const marksOf = (e: Entry): Set<string> =>
  new Set([
    `id:${e.rec.id.replace('core:', '')}`,
    // The states of one matter share their first word: fence_come, fence_held…
    ...(e.kind === 'core:effect' ? [`family:${/^core:effect\.([a-z]+)_/.exec(e.rec.id)?.[1] ?? ''}`] : []),
    ...((e.rec.tags as string[] | undefined) ?? []).map((t) => `tag:${t}`),
    ...facets(e).map((f) => `facet:${f.kind.slice(5)}`),
    ...(typeof e.rec.shape === 'string' ? [`shape:${e.rec.shape}`] : []),
    `kind:${e.kind.slice(5)}`,
  ]);
export interface Notes {
  uses: Both[];
  tips: Both[];
  see: string[];
  why?: Both;
  cure?: Both;
  avoid?: Both;
}
const RANK = ['id', 'family', 'tag', 'facet', 'shape', 'kind'];
const place = (r: Rule): number => RANK.indexOf(r.on.split(':')[0] ?? '');
export function notes(e: Entry): Notes {
  const mine = marksOf(e);
  const all = rules.filter((r) => mine.has(r.on)).toSorted((a, b) => place(a) - place(b));
  const state = all.find((r) => r.why);
  return {
    uses: all.flatMap((r) => r.use ?? []),
    tips: all.flatMap((r) => r.tip ?? []),
    see: [...new Set(all.flatMap((r) => r.see ?? []))],
    ...(state?.why && { why: state.why }),
    ...(state?.cure && { cure: state.cure }),
    ...(state?.avoid && { avoid: state.avoid }),
  };
}
/** A sentence with the keys of the game in it: `Press [interact].` */
export const keyed = (l: Lang, s: string): Part[] =>
  s.split(/(\[[a-z_0-9]+\])/).filter(Boolean).map((x) => (/^\[.*\]$/.test(x) ? { key: keyOf(l, x.slice(1, -1)) } : { text: x }));

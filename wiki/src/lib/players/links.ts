// Where a record leads whoever plays: its page in the guide, that of the thing that carries it, or the chapter that tells of it.
import { type Entry, type Lang, find } from '../data.ts';
import { entryUrl, page, playerUrl } from '../routes.ts';

/** Whether a page belongs to the guide: while it is written it may be asked for by its address or by its name. */
export const playing = (url: URL): boolean => /^\/(en|es)\/(players|jugadores)\//.test(url.pathname);

const CHAPTER: Record<string, string> = {
  errand: 'settlements',
  promise: 'journal',
  ware: 'settlements',
  achievement: 'achievements',
  season: 'weather',
  calendar: 'weather',
  water: 'survival',
  ground: 'exploration',
  marine_habitat: 'exploration',
  vitals: 'survival',
  gait: 'controls',
  wilds: 'hunting',
  notice_kind: 'journal',
  build_category: 'buildings',
  gesture: 'multiplayer',
};
export function guideUrl(l: Lang, e: Entry): string {
  const own = playerUrl(l, e);
  if (own) return own;
  const by = e.kind === 'core:livestock' ? find('core:fauna', e.rec.species) : e.kind === 'core:ware' || !CHAPTER[e.kind.slice(5)] ? find('core:item', e.rec.item) : undefined;
  const carried = by && playerUrl(l, by);
  if (carried) return carried;
  const chapter = CHAPTER[e.kind.slice(5)];
  if (!chapter) throw new Error(`the guide has no place for ${e.kind} ${e.rec.id}`);
  return page(l, `players/${chapter}`);
}
/** The address that suits the page where the link stands. */
export const urlFrom = (at: URL, l: Lang, e: Entry): string => (playing(at) ? guideUrl(l, e) : entryUrl(l, e));

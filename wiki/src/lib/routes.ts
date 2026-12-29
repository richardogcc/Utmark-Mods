// Every address of the site is written here, so that a page is never linked by hand.
import { address } from './address.ts';
import { type Entry, type Lang, kindOf } from './data.ts';
import { playerName, playerWords } from './players/names.ts';

export const home = (l: Lang): string => `/${l}/`;
export const page = (l: Lang, path: string): string => address(l, path, playerWords);
export const kindUrl = (l: Lang, kind: string): string => page(l, `reference/${kindOf(kind).slug}`);
export const entryUrl = (l: Lang, e: Entry): string => page(l, `reference/${kindOf(e.kind).slug}/${e.slug}`);
/** The page of the same thing for whoever plays, if there is one. */
export const playerUrl = (l: Lang, e: Entry): string | undefined => {
  const n = playerName(e);
  return n && page(l, n);
};
export const functionSlug = (name: string): string => name.replace(/[._]/g, '-');
export const functionUrl = (l: Lang, name: string): string => page(l, `lua/functions/${functionSlug(name)}`);
export const eventSlug = (name: string): string => name.replace(/^core:/, '').replace(/[._]/g, '-');
export const eventUrl = (l: Lang, name: string): string => page(l, `lua/events/${eventSlug(name)}`);
export const permissionUrl = (l: Lang, id: string): string => page(l, `lua/permissions/${id}`);
export const structureUrl = (l: Lang, id: string): string => page(l, `types/${id}`);
/** The file of a kind in /reference/. Two of them are asked for by the name that the game gives them. */
const FILE: Record<string, string> = { 'core:fauna': 'fauna', 'core:flora': 'flora' };
export const fileOf = (kind: string): string => FILE[kind] ?? kindOf(kind).slug;

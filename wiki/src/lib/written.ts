// What the written pages say about themselves, in the order of the shelves.
import { type CollectionEntry, getCollection } from 'astro:content';
import type { Lang } from './data.ts';
import type { Written } from './nav.ts';
import { page } from './routes.ts';
import { pick, t } from './ui.ts';

export type Shelf = 'mechanics' | 'tutorials' | 'mods' | 'pages' | 'players';
const byOrder = <T extends { data: { order: number } }>(a: T, b: T): number => a.data.order - b.data.order;

export async function shelf<C extends Shelf>(lang: Lang, name: C): Promise<CollectionEntry<C>[]> {
  const all = (await getCollection(name)) as CollectionEntry<C>[];
  return all.filter((e) => e.id.startsWith(`${lang}/`)).sort(byOrder);
}
export const slugOf = (id: string): string => id.slice(3);

export const LEVELS: readonly (readonly [string, string])[] = [
  ['Beginner', 'Principiante'],
  ['Content from data', 'Contenido con datos'],
  ['Mechanics with Lua', 'Mecánicas con Lua'],
  ['Presentation', 'Presentación'],
  ['Complete mods', 'Mods completos'],
];
const cache = new Map<Lang, Promise<Written>>();
export function written(lang: Lang): Promise<Written> {
  let w = cache.get(lang);
  if (!w) cache.set(lang, (w = make(lang)));
  return w;
}
async function make(lang: Lang): Promise<Written> {
  const link = (folder: string) => (e: { id: string; data: { title: string; short?: string | undefined } }) => ({
    href: page(lang, `${folder}/${slugOf(e.id)}`),
    text: e.data.short ?? e.data.title,
  });
  const tutorials = await shelf(lang, 'tutorials');
  return {
    mechanics: (await shelf(lang, 'mechanics')).map(link('mechanics')),
    mods: (await shelf(lang, 'mods')).map(link('mods')),
    tutorials: LEVELS.map(([en, es], i) => ({
      title: `${t(lang, 'level')} ${i + 1} · ${pick(lang, en, es)}`,
      links: tutorials.filter((e) => e.data.level === i + 1).map(link('tutorials')),
    })),
  };
}

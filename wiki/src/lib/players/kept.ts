// What a reader keeps in their browser: favourites, things to do, recipes, plans and how far they are in the first days.
// Pure: the pages and the tests share it. Whatever is read back is checked, since a file may come from anywhere.
export interface Mark {
  id: string;
  n: string;
  u: string;
  done?: boolean;
}
export interface Need {
  id: string;
  n: string;
  c: number;
  /** How many are already gathered. */
  h?: number;
}
export interface List extends Mark {
  list: Need[];
}
export interface Kept {
  v: 1;
  saved: Mark[];
  todo: Mark[];
  recipes: Mark[];
  guides: Mark[];
  materials: List[];
  builds: List[];
  /** Sections done of each guide, by the name of its page. */
  progress: Record<string, string[]>;
  levels: Record<string, number>;
}
export type Marks = 'saved' | 'todo' | 'recipes' | 'guides';
export type Lists = 'materials' | 'builds';
export const MARKS: readonly Marks[] = ['saved', 'todo', 'recipes', 'guides'];
export const LISTS: readonly Lists[] = ['materials', 'builds'];
export const empty = (): Kept => ({ v: 1, saved: [], todo: [], recipes: [], guides: [], materials: [], builds: [], progress: {}, levels: {} });

const MOST = 500;
const isTable = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
const text = (x: unknown, most = 200): string | undefined => (typeof x === 'string' && x.length > 0 && x.length <= most ? x : undefined);
const whole = (x: unknown, most: number): number | undefined => (typeof x === 'number' && Number.isInteger(x) && x >= 0 && x <= most ? x : undefined);
const all = <T>(x: unknown, one: (y: unknown) => T | undefined): T[] => (Array.isArray(x) ? x : []).slice(0, MOST).flatMap((y) => one(y) ?? []);
function mark(x: unknown): Mark | undefined {
  if (!isTable(x)) return undefined;
  const id = text(x.id);
  const n = text(x.n);
  const u = text(x.u, 4000);
  // Only pages of this site: a file from somebody else does not lead elsewhere.
  if (!id || !n || !u || !/^\/(en|es)\/[^\\]*$/.test(u)) return undefined;
  return { id, n, u, ...(x.done === true && { done: true }) };
}
function need(x: unknown): Need | undefined {
  if (!isTable(x)) return undefined;
  const id = text(x.id);
  const n = text(x.n);
  const c = whole(x.c, 9_999_999);
  const h = whole(x.h, 9_999_999);
  return id && n && c ? { id, n, c, ...(h && { h }) } : undefined;
}
const list = (x: unknown): List | undefined => {
  const m = mark(x);
  return m && { ...m, list: all((x as Record<string, unknown>).list, need) };
};
const once = <T extends Mark>(xs: T[]): T[] => [...new Map(xs.map((x) => [x.id, x])).values()];
/** What can be used of something read, or nothing when it is not one of our files. */
export function clean(x: unknown): Kept | undefined {
  if (!isTable(x) || x.v !== 1) return undefined;
  const pairs = <T>(t: unknown, one: (y: unknown) => T | undefined): Record<string, T> =>
    Object.fromEntries(Object.entries(isTable(t) ? t : {}).slice(0, MOST).flatMap(([k, v]) => {
      const y = one(v);
      return /^[a-z0-9/_-]{1,80}$/.test(k) && y !== undefined ? [[k, y] as const] : [];
    }));
  return {
    v: 1,
    saved: once(all(x.saved, mark)),
    todo: once(all(x.todo, mark)),
    recipes: once(all(x.recipes, mark)),
    guides: once(all(x.guides, mark)),
    materials: once(all(x.materials, list)),
    builds: once(all(x.builds, list)),
    progress: pairs(x.progress, (y) => (Array.isArray(y) ? [...new Set(all(y, (z) => text(z)))] : undefined)),
    levels: pairs(x.levels, (y) => whole(y, 30)),
  };
}
/** Two books in one: nothing of either is lost, and what both have is taken from the second. */
export function merge(a: Kept, b: Kept): Kept {
  const progress = { ...a.progress };
  for (const [k, v] of Object.entries(b.progress)) progress[k] = [...new Set([...(progress[k] ?? []), ...v])];
  const both = <T extends Mark>(x: T[], y: T[]): T[] => once([...x, ...y]);
  return {
    v: 1,
    saved: both(a.saved, b.saved),
    todo: both(a.todo, b.todo),
    recipes: both(a.recipes, b.recipes),
    guides: both(a.guides, b.guides),
    materials: both(a.materials, b.materials),
    builds: both(a.builds, b.builds),
    progress,
    levels: { ...a.levels, ...b.levels },
  };
}

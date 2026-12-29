// How well an entry answers what was typed. Pure functions: the page, the dialog and the tests use the same ones.
export interface Found {
  /** Title in the language of the page. */
  t: string;
  /** Address without the language. */
  u: string;
  /** Id as written in code, when there is one. */
  i?: string;
  /** Position in the list of groups. */
  g: number;
  /** Other words it answers to: the name in the other language, tags, ingredients, namespace. */
  w?: string;
  /** One line that says what it is. */
  n?: string;
  /** Picture, below /media/. */
  p?: string;
  /** What is said in its place while the reader wants no surprises told: a hint. */
  h?: string;
}
export type Audience = 'players' | 'creators';
export const AUDIENCES: readonly Audience[] = ['players', 'creators'];
export interface Index {
  groups: string[];
  /** Whom each group is for. */
  who: Audience[];
  /** What each group gains or loses, so that what is looked for most comes first. */
  bias: number[];
  alias: string[][];
  entries: Found[];
}
export interface Hit {
  e: Found;
  score: number;
}

export const plain = (s: string): string =>
  s
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase();
const wordsOf = (s: string): string[] => plain(s).split(/[^\p{L}\p{N}]+/u).filter(Boolean);
// Words that say nothing about what is looked for, in both languages, without accents.
const EMPTY = new Set('a al an and as at be but by can de del do does el en es esta for from have how i if in is it la las lo los me mi my no not of on or para pero por que se ser si sin so su that the their them then this to un una unas unos what when where which who will with y yo como con cual cuando donde hacer hago make puedo quiero want'.split(' '));
/** The words of what was typed that are worth looking for: all of them if none is. */
export function typedWords(typed: string): string[] {
  const all = plain(typed).split(/[\s,;?¿!¡]+/).filter(Boolean);
  const telling = all.filter((w) => !EMPTY.has(w));
  return telling.length ? telling : all;
}
const stem = (s: string): string => (s.length > 4 ? s.replace(/(es|s)$/, '') : s);

/** Whether two words are the same but for a slip or two of the fingers. */
export function near(a: string, b: string, most: number): boolean {
  if (Math.abs(a.length - b.length) > most) return false;
  let before: number[] = [];
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const last = row;
    row = [i];
    for (let j = 1; j <= b.length; j++) {
      let v = Math.min((last[j] ?? 0) + 1, (row[j - 1] ?? 0) + 1, (last[j - 1] ?? 0) + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, (before[j - 2] ?? 0) + 1);
      row.push(v);
    }
    before = last;
    if (Math.min(...row) > most) return false;
  }
  return (row[b.length] ?? 99) <= most;
}

interface Ready {
  e: Found;
  title: string;
  id: string;
  bare: string;
  titleWords: string[];
  other: string[];
  note: string;
}
export interface Prepared {
  index: Index;
  ready: Ready[];
  alias: Map<string, string[]>;
}
/** Ready to be searched: everything, or only what is for one audience. */
export function prepare(index: Index, who?: Audience): Prepared {
  const alias = new Map<string, string[]>();
  for (const group of index.alias) for (const w of group) alias.set(w, [...(alias.get(w) ?? []), ...group.filter((x) => x !== w)]);
  return {
    index,
    alias,
    ready: index.entries.filter((e) => !who || index.who[e.g] === who).map((e) => {
      const id = plain(e.i ?? '');
      return {
        e,
        title: plain(e.t),
        id,
        bare: id.slice(id.indexOf(':') + 1),
        titleWords: [...wordsOf(e.t), ...wordsOf(e.i ?? '')],
        other: [...wordsOf(e.w ?? ''), ...wordsOf(index.groups[e.g] ?? '')],
        note: plain(e.n ?? ''),
      };
    }),
  };
}

function one(r: Ready, word: string, loose: boolean): number {
  const root = stem(word);
  let best = 0;
  for (const w of r.titleWords) {
    if (w === word) return 60;
    if (stem(w) === root) best = Math.max(best, 54);
    else if (w.startsWith(word)) best = Math.max(best, 40);
    else if (word.length > 2 && w.includes(word)) best = Math.max(best, 18);
  }
  if (r.id.includes(word)) best = Math.max(best, 24);
  if (best >= 24) return best;
  for (const w of r.other) {
    if (w === word || stem(w) === root) return Math.max(best, 26);
    if (w.startsWith(word) && word.length > 2) best = Math.max(best, 15);
  }
  if (best) return best;
  if (word.length > 2 && r.note.includes(word)) return 8;
  if (loose && word.length > 3) for (const w of r.titleWords) if (near(word, w, word.length > 6 ? 2 : 1)) return 10;
  return 0;
}

export function search(p: Prepared, typed: string, most = 60): Hit[] {
  const query = plain(typed).trim();
  const words = typedWords(typed);
  if (!words.length) return [];
  /** `without`: how many of the words may be missing. */
  const run = (loose: boolean, without = 0): Hit[] => {
    const hits: Hit[] = [];
    for (const r of p.ready) {
      let score = 0;
      let missing = 0;
      for (const w of words) {
        let s = one(r, w, loose);
        for (const a of p.alias.get(w) ?? []) if (s < 20) s = Math.max(s, Math.min(20, one(r, a, false) * 0.5));
        if (!s) {
          if (++missing > without) break;
        }
        score += s;
      }
      if (missing > without) continue;
      score /= words.length;
      if (r.id === query || r.bare === query) score += 60;
      else if (r.title === query) score += 50;
      else if (r.title.startsWith(query)) score += 14;
      score += (p.index.bias[r.e.g] ?? 0) - Math.min(8, r.title.length / 12);
      hits.push({ e: r.e, score });
    }
    return hits;
  };
  let hits = run(false);
  if (hits.length < 3) {
    const known = new Set(hits.map((h) => h.e));
    hits = [...hits, ...run(true).filter((h) => !known.has(h.e))];
  }
  // A whole question, or two words that few things have together: what answers most of it comes after.
  if (hits.length < 8 && words.length > 1) {
    const known = new Set(hits.map((h) => h.e));
    const least = Math.min(...hits.map((h) => h.score));
    const partial = run(false, Math.floor(words.length / 2)).filter((h) => !known.has(h.e));
    const best = Math.max(...partial.map((h) => h.score));
    const down = hits.length && best >= least ? best - least + 1 : 0;
    hits = [...hits, ...partial.map((h) => ({ e: h.e, score: h.score - down }))];
  }
  return hits.sort((a, b) => b.score - a.score || a.e.t.localeCompare(b.e.t)).slice(0, most);
}

/** The same hits by group: the group of the best answer first, and only a few of each until more are asked for. */
export function grouped(hits: Hit[], each: number): { g: number; hits: Hit[]; more: number }[] {
  const by = new Map<number, Hit[]>();
  for (const h of hits) by.set(h.e.g, [...(by.get(h.e.g) ?? []), h]);
  return [...by].map(([g, list]) => ({ g, hits: list.slice(0, each), more: Math.max(0, list.length - each) }));
}

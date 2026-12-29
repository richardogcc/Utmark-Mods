// What it takes to make a thing, worked out from the recipes of the game. Pure: the page and the tests share it.
// There is seldom one way only, so every step keeps its alternatives and the reader decides.
export type Count = readonly [id: string, count: number];
export interface Maker {
  id: string;
  /** recipe, dish, producer or build. */
  k: 'recipe' | 'dish' | 'producer' | 'build';
  /** Its name and its page. */
  n: string;
  u: string;
  /** Where it is made, already in words. */
  at?: string;
  /** The station of the engine: workbench, fire, forge, spit, pot or the piece that produces. */
  s?: string;
  i: Count[];
  o: Count[];
  /** Seconds of play that somebody is busy with it. */
  busy?: number;
  /** Seconds of play that a batch looks after itself: over the fire, in the ground, in the barrel. */
  wait?: number;
  /** Batches that fit at a time, when it is more than one. */
  room?: number;
  /** How long one batch takes, in words. */
  t?: string;
  /** Sips of water for each batch. */
  w?: number;
  /** It depends on luck: a snare, a trap. */
  luck?: boolean;
}
export interface Book {
  makers: Maker[];
  /** Things that the world gives without making them: gathered, hunted, fished. */
  wild: ReadonlySet<string>;
}
export interface Step {
  item: string;
  maker: Maker;
  need: number;
  batches: number;
  made: number;
  left: number;
}
export interface Plan {
  /** From the first thing to make to the result. */
  steps: Step[];
  /** What has to be brought. */
  raw: Map<string, number>;
  /** What has to be at hand beforehand, because making it asks for itself. */
  loops: Map<string, number>;
  /** What comes out besides, and what is left of a batch. */
  left: Map<string, number>;
  /** What was at hand and has been used. */
  had: Map<string, number>;
}

export const makersOf = (book: Book, item: string): Maker[] => book.makers.filter((m) => m.o.some(([id]) => id === item));
export const usesOf = (book: Book, item: string): Maker[] => book.makers.filter((m) => m.i.some(([id]) => id === item));

/** Farther than any chain: things that nobody makes and that are not simply gathered, as a trade or a find. */
const FOUND = 20;
/** How far each thing is from the ground: 0 what is gathered, then one more than its farthest ingredient. */
export function levels(book: Book): Map<string, number> {
  const all = new Set(book.makers.flatMap((m) => [...m.i, ...m.o].map(([id]) => id)));
  const made = new Set(book.makers.flatMap((m) => m.o.map(([id]) => id)));
  const level = new Map<string, number>();
  for (const id of all) if (book.wild.has(id) || !made.has(id)) level.set(id, book.wild.has(id) ? 0 : FOUND);
  for (let moved = true; moved; ) {
    moved = false;
    for (const m of book.makers) {
      const at = m.i.map(([id]) => level.get(id) ?? Infinity);
      const next = 1 + Math.max(0, ...at);
      if (next === Infinity) continue;
      for (const [id] of m.o)
        if (next < (level.get(id) ?? Infinity)) {
          level.set(id, next);
          moved = true;
        }
    }
  }
  return level;
}

/** The way proposed first: the one that stays nearest to the ground. Nothing for what is gathered or closes a circle. */
export function proposed(book: Book, level: Map<string, number>, item: string): Maker | undefined {
  if (book.wild.has(item)) return undefined;
  const far = (m: Maker): number => Math.max(0, ...m.i.map(([id]) => level.get(id) ?? Infinity));
  const own = level.get(item) ?? Infinity;
  return makersOf(book, item)
    .filter((m) => 1 + far(m) <= own && far(m) < Infinity)
    .toSorted((a, b) => Number(!!a.luck) - Number(!!b.luck) || far(a) - far(b) || a.id.length - b.id.length)[0];
}

const add = (to: Map<string, number>, id: string, n: number): void => void to.set(id, (to.get(id) ?? 0) + n);

/** `chosen` says how to get a thing: the id of a maker, or '' to bring it as it is. `have` is what is already at hand. */
export function plan(book: Book, item: string, count: number, chosen: ReadonlyMap<string, string> = new Map(), have: ReadonlyMap<string, number> = new Map()): Plan {
  const level = levels(book);
  const way = new Map<string, Maker | undefined>();
  const wayOf = (id: string): Maker | undefined => {
    if (!way.has(id)) {
      const c = chosen.get(id);
      way.set(id, c === '' ? undefined : (makersOf(book, id).find((m) => m.id === c) ?? proposed(book, level, id)));
    }
    return way.get(id);
  };
  // The result is always made when somebody can make it: that is what was asked for.
  if (!wayOf(item) && chosen.get(item) !== '') way.set(item, makersOf(book, item)[0]);

  // A walk in depth. What is still open above us when we meet it again closes a circle, and that link is cut.
  const order: string[] = [];
  const open = new Set<string>();
  const done = new Set<string>();
  const cut = new Set<string>();
  const visit = (id: string): void => {
    open.add(id);
    for (const [from] of wayOf(id)?.i ?? [])
      if (open.has(from)) cut.add(`${id} ${from}`);
      else if (!done.has(from)) visit(from);
    open.delete(id);
    done.add(id);
    order.push(id);
  };
  visit(item);

  const need = new Map([[item, count]]);
  const out: Plan = { steps: [], raw: new Map(), loops: new Map(), left: new Map(), had: new Map() };
  // From the result down, so that what several steps ask for is added up before it is rounded to batches.
  for (const id of order.toReversed()) {
    const asked = need.get(id) ?? 0;
    // Whoever asks for a thing wants it besides those they have.
    const had = id === item ? 0 : Math.min(asked, have.get(id) ?? 0);
    if (had) out.had.set(id, had);
    const n = asked - had;
    const maker = wayOf(id);
    if (!n) continue;
    if (!maker) {
      add(out.raw, id, n);
      continue;
    }
    const each = maker.o.filter(([x]) => x === id).reduce((s, [, c]) => s + c, 0);
    const batches = Math.ceil(n / each);
    for (const [from, c] of maker.i) add(cut.has(`${id} ${from}`) ? out.loops : need, from, c * batches);
    for (const [x, c] of maker.o) if (x !== id) add(out.left, x, c * batches);
    const left = batches * each - n;
    if (left) add(out.left, id, left);
    out.steps.unshift({ item: id, maker, need: n, batches, made: batches * each, left });
  }
  return out;
}
/** Several things at once, as if somebody ordered them together. */
export const ORDER = 'order';
export const orderOf = (book: Book, list: Count[]): Book => ({ ...book, makers: [...book.makers, { id: ORDER, k: 'build', n: '', u: '', i: list, o: [[ORDER, 1]] }] });
/** Seconds that hands are busy, and seconds that fires, barrels and fields need one batch after another. */
export function times(p: Plan): { busy: number; wait: number } {
  const of = (f: (s: Step) => number): number => p.steps.reduce((n, s) => n + f(s), 0);
  return { busy: of((s) => (s.maker.busy ?? 0) * s.batches), wait: of((s) => (s.maker.wait ?? 0) * Math.ceil(s.batches / (s.maker.room ?? 1))) };
}

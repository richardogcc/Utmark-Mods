// The small catalogue that the tools read in the browser: every item with its facts, and everything that makes something.
import { engineSource, facets } from './context.ts';
import type { Count, Maker } from './craft.ts';
import { type Entry, type Fields, type Lang, entries, find, kindOf, name, picture, valueText, withId } from './data.ts';
import { drawn, facts } from './facts.ts';
import { type Mention, mentions } from './phrases.ts';
import { amounts } from './relations.ts';
import { entryUrl } from './routes.ts';
import { pick } from './ui.ts';
import { DAY_REAL_S, TICKS, human, num, seconds, worldMinutes } from './units.ts';

/** A line of facts: label, value in words, the number behind it, and whether more of it (1) or less (-1) is better. */
export type Line = readonly [label: string, text: string, value?: number, better?: 1 | -1];
export interface Thing {
  n: string;
  u: string;
  p?: string;
  /** Grams of one. */
  g?: number;
  /** Where it comes from when nobody makes it: a phrase and some names. */
  from?: (readonly [phrase: string, names: string])[];
  wild?: true;
  /** What it is, group by group: the item, and also the tool, the weapon, the food… */
  facts: (readonly [group: string, lines: Line[]])[];
  /** What is recovered when it is taken apart. */
  back?: Count[];
  piece?: true;
  /** The part of the building menu where a piece is, when it is in it. */
  k?: string;
  /** What it is for whoever chooses gear: tool, arms, shield, worn. */
  c?: string[];
  /** The simplest tool that gets it, by its id. */
  by?: string;
  /** In the guide, the hint that stands for a surprise. */
  x?: string;
}
export interface Catalogue {
  things: Record<string, Thing>;
  makers: Maker[];
}

/** How one of the two areas speaks of the same things. */
export interface Side {
  url(l: Lang, e: Entry): string;
  name(l: Lang, e: Entry): string;
  facts(l: Lang, e: Entry): Thing['facts'];
  /** Where an item comes from when nobody makes it. */
  from(e: Entry): Mention[];
  /** What only this area says of a thing. */
  more?(l: Lang, e: Entry): Partial<Thing>;
}

/** What nobody can look for on purpose does not make a good first way. */
const isRelic = (e: Entry): boolean => e.rec.id.includes(':relic_');
const WILD = new Set(['core:flora', 'core:fauna', 'core:fish', 'core:livestock']);
const pairs = (e: Entry, field: string): Count[] => amounts(e.rec[field]).map((a) => [a.item, a.count] as const);

/** The value of a field in words, as the pages of the records tell it. */
export function told(l: Lang, e: Entry, field: string): string {
  const v = e.rec[field];
  const one = (x: unknown): string => {
    if (typeof x === 'number') return human(l, e.kind, field, x) ?? num(l, x);
    if (typeof x === 'boolean') return x ? pick(l, 'Yes', 'Sí') : 'No';
    const s = String(x);
    if (field === 'tags') return s;
    const r = withId(s)[0];
    return r ? name(l, r) : (valueText[s]?.[l] ?? s);
  };
  if (v && typeof v === 'object' && !Array.isArray(v)) return drawn(l, v);
  return Array.isArray(v) ? v.filter((x) => typeof x !== 'object').map(one).join(', ') : one(v);
}
const lines = (l: Lang, e: Entry): Line[] =>
  facts(l, e).map((f) => (typeof f.value === 'number' ? [f.label, told(l, e, f.field.name), f.value] : [f.label, told(l, e, f.field.name)]));

const MADE = ['core:recipe', 'core:dish', 'core:producer'];
const CREATORS: Side = {
  url: entryUrl,
  name,
  facts: (l, e) => [[kindOf(e.kind)[l].one, lines(l, e)], ...facets(e).filter((x) => x.kind !== 'core:fish').map((x) => [kindOf(x.kind)[l].one, lines(l, x)] as const)],
  from: (e) => mentions(e).filter((m) => m.way === 'get' && !m.links.every((x) => MADE.includes(x.from.kind))),
};

function makerOf(l: Lang, e: Entry, side: Side): Maker {
  const base = { id: e.rec.id, n: side.name(l, e), u: side.url(l, e), i: pairs(e, 'inputs'), o: pairs(e, 'outputs') };
  const n = (f: string): number => (typeof e.rec[f] === 'number' ? (e.rec[f] as number) : 0);
  // A station that is a piece goes by the name of the piece: the forge of a recipe and that of a producer are one.
  const word = (s: string): string => {
    const piece = find('core:piece', `core:${s}`);
    return piece ? side.name(l, piece) : (valueText[s]?.[l] ?? s);
  };
  if (e.kind === 'core:recipe') {
    const s = String(e.rec.station ?? 'none');
    return { ...base, k: 'recipe', at: s === 'none' ? pick(l, 'By hand, anywhere', 'A mano, en cualquier sitio') : word(s), s, busy: n('ticks') / TICKS, t: seconds(l, n('ticks') / TICKS) };
  }
  if (e.kind === 'core:dish') {
    const s = String(e.rec.utensil);
    return { ...base, k: 'dish', at: word(s), s, wait: n('seconds'), t: seconds(l, n('seconds')), ...(n('water') ? { w: n('water') } : {}) };
  }
  const piece = find('core:piece', e.rec.piece);
  return {
    ...base,
    k: 'producer',
    at: piece ? side.name(l, piece) : '',
    s: String(e.rec.piece),
    wait: (n('minutes') * DAY_REAL_S) / 1440,
    ...(n('capacity') > 1 ? { room: n('capacity') } : {}),
    t: worldMinutes(l, n('minutes')),
    ...(n('water') ? { w: n('water') } : {}),
    ...(e.rec.chance ? { luck: true } : {}),
  };
}

export function catalogue(l: Lang, side: Side = CREATORS): Catalogue {
  const things: Record<string, Thing> = {};
  for (const e of entries('core:item')) {
    const get = side.from(e);
    const from = get.map((m) => [m[l], m.links.slice(0, 4).map((x) => side.name(l, x.from)).join(', ') + (m.links.length > 4 ? '…' : '')] as const);
    const source = engineSource[e.rec.id];
    const back = pairs(e, 'salvage_returns');
    things[e.rec.id] = {
      n: side.name(l, e),
      u: side.url(l, e),
      p: picture(e),
      g: Number(e.rec.weight_g ?? 0),
      ...(from.length || source ? { from: [...(source ? [[source[l], ''] as const] : []), ...from] } : {}),
      ...((source && !isRelic(e)) || get.some((m) => m.links.some((x) => WILD.has(x.from.kind))) ? { wild: true as const } : {}),
      facts: side.facts(l, e),
      ...(back.length ? { back } : {}),
      ...side.more?.(l, e),
    };
  }
  const makers = MADE.flatMap((k) => entries(k)).map((e) => makerOf(l, e, side)).filter((m) => m.o.length);
  for (const e of entries('core:piece')) {
    // Without a cost it is not built: the world brings it.
    if (!pairs(e, 'cost').length) continue;
    things[e.rec.id] ??= { n: side.name(l, e), u: side.url(l, e), p: picture(e), piece: true, facts: side.facts(l, e), ...side.more?.(l, e) };
    makers.push({ id: `build:${e.rec.id}`, k: 'build', n: side.name(l, e), u: side.url(l, e), at: pick(l, 'With the building menu', 'Con el menú de construcción'), i: pairs(e, 'cost'), o: [[e.rec.id, 1]] });
  }
  return { things, makers };
}
export const isEquippable = (e: Entry): boolean => facets(e).some((x) => ['core:tool', 'core:weapon', 'core:bow', 'core:wearable', 'core:rod'].includes(x.kind));
export const isConsumable = (e: Entry): boolean => facets(e).some((x) => x.kind === 'core:food');
export const isCraftable = (e: Entry): boolean =>
  ['core:recipe', 'core:dish', 'core:producer'].some((k) => entries(k).some((m) => (m.rec.outputs as Fields[] | undefined)?.some((o) => o.item === e.rec.id)));

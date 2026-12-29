// How a plan is drawn: what to bring, in which order to make things and which other ways there are. The calculator of each
// area and the building planner share it.
import type { Catalogue } from '../../lib/book.ts';
import { type Book, type Plan, makersOf, times } from '../../lib/craft.ts';
import { wish } from '../spoilers.ts';
import { el, image, lang, link, num, say, weight } from './kit.ts';

export interface Bench {
  cat: Catalogue;
  book: Book;
  /** How each thing is got, when the reader has said it: the id of a maker, or '' to bring it as it is. */
  chosen: Map<string, string>;
  /** What the reader already has. Without it the plan does not ask. */
  have?: Map<string, number>;
  /** What was asked for: it is always made. */
  asked: () => string;
  again: (focus: string) => void;
}
export const bookOf = ({ things, makers }: Catalogue): Book => ({ makers, wild: new Set(Object.keys(things).filter((id) => things[id]?.wild)) });
/** Whether something can be named as it is: in the guide a surprise waits until the reader wants everything. */
export const open = (cat: Catalogue, id: string): boolean => !cat.things[id]?.x || wish() === 'all';

/** Seconds as a clock says them. */
export function clock(s: number): string {
  if (s < 60) return `${num(Math.round(s))} s`;
  const m = Math.round(s / 60);
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`;
}
export function thing({ cat }: Pick<Bench, 'cat'>, id: string, n?: number, size = 36): HTMLElement {
  const t = cat.things[id];
  const shown = open(cat, id);
  const word = shown ? (t?.n ?? id) : say('Something to discover', 'Algo por descubrir');
  return link(t?.u ?? '#', 'ref', image(shown ? t?.p : undefined, size), el('span', '', n !== undefined && el('b', 'num', `${num(n)} × `), el('span', 'word', word)));
}
export const grams = ({ cat }: Pick<Bench, 'cat'>, list: Iterable<readonly [string, number]>): number => [...list].reduce((s, [id, n]) => s + (cat.things[id]?.g ?? 0) * n, 0);
const byName = ({ cat }: Pick<Bench, 'cat'>, m: Map<string, number>): [string, number][] => [...m].toSorted(([a], [b]) => (cat.things[a]?.n ?? a).localeCompare(cat.things[b]?.n ?? b, lang));

function from(b: Bench, id: string): string {
  const t = b.cat.things[id];
  // Of what is simply picked up, that is enough.
  return (t?.from ?? []).slice(0, t?.wild ? 1 : 2).map(([phrase, names]) => (names ? `${phrase}: ${names}` : phrase)).join('. ').replace('…. ', '… ');
}
function ways(b: Bench, id: string, now: string): HTMLElement | undefined {
  const list = makersOf(b.book, id).filter((m) => m.o.every(([x]) => open(b.cat, x)));
  const asIs = id !== b.asked();
  if (list.length + (asIs ? 1 : 0) < 2) return undefined;
  const s = el('select', 'field');
  s.append(...list.map((m) => new Option(`${m.n} (${m.at ?? ''})`, m.id, false, m.id === now)));
  if (asIs) s.append(new Option(b.cat.things[id]?.wild ? say('Gather it', 'Recogerlo') : say('Bring it as it is', 'Llevarlo ya hecho'), '', false, now === ''));
  s.addEventListener('change', () => {
    b.chosen.set(id, s.value);
    b.again(`way-${id}`);
  });
  s.dataset.for = `way-${id}`;
  return el('label', 'ways', el('span', '', say('How to get it', 'Cómo conseguirlo')), s);
}
/** How many of a thing the reader already has. */
function had(b: Bench, id: string): HTMLElement | undefined {
  const have = b.have;
  if (!have || id === b.asked()) return undefined;
  const i = el('input', 'field num');
  i.type = 'number';
  i.min = '0';
  i.max = '9999';
  i.inputMode = 'numeric';
  i.placeholder = '0';
  if (have.get(id)) i.value = String(have.get(id));
  i.dataset.for = `had-${id}`;
  i.setAttribute('aria-label', say(`How many you have: ${b.cat.things[id]?.n}`, `Cuántos tienes: ${b.cat.things[id]?.n}`));
  i.addEventListener('change', () => {
    const n = Math.min(9999, Math.max(0, Math.floor(Number(i.value) || 0)));
    if (n) have.set(id, n);
    else have.delete(id);
    b.again(`had-${id}`);
  });
  return el('label', 'had', say('I have', 'Tengo'), i);
}
export function list(b: Bench, m: Map<string, number>, note = true): HTMLElement {
  return el(
    'ul',
    'bring',
    ...byName(b, m).map(([id, n]) => {
      const tool = b.cat.things[id]?.by;
      const li = el('li', '', thing(b, id, n), note && el('p', 'soft small', from(b, id)), note && !!tool && el('p', 'soft small', say('You need: ', 'Hace falta: '), link(b.cat.things[tool]?.u ?? '#', '', b.cat.things[tool]?.n ?? tool)));
      const w = note ? ways(b, id, '') : undefined;
      if (w) li.append(w);
      const h = note ? had(b, id) : undefined;
      if (h) li.append(h);
      return li;
    }),
  );
}
export function summary(b: Bench, p: Plan): string {
  const g = grams(b, p.raw);
  const t = times(p);
  const water = p.steps.reduce((s, x) => s + (x.maker.w ?? 0) * x.batches, 0);
  const at = [...new Set(p.steps.filter((x) => x.maker.k !== 'build' && x.maker.s !== 'none').map((x) => x.maker.at ?? ''))];
  return [
    g && `${weight(g)} ${say('to carry', 'que cargar')}`,
    t.busy && `${clock(t.busy)} ${say('of crafting', 'de fabricación')}`,
    t.wait && `${clock(t.wait)} ${say('of waiting if one place does it all', 'de espera si lo hace todo un solo puesto')}`,
    water && `${num(water)} ${say('sips of fresh water', 'tragos de agua dulce')}`,
    at.length && `${say('you need', 'necesitas')}: ${at.map((x) => x.charAt(0).toLowerCase() + x.slice(1)).join(', ')}`,
  ]
    .filter(Boolean)
    .join(' · ');
}
export const asText = (b: Bench, p: Plan, ids: boolean): string[] => [
  ...[...p.raw, ...p.loops].map(([id, c]) => `- ${c} × ${b.cat.things[id]?.n}${ids ? ` (${id})` : ''}`),
  '',
  ...p.steps.filter((s) => s.maker.n).map((s, i) => `${i + 1}. ${s.batches} × ${s.maker.n} (${s.maker.at})`),
];
/** Everything below the title of the answer. */
export function drawn(b: Bench, p: Plan, bring = say('What to bring', 'Qué hay que reunir')): HTMLElement[] {
  const real = p.steps.filter((s) => s.maker.n);
  const steps = real.map((s) => {
    const li = el(
      'li',
      '',
      el('div', 'does', thing(b, s.item, s.made), el('p', 'soft small', `${s.batches} × `, link(s.maker.u, '', s.maker.n), ` · ${s.maker.at}`, s.maker.t && ` · ${s.maker.t}${s.batches > 1 ? say(' each', ' cada vez') : ''}`)),
      el('ul', 'refs', ...s.maker.i.map(([id, c]) => el('li', '', thing(b, id, c * s.batches, 24)))),
      s.maker.luck && el('p', 'soft small', say('It depends on luck: count these as tries that succeed.', 'Depende de la suerte: cuenta los intentos que salen bien.')),
      s.left > 0 && el('p', 'soft small', say(`${num(s.left)} left over: each batch gives ${num(s.made / s.batches)}.`, `Sobran ${num(s.left)}: cada tanda da ${num(s.made / s.batches)}.`)),
    );
    const w = ways(b, s.item, s.maker.id);
    if (w) li.append(w);
    const h = had(b, s.item);
    if (h) li.append(h);
    return li;
  });
  const beside = new Map([...p.left].filter(([id]) => !p.steps.some((s) => s.item === id)));
  return [
    ...(p.raw.size ? [el('h2', '', bring), list(b, p.raw)] : []),
    ...(p.had.size
      ? [
          el('h2', '', say('What you already have', 'Lo que ya tienes')),
          el('ul', 'bring', ...byName(b, p.had).map(([id, n]) => {
            const h = had(b, id);
            return el('li', '', thing(b, id, n), el('p', 'soft small', say('taken off the bill', 'descontado de la cuenta')), h);
          })),
        ]
      : []),
    ...(p.loops.size
      ? [el('h2', '', say('What you must have before', 'Lo que hay que tener de antes')), el('p', '', say('Making it asks for the thing itself, so the first ones have to come from elsewhere.', 'Para hacerlo hace falta la propia cosa, así que las primeras tienen que venir de otra parte.')), list(b, p.loops, false)]
      : []),
    ...(steps.length ? [el('h2', '', say('In this order', 'En este orden')), el('ol', 'steps', ...steps)] : []),
    ...(beside.size ? [el('h2', '', say('What also comes out', 'Lo que sale además')), list(b, beside, false)] : []),
  ];
}

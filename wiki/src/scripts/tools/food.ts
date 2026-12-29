// The food planner: the table that the page brings, sorted and sifted, and how far what is taken goes.
import { wish } from '../spoilers.ts';
import { address, button, el, lang, must, num, plain, say, weight } from './kit.ts';
import { keepPlan } from './lists.ts';

const out = must('[data-out]');
const body = must('[data-foods]');
const none = must('[data-none]');
const field = (name: string): HTMLInputElement => must<HTMLInputElement>(`[name=${name}]`);
const [people, days, find, keeps] = ['people', 'days', 'find', 'keeps'].map(field) as [HTMLInputElement, HTMLInputElement, HTMLInputElement, HTMLInputElement];
const sort = must<HTMLSelectElement>('[name=sort]');
const of = (tr: HTMLElement, f: string): number => Number(tr.dataset[f] ?? 0);
const rows = [...body.querySelectorAll<HTMLTableRowElement>('tr')].map((tr) => ({ tr, find: plain(tr.dataset.find ?? ''), take: must<HTMLInputElement>('input', tr) }));
for (const x of document.querySelectorAll<HTMLElement>('[data-scripted]')) x.hidden = false;
const given = new URLSearchParams(location.search);
const count = (i: HTMLInputElement): number => Math.min(99, Math.max(1, Math.floor(Number(i.value) || 1)));
for (const i of [people, days]) if (Number(given.get(i.name)) > 0) i.value = String(Math.min(99, Math.floor(Number(given.get(i.name)))));
const taken = new Map((given.get('take') ?? '').split(',').map((x) => x.split('~') as [string, string]));
for (const r of rows) if (Number(taken.get(r.tr.dataset.id ?? '')) > 0) r.take.value = String(Math.min(999, Math.floor(Number(taken.get(r.tr.dataset.id ?? '')))));

/** Zero hours means that it never spoils. */
const lasts = (tr: HTMLElement): number => of(tr, 'hours') || Infinity;
const ORDER: Record<string, (a: HTMLElement, b: HTMLElement) => number> = {
  food: (a, b) => of(b, 'food') - of(a, 'food'),
  drink: (a, b) => of(b, 'drink') - of(a, 'drink'),
  hours: (a, b) => (lasts(a) === lasts(b) ? of(b, 'food') - of(a, 'food') : lasts(b) - lasts(a)),
  light: (a, b) => of(b, 'food') / of(b, 'g') - of(a, 'food') / of(a, 'g'),
  name: (a, b) => (a.dataset.name ?? '').localeCompare(b.dataset.name ?? '', lang),
};
function order(): void {
  const by = ORDER[sort.value] ?? ORDER.food;
  if (by) body.append(...rows.map((r) => r.tr).toSorted(by));
}
function sift(): void {
  const words = plain(find.value).split(/\s+/).filter(Boolean);
  let shown = 0;
  for (const { tr, find: text } of rows) {
    tr.hidden = !words.every((w) => text.includes(w)) || (keeps.checked && lasts(tr) < count(days) * 24) || (tr.dataset.secretRow !== undefined && wish() !== 'all');
    if (!tr.hidden) shown++;
  }
  none.hidden = shown > 0;
}
function meter(name: string, have: number, need: number): HTMLElement {
  const bar = el('span');
  bar.style.setProperty('--part', String(Math.min(1, have / need)));
  return el('div', 'meter', el('span', '', name), bar, el('span', 'num', `${num(Math.round(have))} / ${num(Math.round(need))}`));
}
function show(): void {
  const n = count(people) * count(days);
  const food = n * Number(out.dataset.food);
  const drink = n * Number(out.dataset.drink);
  const take = rows.map((r) => ({ tr: r.tr, c: Math.min(999, Math.max(0, Math.floor(Number(r.take.value) || 0))) })).filter((x) => x.c);
  const sum = (f: string): number => take.reduce((s, x) => s + of(x.tr, f) * x.c, 0);
  address({ people: count(people) > 1 ? String(count(people)) : undefined, days: String(count(days)), take: take.map((x) => `${x.tr.dataset.id}~${x.c}`).join(',') });
  const early = take.filter((x) => lasts(x.tr) < count(days) * 24);
  const [f, d] = [sum('food'), sum('drink')];
  const sips = Math.ceil(Math.max(0, drink - d) / (Number(out.dataset.sip) || 1));
  const acts = el('p', 'acts');
  if (take.length) {
    acts.append(
      keepPlan('materials', () => ({ id: `food:${count(people)}x${count(days)}`, n: say(`Food for ${count(people)} × ${count(days)} days`, `Comida para ${count(people)} × ${count(days)} días`), u: location.pathname + location.search, list: take.map((x) => ({ id: x.tr.dataset.id ?? '', n: x.tr.dataset.name ?? '', c: x.c })) }), say('Save this food', 'Guardar esta comida')),
      button(say('Start again', 'Empezar de nuevo'), () => {
        for (const r of rows) r.take.value = '';
        show();
      }, 'quiet'),
    );
  }
  const who = count(people) === 1 ? say('one person', 'una persona') : say(`${count(people)} people`, `${count(people)} personas`);
  const when = say(`${count(days)} ${count(days) === 1 ? 'day' : 'days'} of the world`, `${count(days)} ${count(days) === 1 ? 'día' : 'días'} del mundo`);
  out.replaceChildren(
    el('p', '', say(`For ${who} at rest during ${when}, ${num(count(days) * 40)} minutes of play:`, `Para ${who} en reposo durante ${when}, ${num(count(days) * 40)} minutos de juego:`)),
    meter(say('Food', 'Comida'), f, food),
    meter(say('Drink', 'Bebida'), d, drink),
    el(
      'p',
      'soft',
      !take.length
        ? say('Write how many you take of each food beside its name.', 'Escribe junto a cada comida cuántas llevas.')
        : [
            say(`It weighs ${weight(sum('g'))}.`, `Pesa ${weight(sum('g'))}.`),
            f < food ? say(`${num(Math.ceil(food - f))} points of food are missing.`, `Faltan ${num(Math.ceil(food - f))} puntos de comida.`) : say('There is enough food.', 'Hay comida de sobra.'),
            sips ? say(`Drink ${num(sips)} sips of water besides.`, `Bebe además ${num(sips)} tragos de agua.`) : '',
          ].filter(Boolean).join(' '),
    ),
    ...(early.length ? [el('p', 'note warn', say('It will spoil before the end: ', 'Se estropeará antes del final: '), early.map((x) => x.tr.dataset.name).join(', '), '.')] : []),
    ...(take.length ? [acts] : []),
  );
}
const again = (): void => (sift(), show());
for (const i of [people, days, keeps]) i.addEventListener('input', again);
find.addEventListener('input', sift);
sort.addEventListener('change', order);
for (const r of rows) r.take.addEventListener('input', show);
document.addEventListener('spoilers', sift);
order();
again();

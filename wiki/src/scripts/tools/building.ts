// The building planner: pieces and how many of each, and everything they ask for.
import type { Catalogue } from '../../lib/book.ts';
import { type Count, ORDER, orderOf, plan } from '../../lib/craft.ts';
import { address, button, el, lang, load, must, num, picker, say } from './kit.ts';
import { keepPlan } from './lists.ts';
import { type Bench, asText, bookOf, drawn, list, open, summary, thing } from './workshop.ts';

const out = must('[data-out]');
const rows = must('[data-rows]');
const data = await load<Catalogue>(`/data/guide.${lang}.json`, out);
if (data) start(data);

function start(cat: Catalogue): void {
  const { things } = cat;
  const pieces = Object.keys(things).filter((id) => things[id]?.piece && things[id]?.k);
  const asked = new URLSearchParams(location.search);
  const pairs = (name: string): [string, string][] => (asked.get(name) ?? '').split(',').filter((x) => x.includes('~')).map((x) => x.split('~') as [string, string]);
  const amounts = (name: string): Map<string, number> => new Map(pairs(name).map(([id, n]): [string, number] => [id, Number(n)]).filter(([id, n]) => things[id] && Number.isInteger(n) && n > 0 && n <= 9999));
  const wanted = new Map([...amounts('p')].filter(([id]) => pieces.includes(id)));
  if (!asked.has('p')) for (const [id, n] of JSON.parse(rows.dataset.rows || '[]') as Count[]) wanted.set(id, n);
  const have = amounts('have');
  const chosen = new Map(pairs('via'));
  const base = bookOf(cat);
  const bench: Bench = { cat, book: base, chosen, have, asked: () => ORDER, again: (focus) => show(focus) };
  const options = () => pieces.filter((id) => open(cat, id)).map((id) => ({ id, n: things[id]?.n ?? id, p: things[id]?.p, k: things[id]?.k })).toSorted((a, b) => a.n.localeCompare(b.n, lang));
  const adding = picker(must<HTMLInputElement>('[name=item]'), options(), (o) => {
    wanted.set(o.id, (wanted.get(o.id) ?? 0) + 1);
    adding.show('');
    lines();
    show();
    rows.querySelector<HTMLInputElement>(`[data-piece="${CSS.escape(o.id)}"]`)?.focus();
  });

  function lines(): void {
    rows.replaceChildren(
      ...[...wanted].map(([id, n]) => {
        const i = el('input', 'field num');
        i.type = 'number';
        i.min = '1';
        i.max = '9999';
        i.inputMode = 'numeric';
        i.value = String(n);
        i.dataset.piece = id;
        i.setAttribute('aria-label', say(`How many: ${things[id]?.n}`, `Cuántas: ${things[id]?.n}`));
        i.addEventListener('input', () => {
          const c = Math.floor(Number(i.value));
          if (c < 1 || c > 9999 || !Number.isFinite(c)) return;
          wanted.set(id, c);
          show();
        });
        const drop = button(say('Remove', 'Quitar'), () => {
          wanted.delete(id);
          lines();
          show();
        }, 'quiet');
        drop.setAttribute('aria-label', `${say('Remove', 'Quitar')} ${things[id]?.n}`);
        return el('li', '', i, thing(bench, id, undefined, 40), drop);
      }),
    );
  }
  function show(focus?: string): void {
    const line = (m: Map<string, number>): string => [...m].map(([id, n]) => `${id}~${n}`).join(',');
    if (!wanted.size) {
      address({ p: ',' });
      return out.replaceChildren(el('p', 'soft', say('Add a piece above to begin.', 'Añade una pieza arriba para empezar.')));
    }
    const list_: Count[] = [...wanted];
    // The pieces are placed, not carried: the plan asks for their cost.
    const cost = new Map<string, number>();
    for (const [id, n] of list_) for (const [x, c] of base.makers.find((m) => m.id === `build:${id}`)?.i ?? []) cost.set(x, (cost.get(x) ?? 0) + c * n);
    bench.book = orderOf(base, [...cost]);
    const p = plan(bench.book, ORDER, 1, chosen, have);
    const used = new Set([...p.raw.keys(), ...p.steps.map((s) => s.item)]);
    address({ p: line(wanted), have: line(have), via: [...chosen].filter(([id]) => used.has(id)).map(([id, m]) => `${id}~${m}`).join(',') });
    const total = list_.reduce((s, [, n]) => s + n, 0);
    const title = say(`${num(total)} ${total === 1 ? 'piece' : 'pieces'}`, `${num(total)} ${total === 1 ? 'pieza' : 'piezas'}`);
    const tools = [...new Set([...p.raw.keys()].flatMap((id) => things[id]?.by ?? []))];
    const names = list_.map(([id, n]) => `${n} × ${things[id]?.n}`);
    const link = location.pathname + location.search;
    const copy = button(say('Copy as text', 'Copiar como texto'), () => (copy.dataset.copy = [title, ...names.map((x) => `- ${x}`), '', ...asText(bench, p, false)].join('\n')));
    out.replaceChildren(
      el('div', 'result', el('p', 'total', title), el('p', 'soft', summary(bench, p) || say('You have everything it takes.', 'Tienes todo lo que hace falta.'))),
      el('h2', '', say('What the pieces ask for', 'Lo que piden las piezas')),
      el('p', 'soft', say('The building menu takes it from your pack as you place each piece, so you do not have to carry it all at once.', 'El menú de construcción lo toma de tu bolsa al colocar cada pieza, así que no hace falta cargarlo todo de una vez.')),
      list(bench, cost, false),
      ...(tools.length ? [el('h2', '', say('Tools to gather it', 'Herramientas para reunirlo')), el('ul', 'refs', ...tools.map((id) => el('li', '', thing(bench, id, undefined, 32))))] : []),
      ...drawn(bench, p, say('What to gather', 'Qué hay que reunir')),
      el('p', 'acts', copy, keepPlan('builds', () => ({ id: `build:${names.join('+')}`.slice(0, 200), n: names.join(', ').slice(0, 200), u: link, list: [...p.raw, ...p.loops].map(([id, c]) => ({ id, n: things[id]?.n ?? id, c })) }))),
    );
    if (focus) out.querySelector<HTMLElement>(`[data-for="${CSS.escape(focus)}"]`)?.focus();
  }
  document.addEventListener('spoilers', () => {
    adding.fill(options());
    lines();
    show();
  });
  lines();
  show();
}

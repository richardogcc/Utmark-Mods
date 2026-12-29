// The ingredient calculator: what is brought, what is made on the way and the other ways there are. Both areas use it.
import { address as pageAt } from '../../lib/address.ts';
import type { Catalogue } from '../../lib/book.ts';
import { type Plan, plan } from '../../lib/craft.ts';
import { address, button, el, lang, link, load, must, picker, say } from './kit.ts';
import { keepPlan } from './lists.ts';
import { type Bench, asText, bookOf, drawn, open, summary, thing } from './workshop.ts';

const out = must('[data-out]');
const guide = out.dataset.out === 'guide';
const count = must<HTMLInputElement>('[name=n]');
const data = await load<Catalogue>(`/data/${guide ? 'guide' : 'catalogue'}.${lang}.json`, out);
if (data) start(data);

function start(cat: Catalogue): void {
  const { things, makers } = cat;
  const made = new Set(makers.flatMap((m) => m.o.map(([id]) => id)));
  const kind = (id: string): string => (things[id]?.piece ? say('Building piece', 'Pieza de construcción') : guide ? say('Object', 'Objeto') : id);
  const options = () =>
    [...made]
      // Without a place in the building menu nobody can choose to build it.
      .filter((id) => open(cat, id) && !(guide && things[id]?.piece && !things[id]?.k))
      .map((id) => ({ id, n: things[id]?.n ?? id, p: things[id]?.p, k: kind(id) }))
      .toSorted((a, b) => a.n.localeCompare(b.n, lang));
  const asked = new URLSearchParams(location.search);
  const pairs = (name: string): [string, string][] => (asked.get(name) ?? '').split(',').filter((x) => x.includes('~')).map((x) => x.split('~') as [string, string]);
  let item = made.has(asked.get('item') ?? '') ? (asked.get('item') as string) : 'core:bearded_axe';
  if (!made.has(item)) item = options()[0]?.id ?? '';
  const chosen = new Map(pairs('via'));
  const have = new Map(pairs('have').map(([id, n]): [string, number] => [id, Number(n)]).filter(([id, n]) => things[id] && Number.isInteger(n) && n > 0));
  const wanted = Number(asked.get('n'));
  if (Number.isInteger(wanted) && wanted > 0 && wanted <= 9999) count.value = String(wanted);
  const bench: Bench = { cat, book: bookOf(cat), chosen, ...(guide && { have }), asked: () => item, again: (focus) => show(focus) };
  const many = (): number => Math.min(9999, Math.max(1, Math.round(Number(count.value) || 1)));

  function show(focus?: string): void {
    const n = many();
    const p: Plan = plan(bench.book, item, n, chosen, guide ? have : undefined);
    // Only the choices that still count stay in the address.
    const used = new Set([...p.raw.keys(), ...p.steps.map((s) => s.item)]);
    const via = [...chosen].filter(([id]) => used.has(id)).map(([id, m]) => `${id}~${m}`);
    address({ item, n: n > 1 ? String(n) : undefined, via: via.join(','), have: [...have].map(([id, c]) => `${id}~${c}`).join(',') });
    const title = `${n} × ${things[item]?.n}`;
    out.replaceChildren(
      el('div', 'result', thing(bench, item, n, 64), el('p', 'soft', summary(bench, p) || say('You have everything it takes.', 'Tienes todo lo que hace falta.'))),
      ...drawn(bench, p),
      el(
        'p',
        'acts',
        copy(() => [title, '', ...asText(bench, p, !guide)].join('\n')),
        guide
          ? keepPlan('materials', () => ({ id: `make:${item}`, n: title, u: location.pathname + location.search, list: [...p.raw, ...p.loops].map(([id, c]) => ({ id, n: things[id]?.n ?? id, c })) }))
          : link(`${pageAt(lang, 'reference/recipes/explorer')}?uses=${encodeURIComponent(item)}`, 'button', say('What it is good for', 'Para qué sirve')),
      ),
    );
    if (focus) out.querySelector<HTMLElement>(`[data-for="${CSS.escape(focus)}"]`)?.focus();
  }
  const copy = (what: () => string): HTMLElement => {
    const b = button(say('Copy as text', 'Copiar como texto'), () => (b.dataset.copy = what()));
    return b;
  };
  const search = picker(must('[name=item]'), options(), (o) => {
    item = o.id;
    show();
  });
  if (open(cat, item)) search.show(item);
  count.addEventListener('input', () => show());
  document.addEventListener('spoilers', () => {
    search.fill(options());
    show();
  });
  show();
}

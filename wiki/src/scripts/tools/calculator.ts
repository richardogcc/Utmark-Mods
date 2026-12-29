// The ingredient calculator: what is brought, what is made on the way and the other ways there are.
import type { Catalogue } from '../../lib/book.ts';
import { type Book, type Plan, makersOf, plan } from '../../lib/craft.ts';
import { address, button, el, image, lang, link, load, must, num, picker, say, weight } from './kit.ts';

const out = must('[data-out]');
const count = must<HTMLInputElement>('[name=n]');
const data = await load<Catalogue>(`/data/catalogue.${lang}.json`, out);
if (data) start(data);

function start({ things, makers }: Catalogue): void {
  const book: Book = { makers, wild: new Set(Object.keys(things).filter((id) => things[id]?.wild)) };
  const made = new Set(makers.flatMap((m) => m.o.map(([id]) => id)));
  const options = [...made]
    .map((id) => ({ id, n: things[id]?.n ?? id, p: things[id]?.p, k: things[id]?.piece ? say('Building piece', 'Pieza de construcción') : id }))
    .toSorted((a, b) => a.n.localeCompare(b.n, lang));
  const asked = new URLSearchParams(location.search);
  let item = made.has(asked.get('item') ?? '') ? (asked.get('item') as string) : 'core:bearded_axe';
  if (!made.has(item)) item = options[0]?.id ?? '';
  const chosen = new Map((asked.get('via') ?? '').split(',').filter((x) => x.includes('~')).map((x) => x.split('~') as [string, string]));
  const wanted = Number(asked.get('n'));
  if (Number.isInteger(wanted) && wanted > 0 && wanted <= 9999) count.value = String(wanted);

  const thing = (id: string, n?: number, size = 36): HTMLElement => {
    const t = things[id];
    return link(t?.u ?? '#', 'ref', image(t?.p, size), el('span', '', n !== undefined && el('b', 'num', `${num(n)} × `), el('span', 'word', t?.n ?? id)));
  };
  const from = (id: string): string => {
    const f = things[id]?.from ?? [];
    return f.slice(0, 2).map(([phrase, names]) => (names ? `${phrase}: ${names}` : phrase)).join('. ').replace('…. ', '… ');
  };
  const ways = (id: string, now: string): HTMLElement | undefined => {
    const list = makersOf(book, id);
    const asIs = id !== item;
    if (list.length + (asIs ? 1 : 0) < 2) return undefined;
    const s = el('select', 'field');
    s.append(...list.map((m) => new Option(`${m.n} (${m.at ?? ''})`, m.id, false, m.id === now)));
    if (asIs) s.append(new Option(say('Bring it as it is', 'Llevarlo ya hecho'), '', false, now === ''));
    s.addEventListener('change', () => {
      chosen.set(id, s.value);
      show(id);
    });
    s.dataset.for = id;
    return el('label', 'ways', el('span', '', say('How to get it', 'Cómo conseguirlo')), s);
  };
  const list = (m: Map<string, number>, note = true): HTMLElement =>
    el(
      'ul',
      'bring',
      ...[...m]
        .toSorted(([a], [b]) => (things[a]?.n ?? a).localeCompare(things[b]?.n ?? b, lang))
        .map(([id, n]) => {
          const li = el('li', '', thing(id, n), note && el('p', 'soft small', from(id)));
          const w = note ? ways(id, '') : undefined;
          if (w) li.append(w);
          return li;
        }),
    );

  const summary = (p: Plan): string => {
    const g = [...p.raw].reduce((s, [id, n]) => s + (things[id]?.g ?? 0) * n, 0);
    const busy = p.steps.reduce((s, x) => s + (x.maker.busy ?? 0) * x.batches, 0);
    const water = p.steps.reduce((s, x) => s + (x.maker.w ?? 0) * x.batches, 0);
    const at = [...new Set(p.steps.filter((x) => x.maker.k !== 'build' && x.maker.s !== 'none').map((x) => x.maker.at ?? ''))];
    return [
      g && `${weight(g)} ${say('to carry', 'que cargar')}`,
      busy && `${num(busy)} s ${say('of crafting', 'de fabricación')}`,
      water && `${num(water)} ${say('sips of fresh water', 'tragos de agua dulce')}`,
      at.length && `${say('you need', 'necesitas')}: ${at.join(', ')}`,
    ]
      .filter(Boolean)
      .join(' · ');
  };
  const text = (p: Plan, n: number): string =>
    [
      `${n} × ${things[item]?.n}`,
      '',
      ...[...p.raw, ...p.loops].map(([id, c]) => `- ${c} × ${things[id]?.n} (${id})`),
      '',
      ...p.steps.map((s, i) => `${i + 1}. ${s.batches} × ${s.maker.n} (${s.maker.at})`),
    ].join('\n');

  function show(focus?: string): void {
    const n = Math.min(9999, Math.max(1, Math.round(Number(count.value) || 1)));
    const p = plan(book, item, n, chosen);
    // Only the choices that still count stay in the address.
    const used = new Set([...p.raw.keys(), ...p.steps.map((s) => s.item)]);
    const via = [...chosen].filter(([id]) => used.has(id)).map(([id, m]) => `${id}~${m}`);
    address({ item, n: n > 1 ? String(n) : undefined, via: via.join(',') });
    const steps = p.steps.map((s) => {
      const luck = s.maker.luck && el('p', 'soft small', say('It depends on luck: count these as tries that succeed.', 'Depende de la suerte: cuenta los intentos que salen bien.'));
      const li = el(
        'li',
        '',
        el('div', 'does', thing(s.item, s.made), el('p', 'soft small', `${s.batches} × `, link(s.maker.u, '', s.maker.n), ` · ${s.maker.at}`, s.maker.t && ` · ${s.maker.t}${s.batches > 1 ? say(' each', ' cada vez') : ''}`)),
        el('ul', 'refs', ...s.maker.i.map(([id, c]) => el('li', '', thing(id, c * s.batches, 24)))),
        luck,
        s.left > 0 && el('p', 'soft small', say(`${num(s.left)} left over: each batch gives ${num(s.made / s.batches)}.`, `Sobran ${num(s.left)}: cada tanda da ${num(s.made / s.batches)}.`)),
      );
      const w = ways(s.item, s.maker.id);
      if (w) li.append(w);
      return li;
    });
    const beside = new Map([...p.left].filter(([id]) => !p.steps.some((s) => s.item === id)));
    out.replaceChildren(
      el('div', 'result', thing(item, n, 64), el('p', 'soft', summary(p))),
      ...(p.raw.size ? [el('h2', '', say('What to bring', 'Qué hay que reunir')), list(p.raw)] : []),
      ...(p.loops.size
        ? [el('h2', '', say('What you must have before', 'Lo que hay que tener de antes')), el('p', '', say('Making it asks for the thing itself, so the first ones have to come from elsewhere.', 'Para hacerlo hace falta la propia cosa, así que las primeras tienen que venir de otra parte.')), list(p.loops, false)]
        : []),
      ...(steps.length ? [el('h2', '', say('In this order', 'En este orden')), el('ol', 'steps', ...steps)] : []),
      ...(beside.size ? [el('h2', '', say('What also comes out', 'Lo que sale además')), list(beside, false)] : []),
      el(
        'p',
        'acts',
        copy(() => text(p, n)),
        link(`/${lang}/reference/recipes/explorer/?uses=${encodeURIComponent(item)}`, 'button', say('What it is good for', 'Para qué sirve')),
      ),
    );
    if (focus) out.querySelector<HTMLElement>(`[data-for="${CSS.escape(focus)}"]`)?.focus();
  }
  const copy = (what: () => string): HTMLElement => {
    const b = button(say('Copy as text', 'Copiar como texto'), () => (b.dataset.copy = what()));
    return b;
  };
  picker(must('[name=item]'), options, (o) => {
    item = o.id;
    show();
  }).show(item);
  count.addEventListener('input', () => show());
  show();
}

// Several items side by side: what they are, how they are made and what they give back. Both areas use it; the guide asks
// first what kind of gear it is, and ends with what each one is best and worst at.
import { address as pageAt } from '../../lib/address.ts';
import type { Catalogue, Thing } from '../../lib/book.ts';
import { type Count, makersOf, usesOf } from '../../lib/craft.ts';
import { address, button, el, image, lang, link, load, must, num, picker, say } from './kit.ts';
import { open } from './workshop.ts';

const MOST = 5;
const out = must('[data-out]');
const guide = out.dataset.out === 'guide';
const only = must<HTMLInputElement>('[name=only]');

type Cell = { text: string; value?: number | undefined; nodes?: Node[] };
interface Row {
  group: string;
  label: string;
  cells: Cell[];
  /** Whether more is better (1) or worse (-1), when nobody doubts it. */
  better?: 1 | -1 | undefined;
}
/** What the guide opens with, for each kind of gear. */
const FIRST: Record<string, string[]> = {
  arms: ['core:wooden_spear', 'core:iron_spear', 'core:iron_sword'],
  tool: ['core:stone_axe', 'core:bearded_axe'],
  worn: ['core:leather_jerkin', 'core:mail_shirt'],
  shield: ['core:hide_shield', 'core:round_shield'],
};
/** The cells that win and lose a line, when somebody does. */
function edges(r: Row): { best: number[]; worst: number[] } {
  const known = r.cells.flatMap((c, i) => (c.value === undefined ? [] : [{ i, v: c.value * (r.better ?? 0) }]));
  const top = Math.max(...known.map((x) => x.v));
  const low = Math.min(...known.map((x) => x.v));
  if (!r.better || known.length < 2 || top === low) return { best: [], worst: [] };
  return { best: known.filter((x) => x.v === top).map((x) => x.i), worst: known.filter((x) => x.v === low).map((x) => x.i) };
}
const data = await load<Catalogue>(`/data/${guide ? 'guide' : 'catalogue'}.${lang}.json`, out);
if (data) start(data);
function start(book: Catalogue): void {
  const things = book.things;
  const makers = { makers: book.makers, wild: new Set<string>() };
  const kind = guide ? must<HTMLSelectElement>('[name=class]') : undefined;
  const options = () =>
    Object.entries(things)
      .filter(([id, t]) => !kind || (t.c?.includes(kind.value) && open(book, id)))
      .map(([id, t]) => ({ id, n: t.n, p: t.p, ...(!guide && { k: id }) }))
      .toSorted((a, b) => a.n.localeCompare(b.n, lang));
  const query = new URLSearchParams(location.search);
  if (kind && FIRST[query.get('class') ?? '']) kind.value = query.get('class') as string;
  const asked = (query.get('items') ?? '').split(',').filter((id) => things[id] && (!kind || (things[id]?.c?.includes(kind.value) && open(book, id))));
  const first = (): string[] => (kind ? (FIRST[kind.value] ?? []) : ['core:stone_axe', 'core:bearded_axe']).filter((id) => things[id]);
  let chosen = [...new Set(asked.length ? asked : first())].slice(0, MOST);
  const field = must<HTMLInputElement>('[name=item]');
  const adding = picker(field, options(), (o) => {
    if (!chosen.includes(o.id)) chosen = [...chosen, o.id].slice(-MOST);
    adding.show('');
    show();
  });
  kind?.addEventListener('change', () => {
    chosen = first();
    adding.fill(options());
    show();
  });
  document.addEventListener('spoilers', () => {
    chosen = chosen.filter((id) => open(book, id));
    adding.fill(options());
    show();
  });

  const amounts = (list: readonly Count[]): Node[] =>
    list.map(([id, n]) => el('p', '', el('b', 'num', num(n)), ' × ', link(things[id]?.u ?? '#', '', things[id]?.n ?? id)));
  const text = (list: readonly Count[]): string => list.map(([id, n]) => `${n} ${id}`).join();

  function rows(): Row[] {
    const all = chosen.map((id) => things[id]).filter((t): t is Thing => !!t);
    const seen: { group: string; label: string }[] = [];
    // The lines keep the order in which each thing tells them.
    for (const t of all)
      for (const [group, lines] of t.facts)
        for (const [label] of lines) if (!seen.some((s) => s.group === group && s.label === label)) seen.push({ group, label });
    const first = [...new Set(seen.map((s) => s.group))];
    const facts = seen
      .toSorted((a, b) => first.indexOf(a.group) - first.indexOf(b.group))
      .map(({ group, label }): Row => ({
        group,
        label,
        better: all.map((t) => t.facts.find(([g]) => g === group)?.[1].find(([x]) => x === label)?.[3]).find((x) => x !== undefined),
        cells: all.map((t) => {
          const l = t.facts.find(([g]) => g === group)?.[1].find(([x]) => x === label);
          return { text: l?.[1] ?? '', value: l?.[2] };
        }),
      }));
    const making = say('How it is made', 'Cómo se hace');
    const way = (id: string): Cell => {
      const list = makersOf(makers, id);
      return {
        text: list.map((m) => m.id).join(),
        nodes: list.slice(0, 3).flatMap((m) => [el('p', '', link(m.u, '', m.n), ` · ${m.at}`)]).concat(list.length > 3 ? [el('p', 'soft', say(`and ${list.length - 3} more`, `y ${list.length - 3} más`))] : []),
      };
    };
    const cell = (list: readonly Count[] | undefined): Cell => ({ text: text(list ?? []), nodes: amounts(list ?? []) });
    return [
      ...facts,
      { group: making, label: say('Ways', 'Formas'), cells: chosen.map(way) },
      { group: making, label: say('Materials of the first', 'Materiales de la primera'), cells: chosen.map((id) => cell(makersOf(makers, id)[0]?.i)) },
      ...(guide ? [] : [{
        group: making,
        label: say('Goes into', 'Se usa en'),
        cells: chosen.map((id) => {
          const n = usesOf(makers, id).length;
          return { text: String(n), nodes: [n ? link(`${pageAt(lang, 'reference/recipes/explorer')}?uses=${encodeURIComponent(id)}`, '', say(`${n} ${n === 1 ? 'recipe' : 'recipes'}`, `${n} ${n === 1 ? 'receta' : 'recetas'}`)) : document.createTextNode('—')] };
        }),
      }]),
      { group: making, label: say('Taken apart, gives', 'Al deshacerlo, da'), cells: chosen.map((id) => cell(things[id]?.back)) },
      ...(guide ? [] : [{
        group: say('In a mod', 'En un mod'),
        label: say('Can be', 'Se puede'),
        cells: chosen.map((id) => ({
          text: things[id]?.piece ? 'piece' : 'item',
          nodes: [document.createTextNode(things[id]?.piece ? say('overridden by a pack and placed by Lua', 'sustituir en un paquete y colocar desde Lua') : say('overridden by a pack and given or taken by Lua', 'sustituir en un paquete y dar o quitar desde Lua'))],
        })),
      }]),
    ].filter((r) => r.cells.some((c) => c.text));
  }
  /** What each one is best and worst at, group by group. */
  function verdict(all: Row[]): HTMLElement | undefined {
    if (chosen.length < 2) return undefined;
    const said = (i: number, side: 'best' | 'worst'): HTMLElement[] => {
      const by = new Map<string, string[]>();
      for (const r of all) if (edges(r)[side].includes(i)) by.set(r.group, [...(by.get(r.group) ?? []), r.label.toLowerCase()]);
      return [...by].map(([g, labels]) => el('p', '', el('span', 'soft', `${g}: `), labels.join(', ')));
    };
    return el(
      'section',
      'verdict',
      el('h2', '', say('What each one is better at', 'En qué destaca cada una')),
      el(
        'div',
        'sides',
        ...chosen.map((id, i) => {
          const best = said(i, 'best');
          const worst = said(i, 'worst');
          return el('div', '', el('h3', '', things[id]?.n), el('h4', 'for', say('For', 'A favor')), ...(best.length ? best : [el('p', 'soft', say('Nothing in which it beats the others.', 'Nada en lo que gane a las demás.'))]), el('h4', 'against', say('Against', 'En contra')), ...(worst.length ? worst : [el('p', 'soft', say('Nothing in which it falls behind.', 'Nada en lo que se quede atrás.'))]));
        }),
      ),
    );
  }

  function show(): void {
    address({ class: kind?.value, items: chosen.join(',') });
    if (!chosen.length) return out.replaceChildren(el('p', 'soft', say('Add something above to begin.', 'Añade algo arriba para empezar.')));
    const head = el(
      'tr',
      '',
      el('td', '', ''),
      ...chosen.map((id) => {
        const t = things[id];
        const drop = button(say('Remove', 'Quitar'), () => {
          chosen = chosen.filter((x) => x !== id);
          show();
        }, 'quiet');
        drop.setAttribute('aria-label', `${say('Remove', 'Quitar')} ${t?.n}`);
        const th = el('th', '', image(t?.p, 72), link(t?.u ?? '#', '', t?.n ?? id), !guide && el('code', '', id), drop);
        th.scope = 'col';
        return th;
      }),
    );
    const body = el('tbody');
    let group = '';
    const every = rows();
    for (const r of every) {
      const same = new Set(r.cells.map((c) => c.text)).size === 1;
      if (only.checked && same && chosen.length > 1) continue;
      if (r.group !== group) {
        group = r.group;
        const th = el('th', '', group);
        th.colSpan = chosen.length + 1;
        th.scope = 'colgroup';
        body.append(el('tr', 'group', th));
      }
      const values = r.cells.map((c) => c.value).filter((v): v is number => v !== undefined);
      const top = values.length > 1 ? Math.max(...values.map(Math.abs)) : 0;
      const { best } = guide ? edges(r) : { best: [] as number[] };
      const th = el('th', '', r.label);
      th.scope = 'row';
      body.append(
        el(
          'tr',
          same ? 'same' : '',
          th,
          ...r.cells.map((c, i) => {
            const td = el('td', best.includes(i) ? 'num best' : 'num', ...(c.nodes?.length ? c.nodes : [c.text || '—']));
            if (c.value !== undefined && top > 0 && !same) {
              const bar = el('span', 'bar');
              bar.style.setProperty('--part', String(Math.abs(c.value) / top));
              td.append(bar);
            }
            return td;
          }),
        ),
      );
    }
    const end = guide ? verdict(every) : undefined;
    out.replaceChildren(el('div', 'scroll', el('table', 'versus', el('thead', '', head), body)), ...(end ? [end] : []));
  }
  only.addEventListener('change', show);
  show();
}

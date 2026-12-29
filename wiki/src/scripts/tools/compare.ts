// Several items side by side: what they are, how they are made and what they give back.
import type { Catalogue, Thing } from '../../lib/book.ts';
import { type Count, makersOf, usesOf } from '../../lib/craft.ts';
import { address, button, el, image, lang, link, load, must, num, picker, say } from './kit.ts';

const MOST = 5;
const out = must('[data-out]');
const only = must<HTMLInputElement>('[name=only]');
const data = await load<Catalogue>(`/data/catalogue.${lang}.json`, out);
if (data) start(data);

type Cell = { text: string; value?: number | undefined; nodes?: Node[] };
function start(book: Catalogue): void {
  const things = book.things;
  const makers = { makers: book.makers, wild: new Set<string>() };
  const options = Object.entries(things)
    .map(([id, t]) => ({ id, n: t.n, p: t.p, k: id }))
    .toSorted((a, b) => a.n.localeCompare(b.n, lang));
  const asked = (new URLSearchParams(location.search).get('items') ?? '').split(',').filter((id) => things[id]);
  let chosen = [...new Set(asked.length ? asked : ['core:stone_axe', 'core:bearded_axe'])].slice(0, MOST);
  const field = must<HTMLInputElement>('[name=item]');
  const adding = picker(field, options, (o) => {
    if (!chosen.includes(o.id)) chosen = [...chosen, o.id].slice(-MOST);
    adding.show('');
    show();
  });

  const amounts = (list: readonly Count[]): Node[] =>
    list.map(([id, n]) => el('p', '', el('b', 'num', num(n)), ' × ', link(things[id]?.u ?? '#', '', things[id]?.n ?? id)));
  const text = (list: readonly Count[]): string => list.map(([id, n]) => `${n} ${id}`).join();

  function rows(): { group: string; label: string; cells: Cell[] }[] {
    const all = chosen.map((id) => things[id]).filter((t): t is Thing => !!t);
    const seen: { group: string; label: string }[] = [];
    // The lines keep the order in which each thing tells them.
    for (const t of all)
      for (const [group, lines] of t.facts)
        for (const [label] of lines) if (!seen.some((s) => s.group === group && s.label === label)) seen.push({ group, label });
    const first = [...new Set(seen.map((s) => s.group))];
    const facts = seen
      .toSorted((a, b) => first.indexOf(a.group) - first.indexOf(b.group))
      .map(({ group, label }) => ({
        group,
        label,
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
      {
        group: making,
        label: say('Goes into', 'Se usa en'),
        cells: chosen.map((id) => {
          const n = usesOf(makers, id).length;
          return { text: String(n), nodes: [n ? link(`/${lang}/reference/recipes/explorer/?uses=${encodeURIComponent(id)}`, '', say(`${n} ${n === 1 ? 'recipe' : 'recipes'}`, `${n} ${n === 1 ? 'receta' : 'recetas'}`)) : document.createTextNode('—')] };
        }),
      },
      { group: making, label: say('Taken apart, gives', 'Al deshacerlo, da'), cells: chosen.map((id) => cell(things[id]?.back)) },
      {
        group: say('In a mod', 'En un mod'),
        label: say('Can be', 'Se puede'),
        cells: chosen.map((id) => ({
          text: things[id]?.piece ? 'piece' : 'item',
          nodes: [document.createTextNode(things[id]?.piece ? say('overridden by a pack and placed by Lua', 'sustituir en un paquete y colocar desde Lua') : say('overridden by a pack and given or taken by Lua', 'sustituir en un paquete y dar o quitar desde Lua'))],
        })),
      },
    ].filter((r) => r.cells.some((c) => c.text));
  }

  function show(): void {
    address({ items: chosen.join(',') });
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
        const th = el('th', '', image(t?.p, 72), link(t?.u ?? '#', '', t?.n ?? id), el('code', '', id), drop);
        th.scope = 'col';
        return th;
      }),
    );
    const body = el('tbody');
    let group = '';
    for (const r of rows()) {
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
      const th = el('th', '', r.label);
      th.scope = 'row';
      body.append(
        el(
          'tr',
          same ? 'same' : '',
          th,
          ...r.cells.map((c) => {
            const td = el('td', 'num', ...(c.nodes?.length ? c.nodes : [c.text || '—']));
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
    out.replaceChildren(el('div', 'scroll', el('table', 'versus', el('thead', '', head), body)));
  }
  only.addEventListener('change', show);
  show();
}

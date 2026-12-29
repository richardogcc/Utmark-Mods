// One record in the middle, those that name it at its left and those that it names at its right. A click walks there.
import type { Web } from '../../lib/web.ts';
import { address, button, el, image, lang, link, load, must, num, picker, say } from './kit.ts';

const out = must('[data-out]');
const data = await load<Web>(`/data/relations.${lang}.json`, out);
if (data) start(data);

function start(web: Web): void {
  const { nodes, words, links } = web;
  const key = (i: number): string => `${nodes[i]?.[0]}|${nodes[i]?.[1]}`;
  const kind = (i: number): string => web.kinds[nodes[i]?.[0] ?? 0]?.n ?? '';
  const bound = new Set(links.flatMap(([a, b]) => [a, b]));
  const options = nodes
    .map(([, id, n, , p], i) => ({ id: String(i), n, p: p || undefined, k: `${kind(i)} · ${id}` }))
    .filter((o) => bound.has(Number(o.id)))
    .toSorted((a, b) => a.n.localeCompare(b.n, lang));
  const p = new URLSearchParams(location.search);
  const find = (id: string | null, of: string | null): number => nodes.findIndex((n, i) => n[1] === id && (!of || kind(i) === of || key(i) === `${of}|${id}`));
  const asked = find(p.get('id'), p.get('of'));
  let here = asked >= 0 ? asked : Math.max(0, find('core:cordage', null));
  const trail: number[] = [];
  const open = new Set<string>();

  const go = (i: number): void => {
    trail.splice(0, trail.length, ...trail.filter((x) => x !== here && x !== i), here);
    if (trail.length > 6) trail.shift();
    here = i;
    open.clear();
    show(true);
  };
  const node = (i: number, count: number): HTMLElement => {
    const [, , n, , pic] = nodes[i] ?? [0, '', '', '', 0];
    const b = button('', () => go(i), 'node');
    b.append(image(pic || undefined, 28), el('span', '', count > 1 && el('b', 'num', `${num(count)} × `), n, el('small', '', kind(i))));
    return el('li', '', b);
  };
  function side(into: boolean): HTMLElement {
    const groups = new Map<number, [number, number][]>();
    for (const [from, to, a, b, count] of links) {
      if ((into ? to : from) !== here) continue;
      const g = into ? a : b;
      groups.set(g, [...(groups.get(g) ?? []), [into ? from : to, count]]);
    }
    const box = el('div', into ? 'into' : 'from', el('h2', '', into ? say('Named by', 'Lo nombran') : say('It names', 'Nombra a')));
    if (!groups.size) box.append(el('p', 'faint', into ? say('No record names it.', 'Ningún registro lo nombra.') : say('It names no record.', 'No nombra a ningún registro.')));
    // With many ways of being named, each shows fewer.
    const few = groups.size > 4 ? 2 : groups.size > 2 ? 4 : 8;
    for (const [g, list] of groups) {
      const id = `${into}${g}`;
      const all = open.has(id) || list.length <= few + 1;
      const sorted = list.toSorted((x, y) => (nodes[x[0]]?.[2] ?? '').localeCompare(nodes[y[0]]?.[2] ?? '', lang));
      const ul = el('ul', '', ...(all ? sorted : sorted.slice(0, few)).map(([i, c]) => node(i, c)));
      box.append(el('div', 'bunch', el('h3', '', words[g] ?? ''), ul));
      if (!all)
        ul.append(
          el('li', '', button(say(`${list.length - few} more`, `${list.length - few} más`), () => {
            open.add(id);
            show();
          }, 'quiet')),
        );
    }
    return box;
  }
  const names = (title: string, list: [string, string][]): HTMLElement | undefined =>
    list.length ? el('div', 'way', el('h3', '', title), el('ul', 'refs', ...list.map(([n, u]) => el('li', '', link(u, '', el('code', '', n)))))) : undefined;

  function show(moved = false): void {
    const n = nodes[here];
    if (!n) return;
    address({ id: n[1], of: nodes.filter((x) => x[1] === n[1]).length > 1 ? kind(here) : undefined });
    chooser.show(String(here));
    const center = el('div', 'center', image(n[4] || undefined, 96), el('p', 'kind', kind(here)), el('h2', '', n[2]), el('code', '', n[1]), link(n[3], 'button', say('Open its page', 'Abrir su página')));
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('aria-hidden', 'true');
    const map = el('div', 'web', side(true), center, side(false));
    map.prepend(svg);
    const k = web.kinds[n[0]];
    const get = (from: [string, string][], at: number[]): [string, string][] => at.map((i) => from[i]).filter((x): x is [string, string] => !!x);
    const lua = [
      names(say('Functions', 'Funciones'), get(web.functions, k?.functions ?? [])),
      names(say('Events', 'Eventos'), get(web.events, k?.events ?? [])),
    ].filter((x) => x !== undefined);
    out.replaceChildren(
      ...(trail.length ? [el('p', 'trail', el('span', 'faint', say('You come from', 'Vienes de')), ...trail.toReversed().map((i) => button(nodes[i]?.[2] ?? '', () => go(i), 'quiet')))] : []),
      map,
      ...(lua.length ? [el('h2', '', say('From Lua', 'Desde Lua')), ...lua] : []),
    );
    draw(map, svg, center);
    if (moved) {
      center.tabIndex = -1;
      center.focus({ preventScroll: true });
      if (out.getBoundingClientRect().top < 0) out.scrollIntoView({ block: 'start' });
    }
  }
  /** One thread for each neighbour that is in sight. On a narrow screen the lists stand below and need none. */
  function draw(map: HTMLElement, svg: SVGSVGElement, center: HTMLElement): void {
    svg.replaceChildren();
    const box = map.getBoundingClientRect();
    const c = center.getBoundingClientRect();
    if (c.width > box.width * 0.6) return;
    svg.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`);
    const all = [...map.querySelectorAll<HTMLElement>('.node')];
    const lefts = all.filter((b) => b.getBoundingClientRect().left < c.left);
    for (const b of all) {
      const r = b.getBoundingClientRect();
      const left = r.left < c.left;
      const x1 = (left ? r.right : r.left) - box.left;
      const y1 = r.top + r.height / 2 - box.top;
      const x2 = (left ? c.left : c.right) - box.left;
      const beside = left ? lefts : all.filter((x) => !lefts.includes(x));
      const y2 = c.top - box.top + (c.height * (beside.indexOf(b) + 1)) / (beside.length + 1);
      const mid = (x1 + x2) / 2;
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', `M${x1} ${y1}C${mid} ${y1} ${mid} ${y2} ${x2} ${y2}`);
      svg.append(path);
      for (const on of ['pointerenter', 'focus']) b.addEventListener(on, () => path.classList.add('on'));
      for (const off of ['pointerleave', 'blur']) b.addEventListener(off, () => path.classList.remove('on'));
    }
  }
  const chooser = picker(must('[name=item]'), options, (o) => go(Number(o.id)));
  addEventListener('resize', () => {
    const map = out.querySelector<HTMLElement>('.web');
    const svg = map?.querySelector('svg');
    const center = map?.querySelector<HTMLElement>('.center');
    if (map && svg && center) draw(map, svg, center);
  });
  show();
}

// The wheel builder: a radial wheel written sector by sector, drawn with the game's own cut of rings and slices. The
// file is the only state. A sector with `from` is filled by the game as it plays; here it stands for a few places.
import { type UiRules, checkUi } from '../../lib/check/interface.ts';
import { JsonError, readJson } from '../../lib/check/json.ts';
import { Desk, type Rules } from '../../lib/check/types.ts';
import { CALLS, SPANS, type Span, WHEEL } from '../../lib/playground/game.ts';
import { type Table, isTable } from '../../lib/playground/hud.ts';
import type { Lab } from '../../lib/playground/lab.ts';
import { chord, counts, middle, pagesOf, slicePath, slices } from '../../lib/playground/wheel.ts';
import { button, el, lang, load, must, save, say } from './kit.ts';
import { control } from './lab-fields.ts';
import { svg } from './lab-stage.ts';
import { problemList } from './report.ts';

const out = must('[data-out]');
const lab = await load<Lab>(`/data/interface.${lang}.json`, out);

const FILE = 'ui/wheels.json';
const BLANK = (): Table => ({
  schema: 1,
  wheels: [{ id: 'my_mod:camp', name: 'my_mod:wheel.camp', icon: 'warmth', style: { per_ring: 6 }, pages: [{ sectors: [{ action: 'core:gesture.sit' }, { action: 'core:gesture.wave' }, { action: 'core:key.quick_eat' }, { action: 'core:key.map' }] }] }],
});
type Way = 'action' | 'wheel' | 'from';
const WAYS: Way[] = ['action', 'wheel', 'from'];
interface Shown {
  text: string;
  /** Its place in the file: page and sector. */
  page: number;
  sector: number;
  filled: boolean;
}
const list = (v: unknown): Table[] => (Array.isArray(v) ? v.filter(isTable) : []);
const tail = (id: string): string => id.slice(Math.max(id.lastIndexOf('.'), id.lastIndexOf(':'), id.lastIndexOf('@')) + 1).replace(/_/g, ' ');

function start(lab: Lab): void {
  const stage = must<SVGSVGElement & HTMLElement>('[data-stage]');
  const text = must<HTMLTextAreaElement>('[data-json]');
  const panes = { wheel: must('[data-pane=wheel]'), sectors: must('[data-pane=sectors]') };
  let file: Table = BLANK();
  let at = 0;
  let page = 0;
  let sector = 0;
  let view = 0;
  /** How many places a `from` stands for in the drawing. */
  let fills = 5;
  const field = (name: string): string => lab.names.fields[name] ?? name;
  const signs = ((lab.schemas.wheels as { properties: { wheels: { items: { properties: { icon: { examples: string[] } } } } } }).properties.wheels.items.properties.icon.examples ?? []) as string[];
  const hints = el('datalist');
  hints.id = 'wheel-calls';
  document.body.append(hints);

  const wheel = (): Table => list(file.wheels)[at] ?? {};
  const style = (w: Table): typeof WHEEL => ({ ...WHEEL, ...(isTable(w.style) ? (w.style as Partial<typeof WHEEL>) : {}) });
  const pages = (w: Table): Table[] => list(w.pages ?? w.add);
  const wayOf = (s: Table): Way => WAYS.find((x) => x in s) ?? 'action';

  function render(typed = false): void {
    const all = list(file.wheels);
    at = Math.min(at, Math.max(all.length - 1, 0));
    const w = wheel();
    const ps = pages(w);
    page = Math.min(page, Math.max(ps.length - 1, 0));
    sector = Math.min(sector, Math.max(list(ps[page]?.sectors).length - 1, 0));
    if (!typed) text.value = `${JSON.stringify(file, null, 2)}\n`;
    drawWheel(w, ps);
    wheelPane(all, w);
    sectorPane(w, ps);
    if (!typed) judge(text.value);
  }
  const change = (act: () => void): void => {
    act();
    render();
  };

  function drawWheel(w: Table, ps: Table[]): void {
    const s = style(w);
    const shown: Shown[][] = [];
    ps.forEach((p, i) => {
      const places = list(p.sectors).flatMap((x, j): Shown[] => {
        const way = wayOf(x);
        const id = String(x[way] ?? '');
        if (way !== 'from') return [{ text: tail(id) || '?', page: i, sector: j, filled: false }];
        return Array.from({ length: fills }, (_, k) => ({ text: `${tail(id)} ${k + 1}`, page: i, sector: j, filled: true }));
      });
      shown.push(...pagesOf(places, s.per_ring, s.rings));
    });
    view = Math.min(view, shown.length - 1);
    const now = shown[view] ?? [];
    const cut = slices({ inner: s.inner, outer: s.outer, gap: s.gap, turn: s.turn, counts: counts(now.length, s.per_ring) });
    const edge = 340;
    stage.setAttribute('viewBox', `${-edge} ${-edge} ${2 * edge} ${2 * edge}`);
    const parts: SVGElement[] = [svg('circle', { r: 320, fill: 'none', stroke: '#6b573233', 'stroke-dasharray': '4 6' }), svg('circle', { r: 140, fill: 'none', stroke: '#6b573233', 'stroke-dasharray': '4 6' })];
    cut.forEach((c, i) => {
      const it = now[i] as Shown;
      const chosen = it.page === page && it.sector === sector;
      const g = svg('g', { 'data-sector': `${it.page}/${it.sector}` });
      g.append(svg('path', { d: slicePath(c), fill: it.filled ? '#2a2620d8' : '#1b1815e6', stroke: chosen ? '#ecc987' : '#96763f', 'stroke-width': chosen ? 3 : 1, 'stroke-dasharray': it.filled ? '5 4' : '' }));
      const m = middle(c);
      const room = chord(c);
      if (s.labels) {
        const size = Math.max(9, Math.min(15, (room / Math.max(it.text.length, 4)) * 1.6));
        g.append(svg('text', { x: m.x, y: m.y + 4, 'text-anchor': 'middle', 'font-size': size, fill: '#e8dcc2' }, it.text));
      }
      if (s.numbers) g.append(svg('text', { x: m.x, y: m.y - 14, 'text-anchor': 'middle', 'font-size': 11, fill: '#c2923e' }, String(i + 1)));
      parts.push(g);
    });
    parts.push(svg('text', { y: -4, 'text-anchor': 'middle', 'font-size': 15, fill: 'currentColor', 'font-family': 'var(--title)' }, tail(String(w.id ?? ''))));
    parts.push(svg('text', { y: 16, 'text-anchor': 'middle', 'font-size': 12, fill: 'currentColor', opacity: 0.7 }, shown.length > 1 ? `${view + 1} / ${shown.length}` : ''));
    stage.replaceChildren(...parts);
    must('[data-pages]').replaceChildren(
      ...(shown.length > 1 ? [button('‹', () => change(() => void (view = (view - 1 + shown.length) % shown.length)), 'quiet'), el('span', 'num', `${say('Page', 'Página')} ${view + 1} / ${shown.length}`), button('›', () => change(() => void (view = (view + 1) % shown.length)), 'quiet')] : []),
    );
  }
  function wheelPane(all: Table[], w: Table): void {
    const pick = el('select', 'field', ...all.map((x, i) => Object.assign(el('option', '', String(x.id ?? i + 1)), { value: String(i) })));
    pick.value = String(at);
    pick.setAttribute('aria-label', say('The wheel to change', 'La rueda que se cambia'));
    pick.addEventListener('change', () => change(() => void ([at, page, sector, view] = [Number(pick.value), 0, 0, 0])));
    const set = (key: string, v: string | number | boolean | undefined): void =>
      change(() => {
        if (v === undefined || v === '') delete w[key];
        else w[key] = v;
      });
    const put = (key: string, v: string | number | boolean | undefined): void =>
      change(() => {
        const into = isTable(w.style) ? w.style : ((w.style = {}) as Table);
        if (v === undefined) delete into[key];
        else into[key] = v;
        if (!Object.keys(into).length) delete w.style;
      });
    const said = isTable(w.style) ? w.style : {};
    const s = style(w);
    const measure = (key: keyof typeof WHEEL, step: number): HTMLElement => control(typeof WHEEL[key] === 'boolean' ? 'toggle' : 'number', field(`wheel.${key}`), s[key], key in said, (v) => put(key, v), { span: SPANS.wheels[`wheels[].style.${key}`] as Span, step, code: `style.${key}` });
    panes.wheel.replaceChildren(
      el('div', 'lab-head', pick),
      control('text', 'id', String(w.id ?? ''), false, (v) => set('id', v), { code: 'id' }),
      control('text', field('wheel.name'), String(w.name ?? ''), 'name' in w, (v) => set('name', v), { code: 'name' }),
      control('choice', field('wheel.icon'), String(w.icon ?? 'none'), 'icon' in w, (v) => set('icon', v), { choices: signs.map((x) => [x, x]), code: 'icon' }),
      control('text', field('wheel.key'), String(w.key ?? ''), 'key' in w, (v) => set('key', v), { code: 'key' }),
      control('choice', field('wheel.opens'), String(w.open ?? 'press'), 'open' in w, (v) => set('open', v), { choices: [['press', say('A press', 'Una pulsación')], ['hold', say('While held', 'Mientras se mantiene')]], code: 'open' }),
      control('choice', field('wheel.confirms'), String(w.confirm ?? 'click'), 'confirm' in w, (v) => set('confirm', v), { choices: [['click', say('A click', 'Un clic')], ['release', say('Letting go', 'Al soltar')]], code: 'confirm' }),
      measure('per_ring', 1),
      measure('rings', 1),
      measure('outer', 5),
      measure('inner', 5),
      measure('gap', 0.5),
      measure('turn', 5),
      measure('dead', 0.05),
      measure('labels', 1),
      measure('numbers', 1),
    );
  }
  function sectorPane(w: Table, ps: Table[]): void {
    const p = ps[page];
    const sectors = list(p?.sectors);
    const pick = el('select', 'field', ...ps.map((x, i) => Object.assign(el('option', '', `${say('Page', 'Página')} ${i + 1}${x.name ? ` · ${String(x.name)}` : ''}`), { value: String(i) })));
    pick.value = String(page);
    pick.setAttribute('aria-label', say('The page to change', 'La página que se cambia'));
    pick.addEventListener('change', () => change(() => void ([page, sector] = [Number(pick.value), 0])));
    const where = (): Table[] => {
      const key = 'add' in w && !('pages' in w) ? 'add' : 'pages';
      if (!Array.isArray(w[key])) w[key] = [];
      return w[key] as Table[];
    };
    const move = (i: number, by: number): void =>
      change(() => {
        const all = p?.sectors as Table[];
        const [it] = all.splice(i, 1);
        all.splice(i + by, 0, it as Table);
        sector = i + by;
      });
    const rows = sectors.map((s, i) => {
      const way = wayOf(s);
      const li = el(
        'li',
        '',
        el('span', 'num faint', String(i + 1)),
        button(`${way}: ${String(s[way] ?? '')}`, () => change(() => void (sector = i)), 'quiet'),
        el('span', 'acts', i > 0 && button('↑', () => move(i, -1), 'quiet'), i < sectors.length - 1 && button('↓', () => move(i, 1), 'quiet'), button('×', () => change(() => void (p?.sectors as Table[]).splice(i, 1)), 'quiet')),
      );
      if (i === sector) li.setAttribute('aria-current', 'true');
      return li;
    });
    const s = sectors[sector];
    const editor: HTMLElement[] = [];
    if (s) {
      const way = wayOf(s);
      const calls = way === 'action' ? Object.values(CALLS).flat() : way === 'from' ? [...new Set([...Object.keys(CALLS), ...lab.wheels.flatMap((x) => x.from)])] : lab.wheels.map((x) => x.id);
      hints.replaceChildren(...calls.map((c) => Object.assign(el('option'), { value: c })));
      const value = control('text', way, String(s[way] ?? ''), false, (v) => change(() => void (s[way] = String(v ?? ''))), { code: way });
      value.querySelector('input')?.setAttribute('list', hints.id);
      const set = (key: string, v: string | number | boolean | undefined): void =>
        change(() => {
          if (v === undefined || v === '' || v === 'none') delete s[key];
          else s[key] = v;
        });
      editor.push(
        el('h3', '', `${say('Sector', 'Sector')} ${sector + 1}`),
        control('choice', say('It calls', 'Llama a'), way, false, (v) => change(() => {
          for (const x of WAYS) delete s[x];
          s[String(v)] = v === 'action' ? 'core:gesture.wave' : 'core:gestures';
        }), { choices: [['action', say('One action', 'Una acción')], ['wheel', say('Another wheel', 'Otra rueda')], ['from', say('Every action of a kind', 'Todas las acciones de una clase')]] }),
        value,
        control('text', field('sector.name'), String(s.name ?? ''), 'name' in s, (v) => set('name', v), { code: 'name' }),
        control('choice', field('sector.icon'), String(s.icon ?? 'none'), 'icon' in s, (v) => set('icon', v), { choices: signs.map((x) => [x, x]), code: 'icon' }),
      );
      if (way === 'from') editor.push(control('number', say('Places it takes in this drawing', 'Huecos que ocupa en este dibujo'), fills, false, (v) => change(() => void (fills = Number(v ?? 5))), { span: [1, 24], step: 1 }));
    }
    panes.sectors.replaceChildren(
      el('div', 'lab-head', pick),
      el(
        'div',
        'acts',
        button(say('Add a page', 'Añadir una página'), () => change(() => void ([page, sector] = [where().push({ sectors: [] }) - 1, 0])), 'quiet'),
        ps.length > 1 && button(say('Remove this page', 'Quitar esta página'), () => change(() => void where().splice(page, 1)), 'quiet'),
      ),
      ...(p ? [control('text', field('page.name'), String(p.name ?? ''), 'name' in p, (v) => change(() => (v ? (p.name = v) : delete p.name)), { code: 'name' })] : []),
      el('ol', 'sector-list', ...rows),
      el('div', 'acts', button(say('Add a sector', 'Añadir un sector'), () => change(() => {
        if (!ps.length) where().push({ sectors: [] });
        const into = pages(w)[page] as Table;
        if (!Array.isArray(into.sectors)) into.sectors = [];
        sector = (into.sectors as Table[]).push({ action: 'core:gesture.wave' }) - 1;
      }))),
      ...editor,
    );
  }
  function judge(source: string): boolean {
    const d = new Desk({ ui: lab.schemas } as unknown as Rules, lang);
    try {
      const read = readJson(source, lang);
      checkUi(d, FILE, read, 'wheels', lab.schemas as UiRules);
      if (isTable(read.value)) file = read.value as Table;
    } catch (e) {
      if (!(e instanceof JsonError)) throw e;
      d.problems.push({ level: 'no', file: FILE, line: e.line, text: e.message });
    }
    const head = el('p', d.problems.length ? 'note warn' : 'note', d.problems.length ? say('The file has something to look at.', 'El archivo tiene algo que mirar.') : say('Every name and value of the file is one the game reads. Whether each action exists is told by utmark-mod radial validate.', 'Todos los nombres y valores del archivo son de los que lee el juego. Si existe cada acción lo dice utmark-mod radial validate.'));
    out.replaceChildren(head, ...problemList(d.problems, new Map([[FILE, source]])));
    return !d.problems.some((p) => p.level === 'no');
  }
  let waiting = 0;
  text.addEventListener('input', () => {
    clearTimeout(waiting);
    waiting = window.setTimeout(() => judge(text.value) && render(true), 300);
  });
  stage.addEventListener('click', (e) => {
    const found = (e.target as Element).closest<SVGGElement>('[data-sector]')?.dataset.sector?.split('/').map(Number);
    if (found) change(() => void ([page, sector] = found as [number, number]));
  });
  const from = must<HTMLSelectElement>('[name=from]');
  for (const mod of Object.keys(lab.wheelFiles)) from.append(Object.assign(el('option', '', mod), { value: mod }));
  from.addEventListener('change', () => change(() => void ([file, at, page, sector, view] = [from.value ? (structuredClone(lab.wheelFiles[from.value]) as Table) : BLANK(), 0, 0, 0, 0])));
  must('[data-add]').addEventListener('click', () =>
    change(() => {
      if (!Array.isArray(file.wheels)) file.wheels = [];
      const all = file.wheels as Table[];
      const space = String(all[0]?.id ?? 'my_mod:x').split(':')[0] || 'my_mod';
      let n = all.length + 1;
      while (all.some((x) => x.id === `${space}:wheel_${n}`)) n++;
      [at, page, sector, view] = [all.push({ id: `${space}:wheel_${n}`, name: `${space}:wheel.wheel_${n}`, pages: [{ sectors: [{ from: 'core:gestures' }] }] }) - 1, 0, 0, 0];
    }),
  );
  must<HTMLInputElement>('[data-open]').addEventListener('change', async (e) => {
    const input = e.target as HTMLInputElement;
    const picked = input.files?.[0];
    input.value = '';
    if (picked && picked.size <= 512 * 1024) {
      text.value = await picked.text();
      if (judge(text.value)) render(true);
    } else if (picked) out.replaceChildren(el('p', 'note warn', say('That file is over 512 KiB: the game would not read it.', 'Ese archivo pasa de 512 KiB: el juego no lo leería.')));
  });
  must('[data-save]').addEventListener('click', () => save('wheels.json', text.value));
  must('[data-copy]').addEventListener('click', (e) => {
    void navigator.clipboard.writeText(text.value).then(() => {
      const b = e.target as HTMLElement;
      const was = b.textContent;
      b.textContent = say('Copied', 'Copiado');
      setTimeout(() => void (b.textContent = was), 1500);
    });
  });
  must('[data-clear]').addEventListener('click', () => {
    from.value = '';
    change(() => void ([file, at, page, sector, view] = [BLANK(), 0, 0, 0, 0]));
  });
  render();
}

if (lab) start(lab);

// The rows of the playground's inspector: which values a part takes, how far each goes and where a theme writes it.
// They are the rows of the game's own interface editor, with its names.
import { MATERIALS, SHOW_WHEN, SPANS, type Span } from '../../lib/playground/game.ts';
import { type Placed, type Table, isTable } from '../../lib/playground/hud.ts';
import type { Lab } from '../../lib/playground/lab.ts';
import { button, el, say } from './kit.ts';

type Kind = 'toggle' | 'number' | 'choice' | 'colour' | 'text';
type Value = string | number | boolean;
export interface Row {
  /** Its name in the game's editor: «style.thickness». */
  name: string;
  kind: Kind;
  span?: Span;
  step?: number;
  choices?: (lab: Lab, p: Placed) => [value: string, text: string][];
  shows: (p: Placed) => boolean;
  /** What it is now; `c` is what the theme says of the part. */
  get: (p: Placed, c: Table) => Value;
  /** Writes it to the change of the part; `undefined` forgets it. */
  set: (c: Table, v: Value | undefined, p: Placed) => void;
  said: (c: Table) => boolean;
}
const sub = (c: Table, key: string): Table => (isTable(c[key]) ? (c[key] as Table) : ((c[key] = {}) as Table));
const at = (c: Table, path: string): unknown => path.split('.').reduce<unknown>((v, k) => (isTable(v) ? v[k] : undefined), c);
/** Puts a value at a dotted place of a change, or takes it away. */
function put(c: Table, path: string, v: Value | undefined): void {
  const keys = path.split('.');
  const last = keys.pop() as string;
  const into = keys.reduce((t, k) => sub(t, k), c);
  if (v === undefined) delete into[last];
  else into[last] = v;
}
const drawn = (p: Placed): boolean => ['bar', 'vertical_bar', 'ring', 'arc', 'segments'].includes(p.type);
const ours = (p: Placed): boolean => p.type !== 'native';
const may = (what: string) => (p: Placed): boolean => p.may.includes(what);
const plain = (name: string, path: string, kind: Kind, shows: Row['shows'], get: Row['get'], more: Partial<Row> = {}): Row => ({
  name,
  kind,
  shows,
  get,
  ...(SPANS.theme[`components[].${path}`] && { span: SPANS.theme[`components[].${path}`] as Span }),
  set: (c, v) => put(c, path, v),
  said: (c) => at(c, path) !== undefined,
  ...more,
});
const pairOf = (name: string, key: 'offset' | 'size', i: 0 | 1, shows: Row['shows'], now: (p: Placed) => [number, number]): Row => ({
  name,
  kind: 'number',
  span: SPANS.theme[`components[].${key}[]`] as Span,
  step: key === 'size' ? 2 : 1,
  shows,
  get: (p) => now(p)[i],
  set: (c, v, p) => {
    if (v === undefined) return void delete c[key];
    const both = now(p);
    both[i] = Number(v);
    c[key] = both;
  },
  said: (c) => c[key] !== undefined,
});
const when = (what: string): Row => ({
  name: `show.${what}`,
  kind: 'toggle',
  shows: () => true,
  get: (p) => p.show.when.includes(what),
  set: (c, v, p) => {
    const list = SHOW_WHEN.filter((w) => (w === what ? v === true : p.show.when.includes(w)));
    if (list.length) sub(c, 'show').when = list;
    else delete c.show;
  },
  said: (c) => isTable(c.show) && Array.isArray(c.show.when) && c.show.when.includes(what),
});
const words = (shelf: Record<string, string>, all: string[]): [string, string][] => all.map((v) => [v, shelf[v] ?? v]);

export const GROUPS: [id: string, en: string, es: string, rows: Row[]][] = [
  [
    'place',
    'Place',
    'Lugar',
    [
      plain('visible', 'visible', 'toggle', may('hide'), (p) => p.visible),
      plain('anchor', 'anchor', 'choice', may('move'), (p) => p.anchor, { choices: (lab) => Object.entries(lab.names.anchors) }),
      pairOf('x', 'offset', 0, may('move'), (p) => [p.ox, p.oy]),
      pairOf('y', 'offset', 1, may('move'), (p) => [p.ox, p.oy]),
      plain('scale', 'scale', 'number', may('scale'), (_, c) => (typeof c.scale === 'number' ? c.scale : 1), { step: 0.05 }),
      plain('opacity', 'opacity', 'number', may('opacity'), (_, c) => (typeof c.opacity === 'number' ? c.opacity : 1), { step: 0.05 }),
      pairOf('width', 'size', 0, (p) => p.may.includes('gauge') && ours(p), (p) => [p.w, p.h]),
      pairOf('height', 'size', 1, (p) => p.may.includes('gauge') && ours(p), (p) => [p.w, p.h]),
      plain('vertical', 'orientation', 'toggle', may('orientation'), (p) => p.vertical, { set: (c, v) => put(c, 'orientation', v === undefined ? undefined : v ? 'vertical' : 'horizontal') }),
      plain('layer', 'layer', 'number', () => true, (p) => p.layer, { step: 1 }),
    ],
  ],
  [
    'drawing',
    'Drawing',
    'Dibujo',
    [
      plain('type', 'type', 'choice', may('gauge'), (p) => p.type, {
        choices: (lab, p) => Object.entries(lab.names.types).filter(([v]) => !(p.own && v === 'native')),
        set: (c, v) => put(c, 'type', v === 'native' ? undefined : v),
      }),
      plain('binding', 'binding', 'choice', (p) => p.may.includes('gauge') && ours(p), (p) => p.binding, {
        choices: (lab, p) => lab.values.filter((b) => p.type === 'text' || b.type === 'fraction').map((b) => [b.name, b.name]),
      }),
      plain('style.foreground', 'style.foreground', 'colour', ours, (p) => p.look.fill),
      plain('style.background', 'style.background', 'colour', drawn, (p) => p.look.track),
      plain('style.warning', 'style.warning', 'colour', ours, (p) => p.warning),
      plain('style.critical', 'style.critical', 'colour', ours, (p) => p.critical),
      plain('style.thickness', 'style.thickness', 'number', (p) => p.type === 'ring' || p.type === 'arc', (p) => Math.round(p.look.thickness * 10) / 10, { step: 1 }),
      plain('style.segments', 'style.segments', 'number', (p) => p.type === 'segments', (p) => p.look.segments, { step: 1 }),
      plain('style.start', 'style.start', 'number', (p) => p.type === 'arc', (p) => p.look.start, { step: 5 }),
      plain('style.sweep', 'style.sweep', 'number', (p) => p.type === 'arc', (p) => p.look.sweep, { step: 5 }),
      plain('style.rune', 'style.rune', 'text', (p) => p.type === 'rune', (p) => p.rune),
      plain('style.icon', 'style.icon', 'choice', (p) => ours(p) && p.type !== 'rune' && p.type !== 'text', (p) => p.icon || 'none', { choices: (lab) => Object.entries(lab.names.icons) }),
      plain('style.label', 'style.label', 'choice', ours, (p) => p.label, { choices: (lab) => Object.entries(lab.names.labels) }),
      plain('style.label_size', 'style.label_size', 'number', (p) => ours(p) && p.label !== 'none', (p) => p.labelSize || 14, { step: 1 }),
      plain('style.alert', 'style.alert', 'toggle', ours, (p) => p.alert),
      plain('transition', 'transition.duration', 'number', ours, (p) => p.follows, { step: 0.1 }),
    ],
  ],
  [
    'panel',
    'Ground',
    'Fondo',
    [
      plain('panel.material', 'panel.material', 'choice', may('panel'), (p) => p.panel?.material ?? 'none', { choices: (lab) => words(lab.names.materials, MATERIALS) }),
      plain('panel.colour', 'panel.colour', 'colour', may('panel'), (p) => p.panel?.colour || '#1b1815'),
      plain('panel.padding', 'panel.padding', 'number', may('panel'), (p) => p.panel?.padding ?? 0, { step: 1 }),
    ],
  ],
  [
    'show',
    'When it shows',
    'Cuándo se ve',
    [
      ...SHOW_WHEN.map(when),
      plain('show.below', 'show.below', 'number', (p) => p.show.when.includes('low'), (p) => p.show.below, { step: 0.05 }),
      plain('show.for', 'show.for', 'number', (p) => p.show.when.length > 0, (p) => p.show.for, { step: 1 }),
      plain('show.fade', 'show.fade', 'number', (p) => p.show.when.length > 0, (p) => p.show.fade, { step: 0.1 }),
    ],
  ],
];
let ids = 0;
/** A colour as the picker of the browser takes it: without its alpha. */
const solid = (c: string): string => (/^#[0-9a-fA-F]{6}/.test(c) ? c.slice(0, 7).toLowerCase() : '#000000');
/** A control for one value. `said`: a theme names it, so it can be forgotten. */
export function control(kind: Kind, name: string, value: Value, said: boolean, change: (v: Value | undefined) => void, more: { span?: Span; step?: number; choices?: [string, string][]; code?: string } = {}): HTMLElement {
  const id = `lab-${++ids}`;
  const label = el('label', '', name);
  label.htmlFor = id;
  const row = el('div', `lab-row${said ? ' said' : ''}`, label);
  if (more.code) label.title = more.code;
  let input: HTMLInputElement | HTMLSelectElement;
  if (kind === 'choice') {
    input = el('select', 'field', ...(more.choices ?? []).map(([v, text]) => Object.assign(el('option', '', text), { value: v })));
    input.value = String(value);
    input.addEventListener('change', () => change(input.value));
  } else {
    input = el('input', kind === 'toggle' ? '' : 'field');
    const box = input;
    if (kind === 'toggle') {
      box.type = 'checkbox';
      box.checked = value === true;
      box.addEventListener('change', () => change(box.checked));
    } else if (kind === 'number') {
      box.type = 'number';
      box.value = String(Math.round(Number(value) * 100) / 100);
      box.step = String(more.step ?? 1);
      if (more.span) [box.min, box.max] = more.span.map(String) as [string, string];
      box.addEventListener('change', () => {
        const n = Number(box.value);
        if (box.value !== '' && Number.isFinite(n)) change(more.span ? Math.min(Math.max(n, more.span[0]), more.span[1]) : n);
      });
    } else if (kind === 'colour') {
      const pick = el('input', 'lab-swatch');
      pick.type = 'color';
      pick.value = solid(String(value));
      pick.setAttribute('aria-label', `${name}: ${say('pick a colour', 'elige un color')}`);
      // The picker has no alpha: what the value had of it is kept.
      pick.addEventListener('input', () => change(pick.value + (/^#[0-9a-fA-F]{8}$/.test(box.value) ? box.value.slice(7) : '')));
      row.append(pick);
      box.type = 'text';
      box.value = String(value);
      box.maxLength = 9;
      box.spellcheck = false;
      box.classList.add('mono');
      box.addEventListener('change', () => {
        const typed = box.value.trim().replace(/^(?!#)/, '#');
        if (/^#([0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(typed)) change(typed.toLowerCase());
        else box.setAttribute('aria-invalid', 'true');
      });
    } else {
      box.type = 'text';
      box.value = String(value);
      box.maxLength = 64;
      box.addEventListener('change', () => change(box.value));
    }
  }
  input.id = id;
  row.append(input);
  if (said) {
    const forget = button('×', () => change(undefined), 'quiet lab-forget');
    forget.title = say('Leave it as the game has it', 'Dejarlo como lo tiene el juego');
    forget.setAttribute('aria-label', `${name}: ${forget.title}`);
    row.append(forget);
  }
  return row;
}

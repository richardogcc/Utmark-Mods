// Where each part of the HUD stands and how it is drawn once a theme has spoken: the game's parts first, then the
// theme's own gauges. It follows the game's rules for anchors, sizes and colours, and for the row the five vitals share;
// the lists that grow with their lines are simplified, and the page says so.
import type { GaugeType, Look } from './gauge.ts';
import { TOKENS, fillToken } from './game.ts';

export interface CorePart {
  id: string;
  anchor: string;
  offset: [number, number];
  size: [number, number];
  binding: string;
  may: string[];
}
export type Table = Record<string, unknown>;
export interface Placed {
  id: string;
  /** A part of the game, or a gauge the theme adds. */
  own: boolean;
  may: string[];
  anchor: string;
  /** Its offset from the anchor, as a theme writes it. */
  ox: number;
  oy: number;
  x: number;
  y: number;
  w: number;
  h: number;
  scale: number;
  visible: boolean;
  opacity: number;
  /** `native`: the game's own drawing, which this page cannot repeat. */
  type: GaugeType | 'native';
  binding: string;
  look: Look;
  warning: string;
  critical: string;
  label: string;
  labelSize: number;
  rune: string;
  icon: string;
  alert: boolean;
  vertical: boolean;
  layer: number;
  /** Seconds it takes to follow its value. */
  follows: number;
  show: { when: string[]; below: number; for: number; fade: number };
  panel?: { material: string; colour: string; padding: number };
  /** Its height is that of its lines: the page gives it room for three. */
  grows: boolean;
}
export const isTable = (v: unknown): v is Table => typeof v === 'object' && v !== null && !Array.isArray(v);
const num = (v: unknown): number | undefined => (typeof v === 'number' && Number.isFinite(v) ? v : undefined);
const text = (v: unknown): string | undefined => (typeof v === 'string' ? v : undefined);
const pair = (v: unknown): [number, number] | undefined => (Array.isArray(v) && v.length === 2 && num(v[0]) !== undefined && num(v[1]) !== undefined ? [v[0] as number, v[1] as number] : undefined);
const clamp = (v: number, a: number, b: number): number => Math.min(Math.max(v, a), b);
const GAUGES = ['bar', 'vertical_bar', 'ring', 'arc', 'segments', 'rune', 'text'];
const ROOM = 72;

/** The tokens in force: the game's, with what the theme says over them. */
export function tokensOf(theme: Table): Record<string, string | number> {
  const out = { ...TOKENS };
  if (isTable(theme.tokens)) for (const [k, v] of Object.entries(theme.tokens)) if (k in out && (typeof v === 'string' || typeof v === 'number')) out[k] = v;
  return out;
}
/** The corner of a box of `w` by `h` held to `anchor` of a screen, before its offset. */
export function held(anchor: string, w: number, h: number, screen: { w: number; h: number }): [number, number] {
  const x = anchor.endsWith('left') ? 0 : anchor.endsWith('right') ? screen.w - w : 0.5 * (screen.w - w);
  const y = anchor.startsWith('top') ? 0 : anchor.startsWith('bottom') ? screen.h - h : 0.5 * (screen.h - h);
  return [x, y];
}
export function resolve(theme: Table, core: CorePart[], screen: { w: number; h: number }): Placed[] {
  const tokens = tokensOf(theme);
  const colour = (name: string): string => String(tokens[name] ?? '');
  const hudScale = clamp(Number(tokens['hud.scale']) || 1, 0.5, 2);
  const hudOpacity = clamp(Number(tokens['hud.opacity']) || 1, 0.2, 1);
  const changes = (Array.isArray(theme.components) ? theme.components : []).filter(isTable);
  const build = (c: Table | undefined, def: CorePart | undefined, id: string): Placed => {
    let anchor = def?.anchor ?? 'center';
    let [ox, oy] = def?.offset ?? [0, 0];
    let [w, h] = def?.size ?? [64, 64];
    const said = c ?? {};
    const to = text(said.anchor);
    const off = pair(said.offset);
    if (to) {
      if (!off && def && to !== def.anchor) ox = oy = 0; // the old offset means nothing there
      anchor = to;
    }
    if (off) [ox, oy] = off;
    const size = pair(said.size);
    if (size) [w, h] = size;
    const vertical = said.orientation === 'vertical';
    if (vertical && !size) [w, h] = [h, w];
    const grows = h === 0;
    if (grows) h = ROOM;
    const scale = clamp(hudScale * (num(said.scale) ?? 1), 0.5, 3);
    const type = GAUGES.includes(String(said.type)) ? (said.type as GaugeType) : 'native';
    const binding = text(said.binding) ?? def?.binding ?? '';
    const style = isTable(said.style) ? said.style : {};
    const panel = isTable(said.panel) ? said.panel : undefined;
    const material = panel ? (text(panel.material) ?? (text(panel.colour) ? 'colour' : 'none')) : 'none';
    const [bx, by] = held(anchor, w * scale, h * scale, screen);
    return {
      id,
      own: !def,
      may: def?.may ?? ['move', 'scale', 'hide', 'opacity', 'gauge', 'panel'],
      anchor,
      ox,
      oy,
      x: clamp(bx + ox, 0, Math.max(screen.w - w * scale, 0)), // a part never leaves the screen
      y: clamp(by + oy, 0, Math.max(screen.h - h * scale, 0)),
      w,
      h,
      scale,
      visible: said.visible !== false,
      opacity: hudOpacity * clamp(num(said.opacity) ?? 1, 0.1, 1),
      type,
      binding,
      look: {
        type: type === 'native' ? 'bar' : type,
        fill: text(style.foreground) ?? colour(fillToken(binding)),
        track: text(style.background) ?? colour('color.gauge.track'),
        thickness: num(style.thickness) ?? Math.max(0.14 * Math.min(w, h), 3),
        segments: num(style.segments) ?? 5,
        start: num(style.start) ?? -120,
        sweep: num(style.sweep) ?? 240,
      },
      warning: text(style.warning) ?? colour('color.gauge.warning'),
      critical: text(style.critical) ?? colour('color.gauge.critical'),
      label: text(style.label) ?? (type === 'text' ? 'percent' : 'none'),
      labelSize: num(style.label_size) ?? 0,
      rune: text(style.rune) ?? '\u16DF',
      icon: text(style.icon) && style.icon !== 'none' ? String(style.icon) : '',
      alert: style.alert === true,
      vertical,
      layer: num(said.layer) ?? 0,
      follows: isTable(said.transition) ? (num(said.transition.duration) ?? 0) : 0,
      show: { when: isTable(said.show) && Array.isArray(said.show.when) ? said.show.when.map(String) : [], below: (isTable(said.show) ? num(said.show.below) : undefined) ?? 0.5, for: (isTable(said.show) ? num(said.show.for) : undefined) ?? 4, fade: (isTable(said.show) ? num(said.show.fade) : undefined) ?? 0.4 },
      ...(panel && material !== 'none' && { panel: { material, colour: text(panel.colour) ?? '', padding: num(panel.padding) ?? 0 } }),
      grows,
    };
  };
  const out = core.map((def) => build(changes.find((c) => c.target === def.id), def, def.id));
  row(out, changes, hudScale, hudOpacity);
  const own = changes.filter((c) => typeof c.target === 'string' && !core.some((d) => d.id === c.target) && GAUGES.includes(String(c.type)) && typeof c.binding === 'string');
  for (const c of own.toSorted((a, b) => String(a.target).localeCompare(String(b.target)))) out.push(build(c, undefined, String(c.target)));
  return out;
}
const ROW = 'core:hud.vitals';
const IN_ROW = ['health', 'stamina', 'hunger', 'temperature', 'thirst'].map((x) => `core:hud.${x}`);
const ROW_WIDTH = 300;
const ROW_GAP = 6;
/** The vitals a theme has not moved stay in the row of the game, which lays them out itself: one after another from
 * its left, each with 6 dp after it, on its lower edge. The row is 300 dp wide, and when they do not fit they all give
 * up width in proportion, not height. A scale is a size there; a hidden one leaves its room to the next. */
function row(parts: Placed[], changes: Table[], hudScale: number, hudOpacity: number): void {
  const box = parts.find((p) => p.id === ROW);
  if (!box) return;
  const inside = parts.filter((p) => {
    const c = changes.find((x) => x.target === p.id);
    return IN_ROW.includes(p.id) && !text(c?.anchor) && !pair(c?.offset);
  });
  for (const p of inside) {
    const own = p.scale / hudScale; // the row has the scale of the HUD, not each of them
    [p.w, p.h, p.scale] = [p.w * own, p.h * own, box.scale];
    p.opacity = (p.opacity / hudOpacity) * box.opacity;
    const c = changes.find((x) => x.target === p.id);
    if (num(isTable(c?.style) ? c.style.thickness : undefined) === undefined) p.look.thickness = Math.max(0.14 * Math.min(p.w, p.h), 3);
  }
  const shown = inside.filter((p) => p.visible);
  const wide = shown.reduce((sum, p) => sum + p.w, 0);
  const over = Math.max(wide + ROW_GAP * shown.length - ROW_WIDTH, 0);
  let at = 0;
  for (const p of shown) {
    p.w -= (over * p.w) / wide;
    p.x = box.x + at * box.scale;
    p.y = box.y + (box.h - p.h) * box.scale;
    at += p.w + ROW_GAP;
  }
}
/** The change a theme makes to one part: made if it is not there. */
export function changeOf(theme: Table, id: string): Table {
  if (!Array.isArray(theme.components)) theme.components = [];
  const all = theme.components as unknown[];
  let found = all.filter(isTable).find((c) => c.target === id);
  if (!found) all.push((found = { target: id }));
  return found;
}
/** A theme without what says nothing: empty objects and parts with only their target. */
export function tidy(theme: Table): Table {
  const out: Table = {};
  for (const [k, v] of Object.entries(theme)) {
    if (k === 'components' && Array.isArray(v)) {
      const parts = v.filter(isTable).map((c) => Object.fromEntries(Object.entries(c).filter(([, x]) => !(isTable(x) && !Object.keys(x).length))));
      const said = parts.filter((c) => Object.keys(c).length > 1);
      if (said.length) out.components = said;
    } else if (!(isTable(v) && !Object.keys(v).length) && !(Array.isArray(v) && !v.length)) out[k] = v;
  }
  return out;
}

// The stage of the playground: the HUD drawn in SVG from what a theme resolves to. Gauges have the game's measures;
// what the game draws by itself (the bar of slots, the compass, the map, the lists) is only sketched in its box.
import { gauge, label } from '../../lib/playground/gauge.ts';
import type { Placed } from '../../lib/playground/hud.ts';
import { low } from '../../lib/playground/lab.ts';

const NS = 'http://www.w3.org/2000/svg';
type Attrs = Record<string, string | number>;
export function svg<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Attrs = {}, ...children: (SVGElement | string)[]): SVGElementTagNameMap[K] {
  const x = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) x.setAttribute(k, String(v));
  x.append(...children);
  return x;
}
export type Ground = 'day' | 'snow' | 'night';
const GROUNDS: Record<Ground, [sky: string, far: string, near: string]> = { day: ['#8fa9b4', '#5d7461', '#3f5440'], snow: ['#e9eef0', '#d5dde0', '#f4f6f6'], night: ['#0b1017', '#0d1512', '#070a09'] };
/** The colours this page gives the grounds of the game. They are the page's, close to the game's and not its pictures. */
const MATERIAL: Record<string, string> = { charcoal: '#1b1815e6', slate: '#39424af0', wood: '#5b4229f0', stone: '#6d6a62f0', iron: '#474b51f0', brass: '#96783af0' };
const LIGHT = '#e8dcc2';
const FONT: Record<string, string> = { sans: 'var(--sans)', small_caps: 'var(--title)', uncial: 'var(--title)' };

export interface Scene {
  screen: { w: number; h: number };
  ground: Ground;
  parts: Placed[];
  values: Record<string, number>;
  fraction: (binding: string) => boolean;
  tokens: Record<string, string | number>;
  chosen: string;
  nameOf: (p: Placed) => string;
  iconName: (icon: string) => string;
}
function sketch(p: Placed, s: Scene, ink: string, dim: string): SVGElement[] {
  const out: SVGElement[] = [];
  const short = p.id.slice(p.id.lastIndexOf('.') + 1);
  if (short === 'hotbar') {
    const along = p.vertical ? p.h : p.w;
    const across = p.vertical ? p.w : p.h;
    const each = along / 10;
    const side = Math.min(each - 6, across - 6);
    for (let i = 0; i < 10; i++) {
      const on = s.values['player.hotbar.selected'] === i + 1;
      const at = i * each + (each - side) / 2;
      const [x, y] = p.vertical ? [(across - side) / 2, at] : [at, (across - side) / 2];
      out.push(svg('rect', { x, y, width: side, height: side, rx: 3, fill: '#14110fc0', stroke: on ? String(s.tokens['color.highlight']) : dim, 'stroke-width': on ? 2.5 : 1 }));
      out.push(svg('text', { x: x + 5, y: y + 13, 'font-size': 10, fill: dim }, String((i + 1) % 10)));
    }
    return out;
  }
  if (short === 'compass') {
    const heading = s.values['player.heading.degrees'] ?? 0;
    const y = 30;
    out.push(svg('line', { x1: 10, y1: y, x2: p.w - 10, y2: y, stroke: dim, 'stroke-width': 1 }));
    for (const [deg, word] of [[0, 'N'], [90, 'E'], [180, 'S'], [270, 'W']] as const) {
      const off = ((deg - heading + 540) % 360) - 180;
      if (Math.abs(off) > 90) continue;
      out.push(svg('text', { x: p.w / 2 + (off / 90) * (p.w / 2 - 20), y: y - 8, 'text-anchor': 'middle', 'font-size': 18, fill: ink, 'font-family': 'var(--title)' }, word));
    }
    out.push(svg('path', { d: `M${p.w / 2 - 5} ${y + 4} L${p.w / 2 + 5} ${y + 4} L${p.w / 2} ${y + 12} Z`, fill: String(s.tokens['color.highlight']) }));
    return out;
  }
  if (short === 'minimap') out.push(svg('circle', { cx: p.w / 2, cy: p.h / 2, r: Math.min(p.w, p.h) / 2 - 4, fill: '#1d2a22c0', stroke: dim, 'stroke-width': 2 }));
  else out.push(svg('rect', { x: 0.5, y: 0.5, width: p.w - 1, height: p.h - 1, fill: p.grows ? '#14110f66' : 'none', stroke: dim, 'stroke-dasharray': '5 4', rx: 2 }));
  const value = p.binding && s.fraction(p.binding) && p.may.includes('gauge') ? ` ${Math.round((s.values[p.binding] ?? 0) * 100)}%` : '';
  const words = `${s.nameOf(p)}${value}`;
  const size = Math.max(9, Math.min(13, (p.w / Math.max(words.length, 1)) * 1.7));
  // The row of the five vitals has them inside: its name goes to its upper edge, out of their way.
  const holds = short === 'vitals';
  out.push(svg('text', { x: p.w / 2, y: holds ? size + 2 : p.h / 2 + size / 3, 'text-anchor': 'middle', 'font-size': size, fill: p.panel ? LIGHT : ink }, words));
  return out;
}
function drawn(p: Placed, s: Scene, clips: SVGElement): SVGElement[] {
  const out: SVGElement[] = [];
  const real = s.values[p.binding] ?? 0;
  const part = s.fraction(p.binding);
  const f = part ? real : 0;
  const state = low(p.binding, real);
  const fill = state === 2 ? p.critical : state === 1 ? p.warning : p.look.fill;
  const words = p.type === 'text';
  if (p.type === 'rune') {
    // It fills from below, as the game's does.
    const size = Math.min(p.w * 1.4, p.h);
    const id = `cut-${clips.childElementCount}`;
    clips.append(svg('clipPath', { id }, svg('rect', { x: 0, y: p.h * (1 - f), width: p.w, height: p.h * f })));
    const rune = (colour: string): SVGElement => svg('text', { x: p.w / 2, y: p.h / 2, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-size': size, 'font-family': 'var(--rune)', fill: colour }, p.rune);
    const lit = rune(fill);
    lit.setAttribute('clip-path', `url(#${id})`);
    out.push(rune(p.look.track), lit);
  } else if (!words) {
    for (const shape of gauge({ ...p.look, fill }, f, p.w, p.h)) out.push(svg('path', { d: shape.d, fill: shape.colour }));
  }
  const round = p.type === 'ring' || p.type === 'arc';
  const sign = p.icon && p.type !== 'rune' && !words;
  if (sign) out.push(svg('text', { x: p.w / 2, y: p.h / 2 + 3, 'text-anchor': 'middle', 'font-size': Math.max(8, Math.min(p.w, p.h) * 0.17), fill: String(s.tokens['color.text.dim']), 'font-style': 'italic' }, s.iconName(p.icon)));
  const figure = label(p.label, part, real);
  if (figure) {
    const size = p.labelSize || Math.max(10, Math.min(p.h * 0.3, 18));
    const y = sign && round ? p.h * 0.76 : p.h / 2;
    out.push(svg('text', { x: p.w / 2, y, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-size': size, fill: words ? fill : String(s.tokens['color.text']), 'font-family': FONT[String(s.tokens['font.text'])] ?? 'var(--sans)' }, figure));
  }
  if (p.alert && state) out.push(svg('text', { x: p.w, y: 10, 'text-anchor': 'end', 'font-size': 14, 'font-weight': 700, fill: state === 2 ? p.critical : p.warning }, state === 2 ? '!!' : '!'));
  return out;
}
/** Draws the whole scene into `into`, a part a group with its id, the chosen one with a line around it. */
export function draw(into: SVGSVGElement, s: Scene): void {
  const { w, h } = s.screen;
  into.setAttribute('viewBox', `0 0 ${w} ${h}`);
  const [sky, far, near] = GROUNDS[s.ground];
  const clips = svg('defs');
  const ink = s.ground === 'snow' ? '#2a2620' : LIGHT;
  const dim = s.ground === 'snow' ? '#5b554a' : '#a59c86';
  const all: SVGElement[] = [
    clips,
    svg('rect', { width: w, height: h, fill: sky }),
    svg('path', { d: `M0 ${h * 0.56} L${w * 0.2} ${h * 0.44} L${w * 0.38} ${h * 0.53} L${w * 0.6} ${h * 0.4} L${w * 0.82} ${h * 0.52} L${w} ${h * 0.46} V${h} H0 Z`, fill: far }),
    svg('path', { d: `M0 ${h * 0.72} Q${w * 0.3} ${h * 0.62} ${w * 0.55} ${h * 0.7} T${w} ${h * 0.68} V${h} H0 Z`, fill: near }),
  ];
  for (const p of s.parts.toSorted((a, b) => a.layer - b.layer)) {
    if (!p.visible && p.id !== s.chosen) continue;
    const g = svg('g', { transform: `translate(${p.x} ${p.y}) scale(${p.scale})`, opacity: p.visible ? p.opacity : 0.25, 'data-part': p.id });
    if (p.panel) {
      const pad = p.panel.padding;
      const fill = p.panel.material === 'colour' ? p.panel.colour || '#1b1815e6' : (MATERIAL[p.panel.material] ?? p.panel.colour) || '#3a3128e6';
      g.append(svg('rect', { x: -pad, y: -pad, width: p.w + 2 * pad, height: p.h + 2 * pad, rx: 3, fill }));
    }
    g.append(...(p.type === 'native' ? sketch(p, s, ink, dim) : drawn(p, s, clips)));
    g.append(svg('rect', { x: 0, y: 0, width: p.w, height: p.h, fill: 'transparent', stroke: p.id === s.chosen ? '#ecc987' : 'none', 'stroke-width': 2 / p.scale, 'stroke-dasharray': p.visible ? '' : '3 3' }));
    all.push(g);
  }
  into.replaceChildren(...all);
}

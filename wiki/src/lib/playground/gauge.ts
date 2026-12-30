// A value drawn as a bar, a ring, an arc or a row of pieces, with the measures the game uses: angles in degrees, 0 up
// and clockwise; a ring a pixel inside its box; pieces three dp apart at most. The game draws triangles and this draws
// paths, so an edge can differ by a pixel.
export type GaugeType = 'bar' | 'vertical_bar' | 'ring' | 'arc' | 'segments' | 'rune' | 'text';
export interface Look {
  type: GaugeType;
  fill: string;
  track: string;
  thickness: number;
  segments: number;
  start: number;
  sweep: number;
}
/** A piece to paint: an SVG path and its colour. */
export interface Shape {
  d: string;
  colour: string;
}
const n = (v: number): string => String(Math.round(v * 100) / 100);
const clamp = (v: number, a: number, b: number): number => Math.min(Math.max(v, a), b);
const at = (cx: number, cy: number, r: number, deg: number): string => {
  const a = (deg * Math.PI) / 180;
  return `${n(cx + Math.sin(a) * r)} ${n(cy - Math.cos(a) * r)}`;
};
/** A band of a circle: `radius` to its outer rim, `thickness` inwards, from `from` over `sweep` degrees. */
export function band(cx: number, cy: number, radius: number, thickness: number, from: number, sweep: number): string {
  if (sweep <= 0.01 || radius <= 0) return '';
  const inner = Math.max(radius - thickness, 0);
  if (sweep >= 359.99) return `${band(cx, cy, radius, thickness, from, 180)} ${band(cx, cy, radius, thickness, from + 180, 180)}`;
  const big = sweep > 180 ? 1 : 0;
  const to = from + sweep;
  const back = inner > 0 ? `L${at(cx, cy, inner, to)} A${n(inner)} ${n(inner)} 0 ${big} 0 ${at(cx, cy, inner, from)}` : `L${n(cx)} ${n(cy)}`;
  return `M${at(cx, cy, radius, from)} A${n(radius)} ${n(radius)} 0 ${big} 1 ${at(cx, cy, radius, to)} ${back} Z`;
}
const box = (x0: number, y0: number, x1: number, y1: number): string => (x1 - x0 <= 0 || y1 - y0 <= 0 ? '' : `M${n(x0)} ${n(y0)} H${n(x1)} V${n(y1)} H${n(x0)} Z`);

/** How many of `segments` are lit at that part of the whole: none only at zero. */
export function lit(fraction: number, segments: number): number {
  if (fraction <= 0 || segments <= 0) return 0;
  return clamp(Math.ceil(fraction * segments - 0.001), 1, segments);
}
/** The pieces of a gauge in a box of `width` by `height`, the empty part first. A rune and a text are letters, not pieces. */
export function gauge(look: Look, fraction: number, width: number, height: number): Shape[] {
  if (width <= 0 || height <= 0 || !Number.isFinite(fraction)) return [];
  const f = clamp(fraction, 0, 1);
  const out: Shape[] = [];
  const add = (d: string, colour: string): void => void (d && out.push({ d, colour }));
  if (look.type === 'bar') {
    add(box(0, 0, width, height), look.track);
    add(box(0, 0, width * f, height), look.fill);
  } else if (look.type === 'vertical_bar') {
    add(box(0, 0, width, height), look.track);
    add(box(0, height * (1 - f), width, height), look.fill);
  } else if (look.type === 'ring' || look.type === 'arc') {
    const ring = look.type === 'ring';
    const radius = 0.5 * Math.min(width, height) - 1;
    const thick = clamp(look.thickness, 1, Math.max(radius, 1));
    const from = ring ? 0 : look.start;
    const sweep = ring ? 360 : clamp(look.sweep, 10, 360);
    add(band(0.5 * width, 0.5 * height, radius, thick, from, sweep), look.track);
    add(band(0.5 * width, 0.5 * height, radius, thick, from, sweep * f), look.fill);
  } else if (look.type === 'segments') {
    const count = clamp(Math.round(look.segments), 2, 40);
    const upright = height > width;
    const length = upright ? height : width;
    const gap = Math.min(3, length / (count * 3));
    const each = (length - gap * (count - 1)) / count;
    const on = lit(f, count);
    for (let i = 0; i < count; i++) {
      const from = i * (each + gap);
      add(upright ? box(0, height - from - each, width, height - from) : box(from, 0, from + each, height), i < on ? look.fill : look.track);
    }
  }
  return out;
}
/** The figure written with a gauge: a part of the whole as a percent, anything else as it is. */
export function label(form: string, fraction: boolean, value: number): string {
  if (form === 'none') return '';
  return `${Math.round(fraction ? value * 100 : value)}${form === 'percent' && fraction ? '%' : ''}`;
}

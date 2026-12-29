// The guide's side of the catalogue that the tools read: names without tails, the few facts that matter to whoever plays,
// what tool gets each material, and the surprises marked as such.
import type { Line, Side, Thing } from '../book.ts';
import { facets } from '../context.ts';
import { type Entry, type Fields, type Lang, entries, find } from '../data.ts';
import { amounts } from '../relations.ts';
import { pick } from '../ui.ts';
import { num } from '../units.ts';
import { blows, breaks, swings } from './blows.ts';
import { ways } from './kin.ts';
import { type Row, isIron, ledger, sheets } from './ledger.ts';
import { guideUrl } from './links.ts';
import { secret } from './secrets.ts';
import { title } from './words.ts';

const tags = (e: Entry): string[] => (e.rec.tags as string[] | undefined) ?? [];
const n = (r: Fields, f: string): number => (typeof r[f] === 'number' ? (r[f] as number) : 0);

/** Which way is better, for the numbers of which nobody doubts it. The rest are told without a verdict. */
const LESS = new Set(['cooldown_ticks', 'stamina', 'swing_ticks', 'weight_g', 'draw_ticks', 'cast_stamina', 'snap_wear', 'burden_g']);
const MORE = new Set(['damage', 'reach_mm', 'sweep_deg', 'guard_milli', 'durability', 'damage_max', 'insulation_mc', 'wet_insulation_pct', 'protection_pct', 'footing_pct', 'max_cast_mm', 'sips', 'satiety', 'hydration', 'health', 'fresh_hours']);
const line = (r: Row): Line => {
  if (r.n === undefined || !r.field) return [r.label, r.text];
  const better = LESS.has(r.field) ? -1 : MORE.has(r.field) ? 1 : undefined;
  return better ? [r.label, r.text, r.n, better] : [r.label, r.text, r.n];
};
/** What its blows come to, one line for each creature, tree or stone. */
function work(l: Lang, e: Entry): Thing['facts'] {
  const p = (en: string, es: string): string => pick(l, en, es);
  const hits = blows(e);
  const count = (k: number): string => p(`${num(l, k)} ${k === 1 ? 'blow' : 'blows'}`, `${num(l, k)} ${k === 1 ? 'golpe' : 'golpes'}`);
  const shots = (k: number): string => p(`${num(l, k)} ${k === 1 ? 'shot or throw' : 'shots or throws'}`, `${num(l, k)} ${k === 1 ? 'disparo o lanzamiento' : 'disparos o lanzamientos'}`);
  const beasts: Line[] = hits.map((b) => [title(l, b.beast), [b.hand && count(b.hand), b.far && shots(b.far)].filter(Boolean).join(' · '), Math.min(b.hand ?? Infinity, b.far ?? Infinity), -1]);
  const tree = swings(e);
  const TREES = [p('A small tree', 'Un árbol pequeño'), p('A grown tree', 'Un árbol crecido'), p('A great tree', 'Un árbol grande')];
  const land: Line[] = [...(tree ?? []).map((k, i): Line => [TREES[i] ?? '', count(k), k, -1]), ...breaks(e).map((b): Line => [title(l, b.what), count(b.blows), b.blows, -1])];
  return [...(beasts.length ? [[p('To bring down', 'Para abatir'), beasts] as const] : []), ...(land.length ? [[p('To fell and break', 'Para talar y romper'), land] as const] : [])];
}
function classes(e: Entry): string[] {
  const f = new Set(facets(e).map((x) => x.kind.slice(5)));
  if (tags(e).includes('shield')) return ['shield'];
  return [...(f.has('weapon') || f.has('bow') ? ['arms'] : []), ...(f.has('tool') || f.has('rod') ? ['tool'] : []), ...(f.has('wearable') ? ['worn'] : [])];
}
const least = (field: string): Entry | undefined => entries('core:tool').filter((t) => n(t.rec, field) > 0).toSorted((a, b) => n(a.rec, field) - n(b.rec, field))[0];
const FIELDS: Record<string, string[]> = { mine: ['mine'], dig: ['dig'], cut: ['cut'], mine_or_dig: ['mine', 'dig'] };
/** The simplest tool that gets a material, or nothing when bare hands do in some place. */
function toolFor(item: string): string | undefined {
  const plants = entries('core:flora').filter((f) => (f.rec.yields as string[]).includes(item));
  const by = (t: Entry | undefined): string | undefined => t && String(t.rec.item);
  const free = plants.some((f) => f.rec.kind !== 'tree' && !n(f.rec, 'strike_work'));
  if (item === 'core:log') return by(least('chop'));
  if (free) return undefined;
  if (plants.some((f) => f.rec.kind === 'tree')) return by(least('chop'));
  // Of what breaks each plant or stone, what is made without iron comes first.
  const able = plants.flatMap((f) => FIELDS[String(f.rec.strike_tools)] ?? []).flatMap((field) => least(field) ?? []);
  const hard = able.find((t) => !isIron(find('core:item', t.rec.item) ?? t)) ?? able[0];
  if (hard) return by(hard);
  const beasts = entries('core:fauna').filter((f) => !secret(f) && amounts(f.rec.yields).some((a) => a.item === item));
  if (beasts.length && beasts.every((f) => f.rec.butcher_tag === 'knife')) return 'core:flint_knife';
  if (entries('core:fish').some((f) => f.rec.item === item)) return 'core:fishing_rod';
  return undefined;
}
export const PLAYERS: Side = {
  url: guideUrl,
  name: title,
  facts: (l, e) => [[e.kind === 'core:piece' ? pick(l, 'Once built', 'Ya construida') : pick(l, 'In the bag', 'En la bolsa'), ledger(l, e).map(line)] as const, ...sheets(l, e).map((s) => [s.title, s.rows.map(line)] as const), ...(e.kind === 'core:item' ? work(l, e) : [])].filter(([, lines]) => lines.length),
  from: (e) => ways(e, 'get').flatMap((m) => {
    const links = m.links.filter((x) => !secret(x.from));
    return links.length ? [{ ...m, links }] : [];
  }),
  more: (l, e) => {
    const hint = secret(e);
    const c = e.kind === 'core:item' ? classes(e) : [];
    const by = e.kind === 'core:item' ? toolFor(e.rec.id) : undefined;
    const menu = find('core:build_category', e.rec.category);
    return { ...(hint && { x: hint[l] }), ...(menu && { k: title(l, menu) }), ...(c.length && { c }), ...(by && find('core:item', by) && { by }) };
  },
};

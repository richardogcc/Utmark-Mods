// Loads the generated catalogue and the written explanations once, and answers questions about them.
// Only local data and public images are needed to build the site.
import { imageMetadata } from 'astro/assets/utils';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export type Lang = 'en' | 'es';
export const LANGS: readonly Lang[] = ['en', 'es'];
export type Json = string | number | boolean | null | Json[] | { [key: string]: Json };
export type Fields = Record<string, Json>;
export interface Rec extends Fields {
  id: string;
}
export interface FieldDecl {
  name: string;
  type: string;
  doc: string;
  required?: boolean;
  default?: Json;
  min?: number;
  max?: number;
  ref?: string;
  one_of?: string[];
  presentation?: boolean;
  /** What a patch of a pack may do to it: anything, only add to it, or nothing. */
  patch: 'free' | 'extend' | 'fixed';
}
/** What may be done with a kind, as the game itself tells it. */
export const LEVELS = ['read', 'list', 'define', 'replace', 'patch', 'dynamic'] as const;
export type Level = (typeof LEVELS)[number];
/** A moment at which the game lets scripts adjust a number, with its limits. */
export interface Point {
  event: string;
  kind: string;
  cancel: boolean;
  value?: string;
  scale_min?: number;
  scale_max?: number;
  add_min?: number;
  add_max?: number;
  min?: number;
  max?: number;
}
export interface KindDecl {
  id: string;
  class: 'simulation' | 'presentation' | 'generation';
  doc: string;
  fields: FieldDecl[];
  /** The game keeps a fixed list of these records: a pack replaces one, it does not add another. */
  closed: boolean;
  levels: Record<Level, boolean>;
}
export interface LuaFunction {
  name: string;
  args: string;
  result: string;
  side: string;
  permission: string;
  since: string;
  persists: boolean;
  en: string;
  es: string;
}
export interface EventField {
  name: string;
  type: string;
  en: string;
  es: string;
}
export type Both<T = string> = Record<Lang, T>;
export interface EventText extends Both {
  since?: string;
  permission?: string;
  group: string;
  often: string;
  fields: EventField[];
}
export interface KindText extends Both<{ one: string; many: string; intro: string; make: string }> {
  slug: string;
  group: string;
}
export interface Structure extends Both<{ name: string; text: string }> {
  id: string;
  from: string[];
  fields: { name: string; optional: boolean; type: string; en: string; es: string }[];
}

const root = join(process.cwd(), 'src', 'data');
export function read<T>(path: string): T {
  return JSON.parse(readFileSync(join(root, path), 'utf8')) as T;
}

interface Engine {
  lua_api: string;
  pack_api: number;
  api_versions: { api: string; game: string }[];
  kinds: KindDecl[];
  records: Record<string, Rec[]>;
  texts: Record<Lang, Record<string, string>>;
  events: { name: string; side: string }[];
  points: Point[];
}
export const engine = read<Engine>('generated/engine.json');
export const lua = read<{
  api: string;
  versions: (Both & { api: string; game: string })[];
  platforms: Both<string[]>[];
  functions: LuaFunction[];
  permissions: ({ id: string } & Both)[];
  consent: Both;
  limits: Record<string, Record<string, number>>;
}>('generated/lua.json');
export const meta = read<{ game: string; launcher: string; lua_api: string; pack_api: number; stage: string }>(
  'generated/meta.json',
);
export const stamp = read<{ date: string }>('generated/stamp.json');
export const media = read<Record<string, string>>('generated/media.json');

export const fieldText: Both<Record<string, Record<string, string>>> = {
  en: read('editorial/fields.en.json'),
  es: read('editorial/fields.es.json'),
};
export const eventText = read<Record<string, EventText>>('editorial/events.json');
export const kindText = read<Record<string, KindText>>('editorial/kinds.json');
export const nameText = read<Record<string, Both>>('editorial/names.json');
export const valueText = read<Record<string, Both>>('editorial/values.json');
export const structures = read<Structure[]>('editorial/structures.json');

export const short = (id: string): string => id.slice(id.indexOf(':') + 1);

export function text(lang: Lang, key: Json | undefined): string | undefined {
  return typeof key === 'string' ? engine.texts[lang][key] : undefined;
}

export interface Entry {
  kind: string;
  rec: Rec;
  slug: string;
}

function slugOf(kind: string, id: string, taken: Set<string>): string {
  const bare = short(kind);
  const prefixes = [`${bare}.`, bare === 'build_category' ? 'build.' : '', bare === 'wearable' ? 'wear.' : ''];
  let s = short(id);
  for (const p of prefixes) if (p && s.startsWith(p)) s = s.slice(p.length);
  s = s.replace(/[._]/g, '-').toLowerCase();
  if (taken.has(s)) throw new Error(`two records of ${kind} share the page ${s}`);
  taken.add(s);
  return s;
}

const byKind = new Map<string, Entry[]>();
const byId = new Map<string, Entry[]>();
for (const k of engine.kinds) {
  const taken = new Set<string>();
  const list = (engine.records[k.id] ?? []).map((rec) => ({ kind: k.id, rec, slug: slugOf(k.id, rec.id, taken) }));
  byKind.set(k.id, list);
  for (const e of list) byId.set(e.rec.id, [...(byId.get(e.rec.id) ?? []), e]);
}

export const kinds = engine.kinds;
export const pointsOf = (kind: string): Point[] => engine.points.filter((p) => p.kind === kind);
export const entries = (kind: string): Entry[] => byKind.get(kind) ?? [];
export const allEntries = (): Entry[] => kinds.flatMap((k) => entries(k.id));
export const withId = (id: string): Entry[] => byId.get(id) ?? [];
export function find(kind: string, id: Json | undefined): Entry | undefined {
  return typeof id === 'string' ? withId(id).find((e) => e.kind === kind) : undefined;
}
export const kindDecl = (kind: string): KindDecl => {
  const k = kinds.find((x) => x.id === kind);
  if (!k) throw new Error(`unknown kind ${kind}`);
  return k;
};
export const kindOf = (kind: string): KindText => {
  const k = kindText[kind];
  if (!k) throw new Error(`no text for ${kind}`);
  return k;
};
export const kindBySlug = (slug: string): string | undefined =>
  Object.keys(kindText).find((k) => kindText[k]?.slug === slug);

export function fieldDoc(lang: Lang, kind: string, field: FieldDecl): string {
  return fieldText[lang][short(kind)]?.[field.name] ?? (lang === 'en' ? field.doc : '');
}

// The item, animal or piece whose name a record without one of its own goes by.
const NAMED_BY: Record<string, [string, string]> = {
  'core:livestock': ['species', 'core:fauna'],
};
export function carrier(e: Entry): Entry | undefined {
  const by = NAMED_BY[e.kind];
  if (by) return find(by[1], e.rec[by[0]]);
  // How a plant is drawn goes by the plant that wears it: the species of the same id, or the first that names it.
  if (e.kind === 'core:plant_look')
    return find('core:flora', e.rec.id) ?? entries('core:flora').find((f) => f.rec.look === e.rec.id);
  return find('core:item', e.rec.item);
}

function bareName(lang: Lang, e: Entry): string {
  const own = text(lang, e.rec.name) ?? text(lang, e.rec.title);
  if (own) return own;
  const written = nameText[e.rec.id];
  if (written) return written[lang];
  if (e.kind === 'core:region') {
    const t = text(lang, `core:journal.region.${String(e.rec.biome)}.title`);
    if (t) return t;
  }
  const c = carrier(e);
  if (c) return bareName(lang, c);
  throw new Error(`no name for ${e.kind} ${e.rec.id}`);
}

// Records that share a name in their kind tell themselves apart by what goes into them, or by their id.
const shared = new Map<string, Set<string>>();
for (const lang of LANGS)
  for (const k of kinds) {
    const count = new Map<string, number>();
    for (const e of entries(k.id)) count.set(bareName(lang, e), (count.get(bareName(lang, e)) ?? 0) + 1);
    shared.set(`${lang} ${k.id}`, new Set([...count].filter(([, n]) => n > 1).map(([name]) => name)));
  }
export function name(lang: Lang, e: Entry): string {
  const n = bareName(lang, e);
  if (!shared.get(`${lang} ${e.kind}`)?.has(n)) return n;
  const input = Array.isArray(e.rec.inputs) ? (e.rec.inputs[0] as Fields | undefined) : undefined;
  const from = find('core:item', input?.item);
  const twin = entries(e.kind).filter((o) => bareName(lang, o) === n);
  const same = (key: (o: Entry) => unknown): boolean => new Set(twin.map((o) => JSON.stringify(key(o)))).size === twin.length;
  if (from && same((o) => (o.rec.inputs as Fields[] | undefined)?.[0]?.item)) return `${n} · ${bareName(lang, from)}`;
  const at = find('core:piece', e.rec.piece);
  if (at && same((o) => o.rec.piece)) return `${n} · ${bareName(lang, at)}`;
  return `${n} · ${short(e.rec.id).split('.').pop()?.replace(/_/g, ' ')}`;
}

// What the journal of the player tells about the creatures and plants of the world.
const LORE = new Set(['core:fauna', 'core:flora', 'core:fish']);
export function description(lang: Lang, e: Entry): string | undefined {
  const own = text(lang, e.rec.description) ?? text(lang, e.rec.desc) ?? text(lang, e.rec.text) ?? text(lang, e.rec.ask);
  if (own) return own;
  if (e.kind === 'core:region') return text(lang, `core:journal.region.${String(e.rec.biome)}.description`);
  const journal = LORE.has(e.kind) ? text(lang, `core:journal.${short(e.rec.id)}.description`) : undefined;
  if (journal) return journal;
  const c = carrier(e);
  return c ? description(lang, c) : undefined;
}

const has = (path: string): string | undefined => (path in media ? `/media/${path}` : undefined);
const FIELD_ICONS: Record<string, string> = { 'core:region': 'biome' };
export function picture(e: Entry): string | undefined {
  const id = short(e.rec.id);
  switch (e.kind) {
    case 'core:item':
      return has(`items/${id}.webp`) ?? viaIcon(e.rec.icon);
    case 'core:piece':
      return has(`pieces/${id}.webp`) ?? iconOf(e.rec.catalogue_icon);
    case 'core:effect':
      return viaIcon(e.rec.icon);
    case 'core:achievement':
      return iconOf(e.rec.icon);
    case 'core:recipe':
    case 'core:dish':
    case 'core:producer':
      return iconOf(((e.rec.outputs as Fields[] | undefined)?.[0] ?? {}).item);
    case 'core:marine_species':
      return has(`field/sea_${id}.webp`);
    case 'core:profession':
      return iconOf(e.rec.hand);
    default: {
      const by = FIELD_ICONS[e.kind];
      const own = has(`field/${by ? String(e.rec[by]) : id}.webp`);
      if (own) return own;
      const c = carrier(e);
      return c ? picture(c) : undefined;
    }
  }
}
function viaIcon(icon: Json | undefined): string | undefined {
  if (typeof icon !== 'string') return undefined;
  const m = /([a-z_]+)\/([a-z_]+)\.png$/.exec(icon);
  if (!m) return has(`items/${/([a-z_]+)\.png$/.exec(icon)?.[1]}.webp`);
  return has(`${m[1] === 'piece' ? 'pieces' : m[1]}/${m[2]}.webp`) ?? has(`items/${m[2]}.webp`);
}
function iconOf(item: Json | undefined): string | undefined {
  const e = find('core:item', item);
  return e ? picture(e) : undefined;
}

// Hidden achievements are kept out of lists and searches unless the reader asks for them.
export const spoiler = (e: Entry): boolean => e.rec.hidden === true;

export const isTable = (v: Json | undefined): v is Fields => typeof v === 'object' && v !== null && !Array.isArray(v);

export interface Capture {
  small: string;
  large: string;
  width: number;
  height: number;
}
// Reserve the actual thumbnail ratio before a lazy image loads. Read each
// thumbnail once at build time, independent of the window that produced it.
const shotHeights = new Map<string, number>();
for (const path of Object.keys(media)) {
  if (!path.startsWith('captures/') || !path.endsWith('-960.webp')) continue;
  const { width, height } = await imageMetadata(readFileSync(join(process.cwd(), 'public/media', path)), path);
  if (width !== 960) throw new Error(`expected a 960px preview for ${path}`);
  shotHeights.set(path, height);
}

/** A real capture of the game, by its name. */
export function capture(shot: string): Capture {
  const width = [1920, 1600, 1440, 1280].find((w) => `captures/${shot}-${w}.webp` in media);
  const height = shotHeights.get(`captures/${shot}-960.webp`);
  if (!width || !height) throw new Error(`no capture ${shot}`);
  return { small: `/media/captures/${shot}-960.webp`, large: `/media/captures/${shot}-${width}.webp`, width, height };
}

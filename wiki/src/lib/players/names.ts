// The names of the players' pages and what each is called in the addresses of each language.
import { creatorsName } from '../address.ts';
import { type Entry, type Lang, entries, name, read } from '../data.ts';

/** The chapters: [name, address in English, address in Spanish]. */
export const CHAPTERS = [
  ['first-days', 'getting-started', 'primeros-pasos'],
  ['first-days/before-playing', 'getting-started/before-playing', 'primeros-pasos/antes-de-jugar'],
  ['first-days/ten-minutes', 'getting-started/first-ten-minutes', 'primeros-pasos/primeros-diez-minutos'],
  ['first-days/first-day', 'getting-started/first-day', 'primeros-pasos/primer-dia'],
  ['first-days/first-night', 'getting-started/first-night', 'primeros-pasos/primera-noche'],
  ['first-days/first-week', 'getting-started/first-week', 'primeros-pasos/primera-semana'],
  ['first-days/winter', 'getting-started/ready-for-winter', 'primeros-pasos/preparar-el-invierno'],
  ['survival', 'survival', 'supervivencia'],
  ['resources', 'resources', 'recursos'],
  ['inventory', 'inventory', 'inventario'],
  ['crafting', 'crafting', 'fabricacion'],
  ['building', 'building', 'construccion'],
  ['felling-and-mining', 'felling-and-mining', 'tala-y-mineria'],
  ['fishing', 'fishing', 'pesca'],
  ['hunting', 'hunting', 'caza'],
  ['farming', 'farming', 'agricultura-y-ganaderia'],
  ['cooking', 'cooking', 'cocina'],
  ['exploration', 'exploration', 'exploracion'],
  ['nature', 'nature-and-biodiversity', 'naturaleza-y-biodiversidad'],
  ['weather', 'weather-and-seasons', 'clima-y-estaciones'],
  ['sky', 'sky', 'cielo'],
  ['combat', 'combat', 'combate'],
  ['settlements', 'settlements', 'asentamientos'],
  ['hired-hands', 'hired-hands', 'jornaleros'],
  ['automation', 'automation', 'automatizaciones'],
  ['journal', 'journal-and-quests', 'diario-y-misiones'],
  ['achievements', 'achievements', 'logros'],
  ['runes', 'runes', 'runas'],
  ['mythology', 'mythology', 'mitologia'],
  ['multiplayer', 'multiplayer', 'multijugador'],
  ['launcher', 'launcher', 'launcher'],
  ['mods', 'mods', 'mods'],
  ['control-center', 'control-center', 'control-center'],
  ['controls', 'controls', 'controles'],
  ['interface', 'interface', 'interfaz'],
  ['customise', 'customising', 'personalizacion'],
  ['customise/themes', 'customising/themes', 'personalizacion/temas'],
  ['customise/hud', 'customising/hud-and-hotbar', 'personalizacion/hud-y-barra-rapida'],
  ['customise/screens', 'customising/bag-and-calendar', 'personalizacion/bolsa-y-calendario'],
  ['customise/profiles', 'customising/profiles', 'personalizacion/perfiles'],
  ['customise/gestures', 'customising/gestures', 'personalizacion/gestos'],
  ['customise/wheels', 'customising/wheels', 'personalizacion/ruedas'],
  ['customise/multiplayer', 'customising/with-other-players', 'personalizacion/con-otros-jugadores'],
  ['customise/trouble', 'customising/when-something-goes-wrong', 'personalizacion/si-algo-sale-mal'],
  ['help', 'troubleshooting', 'solucion-de-problemas'],
  ['tools', 'tools', 'herramientas'],
  ['tools/crafting', 'tools/crafting-calculator', 'herramientas/calculadora-de-fabricacion'],
  ['tools/building', 'tools/building-planner', 'herramientas/planificador-de-construccion'],
  ['tools/equipment', 'tools/equipment-comparer', 'herramientas/comparador-de-equipo'],
  ['tools/food', 'tools/food-planner', 'herramientas/planificador-de-comida'],
  ['tools/calendar', 'tools/calendar', 'herramientas/calendario'],
  ['tools/fishing', 'tools/fishing-guide', 'herramientas/guia-de-pesca'],
  ['tools/skills', 'tools/skill-explorer', 'herramientas/explorador-de-habilidades'],
  ['tools/states', 'tools/what-is-this-icon', 'herramientas/que-es-este-icono'],
  ['tools/lists', 'tools/my-lists', 'herramientas/mis-listas'],
] as const satisfies readonly (readonly [string, string, string])[];

/** The shelves of single pages, and the kinds of record that have one in them. */
export const SHELVES = {
  objects: { en: 'objects', es: 'objetos', kinds: ['core:item'] },
  buildings: { en: 'buildings', es: 'construcciones', kinds: ['core:piece'] },
  recipes: { en: 'recipes', es: 'recetas', kinds: ['core:recipe', 'core:dish', 'core:producer'] },
  animals: { en: 'animals', es: 'animales', kinds: ['core:fauna'] },
  fish: { en: 'fish', es: 'peces', kinds: ['core:fish'] },
  plants: { en: 'plants', es: 'plantas', kinds: ['core:flora'] },
  skills: { en: 'skills', es: 'habilidades', kinds: [] },
  effects: { en: 'effects', es: 'efectos', kinds: ['core:effect'] },
  regions: { en: 'regions', es: 'regiones', kinds: ['core:region'] },
  people: { en: 'people', es: 'oficios', kinds: ['core:profession'] },
  festivals: { en: 'festivals', es: 'fiestas', kinds: ['core:festival'] },
} as const satisfies Record<string, { en: string; es: string; kinds: readonly string[] }>;
export type ShelfId = keyof typeof SHELVES;
export const SHELF_IDS = Object.keys(SHELVES) as ShelfId[];

/** The Spanish end of each address, kept in a file so that a page stays where it is when the game renames something. */
const kept = read<Record<string, Record<string, string>>>('editorial/player-addresses.json');
export const shelfOf = (kind: string): ShelfId | undefined => SHELF_IDS.find((s) => (SHELVES[s].kinds as readonly string[]).includes(kind));
/** A dish and what is made in a workshop may share the name of an object made by hand. */
export const slugIn = (e: Entry): string => (e.kind === 'core:dish' ? `${e.slug}-dish` : e.kind === 'core:producer' ? `${e.slug}-workshop` : e.slug);
export const playerName = (e: Entry): string | undefined => {
  const s = shelfOf(e.kind);
  return s && `players/${s}/${slugIn(e)}`;
};

export function playerWords(path: string, l: Lang): string {
  const chapter = CHAPTERS.find(([n]) => n === path);
  if (chapter) return chapter[l === 'en' ? 1 : 2];
  const [shelf = '', slug] = path.split('/');
  const s = SHELVES[shelf as ShelfId];
  if (!s) throw new Error(`no players' page ${path}`);
  if (!slug) return s[l];
  const es = kept[shelf]?.[slug];
  if (!es) throw new Error(`no Spanish address for ${path}: run node scripts/addresses.mjs`);
  return `${s[l]}/${l === 'en' ? slug : es}`;
}

/** The name of the page that stands at an address: the other way round, for the server that shows the site while it is written. */
export function nameAt(url: string): string | undefined {
  const m = /^\/(en|es)\/(.*?)\/?$/.exec(url);
  if (!m) return undefined;
  const l = m[1] as Lang;
  const all = ['', ...CHAPTERS.map(([n]) => n), ...SHELF_IDS.flatMap((s) => [s, ...Object.keys(kept[s] ?? {}).map((x) => `${s}/${x}`)])];
  const path = `${m[2]}/`;
  const mine = all.find((n) => path === `${l === 'en' ? 'players' : 'jugadores'}/${n ? `${playerWords(n, l)}/` : ''}`);
  return mine === undefined ? creatorsName(l, m[2] ?? '') : mine ? `players/${mine}` : 'players';
}

export const inAddress = (s: string): string =>
  s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/ð/g, 'd').replace(/þ/g, 'th').replace(/æ/g, 'ae').replace(/ø/g, 'o').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
/** What the file of addresses should hold: what it held, and a new line for each new page. */
export function addresses(skills: { id: string; es: { name: string } }[]): Record<string, Record<string, string>> {
  const out: Record<string, Record<string, string>> = {};
  for (const s of SHELF_IDS) {
    const rows: [string, string][] = s === 'skills' ? skills.map((x) => [x.id, x.es.name]) : SHELVES[s].kinds.flatMap((k) => entries(k).map((e): [string, string] => [slugIn(e), name('es', e)]));
    const into = { ...kept[s] };
    const taken = new Set(Object.values(into));
    for (const [slug, title] of rows) {
      if (into[slug]) continue;
      const tail = slug.endsWith('-dish') ? '-al-fuego' : slug.endsWith('-workshop') ? '-en-su-puesto' : '';
      const base = inAddress(title);
      const free = [base, `${base}${tail}`, `${base}-${slug}`].find((x) => !taken.has(x));
      if (!free) throw new Error(`two pages want the address ${base}`);
      taken.add(free);
      into[slug] = free;
    }
    out[s] = Object.fromEntries(Object.entries(into).sort(([a], [b]) => (a < b ? -1 : 1)));
  }
  return out;
}

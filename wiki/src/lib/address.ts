// Where every page is found. Inside the site a page has one name, in English and without an area: `reference/items/stone-axe`.
// Its address is made from that name with this table: /es/creadores/referencia/items/stone-axe/. Nothing else knows the addresses,
// so a shelf can be renamed here, with its old address in MOVED, without touching a page.
export type Area = 'players' | 'creators';
type L = 'en' | 'es';

const AREA: Record<Area, Record<L, string>> = {
  players: { en: 'players', es: 'jugadores' },
  creators: { en: 'creators', es: 'creadores' },
};
/** The pages that belong to both areas: the two doors and the search. */
const COMMON: Record<string, Record<L, string>> = {
  search: { en: 'search', es: 'buscar' },
};
/** The start of the name of a page, and what it is called in each address. The longest that fits wins. */
const SHELVES: readonly (readonly [name: string, en: string, es: string])[] = [
  ['getting-started', 'getting-started', 'primeros-pasos'],
  ['reference', 'reference', 'referencia'],
  ['tutorials', 'tutorials', 'tutoriales'],
  ['tools', 'tools', 'herramientas'],
  ['mechanics', 'mechanics', 'mecanicas'],
  ['mods', 'mods', 'mods'],
  ['types', 'types', 'tipos'],
  ['lua/events', 'events', 'eventos'],
  ['lua/functions', 'lua/functions', 'lua/funciones'],
  ['lua/permissions', 'lua/permissions', 'lua/permisos'],
  ['lua/limits', 'lua/limits', 'lua/limites'],
  ['lua/content', 'lua/content', 'lua/contenido'],
  ['lua/changes', 'lua/changes', 'lua/cambios'],
  ['lua/adjusting', 'lua/adjusting', 'lua/ajustar'],
  ['lua/coverage', 'lua/coverage', 'lua/cobertura'],
  ['lua', 'lua', 'lua'],
  ['interface/components', 'interface/components', 'interfaz/piezas'],
  ['interface/bindings', 'interface/bindings', 'interfaz/valores'],
  ['interface/theme', 'interface/theme', 'interfaz/temas'],
  ['interface/wheels', 'interface/wheels', 'interfaz/ruedas'],
  ['interface/gestures', 'interface/gestures', 'interfaz/gestos'],
  ['interface/skeleton', 'interface/skeleton', 'interfaz/esqueleto'],
  ['interface', 'interface', 'interfaz'],
  ['publishing', 'publishing', 'publicar'],
  ['versions', 'versions', 'versiones'],
  ['assistants', 'assistants', 'asistentes'],
  ['coverage', 'coverage', 'cobertura'],
  ['provenance', 'provenance', 'procedencia'],
  ['design-system', 'design-system', 'sistema-de-diseno'],
];
export const PLAYERS = 'players';
export const CREATORS = 'creators';

const trim = (path: string): string => path.replace(/^\/|\/$/g, '');
const starts = (path: string, head: string): boolean => path === head || path.startsWith(`${head}/`);

export const areaOf = (name: string): Area | undefined => (!name || name in COMMON || name === '404' ? undefined : starts(name, PLAYERS) ? 'players' : 'creators');

/** The players' pages are called by the words of each language: src/lib/players/names.ts knows them. */
export type Words = (name: string, l: L) => string;

/** The address of a page, from its name: ('es', 'reference/items') is /es/creadores/referencia/items/. */
export function address(l: L, name: string, words?: Words): string {
  const path = trim(name);
  if (!path) return `/${l}/`;
  const common = COMMON[path];
  if (common) return `/${l}/${common[l]}/`;
  if (path === CREATORS) return `/${l}/${AREA.creators[l]}/`;
  if (starts(path, PLAYERS)) {
    const rest = path.slice(PLAYERS.length + 1);
    if (rest && !words) throw new Error(`nobody knows what ${path} is called`);
    return `/${l}/${AREA.players[l]}/${rest && words ? `${words(rest, l)}/` : ''}`;
  }
  const shelf = SHELVES.filter(([head]) => starts(path, head)).sort((a, b) => b[0].length - a[0].length)[0];
  if (!shelf) throw new Error(`no shelf for the page ${path}`);
  return `/${l}/${AREA.creators[l]}/${shelf[l === 'en' ? 1 : 2]}${path.slice(shelf[0].length)}/`;
}

/** The name of the creators' page that stands at an address, for the server that shows the site while it is written. */
export function creatorsName(l: L, path: string): string | undefined {
  const rest = trim(path);
  for (const [name, at] of Object.entries(COMMON)) if (rest === at[l]) return name;
  if (rest === AREA.creators[l]) return CREATORS;
  if (!starts(rest, AREA.creators[l])) return undefined;
  const inside = rest.slice(AREA.creators[l].length + 1);
  const i = l === 'en' ? 1 : 2;
  const shelf = SHELVES.filter((s) => starts(inside, s[i])).sort((a, b) => b[i].length - a[i].length)[0];
  return shelf && shelf[0] + inside.slice(shelf[i].length);
}

/** A link written by hand, /es/reference/items/#fields, with its address of today. */
export function rewritten(link: string, words: Words): string {
  const m = /^\/(en|es)\/([^?#]*)(.*)$/.exec(link);
  return m ? address(m[1] as L, m[2] ?? '', words) + (m[3] ?? '') : link;
}

export interface Redirect {
  source: string;
  destination: string;
  permanent: boolean;
}
/** Addresses that were public once and are not any more: [old, new]. Never take one away. */
const MOVED: readonly (readonly [string, string])[] = [];

/** What the host is told: until 29 December 2026 the creators' pages stood right under the language. */
export function redirects(): Redirect[] {
  const out: Redirect[] = MOVED.map(([source, destination]) => ({ source, destination, permanent: true }));
  const heads = [...SHELVES].sort((a, b) => b[0].length - a[0].length);
  for (const l of ['en', 'es'] as const) {
    for (const [head] of heads) out.push({ source: `/${l}/${head}/(.*)`, destination: `${address(l, head)}$1`, permanent: true });
    if (address(l, 'search') !== `/${l}/search/`) out.push({ source: `/${l}/search/(.*)`, destination: `${address(l, 'search')}$1`, permanent: true });
  }
  return out;
}

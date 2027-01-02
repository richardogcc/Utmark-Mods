// The shelves of the library: what stands in the side index and in which order.
import { type Lang, kinds } from './data.ts';
import { kindOf } from './data.ts';
import { home, kindUrl, page } from './routes.ts';
import { SHELF_IDS, type ShelfId } from './players/names.ts';
import { t } from './ui.ts';

export interface NavLink {
  href: string;
  text: string;
}
export interface Shelf {
  id: string;
  text: string;
  href: string;
  groups: { title?: string; links: NavLink[] }[];
}

export const GROUPS = ['things', 'making', 'nature', 'time', 'people', 'person', 'mods'] as const;
export type Group = (typeof GROUPS)[number];
const groupNames: Record<Group, [string, string]> = {
  things: ['Things', 'Objetos'],
  making: ['Making', 'Fabricación'],
  nature: ['Land and life', 'Tierra y vida'],
  time: ['Time', 'Tiempo'],
  people: ['People', 'Gente'],
  person: ['The character', 'El personaje'],
  mods: ['Made for mods', 'Pensado para mods'],
};
export const groupName = (l: Lang, g: Group): string => groupNames[g][l === 'es' ? 1 : 0];
export const kindsOf = (g: Group): string[] => kinds.map((k) => k.id).filter((id) => kindOf(id).group === g);

type Pair = readonly [path: string, en: string, es: string];
export const PAGES = {
  start: [
    ['getting-started', 'Your first hour', 'Tu primera hora'],
    ['getting-started/anatomy', 'What a mod is made of', 'De qué está hecho un mod'],
    ['getting-started/work-cycle', 'Write, check, try', 'Escribir, comprobar, probar'],
    ['getting-started/ids-and-packs', 'Ids, packs and overrides', 'Ids, paquetes y sustituciones'],
    ['getting-started/texts', 'Names in two languages', 'Nombres en dos idiomas'],
    ['getting-started/glossary', 'Glossary', 'Glosario'],
  ],
  lua: [
    ['lua', 'How scripts run', 'Cómo se ejecutan los scripts'],
    ['lua/functions', 'Functions', 'Funciones'],
    ['lua/events', 'Events', 'Eventos'],
    ['lua/permissions', 'Permissions', 'Permisos'],
    ['lua/content', 'Reading the content', 'Leer el contenido'],
    ['lua/changes', 'New content and changes', 'Contenido nuevo y cambios'],
    ['lua/adjusting', 'Adjusting while playing', 'Ajustar mientras se juega'],
    ['lua/limits', 'Limits', 'Límites'],
    ['lua/coverage', 'API coverage', 'Cobertura de la API'],
    ['types', 'Types and structures', 'Tipos y estructuras'],
  ],
  ui: [
    ['interface', 'Overview', 'Vista general'],
    ['interface/components', 'Parts of the interface', 'Piezas de la interfaz'],
    ['interface/bindings', 'Values a part may show', 'Valores que una pieza puede mostrar'],
    ['interface/sky', 'Sky and atmosphere', 'Cielo y atmósfera'],
    ['interface/theme', 'Theme reference', 'Referencia de temas'],
    ['interface/wheels', 'Radial menus', 'Menús radiales'],
    ['interface/gestures', 'Gestures', 'Gestos'],
    ['interface/skeleton', 'Skeleton and animations', 'Esqueleto y animaciones'],
  ],
  tools: [
    ['tools', 'All the tools', 'Todas las herramientas'],
    ['tools/calculator', 'Ingredient calculator', 'Calculadora de ingredientes'],
    ['tools/compare', 'Compare items', 'Comparar objetos'],
    ['tools/relations', 'Relations', 'Relaciones'],
    ['tools/template', 'New mod', 'Mod nuevo'],
    ['tools/record', 'Record editor', 'Editor de registros'],
    ['tools/validator', 'File checker', 'Comprobador de archivos'],
    ['tools/patch', 'Patch maker', 'Generador de parches'],
    ['tools/interface', 'Interface workshop', 'Taller de interfaz'],
    ['tools/sky', 'Sky Playground', 'Taller del cielo'],
    ['tools/wheel', 'Wheel builder', 'Constructor de ruedas'],
    ['tools/content', 'Content explorer for Lua', 'Explorador de contenido para Lua'],
  ],
  publish: [
    ['publishing', 'Publish your mod', 'Publica tu mod'],
    ['publishing/requirements', 'What is reviewed', 'Qué se revisa'],
    ['publishing/versions', 'Updates and withdrawals', 'Actualizaciones y retiradas'],
    ['publishing/licences', 'Licences and assets', 'Licencias y recursos'],
    ['publishing/community', 'Help and community', 'Ayuda y comunidad'],
  ],
  about: [
    ['versions', 'Versions and changes', 'Versiones y cambios'],
    ['assistants', 'For AI assistants', 'Para asistentes de IA'],
    ['coverage', 'Coverage', 'Cobertura'],
    ['provenance', 'Pictures and licences', 'Imágenes y licencias'],
    ['design-system', 'Design system', 'Sistema de diseño'],
  ],
} as const satisfies Record<string, readonly Pair[]>;

/** The shelves of the players' guide. The chapters are named in src/lib/players/names.ts. */
export const GUIDE = {
  days: [
    ['players/first-days', 'Your first days', 'Tus primeros días'],
    ['players/first-days/before-playing', 'Before you play', 'Antes de jugar'],
    ['players/first-days/ten-minutes', 'The first ten minutes', 'Los primeros diez minutos'],
    ['players/first-days/first-day', 'The first day', 'El primer día'],
    ['players/first-days/first-night', 'The first night', 'La primera noche'],
    ['players/first-days/first-week', 'The first week', 'La primera semana'],
    ['players/first-days/winter', 'Ready for winter', 'Preparar el invierno'],
  ],
  live: [
    ['players/survival', 'Survival', 'Supervivencia'],
    ['players/inventory', 'Bag and hotbar', 'Bolsa y barra rápida'],
    ['players/crafting', 'Making things', 'Fabricación'],
    ['players/building', 'Building', 'Construcción'],
    ['players/cooking', 'Cooking', 'Cocina'],
    ['players/weather', 'Weather and seasons', 'Clima y estaciones'],
    ['players/sky', 'The sky of Utmark', 'El cielo de Utmark'],
  ],
  work: [
    ['players/resources', 'What the land gives', 'Lo que da la tierra'],
    ['players/felling-and-mining', 'Felling and mining', 'Tala y minería'],
    ['players/fishing', 'Fishing', 'Pesca'],
    ['players/hunting', 'Hunting', 'Caza'],
    ['players/farming', 'Fields and livestock', 'Huerto y ganado'],
    ['players/combat', 'Combat', 'Combate'],
  ],
  world: [
    ['players/exploration', 'Exploring', 'Exploración'],
    ['players/nature', 'Nature and biodiversity', 'Naturaleza y biodiversidad'],
    ['players/settlements', 'Settlements and trade', 'Asentamientos y comercio'],
    ['players/hired-hands', 'Hired hands', 'Jornaleros'],
    ['players/automation', 'Standing work', 'Trabajo que se repite'],
    ['players/journal', 'Journal and quests', 'Diario y misiones'],
    ['players/achievements', 'Achievements', 'Logros'],
    ['players/runes', 'Runes', 'Runas'],
    ['players/mythology', 'Myths and legends', 'Mitos y leyendas'],
  ],
  looks: [
    ['players/customise', 'Customising Utmark', 'Personalización de Utmark'],
    ['players/customise/themes', 'Themes', 'Temas'],
    ['players/customise/hud', 'The HUD, the gauges and the hotbar', 'El HUD, los indicadores y la barra rápida'],
    ['players/customise/screens', 'The bag and the calendar', 'La bolsa y el calendario'],
    ['players/customise/profiles', 'Profiles', 'Perfiles'],
    ['players/customise/gestures', 'Gestures', 'Gestos'],
    ['players/customise/wheels', 'Wheels', 'Ruedas'],
    ['players/customise/multiplayer', 'With other players', 'Con otros jugadores'],
    ['players/customise/trouble', 'When something goes wrong', 'Si algo sale mal'],
  ],
  game: [
    ['players/controls', 'Controls', 'Controles'],
    ['players/interface', 'Your interface', 'Tu interfaz'],
    ['players/multiplayer', 'Playing together', 'Jugar juntos'],
    ['players/launcher', 'The Launcher', 'El Launcher'],
    ['players/mods', 'Playing with mods', 'Jugar con mods'],
    ['players/control-center', 'Control Center', 'Control Center'],
    ['players/help', 'Something goes wrong', 'Algo va mal'],
  ],
  tools: [
    ['players/tools', 'All the tools', 'Todas las herramientas'],
    ['players/tools/crafting', 'What do I need to make it', 'Qué necesito para hacerlo'],
    ['players/tools/building', 'Building planner', 'Planificador de construcción'],
    ['players/tools/equipment', 'Compare equipment', 'Comparar equipo'],
    ['players/tools/food', 'Food planner', 'Planificador de comida'],
    ['players/tools/calendar', 'Calendar', 'Calendario'],
    ['players/tools/fishing', 'Fishing guide', 'Guía de pesca'],
    ['players/tools/skills', 'Skill explorer', 'Explorador de habilidades'],
    ['players/tools/states', 'What is this icon', '¿Qué es este icono?'],
    ['players/tools/lists', 'My lists', 'Mis listas'],
  ],
} as const satisfies Record<string, readonly Pair[]>;
const CATALOGUE: Record<ShelfId, Pair> = {
  objects: ['players/objects', 'Objects', 'Objetos'],
  buildings: ['players/buildings', 'Things to build', 'Construcciones'],
  recipes: ['players/recipes', 'Recipes', 'Recetas'],
  animals: ['players/animals', 'Animals', 'Animales'],
  fish: ['players/fish', 'Fish', 'Peces'],
  plants: ['players/plants', 'Plants and stones', 'Plantas y piedras'],
  skills: ['players/skills', 'Skills', 'Habilidades'],
  effects: ['players/effects', 'Effects', 'Efectos'],
  regions: ['players/regions', 'Regions', 'Regiones'],
  people: ['players/people', 'People and trades', 'Gente y oficios'],
  festivals: ['players/festivals', 'Festivals', 'Fiestas'],
};
const ABOUT: Record<ShelfId, readonly [string, string]> = {
  objects: ['Everything that fits in your bag: what it is for, how it is made and where it comes from.', 'Todo lo que cabe en tu bolsa: para qué sirve, cómo se hace y de dónde sale.'],
  buildings: ['What you can raise with your hands, from a campfire to a hall, and what each thing costs.', 'Lo que puedes levantar con tus manos, de una hoguera a un salón, y lo que cuesta cada cosa.'],
  recipes: ['What goes in, what comes out, where and how long: by hand, at the bench, at the forge, over the fire.', 'Qué entra, qué sale, dónde y cuánto tarda: a mano, en el banco, en la fragua y sobre el fuego.'],
  animals: ['Those that run away, those that attack and those that stay with you.', 'Los que huyen, los que atacan y los que se quedan contigo.'],
  fish: ['Where each one lives, when it bites and what draws it.', 'Dónde vive cada uno, cuándo pica y qué lo atrae.'],
  plants: ['What grows and what lies on the ground, and what you get out of it.', 'Lo que crece y lo que hay en el suelo, y qué sacas de ello.'],
  skills: ['What you learn by doing, and what each level gives you.', 'Lo que aprendes haciendo, y lo que te da cada nivel.'],
  effects: ['The small icons beside your health: what each one means and how it goes away.', 'Los iconos que salen junto a tu salud: qué significa cada uno y cómo se va.'],
  regions: ['Each land has its air, its animals and something that is only found there.', 'Cada tierra tiene su aire, sus animales y algo que solo se encuentra en ella.'],
  people: ['Who lives in the settlements, when they are at work and what they trade.', 'Quién vive en los asentamientos, cuándo atiende y qué cambia.'],
  festivals: ['The days of the year on which the settlements stop working, and what changes on them.', 'Los días del año en que los asentamientos dejan el trabajo, y qué cambia en ellos.'],
};
export const shelfText = (l: Lang, s: ShelfId): string => ABOUT[s][l === 'es' ? 1 : 0];
export const catalogueName = (l: Lang, s: ShelfId): string => CATALOGUE[s][l === 'es' ? 2 : 1];
export const catalogue = (): readonly Pair[] => SHELF_IDS.map((s) => CATALOGUE[s]);

const links = (l: Lang, list: readonly Pair[]): NavLink[] =>
  list.map(([path, en, es]) => ({ href: page(l, path), text: l === 'es' ? es : en }));

export interface Written {
  mechanics: NavLink[];
  tutorials: { title: string; links: NavLink[] }[];
  mods: NavLink[];
}

export function shelves(l: Lang, written: Written): Shelf[] {
  const s = (en: string, es: string): string => (l === 'es' ? es : en);
  return [
    { id: 'start', text: s('First steps', 'Primeros pasos'), href: page(l, 'getting-started'), groups: [{ links: links(l, PAGES.start) }] },
    { id: 'tutorials', text: s('Tutorials', 'Tutoriales'), href: page(l, 'tutorials'), groups: written.tutorials },
    {
      id: 'reference',
      text: s('Encyclopedia', 'Enciclopedia'),
      href: page(l, 'reference'),
      groups: GROUPS.map((g) => ({ title: groupName(l, g), links: kindsOf(g).map((k) => ({ href: kindUrl(l, k), text: kindOf(k)[l].many })) })),
    },
    { id: 'mechanics', text: s('Mechanics', 'Mecánicas'), href: page(l, 'mechanics'), groups: [{ links: written.mechanics }] },
    { id: 'lua', text: s('Lua API', 'API de Lua'), href: page(l, 'lua'), groups: [{ links: links(l, PAGES.lua) }] },
    { id: 'ui', text: s('Interface', 'Interfaz'), href: page(l, 'interface'), groups: [{ links: links(l, PAGES.ui) }] },
    { id: 'mods', text: s('Mods explained', 'Mods explicados'), href: page(l, 'mods'), groups: [{ links: written.mods }] },
    { id: 'tools', text: s('Tools', 'Herramientas'), href: page(l, 'tools'), groups: [{ links: links(l, PAGES.tools) }] },
    { id: 'publish', text: s('Publish', 'Publicar'), href: page(l, 'publishing'), groups: [{ links: links(l, PAGES.publish) }] },
    { id: 'about', text: s('About', 'Acerca de'), href: page(l, 'versions'), groups: [{ links: links(l, PAGES.about) }] },
  ];
}
/** The side index of the guide: one shelf open at a time, as in the other area. */
export function guide(l: Lang): Shelf[] {
  const s = (en: string, es: string): string => (l === 'es' ? es : en);
  const one = (id: string, text: string, list: readonly Pair[]): Shelf => ({ id, text, href: page(l, list[0]?.[0] ?? 'players'), groups: [{ links: links(l, list) }] });
  return [
    one('days', s('Your first days', 'Tus primeros días'), GUIDE.days),
    one('live', s('Living in Utmark', 'Vivir en Utmark'), GUIDE.live),
    one('work', s('Work with your hands', 'Trabajos del campo'), GUIDE.work),
    one('world', s('The world and its people', 'El mundo y su gente'), GUIDE.world),
    one('catalogue', s('Everything, one by one', 'Todo, una cosa a una'), catalogue()),
    one('tools', s('Tools', 'Herramientas'), GUIDE.tools),
    one('looks', s('Customising Utmark', 'Personalización de Utmark'), GUIDE.looks),
    one('game', s('The game', 'El juego'), GUIDE.game),
  ];
}
/** What a chapter is called wherever it is linked from: `fishing`, `first-days/winter`, `objects`. */
export function chapterName(l: Lang, name: string): string {
  const all: readonly Pair[] = [...Object.values(GUIDE).flat(), ...catalogue()];
  const found = all.find(([p]) => p === `players/${name}`);
  if (!found) throw new Error(`the guide has no chapter ${name}`);
  return found[l === 'es' ? 2 : 1];
}
/** On which shelf of the guide a page stands. */
export function guideShelf(path: string): string | undefined {
  for (const [id, list] of Object.entries(GUIDE)) if ((list as readonly Pair[]).some(([p]) => p === path)) return id;
  return catalogue().some(([p]) => path === p || path.startsWith(`${p}/`)) ? 'catalogue' : undefined;
}
export const homeLink = (l: Lang): NavLink => ({ href: home(l), text: t(l, 'home') });

// The shelves of the library: what stands in the side index and in which order.
import { type Lang, kinds } from './data.ts';
import { kindOf } from './data.ts';
import { home, kindUrl, page } from './routes.ts';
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
    ['lua/limits', 'Limits', 'Límites'],
    ['types', 'Types and structures', 'Tipos y estructuras'],
  ],
  tools: [
    ['tools', 'All the tools', 'Todas las herramientas'],
    ['tools/calculator', 'Ingredient calculator', 'Calculadora de ingredientes'],
    ['tools/compare', 'Compare items', 'Comparar objetos'],
    ['tools/relations', 'Relations', 'Relaciones'],
    ['tools/template', 'New mod', 'Mod nuevo'],
    ['tools/record', 'Record editor', 'Editor de registros'],
    ['tools/validator', 'File checker', 'Comprobador de archivos'],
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
    { id: 'mods', text: s('Mods explained', 'Mods explicados'), href: page(l, 'mods'), groups: [{ links: written.mods }] },
    { id: 'tools', text: s('Tools', 'Herramientas'), href: page(l, 'tools'), groups: [{ links: links(l, PAGES.tools) }] },
    { id: 'publish', text: s('Publish', 'Publicar'), href: page(l, 'publishing'), groups: [{ links: links(l, PAGES.publish) }] },
    { id: 'about', text: s('About', 'Acerca de'), href: page(l, 'versions'), groups: [{ links: links(l, PAGES.about) }] },
  ];
}
export const homeLink = (l: Lang): NavLink => ({ href: home(l), text: t(l, 'home') });

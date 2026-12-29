// The reference for other programs: one file for each kind of record and for each part of the API, in both languages.
// Its shape is described in src/data/editorial/reference.schema.json and FORMAT changes when that shape breaks.
import { address } from './address.ts';
import { capabilities, stateText } from './capabilities.ts';
import { type Both, type Entry, type Lang, LANGS, description, engine, entries, eventText, fieldDoc, kindOf, kinds, lua, meta, name, picture, read, spoiler, stamp, structures } from './data.ts';
import { onlyHere, sideOf, warning } from './event-notes.ts';
import { levels } from './levels.ts';
import { quoteEvent, quoteFunction } from './lua-examples.ts';
import { moment, notes, params } from './luaapi.ts';
import { entryUrl, eventUrl, fileOf, functionUrl, kindUrl, permissionUrl, structureUrl } from './routes.ts';
import { rules } from './rules.ts';

export const FORMAT = 1;
export const SITE = process.env.WIKI_SITE ?? 'https://utmark-wiki.vercel.app';
const both = <T>(f: (l: Lang) => T): Both<T> => ({ en: f('en'), es: f('es') });
const maybe = (f: (l: Lang) => string | undefined): { en: string; es: string } | undefined => {
  const [en, es] = LANGS.map(f);
  return en && es ? { en, es } : undefined;
};
const sides = { S: 'server', C: 'client', B: 'both' } as const;
const head = { $schema: '/reference/schemas/reference.schema.json', format: FORMAT, game: meta.game, lua_api: meta.lua_api, pack_api: meta.pack_api };

const record = (e: Entry): object => ({
  id: e.rec.id,
  name: both((l) => name(l, e)),
  description: maybe((l) => description(l, e)),
  page: both((l) => entryUrl(l, e)),
  picture: picture(e),
  hidden: spoiler(e) || undefined,
  data: e.rec,
});
const kindFile = (kind: string): object => {
  const k = kinds.find((x) => x.id === kind);
  return {
    ...head,
    kind,
    class: k?.class,
    name: both((l) => kindOf(kind)[l].many),
    text: both((l) => kindOf(kind)[l].intro),
    page: both((l) => kindUrl(l, kind)),
    fields: k?.fields.map(({ doc: _, ...f }) => ({ ...f, text: both((l) => fieldDoc(l, kind, { ...f, doc: _ })) })),
    records: entries(kind).map(record),
  };
};

const functions = (): object[] =>
  lua.functions.map((f) => ({
    name: `utmark.${f.name}`,
    args: f.args,
    parameters: params('en', f).map((p, i) => ({ name: p.name, type: p.type, optional: p.optional, en: p.text, es: params('es', f)[i]?.text })),
    result: f.result,
    side: sides[f.side as 'S' | 'C' | 'B'],
    permission: f.permission,
    since: f.since,
    persists: f.persists,
    text: { en: notes[f.name]?.en.lead ?? f.en, es: notes[f.name]?.es.lead ?? f.es },
    when: both((l) => moment(l, f)),
    errors: both((l) => notes[f.name]?.[l].errors ?? []),
    example: notes[f.name]?.code.join('\n'),
    used_in: quoteFunction(f.name)?.href,
    structures: structures.filter((s) => s.from.includes(f.name)).map((s) => s.id),
    page: both((l) => functionUrl(l, f.name)),
  }));
const events = (): object[] =>
  engine.events.map((e) => {
    const t = eventText[e.name];
    if (!t) throw new Error(`nothing written about ${e.name}`);
    return {
      name: e.name,
      side: sides[sideOf(e.name)],
      group: t.group,
      often: t.often,
      text: { en: t.en, es: t.es },
      fields: t.fields,
      only_here: onlyHere(e.name).map((f) => `utmark.${f}`),
      warning: warning(e.name),
      used_in: quoteEvent(e.name)?.href,
      page: both((l) => eventUrl(l, e.name)),
    };
  });

type Make = [title: Both, count: number, make: () => object];
const files = new Map<string, Make>();
for (const k of kinds) files.set(fileOf(k.id), [both((l) => kindOf(k.id)[l].many), entries(k.id).length, () => kindFile(k.id)]);
const add = (file: string, en: string, es: string, count: number, make: () => object): void => void files.set(file, [{ en, es }, count, make]);
add('functions', 'Functions of Lua', 'Funciones de Lua', lua.functions.length, () => ({ ...head, functions: functions() }));
add('events', 'Events', 'Eventos', engine.events.length, () => ({ ...head, events: events() }));
add('types', 'Structures that functions return', 'Estructuras que devuelven las funciones', structures.length, () => ({
  ...head,
  types: structures.map((s) => ({ ...s, from: s.from.map((f) => `utmark.${f}`), page: both((l) => structureUrl(l, s.id)) })),
}));
add('permissions', 'Permissions', 'Permisos', lua.permissions.length, () => ({
  ...head,
  consent: lua.consent,
  permissions: lua.permissions.map((p) => ({ ...p, functions: lua.functions.filter((f) => f.permission === p.id).map((f) => `utmark.${f.name}`), page: both((l) => permissionUrl(l, p.id)) })),
}));
add('capabilities', 'What a mod can do with each kind', 'Qué puede hacer un mod con cada tipo', kinds.length, () => ({
  ...head,
  states: stateText,
  kinds: kinds.map((k) => ({ kind: k.id, capabilities: capabilities(k.id).map((c) => ({ ...c, uses: c.uses.map((u) => `utmark.${u}`) })) })),
}));
add('coverage', 'How far the API reaches, level by level', 'Hasta dónde llega la API, nivel a nivel', kinds.length, () => ({
  ...head,
  text: {
    en: 'Four levels, each counted apart and never added up: read, create, change as data, adjust while playing. "points" are the only moments at which a script may change a number.',
    es: 'Cuatro niveles, cada uno contado aparte y nunca sumados: leer, crear, cambiar como datos, ajustar mientras se juega. Los "points" son los únicos momentos en que un script puede cambiar un número.',
  },
  levels: levels().map((l) => ({ id: l.id, title: l.title, text: l.text, rows: l.rows })),
  kinds: kinds.map((k) => ({ kind: k.id, closed: k.closed, levels: k.levels, patch: Object.fromEntries(k.fields.map((f) => [f.name, k.levels.patch ? f.patch : 'fixed'])) })),
  points: engine.points,
}));
const skills = read<{ skills: object[] }>('editorial/skills.json');
add('skills', 'Skills', 'Habilidades', skills.skills.length, () => ({
  ...head,
  text: { en: 'Kept by the engine: a mod can only name a skill in the condition of an achievement.', es: 'Del motor: un mod solo puede nombrar una habilidad en la condición de un logro.' },
  ...skills,
}));
add('limits', 'Limits of scripts, models and sounds', 'Límites de scripts, modelos y sonidos', Object.keys(lua.limits).length, () => ({ ...head, limits: lua.limits }));
add('compatibility', 'Versions of the API and of the game', 'Versiones de la API y del juego', lua.versions.length, () => ({
  ...head,
  versions: lua.versions,
  functions_since: Object.fromEntries(lua.versions.map((v) => [v.api, lua.functions.filter((f) => f.since === v.api).map((f) => `utmark.${f.name}`)])),
  platforms: lua.platforms,
}));
add('ids', 'Every id, with its name', 'Todos los ids, con su nombre', kinds.length, () => ({
  ...head,
  ids: Object.fromEntries(kinds.map((k) => [k.id, Object.fromEntries(entries(k.id).map((e) => [e.rec.id, both((l) => name(l, e))]))])),
}));
add('mod-categories', 'Categories of mod.json', 'Categorías de mod.json', 0, () => ({
  ...head,
  categories: rules('en').categories.map((c, i) => ({ id: c.id, en: c.text, es: rules('es').categories[i]?.text })),
}));

export const SCHEMAS = ['reference', 'pack', 'mod', 'lua', 'data'] as const;
files.set('index', [
  { en: 'What there is', es: 'Qué hay' },
  0,
  () => ({
    ...head,
    date: stamp.date,
    stage: meta.stage,
    site: SITE,
    guide: both((l) => address(l, 'assistants')),
    text: { compact: '/llms.txt', whole: '/llms-full.txt' },
    schemas: SCHEMAS.map((s) => `/reference/schemas/${s}.schema.json`),
    lua_types: '/reference/utmark.lua',
    files: listed().map(({ file, title, count, kind }) => ({ path: `/reference/${file}.json`, ...title, count: count || undefined, kind })),
  }),
]);
/** The files that there are, for the index and for the page that explains them. */
export const listed = (): { file: string; title: Both; count: number; kind: string | undefined }[] =>
  [...files].filter(([f]) => f !== 'index').map(([file, [title, count]]) => ({ file, title, count, kind: kinds.find((k) => fileOf(k.id) === file)?.id }));
export const names = (): string[] => [...files.keys()];
export function make(file: string): object {
  const f = files.get(file);
  if (!f) throw new Error(`no file ${file}`);
  return f[2]();
}

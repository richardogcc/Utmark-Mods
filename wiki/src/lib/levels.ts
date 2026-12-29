// How far the Lua API and the data of a pack reach into the content of the game, level by level. Every figure is
// counted at each build from what the game itself tells of its kinds, fields and points: nothing here is written by hand,
// and no level is added to another, because each one counts something different.
import { type Both, type KindDecl, type Level, allEntries, engine, kinds, lua, spoiler } from './data.ts';

export interface Share {
  id: string;
  title: Both;
  /** What is counted and out of what. */
  of: Both;
  have: number;
  total: number;
}
export interface LevelRows {
  id: 'read' | 'create' | 'change' | 'dynamic';
  title: Both;
  text: Both;
  rows: Share[];
}
const b = (en: string, es: string): Both => ({ en, es });
const fields = kinds.flatMap((k) => k.fields.map((f) => ({ k, f })));
const records = allEntries();
const withLevel = (l: Level): number => kinds.filter((k) => k.levels[l]).length;
const share = (id: string, title: Both, of: Both, have: number, total: number): Share => ({ id, title, of, have, total });
const KINDS = b('kinds of content of this reference', 'tipos de contenido de esta referencia');
const names = new Set(lua.functions.map((f) => f.name));
const space = (s: string): number => lua.functions.filter((f) => f.name.startsWith(`${s}.`)).length;
for (const f of ['content.get', 'content.list', 'content.find', 'modify.scale']) if (!names.has(f)) throw new Error(`the catalogue has no ${f}`);

export const levels = (): LevelRows[] => [
  {
    id: 'read',
    title: b('Level 1 · Read', 'Nivel 1 · Leer'),
    text: b(
      `A script asks for kinds, records and fields with the ${space('content')} functions of utmark.content. No permission is needed.`,
      `Un script pregunta por tipos, registros y campos con las ${space('content')} funciones de utmark.content. No necesita permiso.`,
    ),
    rows: [
      share('kinds-read', b('Kinds a script can read', 'Tipos que un script puede leer'), KINDS, withLevel('read'), kinds.length),
      share('kinds-list', b('Kinds a script can list and search', 'Tipos que un script puede enumerar y buscar'), KINDS, withLevel('list'), kinds.length),
      share('fields-read', b('Fields a script can read', 'Campos que un script puede leer'), b('fields declared by those kinds', 'campos que declaran esos tipos'), fields.length, fields.length),
      share('records-read', b('Records a script can read', 'Registros que un script puede leer'),
        b('records of the game; the rest stay hidden until a player finds them', 'registros del juego; el resto sigue oculto hasta que un jugador los encuentra'),
        records.filter((e) => !spoiler(e)).length, records.length),
    ],
  },
  {
    id: 'create',
    title: b('Level 2 · Create', 'Nivel 2 · Crear'),
    text: b(
      'A pack adds records and variants as data, in the JSON files of its data folder. A script does not create records while the game runs.',
      'Un paquete añade registros y variantes como datos, en los archivos JSON de su carpeta data. Un script no crea registros mientras el juego está en marcha.',
    ),
    rows: [
      share('kinds-define', b('Kinds that take new records and variants', 'Tipos que admiten registros nuevos y variantes'), KINDS, withLevel('define'), kinds.length),
      share('kinds-replace', b('Kinds whose records a pack can replace whole', 'Tipos cuyos registros un paquete puede sustituir enteros'), KINDS, withLevel('replace'), kinds.length),
    ],
  },
  {
    id: 'change',
    title: b('Level 3 · Change as data', 'Nivel 3 · Cambiar como datos'),
    text: b(
      'A pack changes single fields of the game or of other mods with patches. The game tells when two mods clash.',
      'Un paquete cambia campos sueltos del juego o de otros mods con parches. El juego avisa cuando dos mods chocan.',
    ),
    rows: [
      share('kinds-patch', b('Kinds a patch can change', 'Tipos que un parche puede cambiar'), KINDS, withLevel('patch'), kinds.length),
      share('fields-free', b('Fields a patch can change freely', 'Campos que un parche puede cambiar libremente'), b('fields of every kind', 'campos de todos los tipos'),
        fields.filter(({ k, f }) => k.levels.patch && f.patch === 'free').length, fields.length),
      share('fields-extend', b('Fields a patch can only add to', 'Campos a los que un parche solo puede añadir'), b('fields of every kind', 'campos de todos los tipos'),
        fields.filter(({ k, f }) => k.levels.patch && f.patch === 'extend').length, fields.length),
    ],
  },
  {
    id: 'dynamic',
    title: b('Level 4 · Adjust while playing', 'Nivel 4 · Ajustar mientras se juega'),
    text: b(
      `A script with the permission balance answers at ${engine.points.length} points of the game with utmark.modify. What is worked out every tick, prices and damage have no point yet.`,
      `Un script con el permiso balance responde en ${engine.points.length} puntos del juego con utmark.modify. Lo que se calcula en cada tick, los precios y el daño aún no tienen punto.`,
    ),
    rows: [
      share('kinds-dynamic', b('Kinds with at least one point', 'Tipos con al menos un punto'), KINDS, withLevel('dynamic'), kinds.length),
      share('points-number', b('Points that adjust a number', 'Puntos que ajustan un número'), b('points of the game', 'puntos del juego'), engine.points.filter((p) => p.value).length, engine.points.length),
      share('points-cancel', b('Points that can refuse what happens', 'Puntos que pueden impedir lo que ocurre'), b('points of the game', 'puntos del juego'), engine.points.filter((p) => p.cancel).length, engine.points.length),
    ],
  },
];
export const percent = (s: Share): number => (s.total ? Math.floor((s.have * 100) / s.total) : 0);
/** One line for each kind: what the game allows, and how many of its fields a patch reaches. */
export const kindRows = (): { k: KindDecl; free: number; extend: number; fixed: number; points: string[] }[] =>
  kinds.map((k) => {
    const n = (p: string): number => (k.levels.patch ? k.fields.filter((f) => f.patch === p).length : 0);
    return { k, free: n('free'), extend: n('extend'), fixed: k.fields.length - n('free') - n('extend'), points: engine.points.filter((p) => p.kind === k.id).map((p) => p.event) };
  });

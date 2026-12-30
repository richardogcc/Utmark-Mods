// The interface as the tool and the game describe it: the parts of the HUD, the values a part may show, the tokens of a
// theme, the gestures and the words of the interface editor. What the game does not say in Spanish is written in
// src/data/editorial/interface.json; nothing is named here that the generated file does not hold.
import { type Both, type Lang, read } from './data.ts';

export interface Part {
  id: string;
  anchor: string;
  offset: [number, number];
  size: [number, number];
  binding: string;
  may: string[];
}
export interface Binding {
  name: string;
  type: 'number' | 'fraction' | 'integer';
  since: number;
  what: string;
}
export interface Gesture {
  id: string;
  layer: string;
  category: string;
  lasts: string;
  public: boolean;
  en?: string;
  es?: string;
}
export interface Token {
  name: string;
  what: string;
}
export interface Bone {
  name: string;
  /** The bone it hangs from; none for `root`. */
  parent: string;
  /** The layers of a gesture that move it. */
  layers: string[];
}
export interface GameWheel extends Both {
  id: string;
  /** The key that opens it; none when it is opened from another wheel. */
  key: string;
  pages: number;
  /** The kinds of actions its pages are filled from. */
  from: string[];
  wheels: string[];
  actions: number;
}
type Names = Record<string, Both>;
interface Schema {
  properties?: Record<string, Schema>;
  items?: Schema;
}
export const ui = read<{
  components: Part[];
  bindings: Binding[];
  gestures: Gesture[];
  tokens: Token[];
  names: { parts: Names; fields: Names; anchors: Names; types: Names; labels: Names; icons: Names; materials: Names; fonts: Names };
  skeleton: { bones: Bone[]; clips: string[] };
  wheels: GameWheel[];
  schemas: { theme: Schema; wheels: Schema; gesture: Schema };
}>('generated/ui.json');
const written = read<{
  components: Record<string, Both>;
  bindings: Record<string, { es: string; unit: string }>;
  tokens: Record<string, { es: string }>;
  units: Record<string, Both>;
  may: Record<string, Both>;
  examples: Record<string, { minimal: object; advanced?: object }>;
  fields: Record<File, Record<string, Both & { values: string }>>;
}>('editorial/interface.json');

export const partName = (l: Lang, p: Part): string => ui.names.parts[p.id]?.[l] ?? '';
export const partText = (l: Lang, p: Part): string => written.components[p.id]?.[l] ?? '';
export const bindingText = (l: Lang, b: Binding): string => (l === 'en' ? b.what : (written.bindings[b.name]?.es ?? ''));
export const bindingUnit = (l: Lang, b: Binding): string => written.units[written.bindings[b.name]?.unit ?? '']?.[l] ?? '';
export const tokenText = (l: Lang, t: Token): string => (l === 'en' ? t.what : (written.tokens[t.name]?.es ?? ''));
export const tokenName = (l: Lang, t: Token): string => ui.names.fields[t.name]?.[l] ?? '';
/** The fields of a part that a feature opens: `gauge` opens `type`, `binding` and `style`. */
export const mayText = (l: Lang, may: string): string => written.may[may]?.[l] ?? '';
export const word = (l: Lang, shelf: 'anchors' | 'types' | 'labels' | 'icons' | 'materials' | 'fonts' | 'fields', key: string): string => ui.names[shelf][key]?.[l] ?? key;
export const partSlug = (id: string): string => id.slice(id.lastIndexOf('.') + 1).replace(/_/g, '-');

const SECONDS = /^(\d+(?:\.\d+)?) s/;
/** How long a gesture lasts, in words: the tool prints `2.5 s`, `until ended` or `for two`, and what it holds or needs. */
export function lasts(l: Lang, g: Gesture): string {
  const [first = '', ...rest] = g.lasts.split(/\s{2,}/);
  const s = SECONDS.exec(first);
  const main = s ? `${l === 'es' ? s[1]?.replace('.', ',') : s[1]} s` : first === 'until ended' ? (l === 'es' ? 'hasta que se termina' : 'until ended') : first === 'for two' ? (l === 'es' ? 'entre dos' : 'made by two') : first;
  const more = rest.map((r) => r.replace(/^needs /, l === 'es' ? 'necesita ' : 'needs ').replace(/^holds /, l === 'es' ? 'sostiene ' : 'holds '));
  return [main, ...more].join(' · ');
}
export const LAYERS: Record<string, Both> = {
  body: { en: 'whole body', es: 'todo el cuerpo' },
  upper: { en: 'upper body', es: 'medio cuerpo' },
  arms: { en: 'arms', es: 'brazos' },
  left_arm: { en: 'left arm', es: 'brazo izquierdo' },
  right_arm: { en: 'right arm', es: 'brazo derecho' },
  head: { en: 'head', es: 'cabeza' },
};
export const layerName = (l: Lang, id: string): string => LAYERS[id]?.[l] ?? id;
export const layer = (l: Lang, g: Gesture): string => layerName(l, g.layer);
/** How deep a bone hangs: `root` is 0, `pelvis` 1. */
export function boneDepth(bone: Bone): number {
  const up = ui.skeleton.bones.find((b) => b.name === bone.parent);
  return up ? boneDepth(up) + 1 : 0;
}
export const publicGestures = (): Gesture[] => ui.gestures.filter((g) => g.public);
export const engineGestures = (): Gesture[] => ui.gestures.filter((g) => !g.public);

/** One part as a line of the `components` of ui/theme.json. */
const line = (part: object): string => `    ${JSON.stringify(part).replace(/([{,])"/g, '$1 "').replace(/":/g, '": ').replace(/}/g, ' }').replace(/{  }/g, '{}')}`;
export function example(id: string, kind: 'minimal' | 'advanced'): string {
  const found = written.examples[id]?.[kind];
  if (!found) throw new Error(`${id}: no ${kind} example`);
  return `{\n  "schema": 1,\n  "id": "my_mod:theme",\n  "name": "my_mod:theme.name",\n  "extends": "core:classic",\n  "components": [\n${line(found)}\n  ]\n}`;
}

type File = 'theme' | 'wheels' | 'gesture';
export interface Field {
  path: string;
  /** How deep it stands: `components[].style.thickness` is 2. */
  depth: number;
  name: string;
  values: string;
  text: Both;
}
/** Every field the schema of a file names, in its order. The pages added to another wheel are written as its own pages. */
function walk(file: File, node: Schema, before: string, depth: number): Field[] {
  return Object.entries(node.properties ?? {}).flatMap(([name, rule]) => {
    const path = `${before}${name}${rule.items ? '[]' : ''}`;
    const told = written.fields[file][path];
    const own: Field = { path, depth, name, values: told?.values ?? '', text: { en: told?.en ?? '', es: told?.es ?? '' } };
    const inside = path === 'tokens' || name === 'add' ? [] : walk(file, rule.items ?? rule, `${path}.`, depth + 1);
    return [own, ...inside];
  });
}
export const fields = (file: File): Field[] => walk(file, ui.schemas[file], '', 0);

const SPANISH: readonly (readonly [RegExp, string])[] = [
  [/^list of low, changed, combat, building$/, 'lista de low, changed, combat, building'],
  [/^list of bones, (\d+) at most$/, 'lista de huesos, $1 como mucho'],
  [/^list of pages$/, 'lista de páginas'],
  [/^list, (\d+) at most$/, 'lista, $1 como mucho'],
  [/^list$/, 'lista'],
  [/^object of colours$/, 'objeto de colores'],
  [/^object$/, 'objeto'],
  [/^"always" or an object$/, '"always" o un objeto'],
  [/^a key, as "j"$/, 'una tecla, como "j"'],
  [/^a kind of actions$/, 'una clase de acciones'],
  [/^a sign of the game, item:id, or a picture of ui\/images\/$/, 'un signo del juego, item:id o una imagen de ui/images/'],
  [/^a sign of the wheels, or /, 'un signo de las ruedas o '],
  [/^a value$/, 'un valor'],
  [/^action id$/, 'id de acción'],
  [/^an icon name$/, 'nombre de un icono'],
  [/^as a panel material$/, 'como el material de un panel'],
  [/^as in a part$/, 'como en una pieza'],
  [/^core:screen or one screen$/, 'core:screen o una pantalla'],
  [/^item id$/, 'id de objeto'],
  [/^one character$/, 'un carácter'],
  [/^part id$/, 'id de pieza'],
  [/^text key/, 'clave de texto'],
  [/^text, /, 'texto, '],
  [/^theme id$/, 'id de tema'],
  [/^wheel id$/, 'id de rueda'],
  [/^mod:name$/, 'mod:nombre'],
  [/, or a picture of ui\/images\/$/, ' o una imagen de ui/images/'],
  [/, each /, ', cada uno de '],
  [/^(\S+) or (\S+)$/, '$1 o $2'],
  [/(\d) to (-|−)?(\d)/g, '$1 a $2$3'],
  [/ degrees$/, ' grados'],
  [/\[width, height\]/, '[ancho, alto]'],
  [/(\d)\.(\d)/g, '$1,$2'],
];
/** What a field takes, in the reader's language: the ids and the choices stay as they are written in the file. */
export const takes = (l: Lang, values: string): string => (l === 'en' ? values : SPANISH.reduce((text, [from, to]) => text.replace(from, to), values).replace(/^(−?[\d,]+ a )/, 'de $1'));

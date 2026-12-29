// Reads JSON as the game does: comments are allowed, a repeated key is not. It keeps the line of every value, which
// JSON.parse does not, so that a problem can say where it is.
import type { Fields, Json, Lang } from './types.ts';

export interface Read {
  value: Json;
  /** The line of a value by its path: «core:item/0/weight_g». */
  line(path: string): number | undefined;
}
export class JsonError extends Error {
  readonly line: number;
  constructor(line: number, text: string) {
    super(text);
    this.line = line;
  }
}
const DEEPEST = 64;

export function readJson(text: string, lang: Lang): Read {
  let i = text.charCodeAt(0) === 0xfeff ? 1 : 0;
  const lines = new Map<string, number>();
  const lineAt = (at: number): number => text.slice(0, at).split('\n').length;
  const fail = (en: string, es: string, at = i): never => {
    throw new JsonError(lineAt(at), lang === 'es' ? es : en);
  };
  const blank = (): void => {
    for (;;) {
      while (i < text.length && ' \t\r\n'.includes(text[i] as string)) i++;
      if (text.startsWith('//', i)) i = (text.indexOf('\n', i) + 1 || text.length + 1) - 1;
      else if (text.startsWith('/*', i)) {
        const end = text.indexOf('*/', i + 2);
        if (end < 0) fail('a comment that opens with /* never closes', 'un comentario que se abre con /* no se cierra');
        i = end + 2;
      } else return;
    }
  };
  const string = (): string => {
    const from = i++;
    while (text[i] !== '"') {
      if (i >= text.length || text[i] === '\n') fail('a text has no closing quote', 'a un texto le faltan las comillas de cierre', from);
      i += text[i] === '\\' ? 2 : 1;
    }
    i++;
    try {
      return JSON.parse(text.slice(from, i)) as string;
    } catch {
      return fail('a text has a character or an escape that JSON does not allow', 'un texto tiene un carácter o un escape que JSON no admite', from);
    }
  };
  const value = (path: string, deep: number): Json => {
    blank();
    if (deep > DEEPEST) fail('there are too many levels, one inside another', 'hay demasiados niveles, unos dentro de otros');
    lines.set(path, lineAt(i));
    const c = text[i];
    if (c === undefined) return fail('the file ends too soon: something is not closed', 'el archivo termina antes de tiempo: algo no está cerrado');
    if (c === '"') return string();
    if (c === '{') {
      const out: Fields = {};
      i++;
      blank();
      if (text[i] === '}') return i++, out;
      for (;;) {
        blank();
        if (text[i] !== '"') fail(text[i] === '}' ? 'there is a comma after the last entry' : 'a key in double quotes is expected', text[i] === '}' ? 'sobra una coma tras la última entrada' : 'se espera una clave entre comillas dobles');
        const at = i;
        const key = string();
        if (Object.hasOwn(out, key)) fail(`the key «${key}» is there twice`, `la clave «${key}» está dos veces`, at);
        blank();
        if (text[i] !== ':') fail(`a colon is missing after «${key}»`, `faltan los dos puntos tras «${key}»`);
        i++;
        const v = value(path ? `${path}/${key}` : key, deep + 1);
        lines.set(path ? `${path}/${key}` : key, lineAt(at));
        Object.defineProperty(out, key, { value: v, enumerable: true, writable: true, configurable: true });
        blank();
        if (text[i] === '}') return i++, out;
        if (text[i] !== ',') fail(`a comma or a brace is missing after «${key}»`, `falta una coma o una llave tras «${key}»`);
        i++;
      }
    }
    if (c === '[') {
      const out: Json[] = [];
      i++;
      blank();
      if (text[i] === ']') return i++, out;
      for (;;) {
        blank();
        if (text[i] === ']') fail('there is a comma after the last entry', 'sobra una coma tras la última entrada');
        out.push(value(path ? `${path}/${out.length}` : String(out.length), deep + 1));
        blank();
        if (text[i] === ']') return i++, out;
        if (text[i] !== ',') fail('a comma or a bracket is missing', 'falta una coma o un corchete');
        i++;
      }
    }
    const word = /^(true|false|null|-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?)(?![\w.])/.exec(text.slice(i, i + 400))?.[0];
    if (!word) return fail(`«${text.slice(i, i + 12).split(/\s/)[0]}» is not a value: texts go in double quotes`, `«${text.slice(i, i + 12).split(/\s/)[0]}» no es un valor: los textos van entre comillas dobles`);
    i += word.length;
    return JSON.parse(word) as Json;
  };
  const v = value('', 0);
  blank();
  if (i < text.length) fail('there is something after the end', 'hay algo después del final');
  return { value: v, line: (path) => lines.get(path) };
}

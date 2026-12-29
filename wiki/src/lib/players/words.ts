// The words and the keys of the game itself, so that the guide says what the screen says.
import { type Entry, type Lang, name, read } from '../data.ts';

export interface Binding {
  id: string;
  group: string;
  /** As the game names it: E, LSHIFT, MOUSE_LEFT. */
  key: string;
  en: string;
  es: string;
}
const said = read<{ keys: Binding[]; texts: Record<string, Record<Lang, string>> }>('generated/player.json');
export const bindings = said.keys;

const KEYS: Record<string, readonly [string, string]> = {
  SPACE: ['Space', 'Espacio'],
  LSHIFT: ['Left Shift', 'Mayús izq.'],
  LCTRL: ['Left Ctrl', 'Ctrl izq.'],
  LALT: ['Left Alt', 'Alt izq.'],
  TAB: ['Tab', 'Tab'],
  RETURN: ['Enter', 'Intro'],
  BACKSPACE: ['Backspace', 'Retroceso'],
  COMMA: [',', ','],
  PERIOD: ['.', '.'],
  MOUSE_LEFT: ['Left click', 'Clic izquierdo'],
  MOUSE_RIGHT: ['Right click', 'Clic derecho'],
};
export const keyName = (l: Lang, key: string): string => KEYS[key]?.[l === 'es' ? 1 : 0] ?? key;
/** The key of an action, as it comes when nobody has changed it. */
export function keyOf(l: Lang, action: string): string {
  const b = bindings.find((x) => x.id === action);
  if (!b) throw new Error(`the game has no action ${action}`);
  return keyName(l, b.key);
}

export const heard = (id: string): boolean => id in said.texts;
export interface Part {
  text?: string;
  key?: string;
}
/** A text of the game in parts: words, and the keys named in it. What the game fills in has to be given. */
export function say(l: Lang, id: string, given: Record<string, string> = {}): Part[] {
  const text = said.texts[id]?.[l];
  if (!text) throw new Error(`the game says nothing called ${id}`);
  return text.split(/(\{[^}]*\})/).filter(Boolean).map((x) => {
    const hole = /^\{(?:key:)?([^}]*)\}$/.exec(x)?.[1];
    if (hole === undefined) return { text: x };
    if (x.startsWith('{key:')) return { key: keyOf(l, hole) };
    const v = given[hole];
    if (v === undefined) throw new Error(`${id} needs ${hole}`);
    return { text: v };
  });
}
export const sayPlain = (l: Lang, id: string, given: Record<string, string> = {}): string => say(l, id, given).map((x) => x.text ?? x.key).join('');
/** `name=Trout;n=3` */
export const givenIn = (s = ''): Record<string, string> => Object.fromEntries(s.split(';').filter(Boolean).map((x) => x.split('=') as [string, string]));
/** What a thing is called in the guide. Names that needed a tail to tell two records apart lose it here. */
export const title = (l: Lang, e: Entry): string => name(l, e).split(' · ')[0] ?? '';

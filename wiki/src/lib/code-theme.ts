import type { ThemeRegistration } from 'shiki';

type Colours = Record<'fg' | 'bg' | 'note' | 'text' | 'num' | 'word' | 'key' | 'call' | 'sign', string>;
/** The colours of code on the dark ground and on parchment. The tools of the browser read them too. */
export const INK: Colours = {
  fg: '#e8dcc2', bg: '#0f1512', note: '#8f8a72', text: '#b8c48c', num: '#e2a27b', word: '#d3a75a', key: '#e6c88a', call: '#f1e6cd', sign: '#a99e88',
};
export const PARCHMENT: Colours = {
  fg: '#33271a', bg: '#efe4c9', note: '#6f6248', text: '#4b5d24', num: '#94401f', word: '#7c4f0c', key: '#694816', call: '#33271a', sign: '#6b5c44',
};
const theme = (name: string, type: 'dark' | 'light', c: Colours): ThemeRegistration => ({
  name,
  type,
  colors: { 'editor.background': c.bg, 'editor.foreground': c.fg },
  tokenColors: [
    { scope: ['comment', 'punctuation.definition.comment'], settings: { foreground: c.note, fontStyle: 'italic' } },
    { scope: ['string', 'punctuation.definition.string'], settings: { foreground: c.text } },
    { scope: ['constant.numeric', 'constant.language'], settings: { foreground: c.num } },
    { scope: ['keyword', 'storage', 'keyword.control', 'variable.language'], settings: { foreground: c.word } },
    { scope: ['support.type.property-name', 'variable.other.property', 'variable.parameter', 'entity.other.attribute'], settings: { foreground: c.key } },
    { scope: ['entity.name.function', 'support.function', 'meta.function-call'], settings: { foreground: c.call } },
    { scope: ['punctuation', 'keyword.operator'], settings: { foreground: c.sign } },
  ],
});
export const ink = theme('utmark-ink', 'dark', INK);
export const parchment = theme('utmark-parchment', 'light', PARCHMENT);

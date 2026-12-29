// The parts of code that have a colour. The colours themselves are in src/styles/tokens.css, one set for each theme;
// the highlighter only needs to tell the parts apart, so here each one has a number that stands for its class.
import type { ThemeRegistration } from 'shiki';

export const INKS = ['fg', 'note', 'text', 'num', 'word', 'key', 'call', 'sign'] as const;
export type Ink = (typeof INKS)[number];
const mark = (ink: Ink): string => `#00000${INKS.indexOf(ink) + 1}`;

export const theme: ThemeRegistration = {
  name: 'utmark',
  type: 'dark',
  colors: { 'editor.background': '#000000', 'editor.foreground': mark('fg') },
  tokenColors: [
    { scope: ['comment', 'punctuation.definition.comment'], settings: { foreground: mark('note') } },
    { scope: ['string', 'punctuation.definition.string'], settings: { foreground: mark('text') } },
    { scope: ['constant.numeric', 'constant.language'], settings: { foreground: mark('num') } },
    { scope: ['keyword', 'storage', 'keyword.control', 'variable.language'], settings: { foreground: mark('word') } },
    { scope: ['support.type.property-name', 'variable.other.property', 'variable.parameter', 'entity.other.attribute'], settings: { foreground: mark('key') } },
    { scope: ['entity.name.function', 'support.function', 'meta.function-call'], settings: { foreground: mark('call') } },
    { scope: ['punctuation', 'keyword.operator'], settings: { foreground: mark('sign') } },
  ],
};

/** Classes in place of the colours written on each word, and one element for neighbours of the same colour. */
export function classed(html: string): string {
  let out = html
    .replace(/<pre class="shiki[^>]*>/, '<pre class="shiki" tabindex="0">')
    .replace(/<span style="color:#00000(\d)">([^<]*)<\/span>/g, (_, n: string, text: string) => {
      const ink = INKS[Number(n) - 1];
      if (!ink) throw new Error(`no ink ${n}`);
      return ink === 'fg' ? text : `<span class="k-${ink}">${text}</span>`;
    });
  for (let before = ''; before !== out; ) {
    before = out;
    out = out.replace(/<span class="(k-\w+)">([^<]*)<\/span>(\s*)<span class="\1">/g, (whole, c: string, a: string, gap: string) => (gap.includes('\n') ? whole : `<span class="${c}">${a}${gap}`));
  }
  if (out.includes('style=')) throw new Error('a colour of code without its class');
  return out;
}

// Gives the links of the written pages their address, and turns the fenced code of the written pages into the same block of code as the rest of the site.
//   ```json file="data/items.json" mark=3,4
import { rewritten } from './address.ts';
import { playerWords } from './players/names.ts';

interface Node {
  type: string;
  lang?: string | null;
  meta?: string | null;
  value?: string;
  name?: string;
  url?: string;
  attributes?: { type: string; name: string; value: string }[];
  children?: Node[];
}
export function remarkBlocks() {
  const walk = (n: Node): void => {
    n.children?.forEach((c, i) => {
      // A page is linked by its name, /es/reference/items/, and read with its address.
      if (c.type === 'link' && c.url) c.url = rewritten(c.url, playerWords);
      for (const a of c.attributes ?? []) if (a.name === 'href' && typeof a.value === 'string') a.value = rewritten(a.value, playerWords);
      if (c.type !== 'code') return walk(c);
      const attr = (name: string, value: string | undefined) => (value === undefined ? [] : [{ type: 'mdxJsxAttribute', name, value }]);
      const meta = c.meta ?? '';
      (n.children as Node[])[i] = {
        type: 'mdxJsxFlowElement',
        name: 'Block',
        attributes: [
          ...attr('as', c.lang ?? 'text'),
          ...attr('code', c.value ?? ''),
          ...attr('file', /file="([^"]*)"/.exec(meta)?.[1]),
          ...attr('mark', /mark=([\d,]+)/.exec(meta)?.[1]),
        ],
        children: [],
      };
    });
  };
  return walk;
}

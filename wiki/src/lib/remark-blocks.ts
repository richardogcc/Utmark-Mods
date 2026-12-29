// Turns the fenced code of the written pages into the same block of code as the rest of the site.
//   ```json file="data/items.json" mark=3,4
interface Node {
  type: string;
  lang?: string | null;
  meta?: string | null;
  value?: string;
  name?: string;
  attributes?: { type: string; name: string; value: string }[];
  children?: Node[];
}
export function remarkBlocks() {
  const walk = (n: Node): void => {
    n.children?.forEach((c, i) => {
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

// The written pages: the same in both languages, and with examples that the checker accepts.
import assert from 'node:assert/strict';
import { globSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { check } from '../src/lib/check/index.ts';
import { rules } from '../src/lib/rules.ts';

const pages = (l: string): string[] => globSync('**/*.mdx', { cwd: `src/content/${l}` }).sort();
const text = (l: string, p: string): string => readFileSync(`src/content/${l}/${p}`, 'utf8');
const count = (s: string, re: RegExp): number => [...s.matchAll(re)].length;
const fences = (s: string): [info: string, code: string][] => [...s.matchAll(/^```(\S*.*)\n([\s\S]*?)^```/gm)].map((m) => [m[1] ?? '', m[2] ?? '']);

test('every page exists in both languages', () => assert.deepEqual(pages('en'), pages('es')));
for (const p of pages('en'))
  test(`${p}: the translation has the same parts`, () => {
    const [en, es] = [text('en', p), text('es', p)];
    for (const [what, re] of [['headings', /^##+ /gm], ['blocks of code', /^```/gm], ['pieces', /<[A-Z]\w*/g], ['list entries', /^(-|\d+\.) /gm]] as const) assert.equal(count(es, re), count(en, re), what);
    for (const key of ['kinds', 'functions', 'events', 'see', 'order', 'picture']) {
      const of = (s: string): string | undefined => new RegExp(`^${key}: (.*)$`, 'm').exec(s)?.[1]?.replace(/-(en|es)\b/g, '');
      assert.equal(of(es), of(en), key);
    }
  });
for (const l of ['en', 'es'] as const)
  test(`the files shown in the pages are well written (${l})`, () => {
    const known = rules(l);
    for (const p of pages(l))
      for (const [info, code] of fences(text(l, p))) {
        const file = /file="([^"]+\.json)"/.exec(info)?.[1]?.replace(/^\w+\/(?=(data|i18n)\/|(pack|mod|lua)\.json)/, '');
        if (!file || file.startsWith('.') || (/^(pack|mod|lua)/.test(file) && !code.startsWith('{')) || /\b(part|bad)\b/.test(info.replace(/file="[^"]*"/, ''))) continue;
        // What the page explains may lean on a file that is not beside it.
        const own = /has no English text|no tiene texto en inglés|it is missing: without|falta: sin él|there is no item «(?!core:)|there is no «(?!core:)|no hay ningún (objeto )?«(?!core:)/;
        const wrong = check(new Map([[file, code]]), known, l).problems.filter((x) => x.level === 'no' && !own.test(x.text));
        assert.deepEqual(wrong, [], `${l}/${p} ${file}`);
      }
  });

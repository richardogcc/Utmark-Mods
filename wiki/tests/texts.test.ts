// The texts for assistants and the count of what is explained.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { faults, rows } from '../src/lib/coverage.ts';
import { engine, kinds, lua } from '../src/lib/data.ts';
import { PARTS, index, part, whole } from '../src/lib/llms.ts';

const all = whole();
test('the whole text names every function, event, permission and kind', () => {
  for (const f of lua.functions) assert.ok(all.includes(`### utmark.${f.name}(`), f.name);
  for (const e of engine.events) assert.ok(all.includes(`### ${e.name}`), e.name);
  for (const p of lua.permissions) assert.ok(all.includes(`- ${p.id}:`), p.id);
  for (const k of kinds) assert.ok(all.includes(k.id), k.id);
});
test('no text for assistants has remains of a component or an empty value', () => {
  for (const id of Object.keys(PARTS)) {
    // Outside code a tag can only be a leftover; inside it is the subject.
    const prose = part(id).replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, '');
    assert.doesNotMatch(prose, /<\/?[A-Z]\w*[\s/>]|\bundefined\b|\[object Object\]|\bNaN\b/, id);
  }
});
test('the index leads to every part', () => {
  for (const id of Object.keys(PARTS)) assert.ok(index().includes(`/llms/${id}.txt`), id);
});
test('nothing that must be explained is missing, in either language', () => {
  assert.deepEqual(faults(), []);
  for (const r of rows()) assert.ok(r.of > 0 && r.have.en <= r.of && r.have.es <= r.of, r.id);
});
test('every text of both themes can be read on every ground (WCAG AA)', () => {
  const css = readFileSync('src/styles/tokens.css', 'utf8');
  const light = css.indexOf("[data-theme='light']");
  const colours = (text: string): Record<string, string> => Object.fromEntries([...text.matchAll(/--([\w-]+): (#[0-9a-f]{6});/g)].map((m) => [m[1], m[2]]));
  const dark = colours(css.slice(0, light));
  const lum = (hex: string): number => {
    const [r = 0, g = 0, bl = 0] = [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const contrast = (a: string, b: string): number => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
  for (const [theme, c] of Object.entries({ dark, light: { ...dark, ...colours(css.slice(light)) } })) {
    const at = (n: string): string => c[n] ?? assert.fail(`${theme} has no ${n}`);
    const texts = Object.keys(c).filter((n) => /^(ink|state-|gold$|gold-bright|ember|moss)/.test(n));
    assert.ok(texts.length > 10);
    for (const n of texts) for (const g of ['ground', 'ground-deep', 'panel', 'panel-raised']) assert.ok(contrast(at(n), at(g)) >= 4.5, `${theme}: ${n} on ${g}`);
    for (const n of Object.keys(c).filter((x) => /^code-(?!ground)/.test(x))) assert.ok(contrast(at(n), at('code-ground')) >= 4.5, `${theme}: ${n} in code`);
  }
});

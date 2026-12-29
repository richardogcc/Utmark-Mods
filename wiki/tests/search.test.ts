// The search: the order of the answers, slips of the fingers, other words for the same thing and whole questions.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { type Index, prepare, search, typedWords } from '../src/lib/rank.ts';

// The index is written by the build: before the first one there is nothing to search.
const built = (l: string): string => `dist/search/${l}.json`;
const skip = !existsSync(built('en'));
const read = (l: string): Index => (skip ? { groups: [], bias: [], alias: [], entries: [] } : JSON.parse(readFileSync(built(l), 'utf8'))) as Index;
const first = { en: prepare(read('en')), es: prepare(read('es')) };
const urls = (l: 'en' | 'es', q: string): string[] => search(first[l], q).map((h) => h.e.u);
const top = (l: 'en' | 'es', q: string, url: RegExp, within = 1): void => assert.ok(urls(l, q).slice(0, within).some((u) => url.test(u)), `${q}: ${urls(l, q).slice(0, 5).join(' ')}`);

test('an exact id or name comes first', { skip }, () => {
  top('en', 'core:ale', /items\/ale\//);
  top('es', 'cerveza', /ale\//, 3);
  top('en', 'storage.set', /functions\/storage-set\//);
  top('es', 'core:fish.caught', /events\/core-fish-caught\/|fish-caught/);
});
test('accents, capitals and a slip do not matter', { skip }, () => {
  assert.deepEqual(urls('es', 'CAÑA'), urls('es', 'cana'));
  assert.ok(urls('en', 'longhose').some((u) => /longhouse/.test(u)));
});
test('a whole question is answered by the words that say something', { skip }, () => {
  assert.deepEqual(typedWords('¿Cómo hago que no pasen frío por la noche?'), ['pasen', 'frio', 'noche']);
  assert.deepEqual(typedWords('no'), ['no']);
  assert.ok(urls('es', 'que no se pasen de frio por la noche').length > 0);
  assert.ok(urls('en', 'how do I make a fish bite more often').length > 0);
});
test('what is called otherwise in the game is found by its everyday name', { skip }, () => {
  for (const q of ['cuerda', 'soga', 'hilo']) top('es', q, /items\/cordage\//, 6);
  for (const q of ['rope', 'string']) top('en', q, /items\/cordage\//, 6);
  top('es', 'cuerda de corteza', /items\/(bark|cordage)\//, 12);
  top('es', 'lingote', /iron-bar/, 12);
  top('en', 'zombie', /draugr/, 6);
});
test('a rope is found by the name a player gives it', { skip }, () => {
  for (const [l, q] of [['es', 'cuerda'], ['en', 'rope']] as const) assert.ok(urls(l, q).slice(0, 5).some((u) => u.includes('/items/cord')), q);
});
test('nonsense has no answers', { skip }, () => assert.equal(urls('en', 'qwxzkjv').length, 0));

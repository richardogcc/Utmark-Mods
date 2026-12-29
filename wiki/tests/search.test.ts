// The search: the order of the answers, slips of the fingers, other words for the same thing and whole questions.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { type Audience, type Index, prepare, search, typedWords } from '../src/lib/rank.ts';

// The index is written by the build: before the first one there is nothing to search.
const built = (l: string): string => `dist/search/${l}.json`;
const skip = !existsSync(built('en'));
const read = (l: string): Index => (skip ? { groups: [], who: [], bias: [], alias: [], entries: [] } : JSON.parse(readFileSync(built(l), 'utf8'))) as Index;
const first = { en: prepare(read('en'), 'creators'), es: prepare(read('es'), 'creators') };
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
const urlsOf = (l: 'en' | 'es', who: Audience, q: string): string[] => search(prepare(read(l), who), q).map((h) => h.e.u);
test('whoever plays asks in their own words', { skip }, () => {
  const asked: readonly (readonly ['en' | 'es', string, RegExp])[] = [
    ['es', '¿Cómo abro el diario?', /controles|diario/],
    ['es', '¿Cómo pesco?', /pesca/],
    ['es', '¿Cómo doy una orden?', /controles|jornaleros/],
    ['es', '¿Cómo cambio mi nombre?', /multijugador|controles|solucion|launcher/],
    ['es', '¿Cómo activo el autoavance?', /controles/],
    ['es', 'no encuentro agua', /solucion-de-problemas\/#|supervivencia/],
    ['es', 'no consigo pescar', /solucion-de-problemas\/#|pesca/],
    ['en', 'I cannot find water', /troubleshooting\/#|survival/],
    ['en', 'fishing', /players\/fishing/],
  ];
  for (const [l, q, url] of asked) assert.ok(urlsOf(l, 'players', q).slice(0, 3).some((u) => url.test(u)), `${q}: ${urlsOf(l, 'players', q).slice(0, 5).join(' ')}`);
});
test('each area has its own answers', { skip }, () => {
  for (const u of urlsOf('es', 'players', 'hacha')) assert.match(u, /^jugadores\//);
  for (const u of urlsOf('es', 'creators', 'hacha')) assert.match(u, /^creadores\//);
});
test('a secret carries its hint, so that it is not told to who has not asked', { skip }, () => {
  for (const l of ['en', 'es'] as const)
    for (const e of read(l).entries) if (/haugkonungr|eldest-|great-(wolf|boar)|relic-(freyr|thor|odin|njord)/.test(e.u) && !/\/(wares|promises|mercancias|promesas)\//.test(e.u)) assert.ok(e.h, e.u);
});
test('nonsense has no answers', { skip }, () => assert.equal(urls('en', 'qwxzkjv').length, 0));

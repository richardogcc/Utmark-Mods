// The addresses: one for each page, the old ones still lead somewhere, and the host knows it.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { address, areaOf, creatorsName, redirects, rewritten } from '../src/lib/address.ts';
import { allEntries } from '../src/lib/data.ts';
import { CHAPTERS, addresses, nameAt, playerName, playerWords } from '../src/lib/players/names.ts';
import { entryUrl, page, playerUrl } from '../src/lib/routes.ts';

const json = (path: string): unknown => JSON.parse(readFileSync(path, 'utf8'));
const led = (from: string): string => {
  const r = redirects().find((x) => new RegExp(`^${x.source}$`).test(from));
  return r ? from.replace(new RegExp(`^${r.source}$`), r.destination) : from;
};

test('a page has its words in each language', () => {
  assert.equal(address('es', 'reference/items/stone-axe'), '/es/creadores/referencia/items/stone-axe/');
  assert.equal(address('en', 'lua/events'), '/en/creators/events/');
  assert.equal(page('es', 'players/objects/stone-axe'), '/es/jugadores/objetos/hacha-de-piedra/');
  assert.equal(page('es', ''), '/es/');
  assert.equal(rewritten('/es/reference/items/?q=a#top', playerWords), '/es/creadores/referencia/items/?q=a#top');
  assert.throws(() => address('en', 'nowhere'));
});
test('the two pages of a thing know each other', () => {
  const axe = allEntries().find((e) => e.rec.id === 'core:stone_axe' && e.kind === 'core:item');
  assert.ok(axe);
  assert.equal(playerUrl('en', axe), '/en/players/objects/stone-axe/');
  assert.equal(entryUrl('en', axe), '/en/creators/reference/items/stone-axe/');
  assert.equal(areaOf('players/fishing'), 'players');
  assert.equal(areaOf('reference'), 'creators');
  assert.equal(areaOf(''), undefined);
});
test('no two pages share an address, and each is found by it', () => {
  const names = [...CHAPTERS.map(([n]) => `players/${n}`), ...allEntries().flatMap((e) => [playerName(e) ?? []].flat())];
  for (const l of ['en', 'es'] as const) {
    const all = names.map((n) => page(l, n));
    assert.equal(new Set(all).size, all.length);
    for (const [i, a] of all.entries()) if (i % 7 === 0) assert.equal(nameAt(a), names[i]);
    assert.equal(creatorsName(l, address(l, 'lua/functions/items-give').slice(4)), 'lua/functions/items-give');
  }
});
test('each new page has its Spanish address in the file, and the host has every redirect', () => {
  const again = 'run node --no-warnings scripts/addresses.mjs';
  const { skills } = json('src/data/editorial/skills.json') as { skills: { id: string; es: { name: string } }[] };
  assert.deepEqual(json('src/data/editorial/player-addresses.json'), addresses(skills), again);
  assert.deepEqual((json('vercel.json') as { redirects: unknown }).redirects, redirects(), again);
});
test('an address that was public leads to the page', () => {
  assert.equal(led('/es/lua/events/player-died/'), '/es/creadores/eventos/player-died/');
  assert.equal(led('/en/getting-started/'), '/en/creators/getting-started/');
  assert.equal(led('/es/search/'), '/es/buscar/');
  assert.equal(led('/es/jugadores/pesca/'), '/es/jugadores/pesca/');
  assert.equal(led('/en/players/mods/'), '/en/players/mods/');
});

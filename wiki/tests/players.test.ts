// The guide of whoever plays: what a browser keeps, what the tools count, and that nothing written points to nowhere.
import assert from 'node:assert/strict';
import test from 'node:test';
import { knownTwins, sides, twinOf } from '../src/lib/across.ts';
import { address } from '../src/lib/address.ts';
import { LANGS, allEntries, entries } from '../src/lib/data.ts';
import { GUIDE, guideShelf } from '../src/lib/nav.ts';
import { type Species, atItsHour, bites } from '../src/lib/players/bites.ts';
import { type Kept, clean, empty, merge } from '../src/lib/players/kept.ts';
import { CHAPTERS, playerName, playerWords, shelfOf } from '../src/lib/players/names.ts';
import { marksOf, notes, rules } from '../src/lib/players/notes.ts';
import { secret, secretIds } from '../src/lib/players/secrets.ts';
import { book } from '../src/lib/players/skills.ts';

const mark = (id: string) => ({ id, n: id, u: `/es/jugadores/${id}/` });

test('what a browser kept is checked before it is used', () => {
  assert.equal(clean('no'), undefined);
  assert.equal(clean({ v: 2 }), undefined);
  assert.deepEqual(clean({ v: 1 }), empty());
  const k = clean({
    v: 1,
    saved: [mark('a'), mark('a'), { ...mark('b'), u: 'https://elsewhere.example/' }, { ...mark('c'), u: '//elsewhere.example/' }, { ...mark('d'), u: 'javascript:alert(1)' }, 7],
    materials: [{ ...mark('m'), list: [{ id: 'x', n: 'X', c: 3, h: 1 }, { id: 'y', n: 'Y', c: -1 }] }],
    levels: { fishing: 12, wood: 31, '<b>': 4 },
  });
  assert.deepEqual(k?.saved.map((x) => x.id), ['a']);
  assert.deepEqual(k?.materials[0]?.list, [{ id: 'x', n: 'X', c: 3, h: 1 }]);
  assert.deepEqual(k?.levels, { fishing: 12 });
});
test('two books in one lose nothing', () => {
  const a: Kept = { ...empty(), todo: [mark('a'), mark('b')], progress: { way: ['one'] }, levels: { fishing: 3 } };
  const b: Kept = { ...empty(), todo: [{ ...mark('b'), done: true }, mark('c')], progress: { way: ['two', 'one'], other: ['x'] }, levels: { fishing: 5 } };
  const both = merge(a, b);
  assert.deepEqual(both.todo.map((x) => [x.id, x.done ?? false]), [['a', false], ['b', true], ['c', false]]);
  assert.deepEqual(both.progress, { way: ['one', 'two'], other: ['x'] });
  assert.equal(both.levels.fishing, 5);
  assert.deepEqual(clean(JSON.parse(JSON.stringify(both))), both);
});

test('the bites are counted as the game counts them', () => {
  const one = (id: string, x: Partial<Species>): Species => ({ id, active: 'day', weight: { lake: 100 }, min: 0, max: 0, seasons: {}, ...x });
  const cast = { water: 'lake', depth: 1000, period: 'night', season: 'summer' } as const;
  assert.ok(atItsHour('dawn_dusk', 'dusk') && !atItsHour('dawn_dusk', 'day'));
  assert.deepEqual(bites([one('a', { active: 'night' }), one('b', {})], cast).map((x) => [x.id, x.share.toFixed(3)]), [['a', '0.667'], ['b', '0.333']]);
  assert.deepEqual(bites([one('deep', { min: 2000 }), one('sea', { weight: { sea: 9 } })], cast), []);
  assert.equal(bites([one('a', { seasons: { summer: 0 } })], cast)[0]?.share, 1, 'a season never empties the water');
  assert.equal(bites([one('a', {}), one('b', {})], { ...cast, favours: { b: 300 } })[0]?.id, 'b');
});

test('every chapter and tool has its place in the side index and its two addresses', () => {
  const placed = Object.values(GUIDE).flat().map(([p]) => p.replace(/^players\//, ''));
  assert.deepEqual([...placed].sort(), CHAPTERS.map(([n]) => n).sort());
  for (const [n] of CHAPTERS) assert.ok(guideShelf(`players/${n}`), n);
  for (const l of LANGS) assert.equal(new Set(CHAPTERS.map(([n]) => playerWords(n, l))).size, CHAPTERS.length);
});
test('every thing of the guide has a page of its own in both languages', () => {
  const mine = allEntries().filter((e) => shelfOf(e.kind));
  assert.ok(mine.length > 500);
  for (const l of LANGS) {
    const all = mine.map((e) => address(l, playerName(e) ?? '', playerWords));
    assert.equal(new Set(all).size, all.length, l);
  }
});
test('whoever changes sides comes to the same thing', () => {
  assert.equal(twinOf('players/objects/stone-axe'), 'reference/items/stone-axe');
  assert.equal(twinOf('reference/items/stone-axe'), 'players/objects/stone-axe');
  for (const [p, c] of knownTwins) for (const n of [p, c]) for (const l of LANGS) assert.ok(sides(l, n).players.href && sides(l, n).creators.href, n);
  for (const e of allEntries().filter((x) => shelfOf(x.kind))) assert.ok(twinOf(playerName(e) ?? ''), e.rec.id);
});

test('what the guide keeps to itself is in the game', () => {
  const ids = allEntries().map((e) => String(e.rec.id));
  for (const s of secretIds) assert.ok(s.endsWith('*') ? ids.some((x) => x.startsWith(s.slice(0, -1))) : ids.includes(s), s);
  // The deepest barrow, the beasts of legend and what was stolen from the gods, wherever the data name them.
  for (const e of allEntries()) if (/eldest|haugkonungr|great_(boar|wolf)|relic(?!t)|mjolnir/.test(e.rec.id) && !/^core:(journal|ware|promise)\./.test(e.rec.id)) assert.ok(secret(e), e.rec.id);
});
test('no advice is written for something that is not there', () => {
  const all = allEntries();
  const used = new Set(all.flatMap((e) => [...marksOf(e)]));
  for (const r of rules) assert.ok(used.has(r.on), r.on);
  for (const r of rules) for (const s of r.see ?? []) assert.ok(CHAPTERS.some(([n]) => n === s), `${r.on}: ${s}`);
});
test('every state says why it is there or the game does, and every skill how it grows', () => {
  for (const e of entries('core:effect')) assert.ok(notes(e).why ?? e.rec.description, e.rec.id);
  assert.equal(book.skills.length, 19);
  for (const s of book.skills) for (const l of LANGS) assert.ok(s[l].name && s[l].how, s.id);
});

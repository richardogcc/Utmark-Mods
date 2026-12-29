import assert from 'node:assert/strict';
import { test } from 'node:test';
import { catalogue } from '../src/lib/book.ts';
import { type Book, type Maker, ORDER, levels, makersOf, orderOf, plan, proposed, times } from '../src/lib/craft.ts';

const make = (id: string, i: Maker['i'], o: Maker['o']): Maker => ({ id, k: 'recipe', n: id, u: '', i, o });
const book = (makers: Maker[], wild: string[] = []): Book => ({ makers, wild: new Set(wild) });

test('what several steps share is added up before it is rounded to batches', () => {
  const b = book([make('rope', [['bark', 3]], [['rope', 4]]), make('net', [['rope', 3]], [['net', 1]]), make('trap', [['net', 1], ['rope', 1]], [['trap', 1]])]);
  const p = plan(b, 'trap', 1);
  assert.deepEqual([...p.raw], [['bark', 3]]);
  assert.deepEqual(p.steps.map((s) => [s.item, s.batches, s.left]), [['rope', 1, 0], ['net', 1, 0], ['trap', 1, 0]]);
});
test('batches are whole and what is left is told', () => {
  const p = plan(book([make('nails', [['iron', 1]], [['nail', 8]])]), 'nail', 10);
  assert.deepEqual([...p.raw], [['iron', 2]]);
  assert.deepEqual([...p.left], [['nail', 6]]);
});
test('a circle is cut, not followed', () => {
  const b = book([make('sow', [['seed', 1]], [['carrot', 3], ['seed', 1]]), make('dry', [['carrot', 1]], [['seed', 2]])]);
  assert.deepEqual([...plan(b, 'carrot', 6).raw], [['seed', 2]]);
  assert.deepEqual([...plan(b, 'carrot', 6, new Map([['seed', 'dry']])).loops], [['carrot', 1]]);
  assert.equal(levels(b).size, 0);
  assert.equal(proposed(b, levels(b), 'seed'), undefined);
});
test('other ways can be chosen, and also to bring the thing', () => {
  const b = book([make('a', [['stone', 1]], [['x', 1]]), make('b', [['bone', 2]], [['x', 1]]), make('y', [['x', 2]], [['y', 1]])]);
  assert.deepEqual([...plan(b, 'y', 1, new Map([['x', 'b']])).raw], [['bone', 4]]);
  assert.deepEqual([...plan(b, 'y', 1, new Map([['x', '']])).raw], [['x', 2]]);
});
test('what is at hand is taken off before counting batches', () => {
  const b = book([make('plank', [['log', 1]], [['plank', 4]]), make('door', [['plank', 6]], [['door', 1]])]);
  const p = plan(b, 'door', 1, new Map(), new Map([['plank', 3], ['door', 5], ['log', 9]]));
  assert.deepEqual([...p.had], [['plank', 3], ['log', 1]]);
  assert.equal(p.raw.size, 0);
  assert.deepEqual(p.steps.map((s) => [s.item, s.batches]), [['plank', 1], ['door', 1]]);
  assert.deepEqual([...plan(b, 'door', 1, new Map(), new Map([['plank', 9]])).had], [['plank', 6]]);
});
test('several things ordered together share their batches', () => {
  const b = book([make('plank', [['log', 1]], [['plank', 4]]), make('wall', [['plank', 2]], [['wall', 1]]), make('roof', [['plank', 2]], [['roof', 1]])]);
  const p = plan(orderOf(b, [['wall', 1], ['roof', 1]]), ORDER, 1);
  assert.deepEqual([...p.raw], [['log', 1]]);
  assert.deepEqual([...p.left], []);
});
test('time counts the batches that fit at once', () => {
  const dry: Maker = { ...make('dry', [['fish', 1]], [['stockfish', 1]]), wait: 100, room: 4 };
  assert.deepEqual(times(plan(book([dry]), 'stockfish', 9)), { busy: 0, wait: 300 });
});
for (const lang of ['en', 'es'] as const)
  test(`every thing of the game can be planned (${lang})`, () => {
    const c = catalogue(lang);
    const b: Book = { makers: c.makers, wild: new Set(Object.keys(c.things).filter((id) => c.things[id]?.wild)) };
    for (const m of c.makers) for (const [id] of [...m.i, ...m.o]) assert.ok(c.things[id], `${m.id} names ${id}`);
    for (const id of Object.keys(c.things))
      for (const n of [1, 7]) {
        const p = plan(b, id, n);
        assert.ok(p.raw.size + p.steps.length + p.loops.size > 0 || !makersOf(b, id).length, id);
        // What each step makes covers what the rest ask of it.
        for (const s of p.steps) assert.ok(s.made >= s.need && s.made - s.left === s.need, `${id}: ${s.item}`);
        for (const s of p.steps) for (const [from] of s.maker.i) assert.ok(p.raw.has(from) || p.loops.has(from) || p.steps.some((x) => x.item === from), `${id}: ${from} is lost`);
      }
  });

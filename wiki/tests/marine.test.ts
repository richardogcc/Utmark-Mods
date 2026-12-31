import assert from 'node:assert/strict';
import test from 'node:test';
import { LANGS, entries, find, name } from '../src/lib/data.ts';
import { summary } from '../src/lib/summary.ts';
import { web } from '../src/lib/web.ts';

test('orca profiles have distinct names and two-way labels in the reference graph', () => {
  const orca = find('core:marine_species', 'core:orca');
  assert.ok(orca);
  for (const l of LANGS) {
    const { nodes, links, words } = web(l);
    const at = nodes.findIndex(([, id]) => id === orca.rec.id);
    assert.ok(at >= 0);
    const targets = links.filter(([from]) => from === at);
    const expected = ['adult_body', 'male_body', 'juvenile_body', 'calf_body', 'habitat'];
    for (const field of expected) {
      const match = targets.find(([, to]) => nodes[to]?.[1] === orca.rec[field]);
      assert.ok(match, field);
      assert.ok(words[match[2]] && words[match[3]]);
    }
    const bodies = entries('core:marine_body').filter((e) => expected.some((f) => orca.rec[f] === e.rec.id));
    assert.equal(new Set(bodies.map((e) => name(l, e))).size, 4);
    for (const body of bodies) assert.match(summary(l, body), /\d m/);
    assert.ok(summary(l, orca).includes(String(Number(orca.rec.min_depth_mm) / 1000) + ' m'));
  }
});

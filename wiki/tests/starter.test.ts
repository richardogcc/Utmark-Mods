// The folder of a new mod, with any choice of parts, has nothing wrong; utmark-mod says the same when it is at hand.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { check } from '../src/lib/check/index.ts';
import { pretty } from '../src/lib/pretty.ts';
import { rules } from '../src/lib/rules.ts';
import { PARTS, type Part, type Start, licenses, starter } from '../src/lib/starter.ts';

const base: Start = { id: 'my_mod', version: '0.1.0', name: { en: 'My mod', es: 'Mi mod' }, summary: { en: 'One line.', es: 'Una línea.' }, author: 'Someone', license: 'MIT', category: 'other', gameVersion: '>=0.2.0', spanish: true, parts: [], scope: 'shared', api: '1.0.0-rc.5', permissions: [], dependencies: {} };
const tool = process.env.UTMARK_MOD;

test('every combination of parts, sides and languages passes', () => {
  const known = rules('en');
  const at = mkdtempSync(join(tmpdir(), 'utmark-starter-'));
  try {
    for (let bits = 1; bits < 1 << PARTS.length; bits++) {
      const parts: Part[] = PARTS.filter((_, i) => bits & (1 << i));
      for (const scope of parts.includes('script') ? (['shared', 'server', 'client'] as const) : (['shared'] as const))
        for (const spanish of [true, false]) {
          const files = starter({ ...base, parts, scope, spanish, license: licenses()[bits % 3] ?? '' });
          const what = `${parts.join()} ${scope} ${spanish}`;
          assert.deepEqual(check(files, known, 'en').problems.filter((p) => p.level === 'no' || spanish), [], what);
          if (!tool || (bits % 7 !== 1 && bits < 31)) continue;
          const dir = join(at, `${bits}${scope}${spanish}`, 'my_mod');
          for (const [path, text] of files) {
            mkdirSync(dirname(join(dir, path)), { recursive: true });
            writeFileSync(join(dir, path), text);
          }
          const r = spawnSync(tool, ['validate', dir], { encoding: 'utf8' });
          assert.equal(r.status, 0, `${what}\n${r.stderr}${r.stdout}`);
        }
    }
  } finally {
    rmSync(at, { recursive: true });
  }
});
test('JSON is written as it was given', () => {
  const v = { a: [1, 2, { b: 'x'.repeat(100) }], c: {}, d: [], e: 'ñ"' };
  assert.deepEqual(JSON.parse(pretty(v)), v);
  assert.equal(pretty({ a: [1, 2] }), '{\n  "a": [1, 2]\n}\n');
});

test('wild plants keep separate appearances, harvest conditions and texts under the chosen id', () => {
  const plants = ['sky_bell', 'copper_rush', 'rose_yarrow', 'pale_funnel', 'ruby_currant'];
  const files = starter({ ...base, parts: ['script'], scope: 'client', plants });
  assert.equal(JSON.parse(files.get('lua.json')!).scope, 'shared');
  assert.equal(JSON.parse(files.get('mod.json')!).multiplayer, 'required');
  assert.deepEqual(check(files, rules('en'), 'en').problems, []);
  for (const key of plants) {
    const rows = JSON.parse(files.get('data/' + key + '.json')!);
    const id = 'my_mod:' + key;
    assert.equal(rows['core:flora'][0].id, id);
    assert.equal(rows['core:flora'][0].look, id);
    assert.equal(rows['core:plant_look'][0].id, id);
    const journal = rows['core:achievement'][0];
    assert.equal(journal.condition.match.species, id);
    for (const l of ['en', 'es']) {
      const t = JSON.parse(files.get('i18n/' + l + '.json')!);
      assert.ok(t[journal.title] && t[journal.description]);
    }
  }
  assert.match(files.get('README.md')!, /utmark-mod test my_mod/);
  const one = starter({ ...base, parts: [], plants: ['sky_bell'], spanish: false });
  assert.ok(one.has('data/sky_bell.json'));
  assert.doesNotMatch(one.get('README.md')!, /utmark-mod test/);
  assert.match(one.get('README.md')!, /utmark-mod flora validate my_mod/);
  assert.ok(!one.has('data/ruby_currant.json') && !one.has('i18n/es.json'));
  assert.equal(Object.keys(JSON.parse(one.get('i18n/en.json')!)).length, 2);
  assert.deepEqual(check(one, rules('en'), 'en').problems.filter((p) => p.level === 'no'), []);
});

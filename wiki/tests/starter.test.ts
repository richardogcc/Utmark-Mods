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

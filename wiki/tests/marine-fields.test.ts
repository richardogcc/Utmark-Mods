import assert from 'node:assert/strict';
import test from 'node:test';
import { fieldDoc, find, kinds } from '../src/lib/data.ts';
import { checkField } from '../src/lib/check/records.ts';
import { isMarine, marineField } from '../src/lib/marine-fields.ts';

test('the marine reference has bilingual meanings and schema-valid examples', () => {
  const versions = new Map<string, number>();
  for (const kind of kinds.filter(k => isMarine(k.id))) {
    for (const f of kind.fields) {
      const row = marineField('en', kind.id, f)!;
      assert.ok(fieldDoc('en', kind.id, f) && fieldDoc('es', kind.id, f), f.name);
      assert.notEqual(row.example, undefined, f.name);
      checkField(f, row.example!, (_, reason) => assert.fail(f.name + ' · ' + reason));
      if (f.ref) assert.ok(find(f.ref, row.example), f.name);
      if (row.since) versions.set(row.since, (versions.get(row.since) ?? 0) + 1);
    }
  }
  assert.equal(versions.get('0.2.0-alpha.51'), 19);
  assert.equal(versions.get('0.2.0-alpha.53'), 9);
  assert.equal(versions.has('0.2.0-alpha.52'), false);
});

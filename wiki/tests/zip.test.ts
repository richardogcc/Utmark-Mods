// The ZIP that the browser writes is read by the system's own tools.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { crc32, zip } from '../src/lib/zip.ts';

const bytes = (s: string): Uint8Array => new TextEncoder().encode(s);
test('crc32', () => assert.equal(crc32(bytes('123456789')), 0xcbf43926));
test('unzip reads it', { skip: process.platform === 'win32' }, () => {
  const at = mkdtempSync(join(tmpdir(), 'utmark-zip-'));
  try {
    const file = join(at, 'a.zip');
    writeFileSync(file, zip([{ name: 'my_mod/pack.json', data: bytes('{}') }, { name: 'my_mod/i18n/es.json', data: bytes('{"a":"cañón"}') }]));
    execFileSync('unzip', ['-tq', file]);
    assert.equal(execFileSync('unzip', ['-p', file, 'my_mod/i18n/es.json'], { encoding: 'utf8' }), '{"a":"cañón"}');
  } finally {
    rmSync(at, { recursive: true });
  }
});

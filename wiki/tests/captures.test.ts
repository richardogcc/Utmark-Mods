import assert from 'node:assert/strict';
import test from 'node:test';
import { capture } from '../src/lib/data.ts';

test('Launcher prompts and game shots reserve their own aspect ratios', () => {
  for (const language of ['en', 'es']) {
    const prompt = capture(`mods-ask-${language}`);
    assert.equal(prompt.width, 1920);
    assert.equal(prompt.height, 600);
  }
  assert.equal(capture('survival-hearth-at-dusk').height, 492);
  assert.throws(() => capture('missing-picture'), /no capture/);
});

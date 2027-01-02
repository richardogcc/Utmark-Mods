import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { readSwimmer } from '../src/lib/swimmer.ts';

const load = (id: string) => new Uint8Array(readFileSync(new URL('../src/' + (id === 'gestures' ? id : 'swimmers/' + id) + '.bin', import.meta.url))).buffer;

for (const id of ['flank', 'swept', 'grey', 'harbour', 'crescents', 'gestures']) {
  test(id + ' has three moving cycles and fits the camera on every axis', () => {
    const bytes = load(id);
    const upright = id === 'gestures';
    assert.ok(bytes.byteLength < (upright ? 4_000_000 : 1_000_000));
    const m = readSwimmer(bytes);
    assert.equal(m.bones, upright ? 65 : 9);
    if (upright) assert.deepEqual([...m.milliseconds], [3100, 3000, 3600]);
    assert.equal(m.frames, 16);
    assert.equal(m.milliseconds.length, 3);
    const shorts = new Int16Array(bytes, m.poses.byteOffset, m.poses.length / 2);
    for (let i = 0; i < shorts.length; i += 6) {
      const [x, y, z] = [shorts[i]!, shorts[i+1]!, shorts[i+2]!];
      assert.ok(Math.hypot(x, y, z) <= .55 * 32767 && (upright || Math.hypot(x, z) <= .34 * 32767));
    }
    for (let clip = 0; clip < 3; clip++) {
      const base = m.stride * m.frames * clip;
      const pose = (t: number) => m.poses.subarray(base + t * m.stride, base + (t+1) * m.stride);
      const mesh = m.vertices * 12;
      assert.notDeepEqual(pose(0).subarray(0, mesh), pose(5).subarray(0, mesh));
      assert.notDeepEqual(pose(0).subarray(mesh), pose(5).subarray(mesh));
      const joints = new Int16Array(bytes, m.poses.byteOffset + base + mesh, m.bones * 12);
      const ends = new Set<string>();
      for (let j = 0; j < joints.length; j += 12) ends.add(joints.slice(j+6,j+9).join());
      assert.equal(ends.size, m.bones);
      for (let j = 0; j < joints.length; j += 12) assert.ok(ends.has(joints.slice(j,j+3).join()));
    }
  });
}

test('bad header, missing texture and indices past the last vertex are rejected before upload', () => {
  const b = load('flank');
  assert.throws(() => readSwimmer(b.slice(0, 7)), /header/);
  assert.throws(() => readSwimmer(b.slice(0, 2048)), /size/);
  new DataView(b).setUint16(18, 65535, true);
  assert.throws(() => readSwimmer(b), /index/);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { readPlant } from '../src/lib/plant-preview.ts';

// A single indexed triangle following the SDK writer's layout. This is
// independent of game assets and exercises bounds without a WebGL context.
function triangle() {
  const shape = {
    asset: { version: '2.0', generator: 'utmark-mod' },
    nodes: [{ name: 'LOD1', mesh: 0 }],
    meshes: [{ primitives: [{ material: 0, attributes: { POSITION: 0, NORMAL: 1, COLOR_0: 2 }, indices: 3 }] }],
    buffers: [{ byteLength: 120 }],
    bufferViews: [0, 36, 72, 108].map((byteOffset, i) => ({ buffer: 0, byteOffset, byteLength: i < 3 ? 36 : 12 })),
    accessors: [0, 1, 2, 3].map(bufferView => ({ bufferView, count: 3,
      componentType: bufferView === 3 ? 5125 : 5126, type: bufferView === 3 ? 'SCALAR' : 'VEC3' })),
  };
  return shape;
}

function pack(shape = triangle()) {
  const json = new TextEncoder().encode(JSON.stringify(shape));
  const size = (json.length + 3) & ~3;
  const buf = new ArrayBuffer(28 + size + 120);
  new Uint32Array(buf, 0, 5).set([0x46546c67, 2, buf.byteLength, size, 0x4e4f534a]);
  new Uint8Array(buf, 20, size).fill(32).set(json);
  new Uint32Array(buf, 20 + size, 2).set([120, 0x004e4942]);
  new Float32Array(buf, 28 + size, 27).fill(1).set([0, 0, 0, 1, 0, 0, 0, .5, 0]);
  new Uint32Array(buf, 136 + size, 3).set([0, 1, 2]);
  return buf;
}

test('the preview measures visible triangles and keeps the original LOD number', () => {
  const file = readPlant(pack());
  assert.equal(file.png, undefined);
  const level = file.levels[0]!;
  assert.equal(level.name, 'LOD1');
  assert.equal(level.triangles, 1);
  assert.equal(level.high - level.low, .5);
  assert.equal(level.radius, 1);
});

test('reject truncated buffers, external data, bad indices and non-finite positions', () => {
  assert.throws(() => readPlant(pack().slice(0, -4)));
  const doc = triangle();
  Object.assign(doc.buffers[0]!, { uri: 'other.bin' });
  assert.throws(() => readPlant(pack(doc)));
  const bad = pack();
  new DataView(bad).setUint32(bad.byteLength - 4, 3, true);
  assert.throws(() => readPlant(bad));
  const pos = pack();
  new DataView(pos).setFloat32(pos.byteLength - 120, Infinity, true);
  assert.throws(() => readPlant(pos));
});

test('reject unrecognised layouts instead of guessing at surface colours', () => {
  const short = triangle();
  short.bufferViews[0]!.byteLength -= 4;
  assert.throws(() => readPlant(pack(short)));
  const uv = triangle();
  uv.meshes[0]!.primitives[0]!.material = 1;
  assert.throws(() => readPlant(pack(uv)));
  const rig = triangle();
  rig.nodes[0]!.name = 'Armature';
  assert.throws(() => readPlant(pack(rig)));
});

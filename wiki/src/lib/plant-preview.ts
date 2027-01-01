// The static, y-up review files from utmark-mod flora preview only.
// Never follow URIs, evaluate extensions or use file-provided shaders.
import { type Json, isTable } from './check/types.ts';

export const previewBytes = 8 * 1024 * 1024;
function requirePreview(test: unknown): asserts test {
  if (!test) throw new Error('Invalid flora preview');
}
function table(v: Json | undefined) {
  requirePreview(isTable(v));
  return v;
}
function list(v: Json | undefined) {
  requirePreview(Array.isArray(v));
  return v;
}
function offset(v: Json | undefined) {
  requirePreview(typeof v === 'number' && Number.isSafeInteger(v) && v >= 0);
  return v;
}
export function readPlant(bytes: ArrayBuffer) {
  const view = new DataView(bytes);
  const u32 = (at: number) => view.getUint32(at, true);
  requirePreview(bytes.byteLength >= 28 && bytes.byteLength <= previewBytes &&
    u32(0) === 0x46546c67 && u32(4) === 2 && u32(8) === bytes.byteLength && u32(16) === 0x4e4f534a);
  const header = u32(12), bin = 28 + header;
  requirePreview(header <= 32768 && header % 4 === 0 && bin <= bytes.byteLength &&
    u32(bin - 4) === 0x004e4942 && u32(bin - 8) === bytes.byteLength - bin);
  const doc = table(JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(new Uint8Array(bytes, 20, header))));
  const asset = table(doc.asset);
  requirePreview(asset.generator === 'utmark-mod' && asset.version === '2.0' && !doc.extensionsRequired);
  const buffers = list(doc.buffers), b = table(buffers[0]);
  requirePreview(buffers.length === 1 && !('uri' in b) && b.byteLength === bytes.byteLength - bin);
  const views = list(doc.bufferViews), accessors = list(doc.accessors);
  function range(index: Json | undefined) {
    const v = table(views[offset(index)]);
    const at = bin + offset(v.byteOffset), length = offset(v.byteLength);
    requirePreview(v.buffer === 0 && !v.byteStride && at % 4 === 0 && length && at + length <= bytes.byteLength);
    return { at, length };
  }
  function array(index: Json | undefined, width: 1 | 2 | 3) {
    const a = table(accessors[offset(index)]);
    const { at, length } = range(a.bufferView);
    requirePreview(!a.byteOffset && !a.sparse && !a.normalized &&
      a.componentType === (width === 1 ? 5125 : 5126) && a.type === (width === 1 ? 'SCALAR' : 'VEC' + width) &&
      length === offset(a.count) * width * 4);
    return { at, count: length / 4 };
  }
  function floats(index: Json | undefined, width: 2 | 3, limit: number) {
    const { at, count } = array(index, width);
    const values = new Float32Array(bytes, at, count);
    requirePreview(values.every(v => Math.abs(v) <= limit));
    return values;
  }
  let png: Blob | undefined;
  if (doc.images) {
    const images = list(doc.images), image = table(images[0]);
    const { at, length } = range(image.bufferView);
    requirePreview(images.length === 1 && image.mimeType === 'image/png' && !('uri' in image)
      && length >= 33 && view.getUint32(at) === 0x89504e47 && view.getUint32(at + 4) === 0x0d0a1a0a
      && view.getUint32(at + 12) === 0x49484452 && view.getUint32(at + 16) === view.getUint32(at + 20)
      && view.getUint32(at + 16) > 0 && view.getUint32(at + 16) <= 2048);
    png = new Blob([new Uint8Array(bytes, at, length)], { type: 'image/png' });
  }
  const meshes = list(doc.meshes), nodes = list(doc.nodes);
  requirePreview(nodes.length > 0 && nodes.length <= 3 && nodes.length === meshes.length);
  const names = new Set<string>();
  const levels = nodes.map((entry, i) => {
    const node = table(entry), name = node.name;
    requirePreview(typeof name === 'string' && /^LOD[012]$/.test(name) && !names.has(name) &&
      node.mesh === i && !node.scale && !node.matrix && !node.rotation && !node.children);
    names.add(name);
    // The writer spaces the LODs along X. Compare them at the same origin.
    const groups = list(table(meshes[i]).primitives);
    requirePreview(groups.length && groups.length <= 2);
    let low = Infinity, high = -Infinity, radius = 0, triangles = 0;
    const parts = groups.map(g => {
      const part = table(g), a = table(part.attributes);
      requirePreview((part.mode ?? 4) === 4 && (part.material === 0 || part.material === 1));
      const position = floats(a.POSITION, 3, 256);
      const normal = floats(a.NORMAL, 3, 1.01);
      const colour = floats(a.COLOR_0, 3, 1);
      const uv = part.material === 1 ? floats(a.TEXCOORD_0, 2, 1) : undefined;
      const { at, count } = array(part.indices, 1);
      const indices = new Uint32Array(bytes, at, count);
      requirePreview(normal.length === position.length && colour.length === position.length &&
        (!uv || (png && uv.length * 3 === position.length * 2)) && count % 3 === 0);
      triangles += count / 3;
      requirePreview(triangles <= 150000);
      for (const index of indices) {
        const k = index * 3;
        requirePreview(k + 2 < position.length);
        const y = position[k + 1]!;
        low = Math.min(low, y);
        high = Math.max(high, y);
        radius = Math.max(radius, Math.hypot(position[k]!, position[k + 2]!));
      }
      return { position, normal, colour, indices, uv };
    });
    requirePreview(high > low || radius > 0);
    return { name, low, high, radius, triangles, parts };
  });
  return { levels, png };
}

export type PlantLevel = ReturnType<typeof readPlant>['levels'][number];

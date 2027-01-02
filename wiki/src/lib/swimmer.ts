// Trusted, build-time motion samples from scripts/swimmers.py and scripts/player_poses.py. No user models or external URLs.
export function readSwimmer(bytes: ArrayBuffer) {
  if (bytes.byteLength < 20 || new DataView(bytes).getUint32(0) !== 0x55545331) throw Error('swimmer header');
  const header = new Uint16Array(bytes, 4, 7);
  const vertices = header[0]!, count = header[1]!, bones = header[2]!, frames = header[3]!;
  const milliseconds = header.slice(4);
  const stride = 12 * (vertices + bones * 2);
  const coords = 18 + count * 2;
  const start = coords + vertices * 4;
  const end = start + frames * milliseconds.length * stride;
  if (!vertices || !count || count % 3 || !bones || !frames || milliseconds.includes(0)
    || end + 2 >= bytes.byteLength || new DataView(bytes).getUint16(end) !== 0xffd8) throw Error('swimmer size');
  const indices = new Uint16Array(bytes, 18, count);
  if (indices.some((i) => i >= vertices)) throw Error('swimmer index');
  return {
    vertices, bones, frames, stride, milliseconds, indices,
    uv: new Int16Array(bytes, coords, vertices * 2),
    poses: new Uint8Array(bytes, start, end - start),
    pigment: new Blob([bytes.slice(end)], { type: 'image/jpeg' }),
  };
}
export type Swimmer = ReturnType<typeof readSwimmer>;

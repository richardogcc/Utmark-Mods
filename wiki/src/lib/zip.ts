// A ZIP file with nothing compressed: enough for the few texts of a new mod, and the same bytes every time.
export interface Packed {
  name: string;
  data: Uint8Array;
}
const table = Uint32Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
export function crc32(data: Uint8Array): number {
  let c = 0xffffffff;
  for (const b of data) c = (table[(c ^ b) & 255] as number) ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
const DAY = 0x5a21; // 1 January 2025, the same for every file
const UTF8 = 0x0800;

export function zip(files: readonly Packed[]): Uint8Array {
  const parts: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let at = 0;
  for (const { name, data } of files) {
    const path = new TextEncoder().encode(name);
    const both = [20, UTF8, 0, 0, DAY] as const;
    const crc = crc32(data);
    const head = new DataView(new ArrayBuffer(30));
    head.setUint32(0, 0x04034b50, true);
    both.forEach((v, i) => head.setUint16(4 + i * 2, v, true));
    const entry = new DataView(new ArrayBuffer(46));
    entry.setUint32(0, 0x02014b50, true);
    entry.setUint16(4, 20, true);
    both.forEach((v, i) => entry.setUint16(6 + i * 2, v, true));
    for (const [v, from] of [[head, 14], [entry, 16]] as const) {
      v.setUint32(from, crc, true);
      v.setUint32(from + 4, data.length, true);
      v.setUint32(from + 8, data.length, true);
      v.setUint16(from + 12, path.length, true);
    }
    entry.setUint32(42, at, true);
    parts.push(new Uint8Array(head.buffer), path, data);
    central.push(new Uint8Array(entry.buffer), path);
    at += 30 + path.length + data.length;
  }
  const length = central.reduce((n, x) => n + x.length, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, files.length, true);
  end.setUint16(10, files.length, true);
  end.setUint32(12, length, true);
  end.setUint32(16, at, true);
  const all = [...parts, ...central, new Uint8Array(end.buffer)];
  const out = new Uint8Array(all.reduce((n, x) => n + x.length, 0));
  let to = 0;
  for (const x of all) {
    out.set(x, to);
    to += x.length;
  }
  return out;
}

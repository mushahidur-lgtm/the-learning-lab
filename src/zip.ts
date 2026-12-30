const TABLE = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n; });
const crc = (b: Uint8Array) => { let c = -1; for (const x of b) c = TABLE[(c ^ x) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };

/** An uncompressed zip. shortcut: 65,535 files and 4 GB at most, use a zip library past that */
export function zip(files: { path: string; body: Uint8Array<ArrayBuffer> }[]): Blob {
  const parts: Uint8Array<ArrayBuffer>[] = [], index: Uint8Array<ArrayBuffer>[] = [];
  let at = 0;
  const size = (l: Uint8Array[]) => l.reduce((n, x) => n + x.length, 0);
  const head = (sig: number, fields: [bytes: 2 | 4, value: number][]) => {
    const v = new DataView(new ArrayBuffer(4 + fields.reduce((n, f) => n + f[0], 0)));
    v.setUint32(0, sig, true);
    let i = 4;
    for (const [n, x] of fields) { if (n === 2) v.setUint16(i, x, true); else v.setUint32(i, x, true); i += n; }
    return new Uint8Array(v.buffer);
  };
  for (const { path, body } of files) {
    const name = new TextEncoder().encode(path);
    // version 2.0, names in UTF-8, not compressed, dated 1 January 1980 (the format's zero)
    const common: [2 | 4, number][] = [[2, 20], [2, 0x800], [2, 0], [2, 0], [2, 33], [4, crc(body)], [4, body.length], [4, body.length], [2, name.length], [2, 0]];
    const local = [head(0x04034b50, common), name, body];
    index.push(head(0x02014b50, [[2, 20], ...common, [2, 0], [2, 0], [2, 0], [4, 0], [4, at]]), name);
    parts.push(...local);
    at += size(local);
  }
  return new Blob([...parts, ...index, head(0x06054b50, [[2, 0], [2, 0], [2, files.length], [2, files.length], [4, size(index)], [4, at], [2, 0]])], { type: "application/zip" });
}

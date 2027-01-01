const TABLE = Uint32Array.from({ length: 256 }, (_, n) => {
  for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
  return n;
});
const crc = (b: Uint8Array) => {
  let c = -1;
  for (const x of b) c = TABLE[(c ^ x) & 255] ^ (c >>> 8);
  return (c ^ -1) >>> 0;
};

/** An uncompressed zip. shortcut: 65,535 files and 4 GB at most, use a zip library past that */
export function zip(files: { path: string; body: Uint8Array<ArrayBuffer> }[]): Blob {
  const parts: Uint8Array<ArrayBuffer>[] = [],
    index: Uint8Array<ArrayBuffer>[] = [];
  let at = 0;
  const size = (l: Uint8Array[]) => l.reduce((n, x) => n + x.length, 0);
  const head = (sig: number, fields: [bytes: 2 | 4, value: number][]) => {
    const v = new DataView(new ArrayBuffer(4 + fields.reduce((n, f) => n + f[0], 0)));
    v.setUint32(0, sig, true);
    let i = 4;
    for (const [n, x] of fields) {
      if (n === 2) v.setUint16(i, x, true);
      else v.setUint32(i, x, true);
      i += n;
    }
    return new Uint8Array(v.buffer);
  };
  for (const { path, body } of files) {
    const name = new TextEncoder().encode(path);
    // version 2.0, names in UTF-8, not compressed, dated 1 January 1980 (the format's zero)
    const common: [2 | 4, number][] = [
      [2, 20],
      [2, 0x800],
      [2, 0],
      [2, 0],
      [2, 33],
      [4, crc(body)],
      [4, body.length],
      [4, body.length],
      [2, name.length],
      [2, 0],
    ];
    const local = [head(0x04034b50, common), name, body];
    index.push(head(0x02014b50, [[2, 20], ...common, [2, 0], [2, 0], [2, 0], [4, 0], [4, at]]), name);
    parts.push(...local);
    at += size(local);
  }
  return new Blob(
    [
      ...parts,
      ...index,
      head(0x06054b50, [
        [2, 0],
        [2, 0],
        [2, files.length],
        [2, files.length],
        [4, size(index)],
        [4, at],
        [2, 0],
      ]),
    ],
    { type: "application/zip" },
  );
}

const MAX = 500e6;
/** Reads a zip, also one another program packed again. Throws when it is damaged. */
export async function unzip(file: Blob): Promise<Map<string, Uint8Array<ArrayBuffer>>> {
  const bad = (why: string) => new Error(`This file can't be read as a zip: ${why}.`);
  if (file.size > MAX) throw bad("it is larger than 500 MB");
  const b = new Uint8Array(await file.arrayBuffer()),
    v = new DataView(b.buffer),
    out = new Map<string, Uint8Array<ArrayBuffer>>();
  let end = b.length - 22;
  while (end >= 0 && end > b.length - 65558 && v.getUint32(end, true) !== 0x06054b50) end--;
  if (end < 0 || v.getUint32(end, true) !== 0x06054b50) throw bad("its end is missing, so it may be cut short");
  let at = v.getUint32(end + 16, true),
    total = 0;
  try {
    for (let n = v.getUint16(end + 10, true); n > 0; n--) {
      if (v.getUint32(at, true) !== 0x02014b50) throw bad("its list of files is damaged");
      const how = v.getUint16(at + 10, true),
        sum = v.getUint32(at + 16, true),
        packed = v.getUint32(at + 20, true),
        size = v.getUint32(at + 24, true);
      const len = v.getUint16(at + 28, true),
        local = v.getUint32(at + 42, true),
        path = new TextDecoder().decode(b.subarray(at + 46, at + 46 + len)).replaceAll("\\", "/");
      at += 46 + len + v.getUint16(at + 30, true) + v.getUint16(at + 32, true);
      if (path.endsWith("/")) continue;
      if ((total += size) > MAX) throw bad("it holds more than 500 MB");
      const from = local + 30 + v.getUint16(local + 26, true) + v.getUint16(local + 28, true),
        raw = b.slice(from, from + packed);
      const body = how === 0 ? raw : how === 8 ? await inflate(raw, size) : undefined;
      if (!body || body.length !== size || crc(body) !== sum) throw bad(`"${path}" is damaged`);
      out.set(path, body);
    }
  } catch (e) {
    throw e instanceof RangeError || e instanceof TypeError ? bad("it is damaged") : e;
  }
  return out;
}
/** Stops at the size the zip promises, so a small file can't unpack into something huge. */
async function inflate(raw: Uint8Array<ArrayBuffer>, size: number) {
  const out = new Uint8Array(size),
    from = new Blob([raw]).stream().pipeThrough(new DecompressionStream("deflate-raw")).getReader();
  let n = 0;
  for (let r; !(r = await from.read()).done; n += r.value.length) {
    if (n + r.value.length > size) {
      from.cancel();
      return undefined;
    }
    out.set(r.value, n);
  }
  return n === size ? out : undefined;
}

import assert from "node:assert/strict";
import { test } from "node:test";
import { zip } from "../src/zip.ts";

test("a zip has the standard checksum, names and index", async () => {
  const b = Buffer.from(await zip([{ path: "a/é.md", body: new TextEncoder().encode("123456789") }]).arrayBuffer());
  assert.equal(b.readUInt32LE(14), 0xcbf43926); // the published CRC-32 of "123456789"
  assert.equal(b.subarray(30, 37).toString(), "a/é.md");
  const end = b.length - 22,
    index = b.readUInt32LE(end + 16);
  assert.deepEqual([b.readUInt32LE(end), b.readUInt16LE(end + 10), b.readUInt32LE(index)], [0x06054b50, 1, 0x02014b50]);
});

test("reads back what it wrote, and zips that other programs compressed", async () => {
  const { unzip } = await import("../src/zip.ts"),
    { deflateRawSync } = await import("node:zlib"),
    text = "same words ".repeat(500),
    file = zip([{ path: "a/é.md", body: new TextEncoder().encode(text) }]);
  assert.equal(new TextDecoder().decode((await unzip(file)).get("a/é.md")), text);
  // The same zip, compressed by hand: method 8 and the packed size in both places
  const b = Buffer.from(await file.arrayBuffer()),
    index = b.readUInt32LE(b.length - 6),
    head = b.subarray(0, 37),
    packed = deflateRawSync(text),
    dir = b.subarray(index, b.length - 22),
    end = b.subarray(b.length - 22);
  head.writeUInt16LE(8, 8);
  head.writeUInt32LE(packed.length, 18);
  dir.writeUInt16LE(8, 10);
  dir.writeUInt32LE(packed.length, 20);
  end.writeUInt32LE(37 + packed.length, 16);
  assert.equal(
    new TextDecoder().decode((await unzip(new Blob([Buffer.concat([head, packed, dir, end])]))).get("a/é.md")),
    text,
  );
  dir.writeUInt32LE(10, 24); // it claims to be small, so unpacking stops
  await assert.rejects(unzip(new Blob([Buffer.concat([head, packed, dir, end])])), /damaged/);
});

test("a file that says it holds more than 500 MB is refused before anything is unpacked", async () => {
  const { unzip } = await import("../src/zip.ts"),
    b = Buffer.from(await zip([{ path: "a.md", body: new TextEncoder().encode("x") }]).arrayBuffer());
  b.writeUInt32LE(600e6, b.readUInt32LE(b.length - 6) + 24);
  await assert.rejects(unzip(new Blob([b])), /more than 500 MB/);
  await assert.rejects(unzip({ size: 500e6 + 1 } as Blob), /larger than 500 MB/);
});

import assert from "node:assert/strict";
import { test } from "node:test";
import { zip } from "../src/zip.ts";

test("a zip has the standard checksum, names and index", async () => {
  const b = Buffer.from(await zip([{ path: "a/é.md", body: new TextEncoder().encode("123456789") }]).arrayBuffer());
  assert.equal(b.readUInt32LE(14), 0xcbf43926); // the published CRC-32 of "123456789"
  assert.equal(b.subarray(30, 37).toString(), "a/é.md");
  const end = b.length - 22, index = b.readUInt32LE(end + 16);
  assert.deepEqual([b.readUInt32LE(end), b.readUInt16LE(end + 10), b.readUInt32LE(index)], [0x06054b50, 1, 0x02014b50]);
});

import assert from "node:assert/strict";
import { test } from "node:test";
import { isLocked, lock, unlock } from "../src/lock.ts";

const secret = new Blob(["my own notes, my own notes"]),
  pass = "corect horse é",
  bytes = async (b: Blob) => new Uint8Array(await b.arrayBuffer());

test("a locked file opens with its password only, and shows nothing of what is inside", async () => {
  const a = await lock(secret, pass),
    b = await lock(secret, pass);
  assert.deepEqual([await isLocked(a), await isLocked(secret), await isLocked(new Blob([]))], [true, false, false]);
  assert.equal(await (await unlock(a, pass)).text(), await secret.text());
  assert.equal(await (await unlock(a, "corect horse e\u0301")).text(), await secret.text()); // the same letter, as another computer may type it
  assert.ok(!Buffer.from(await bytes(a)).includes("my own"));
  assert.notDeepEqual(await bytes(a), await bytes(b)); // a new salt and starting value each time
  await assert.rejects(unlock(a, "wrong password"), /password doesn't open/);
});

test("a locked file that was changed or cut short is refused, wherever the change is", async () => {
  const a = await bytes(await lock(secret, pass));
  await Promise.all(
    [8, 24, 36, a.length - 1].map(i => {
      const c = a.slice();
      c[i] ^= 1;
      return assert.rejects(unlock(new Blob([c]), pass), /password doesn't open/, `byte ${i}`);
    }),
  );
  await assert.rejects(unlock(new Blob([a.slice(0, -1)]), pass), /password doesn't open/);
  await assert.rejects(unlock(new Blob([a.slice(0, 20)]), pass), /password doesn't open/);
});

test("a file locked by this version keeps opening in later ones", async () => {
  await assert.doesNotReject(async () =>
    assert.equal(
      await (
        await unlock(
          new Blob([
            Buffer.from("TEFCTE9DSzEHBwcHBwcHBwcHBwcHBwcHCQkJCQkJCQkJCQkJahzC/uJQcaTqtnktqmEM8U34SBra", "base64"),
          ]),
          "a fixed test password",
        )
      ).text(),
      "hello",
    ),
  );
});

/** A file locked with a password, by the browser's own cryptography: PBKDF2 makes a key from the password, AES-GCM hides the content and notices any change. */
const MARK = new TextEncoder().encode("LABLOCK1"),
  SALT = 16,
  IV = 12,
  START = MARK.length + SALT + IV;
/** Slow on purpose, so passwords can't be guessed quickly. A file made with another number needs another mark. */
const ROUNDS = 600_000;

async function keyFrom(password: string, salt: Uint8Array<ArrayBuffer>, use: "encrypt" | "decrypt") {
  const raw = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password.normalize("NFC")),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations: ROUNDS },
    raw,
    { name: "AES-GCM", length: 256 },
    false,
    [use],
  );
}
export async function isLocked(file: Blob) {
  const head = new Uint8Array(await file.slice(0, MARK.length).arrayBuffer());
  return head.length === MARK.length && head.every((b, i) => b === MARK[i]);
}
export async function lock(file: Blob, password: string): Promise<Blob> {
  const salt = crypto.getRandomValues(new Uint8Array(SALT)),
    iv = crypto.getRandomValues(new Uint8Array(IV));
  return new Blob([
    MARK,
    salt,
    iv,
    await crypto.subtle.encrypt(
      { name: "AES-GCM", iv, additionalData: MARK },
      await keyFrom(password, salt, "encrypt"),
      await file.arrayBuffer(),
    ),
  ]);
}
export async function unlock(file: Blob, password: string): Promise<Blob> {
  const b = new Uint8Array(await file.arrayBuffer()),
    salt = b.slice(MARK.length, MARK.length + SALT),
    iv = b.slice(MARK.length + SALT, START);
  try {
    return new Blob([
      await crypto.subtle.decrypt(
        { name: "AES-GCM", iv, additionalData: MARK },
        await keyFrom(password, salt, "decrypt"),
        b.slice(START),
      ),
    ]);
  } catch {
    throw new Error("That password doesn't open this backup, or the file is damaged.");
  }
}

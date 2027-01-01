// Runs the app's real store against the Postgres in pg.ts, signed in as one user. Each test file gets its own app.
import { registerHooks } from "node:module";
import { randomUUID } from "node:crypto";
import { tables, type Call } from "./client.ts";
import { database, type Who } from "./pg.ts";

export const net = {
  /** No request arrives */ down: false,
  /** The database does the work, but its reply is lost */ loseReply: "",
  /** Fails uploads after this many */ uploads: Infinity,
  sent: [] as Call[],
};
export const pg = await database();
export const owner = await pg.addUser(randomUUID());
let who: Who = { id: owner },
  tell: (e: string, s: any) => void = () => {};
const level = () => ({ data: { currentLevel: who?.aal ?? "aal1", nextLevel: who?.aal ?? "aal1" }, error: null });
const lost = { data: null, error: { message: "Failed to fetch" } };
const file =
  (f: (...a: any[]) => Promise<any>) =>
  async (...a: any[]) =>
    net.down ? lost : f(who, ...a);
const db = {
  ...tables(async c => {
    if (net.down) return lost;
    net.sent.push(c);
    const r = await pg.exec(who, c);
    return net.loseReply && net.loseReply === c.t ? ((net.loseReply = ""), lost) : r;
  }),
  storage: {
    from: () => ({
      upload: file(async (w, p, b: Blob) =>
        net.uploads-- > 0 ? pg.storage.upload(w, p, new Uint8Array(await b.arrayBuffer())) : lost,
      ),
      download: file(async (w, p) => {
        const r = await pg.storage.download(w, p);
        return r.data ? { data: new Blob([r.data as Uint8Array<ArrayBuffer>]), error: null } : r;
      }),
      list: file(pg.storage.list),
      remove: file(pg.storage.remove),
    }),
  },
  auth: {
    onAuthStateChange: (f: any) => {
      tell = f;
    },
    mfa: {
      getAuthenticatorAssuranceLevel: async () => level(),
      listFactors: async () => ({
        data: {
          totp: (
            await pg.pg.query("select 1 from auth.mfa_factors where user_id = $1 and status = 'verified'", [who!.id])
          ).rows,
        },
        error: null,
      }),
    },
  },
};
export const local = new Map<string, string>();
// The app keeps retrying on a timer. That must not hold the finished test open.
const window = { setTimeout: (f: () => void, ms: number) => setTimeout(f, ms).unref() };
Object.assign(globalThis, {
  appDb: db,
  window,
  document: { addEventListener() {}, visibilityState: "visible" },
  addEventListener() {},
});
Object.defineProperty(globalThis, "localStorage", {
  configurable: true,
  value: new Proxy(
    {},
    {
      get: (_, k) =>
        k === "getItem"
          ? (x: string) => local.get(x) ?? null
          : k === "setItem"
            ? (x: string, v: string) => void local.set(x, v)
            : k === "removeItem"
              ? (x: string) => void local.delete(x)
              : undefined,
      ownKeys: () => [...local.keys()],
      getOwnPropertyDescriptor: () => ({ enumerable: true, configurable: true }),
    },
  ),
});
registerHooks({
  resolve: (name, context, next) =>
    /^\.\.?\/db\.ts$/.test(name)
      ? { url: "data:text/javascript,export const db = globalThis.appDb", shortCircuit: true }
      : next(name, context),
});

export const store = await import("../../src/store.ts");
/** Signs in as someone and reads their library. */
export async function signIn(w: Who) {
  tell("SIGNED_OUT", null);
  who = w;
  tell("SIGNED_IN", w && { user: { id: w.id } });
  await new Promise(r => setTimeout(r, 5));
  await store.reload();
}
export const rows = async (t: string, u = owner) =>
  (await pg.pg.query(`select * from public.${t} where user_id = $1`, [u])).rows as any[];
export const wipe = async () => {
  await pg.pg.exec(
    `delete from public.paths; delete from public.categories; delete from public.objectives; delete from storage.objects; delete from auth.mfa_factors;`,
  );
  pg.files.clear();
  local.clear();
  Object.assign(net, { down: false, loseReply: "", uploads: Infinity, sent: [] });
};

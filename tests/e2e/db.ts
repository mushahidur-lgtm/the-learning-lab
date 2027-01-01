// Takes the place of src/db.ts in the browser tests. Tables and files are the real SQL in Postgres; Supabase's sign-in is stood in for.
import { tables } from "../support/client.ts";

const KEY = "test-session",
  listeners: ((e: string, s: any) => void)[] = [];
const session = () =>
  JSON.parse(localStorage.getItem(KEY) ?? "null") as { id: string; email: string; aal: string } | null;
const wrap = (s: any) => s && { user: { id: s.id, email: s.email } };
const put = (s: any, event: string) => {
  if (s) localStorage.setItem(KEY, JSON.stringify(s));
  else localStorage.removeItem(KEY);
  listeners.forEach(f => f(event, wrap(s)));
};
const call = async (kind: string, body: unknown) => {
  try {
    return await (
      await fetch(`/__test/${kind}`, { method: "POST", body: JSON.stringify({ who: session(), ...(body as object) }) })
    ).json();
  } catch {
    return { data: null, error: { message: "Failed to fetch" } };
  }
};
const b64 = async (b: Blob) => {
  const u = new Uint8Array(await b.arrayBuffer());
  let s = "";
  for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192));
  return btoa(s);
};
const auth = (what: string, args = {}) => call("auth", { what, ...args });

export const linkFailed = /[#&?]error_code=/.test(location.hash + location.search);
export const db: any = {
  ...tables(c => call("sql", { call: c })),
  storage: {
    from: () => ({
      upload: async (path: string, body: Blob) => call("file", { op: "upload", args: [path], body: await b64(body) }),
      download: async (path: string) => {
        const r = await call("file", { op: "download", args: [path] });
        return r.error ? r : { data: new Blob([Uint8Array.from(atob(r.data), c => c.charCodeAt(0))]), error: null };
      },
      list: (dir: string, o: object) => call("file", { op: "list", args: [dir, o] }),
      remove: (paths: string[]) => call("file", { op: "remove", args: [paths] }),
    }),
  },
  auth: {
    onAuthStateChange: (f: any) => {
      listeners.push(f);
      if (location.hash.includes("type=recovery"))
        setTimeout(async () => {
          const r = await auth("link");
          history.replaceState(null, "", location.pathname);
          put(r.data, "SIGNED_IN");
          f("PASSWORD_RECOVERY", wrap(r.data));
        });
      else setTimeout(() => f("INITIAL_SESSION", wrap(session())));
    },
    signInWithPassword: async (p: object) => {
      const r = await auth("signIn", p);
      if (r.data) put(r.data, "SIGNED_IN");
      return r;
    },
    signOut: async (o: object) => {
      await auth("signOut", o);
      put(null, "SIGNED_OUT");
      return { error: null };
    },
    refreshSession: async () => ({}),
    resetPasswordForEmail: (email: string, o: object) => auth("forgot", { email, ...o }),
    updateUser: (u: object) => auth("update", u),
    mfa: {
      getAuthenticatorAssuranceLevel: async () => {
        const r = await auth("factors");
        return r.error
          ? r
          : { data: { currentLevel: session()!.aal, nextLevel: r.data.totp.length ? "aal2" : "aal1" }, error: null };
      },
      listFactors: () => auth("factors"),
      enroll: (o: object) => auth("enroll", o),
      unenroll: (o: object) => auth("unenroll", o),
      challengeAndVerify: async (o: object) => {
        const r = await auth("verify", o);
        if (!r.error) put({ ...session(), aal: "aal2" }, "MFA_CHALLENGE_VERIFIED");
        return r;
      },
    },
  },
};

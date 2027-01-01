import { useEffect, useState, type ReactNode } from "react";
import { db, linkFailed } from "./db.ts";
import { proceed, recovered, useData, useStore } from "./store.ts";
import { Confirm, Field, submit, useAction } from "./forms.tsx";
import { useTitle } from "./App.tsx";
import { PipAtHome, usePip } from "./Mascot.tsx";
import { Brand } from "./Sidebar.tsx";

type AuthError = { code?: string; status?: number; message: string };
/** Sign-in errors in plain words. */
export const why = (e: AuthError) =>
  new Error(
    (
      {
        invalid_credentials: "That email and password don't match.",
        email_not_confirmed: "This email isn't confirmed yet. Confirm it in your Supabase dashboard.",
        mfa_verification_failed: "That code isn't right. Codes change every 30 seconds, so use the one showing now.",
        mfa_challenge_expired: "That took too long. Enter the code showing now.",
        weak_password: "That password is too weak. Use a longer one.",
        same_password: "That is your current password. Choose a different one.",
        insufficient_aal: "Sign in again with the code from your authenticator app first.",
      } as Record<string, string>
    )[e.code ?? ""] ??
      (e.status === 429
        ? "Too many tries. Wait a minute, then try again."
        : "Could not reach the sign-in service. Check your connection, then try again."),
  );

/** `scene`: Pip's library beside the form. Only on sign-in itself, never where a password is changed. */
export const Gate = ({ title, children, scene }: { title: string; children: ReactNode; scene?: boolean }) => {
  useTitle(title);
  const pip = usePip();
  const form = (
    <main className="signin" id="main">
      <p className="brand">
        <Brand />
      </p>
      <h1>{title}</h1>
      {children}
    </main>
  );
  return scene && pip !== "hidden" ? (
    <div className="welcome">
      {form}
      <PipAtHome />
    </div>
  ) : (
    form
  );
};
const Leave = () => (
  <button type="button" className="btn two" onClick={() => db.auth.signOut({ scope: "local" })}>
    Sign out
  </button>
);
const Code = ({ value, onChange }: { value: string; onChange: (v: string) => void }) => (
  <Field
    label="6-digit code"
    value={value}
    onChange={v => onChange(v.replace(/\D/g, ""))}
    autoComplete="one-time-code"
    inputMode="numeric"
    maxLength={6}
    required
  />
);

/** Asks for a link by email. The answer is the same whether or not the address has an account. */
export function Forgot({ email: first, onBack }: { email: string; onBack: () => void }) {
  const [email, setEmail] = useState(first),
    [sent, setSent] = useState(false),
    act = useAction();
  return (
    <Gate title="Reset your password">
      {sent ? (
        <p role="status">
          If that address has an account, a link is on its way. Open it in this browser to choose a new password. If
          nothing arrives, check your spam folder, then wait an hour and try again.
        </p>
      ) : (
        <form
          className="form"
          onSubmit={submit(() =>
            act.run(async () => {
              const { error } = await db.auth.resetPasswordForEmail(email.trim(), {
                redirectTo: location.origin + import.meta.env.BASE_URL,
              });
              if (error && !error.status) throw why(error); // no answer at all. Anything else would tell which addresses have an account
              setSent(true);
            }),
          )}
        >
          <Field label="Email" type="email" autoComplete="username" value={email} onChange={setEmail} required />
          {act.error}
          <button className="btn" disabled={act.busy}>
            {act.busy ? "Sending" : "Email me a link"}
          </button>
        </form>
      )}
      <p>
        <button type="button" className="btn two" onClick={onBack}>
          Back to sign in
        </button>
      </p>
    </Gate>
  );
}
export const LinkFailed = () =>
  linkFailed ? (
    <p className="error" role="alert">
      That link has expired or was already used. Ask for a new one.
    </p>
  ) : null;

/** What a sign-in still needs before the library opens: the code, a new password, or both. */
export function NextStep() {
  const { step } = useStore();
  return step === "code" ? <EnterCode /> : <NewPassword />;
}
function EnterCode() {
  const [code, setCode] = useState(""),
    act = useAction();
  return (
    <Gate title="Enter your code">
      <p className="soft">Open your authenticator app and type the code it shows for The Learning Lab.</p>
      <form
        className="form"
        onSubmit={submit(() =>
          act.run(async () => {
            const list = await db.auth.mfa.listFactors();
            if (list.error) throw why(list.error);
            // Any of the owner's apps will do, and only one of them knows this code
            let failed: AuthError | null = null;
            for (const f of list.data.totp) {
              failed = (await db.auth.mfa.challengeAndVerify({ factorId: f.id, code })).error;
              if (!failed) break;
            }
            if (failed) {
              setCode("");
              throw why(failed);
            }
            await proceed();
          }),
        )}
      >
        <Code value={code} onChange={setCode} />
        {act.error}
        <div className="buttons">
          <button className="btn" disabled={act.busy || code.length < 6}>
            {act.busy ? "Checking" : "Continue"}
          </button>
          <Leave />
        </div>
      </form>
    </Gate>
  );
}
function PasswordForm({ label, onDone }: { label: string; onDone: () => unknown }) {
  const [password, setPassword] = useState(""),
    act = useAction();
  return (
    <form
      className="form"
      onSubmit={submit(async () => {
        if (
          await act.run(async () => {
            const { error } = await db.auth.updateUser({ password });
            if (error)
              throw error.code === "reauthentication_needed"
                ? new Error("Sign out, choose Forgot your password, and use the link you get.")
                : why(error);
          })
        ) {
          setPassword("");
          onDone();
        }
      })}
    >
      <Field
        label="New password"
        type="password"
        autoComplete="new-password"
        minLength={12}
        value={password}
        onChange={setPassword}
        required
        hint="At least 12 characters"
      />
      {act.error}
      <button className="btn" disabled={act.busy}>
        {act.busy ? "Saving" : label}
      </button>
    </form>
  );
}
const NewPassword = () => (
  <Gate title="Choose a new password">
    <PasswordForm label="Save password" onDone={recovered} />
    <p>
      <Leave />
    </p>
  </Gate>
);

type Factor = { id: string; name: string };
/** Settings: password and authenticator apps. */
export function SecuritySection() {
  const { upgraded } = useData(),
    act = useAction(),
    [apps, setApps] = useState<Factor[]>(),
    [adding, setAdding] = useState<{ id: string; qr: string; secret: string }>(),
    [code, setCode] = useState(""),
    [changing, setChanging] = useState(false),
    [said, say] = useState("");
  const read = async () => {
    const { data, error } = await db.auth.mfa.listFactors();
    if (error) throw why(error);
    setApps(data.totp.map(f => ({ id: f.id, name: f.friendly_name || "Authenticator app" })));
    return data.all;
  };
  useEffect(() => {
    if (upgraded) read().catch(() => {});
  }, [upgraded]);
  const start = () =>
    act.run(async () => {
      say("");
      // One that was begun and never confirmed would block a new one with its name
      for (const f of (await read()).filter(f => f.factor_type === "totp" && f.status === "unverified"))
        await db.auth.mfa.unenroll({ factorId: f.id });
      const { data, error } = await db.auth.mfa.enroll({
        factorType: "totp",
        issuer: "The Learning Lab",
        friendlyName: `Added ${new Date().toLocaleString()}`,
      });
      if (error) throw why(error);
      setAdding({ id: data.id, qr: data.totp.qr_code, secret: data.totp.secret });
    });
  const confirm = () =>
    act.run(async () => {
      const { error } = await db.auth.mfa.challengeAndVerify({ factorId: adding!.id, code });
      if (error) {
        setCode("");
        throw why(error);
      }
      setAdding(undefined);
      setCode("");
      await read();
      say("Two-step sign-in is on. Add a second app on another device too, so losing one doesn't lock you out.");
    });
  const remove = (f: Factor) =>
    act.run(async () => {
      const { error } = await db.auth.mfa.unenroll({ factorId: f.id });
      if (error) throw why(error);
      await db.auth.refreshSession();
      await read();
      say(`${f.name} was removed.`);
    });
  return (
    <section aria-labelledby="security">
      <header className="group">
        <h2 id="security">Password and two-step sign-in</h2>
      </header>
      {changing ? (
        <PasswordForm
          label="Change password"
          onDone={() => {
            setChanging(false);
            say("Your password was changed.");
          }}
        />
      ) : (
        <p>
          <button
            className="btn two"
            onClick={() => {
              say("");
              setChanging(true);
            }}
          >
            Change password
          </button>
        </p>
      )}
      {!upgraded ? (
        <p className="soft">Two-step sign-in needs the database update described in the README.</p>
      ) : (
        <>
          <p>
            {apps?.length
              ? "Signing in also asks for a code from one of these apps."
              : "Optional. With it on, signing in also asks for a code from an authenticator app on your phone."}
          </p>
          {!!apps?.length && (
            <ul className="lines panel">
              {apps.map(f => (
                <li key={f.id} className="line">
                  <b>{f.name}</b>
                  <Confirm
                    label="Remove"
                    yes="Remove"
                    sure={
                      apps.length === 1
                        ? "Turn two-step sign-in off? A password alone will be enough."
                        : `Remove ${f.name}?`
                    }
                    disabled={act.busy}
                    onYes={() => remove(f)}
                  />
                </li>
              ))}
            </ul>
          )}
          {adding ? (
            <form className="form panel box" onSubmit={submit(confirm)}>
              <p>Scan this with your authenticator app, then type the code it shows.</p>
              <img
                className="qr"
                src={adding.qr}
                width="180"
                height="180"
                alt="Code to scan with an authenticator app"
              />
              <p className="soft">
                Can't scan it? Type this key into the app: <code className="key">{adding.secret}</code>
              </p>
              <Code value={code} onChange={setCode} />
              <div className="buttons">
                <button className="btn" disabled={act.busy || code.length < 6}>
                  Turn on
                </button>
                <button
                  type="button"
                  className="btn two"
                  onClick={() => {
                    setAdding(undefined);
                    setCode("");
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <p>
              <button className="btn two" disabled={act.busy} onClick={start}>
                {apps?.length ? "Add another app" : "Set up two-step sign-in"}
              </button>
            </p>
          )}
        </>
      )}
      {act.error}
      {said && <p role="status">{said}</p>}
    </section>
  );
}

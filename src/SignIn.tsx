import { useState } from "react";
import { db } from "./db.ts";
import { Field, submit, useAction } from "./forms.tsx";
import { Forgot, Gate, LinkFailed, why } from "./Security.tsx";

export function SignIn() {
  const [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [forgot, setForgot] = useState(false),
    act = useAction();
  if (forgot) return <Forgot email={email} onBack={() => setForgot(false)} />;
  return (
    <Gate title="Sign in">
      <p className="soft">Your courses and progress are private to your account.</p>
      <LinkFailed />
      <form
        className="form"
        onSubmit={submit(() =>
          act.run(async () => {
            const { error } = await db.auth.signInWithPassword({ email: email.trim(), password });
            if (error) throw why(error);
          }),
        )}
      >
        <Field label="Email" type="email" autoComplete="username" value={email} onChange={setEmail} required />
        <Field
          label="Password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={setPassword}
          required
        />
        {act.error}
        <div className="buttons">
          <button className="btn" disabled={act.busy}>
            {act.busy ? "Signing in" : "Sign in"}
          </button>
          <button type="button" className="btn two" onClick={() => setForgot(true)}>
            Forgot your password?
          </button>
        </div>
      </form>
    </Gate>
  );
}

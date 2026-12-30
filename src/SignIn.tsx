import { useState } from "react";
import { db } from "./db.ts";
import { Field, submit, useAction } from "./forms.tsx";
import { useTitle } from "./App.tsx";
import { Brand } from "./Sidebar.tsx";

export function SignIn() {
  useTitle("Sign in");
  const [email, setEmail] = useState(""), [password, setPassword] = useState(""), act = useAction();
  return (
    <main className="signin" id="main">
      <p className="brand"><Brand /></p>
      <h1>Sign in</h1>
      <p className="soft">Your courses, notes and progress are private to your account.</p>
      <form className="form" onSubmit={submit(() => act.run(async () => {
        const { error } = await db.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw new Error(error.code === "invalid_credentials" ? "That email and password don't match." : error.code === "email_not_confirmed" ? "This email isn't confirmed yet. Confirm it in your Supabase dashboard." : error.status === 429 ? "Too many tries. Wait a minute, then try again." : "Could not reach the sign-in service. Check your connection, then try again.");
      }))}>
        <Field label="Email" type="email" autoComplete="username" value={email} onChange={setEmail} required />
        <Field label="Password" type="password" autoComplete="current-password" value={password} onChange={setPassword} required />
        {act.error}
        <button className="btn" disabled={act.busy}>{act.busy ? "Signing in" : "Sign in"}</button>
      </form>
    </main>
  );
}

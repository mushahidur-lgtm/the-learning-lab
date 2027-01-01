/** Whether this sign-in still needs a code from the authenticator app. */
import { db } from "../db.ts";

/** Whether the account has an authenticator app that this sign-in hasn't used yet. */
export async function needsCode() {
  const { data, error } = await db.auth.mfa.getAuthenticatorAssuranceLevel();
  if (error) throw error;
  return data.nextLevel === "aal2" && data.currentLevel !== "aal2";
}
/** The same, asked of the server. */
export async function lockedOut() {
  const [level, list] = await Promise.all([db.auth.mfa.getAuthenticatorAssuranceLevel(), db.auth.mfa.listFactors()]);
  if (level.error ?? list.error) throw level.error ?? list.error;
  return level.data!.currentLevel !== "aal2" && list.data!.totp.length > 0;
}

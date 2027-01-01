# Supabase and GitHub settings

31 December 2026. Go through it now, and then twice a year. Nothing here was changed. **Seen** means read today from the project's public settings or from Supabase's advisor. Everything else has to be looked up in the dashboard by you. Sign-up, anonymous sign-in, confirmed email, the bucket, the migrations and `main` were looked at again on 1 January 2027 and hadn't changed. See the [Supabase review](production-readiness/02-supabase-security-review.md).

Open the [dashboard](https://supabase.com/dashboard/project/cnbrfkkputdyswryxntf), then **Authentication** in the left menu.

## Sign-in

| Setting | Where | Should be | Today | Plan |
|---|---|---|---|---|
| Allow new users to sign up | Sign In / Providers | Off | **Seen:** off | Any |
| Anonymous sign-ins | Sign In / Providers | Off | **Seen:** off | Any |
| Confirm email | Sign In / Providers, Email | On | **Seen:** on | Any |
| Other providers | Sign In / Providers | Off | **Seen:** email only | Any |
| Minimum password length | Sign In / Providers, Email | 12, as in the app | Not verified | Any |
| Prevent use of leaked passwords | Sign In / Providers, Email | On, if you ever have Pro | **Seen:** off | **Pro** |
| Site URL | URL Configuration | `https://mushahidur-lgtm.github.io/the-learning-lab/` | **Seen:** `http://localhost:3000` | Any |
| Redirect URLs | URL Configuration | That address and nothing else | **Seen:** it is accepted. Others not verified | Any |
| Authenticator app (TOTP) | Multi-Factor | On | Not verified | Any |
| Access token expiry | Sessions | 3600 seconds, the default | Not verified | Any |
| Time-box, inactivity timeout, single session | Sessions | Leave off | Not verified | **Pro** |
| Email rate limit | Rate Limits | Default | Not verified | Any, but needs your own mail server to change |

## The ones worth your time

### Site URL
**Why:** Supabase falls back to it when a link names no allowed address. Today that is a page on your own computer.
**Do:** URL Configuration, Site URL, enter the address above, Save.
**Check:** use "Forgot your password?" on the site and open the link in the email. It must show "Choose a new password".
**What you notice:** nothing else.

### Minimum password length
**Why:** the app asks for 12 characters, but only the server can insist.
**Do:** Sign In / Providers, Email, Minimum password length 12, Save.
**Check:** open the setting again. Your present password goes on working.

### Leaked passwords
**Why:** Supabase compares a new password with lists of stolen ones. Its documentation says this needs the Pro plan.
**Without it:** use a password from a password manager that you use nowhere else, and two-step sign-in. For one owner that covers the same risk.
**With it:** Sign In / Providers, Email, turn it on. **Check:** the security advisor stops listing it. **What you notice:** a known password is refused when you choose one.

### Two-step sign-in
Turn it on in the app: Settings, Password and two-step sign-in. Add a second authenticator app before you rely on it. If you lose every app, only the dashboard helps: Authentication, Users, your account, remove the factor. **Check:** sign out and in again. The code must be asked for.

### Emails
The built-in mail service sends only to members of your Supabase organisation, and only a few an hour. For one owner who is a member that is enough. Send yourself one password email to be sure it arrives.

## Everything else in Supabase

| Item | Why it matters | Where | Correct | How to check | Can it be automated? |
|---|---|---|---|---|---|
| Users | An account you don't know is a warning | Authentication, Users | Only accounts you made | Look at the list and last sign-in | No |
| Row security | The only thing between the public key and your data | Database, Policies | On for every table | Security advisor, and `schema.test.ts` for the migrations | Yes. **Seen** |
| New tables | A table made in the dashboard is open until row security is on | Table Editor | Make tables with a migration only | Security advisor | Yes |
| File bucket | Private, 20 MB, known types only | Storage, Files, `courses` | Not public | Look at the bucket's settings | Yes. **Private and 20 MB seen. Types not limited yet** |
| Migrations | The repo must match what is live | Database, Migrations | Same names as in `supabase/migrations` | Compare | Yes. **Both match. The file type one waits** |
| Advisors | Supabase's own warnings | Advisors, Security and Performance | Nothing but leaked passwords and unused indexes | Look | Yes. **Security seen** |
| API keys | The secret key passes every rule | Project Settings, API Keys | Only the publishable key is used anywhere | Search the repo for `sb_secret` and `service_role` | Yes. GitHub's secret scanning is on |
| Pausing | A paused project means the site doesn't work | Emails from Supabase | Study or open the dashboard each week | You get an email about a week before | No |
| Organisation access | A member can see everything | Organisation, Team | Only you, with two-step sign-in on your Supabase account | Look | No |

## On GitHub

| Item | Where | Correct | Today |
|---|---|---|---|
| Two-step sign-in on your account | Your settings, Password and authentication | On | Not verified |
| Protect `main` | Settings, Rules | Require `checks` and `browsers` to pass | Not protected |
| Dependabot security updates | Settings, Advanced Security | On | Off |

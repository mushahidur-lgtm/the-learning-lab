# Supabase sign-in settings

31 December 2026. Nothing here was changed. **Seen** means read today from the project's public settings or from Supabase's advisor. Everything else has to be looked up in the dashboard by you.

Open the [dashboard](https://supabase.com/dashboard/project/cnbrfkkputdyswryxntf), then **Authentication** in the left menu.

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

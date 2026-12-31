# Dashboard checklist

Go through it now, and then twice a year. The sign-in settings are explained in [their own guide](supabase-auth-settings.md).

| Item | Why it matters | Where | Correct | How to check | Can it be automated? |
|---|---|---|---|---|---|
| Sign-up closed | Nobody else gets an account | Authentication, Sign In / Providers | Off | The public settings say `disable_signup: true` | Yes. **Seen 31 December** |
| Site URL | Fallback for links in emails | Authentication, URL Configuration | The site's address | Open a password email | No. **Still localhost** |
| Redirect URLs | Where a password link may lead | Same page | Only the site's address | Look at the list | No. **The site's address works** |
| Password length | The server has to insist too | Authentication, Sign In / Providers, Email | 12 | Look | No |
| Leaked passwords | Refuses known stolen ones | Same page | On, with the Pro plan | Security advisor | Yes. **Off** |
| Users | An account you don't know is a warning | Authentication, Users | Only accounts you made | Look at the list and last sign-in | No |
| Row security | The only thing between the public key and your data | Database, Policies | On for every table | Security advisor, and `schema.test.ts` for the migrations | Yes. **Seen** |
| New tables | A table made in the dashboard is open until row security is on | Table Editor | Make tables with a migration only | Security advisor | Yes |
| File bucket | Private, 20 MB, known types only | Storage, Files, `courses` | Not public | Look at the bucket's settings | Yes. **Private and 20 MB seen. Types not limited yet** |
| Migrations | The repo must match what is live | Database, Migrations | Same names as in `supabase/migrations` | Compare | Yes. **Both match. The file type one waits** |
| Advisors | Supabase's own warnings | Advisors, Security and Performance | Nothing but leaked passwords and unused indexes | Look | Yes. **Security seen** |
| API keys | The secret key passes every rule | Project Settings, API Keys | Only the publishable key is used anywhere | Search the repo for `sb_secret` and `service_role` | Yes. GitHub's secret scanning is on |
| Pausing | A paused project means the site doesn't work | Emails from Supabase | Study or open the dashboard each week | You get an email about a week before | No |
| Organisation access | A member can see everything | Organisation, Team | Only you, with two-step sign-in on your Supabase account | Look | No |

On GitHub, for the same repository:

| Item | Where | Correct | Today |
|---|---|---|---|
| Two-step sign-in on your account | Your settings, Password and authentication | On | Not verified |
| Protect `main` | Settings, Rules | Require `checks` and `browsers` to pass | Not protected |
| Dependabot security updates | Settings, Advanced Security | On | Off |

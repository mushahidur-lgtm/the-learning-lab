# Four-week trial plan

31 December 2026. A proposal, not started. It covers what automated tests can't show: real devices, real emails, a real recovery, and whether the site helps you study.

**In one sentence:** the owner studies with the site for four weeks, does one short check each week, and decides at the end what to keep, change or drop.

| | |
|---|---|
| Who | The owner. Optional: one person who knows one of the exams |
| Time | Normal study, plus about 30 minutes of checks a week |
| Cost | None. Everything fits the free plans |
| Data | The owner's own. Nothing is measured beyond what the site already keeps |

## Before you start

- [ ] Download a backup with a password, and keep both in different places.
- [ ] In Supabase, set the Site URL and the password length. The steps are in [Supabase sign-in settings](../production-readiness/supabase-auth-settings.md).
- [ ] Choose one certification and write down the exam date, if there is one.

## Week by week

| Week | Check | It passes when |
|---|---|---|
| 1. Safe | Ask for a password email and use it. Set up two-step sign-in with two apps. Sign out on all devices | The email arrives, both apps work, and the phone has to sign in again within about an hour |
| 2. Phone | Study on a real phone, once without a connection. Finish a different lesson on each of two devices | Nothing is lost, and both lessons are done |
| 3. Recovery | Do the [recovery exercise](../production-readiness/03-backup-and-disaster-recovery.md#recovery-exercise) in a new, separate project | Counts match, and a lesson and Practice open |
| 4. Content | Compare the [statements to check first](../review/STATEMENTS-TO-CHECK.md) for your certification with the official guide. Try one lesson with a screen reader | Every statement has a result and a date |

**Stop at once if** a finished lesson disappears, a page shows something that isn't yours, or a restore changes existing data. Download a backup and don't import anything until the cause is known.

## What to look at in the end

| Question | Where to look | Then |
|---|---|---|
| Did you study on the days you planned? | Study sessions on the Revision page. It shows the last 14 study days, so look in week 2 and week 4 | If not, ask what got in the way before adding features |
| Do lessons stay in your memory? | Keep a tally of **Knew it** and **Need more work**. The site keeps only the last rating of each lesson | If you often need more work, use shorter gaps |
| Are weak topics right? | Needs more work, against your own feeling | If not, look at the rule of 4 answers and 70% |
| Did you miss practice in other courses? | Your own impression | If so, choose one course to write questions for |
| What did you never open? | Paths, objectives, Udemy links | Leave it alone, or remove it later |

These are one person's impressions. They don't show that the site works for others, or that it raises exam results.

## Decision after week four

- [ ] Go on as it is.
- [ ] Go on, with the changes listed here: ______________________________________________
- [ ] Move to an address of its own, the largest security point still open.

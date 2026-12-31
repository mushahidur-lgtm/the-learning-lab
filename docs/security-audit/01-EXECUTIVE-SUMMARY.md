# Security audit: executive summary

| Item | Detail |
|---|---|
| Project | The Learning Lab, a private study library for one owner |
| Live site | https://mushahidur-lgtm.github.io/the-learning-lab/ |
| Version | Commit `854ed18`, published on 31 December 2026 |
| Method | AI-assisted reviews by Claude Code on 30 and 31 December 2026: reading the code, automated tests, and a read-only look at the live project |
| Status | One High finding, fixed and checked on the live site. One Medium finding open |

**This brings together the reviews that were already done. It isn't a new or independent audit**, and no outside expert has looked at the site. The sources are the [baseline](../production-readiness/00-baseline-assessment.md), the [hardening report](../production-readiness/01-security-hardening.md) and the [security review](../reviews/SECURITY-REVIEW.md).

## 1. Summary

The base is sound. Each table and file is open to its owner only, sign-up is closed, and a course's own page runs in a closed frame. The most serious hole, another website reading the sign-in through `frame.html`, was closed on the day it was found, and the attack no longer works on the live site.

What remains is mostly about where the site lives, not about its code.

**Overall risk: low to moderate**, because two other sites share its address.

## 2. Findings by severity

| Severity | Found | Fixed | Open or accepted |
|---|---|---|---|
| High | 1 | 1 | 0 |
| Medium | 4 | 3 | 1: the shared address |
| Low | 12 | 7 | 5 |

The Low findings that remain: leaked password protection (11), file types in the live store (12), files left by a closed import (14), new dashboard tables (16) and the site inside another page (17). Finding 13 counts as fixed: a backup can have a password.

## 3. The most important points

1. **SL-02, shared address.** `arsenal-hub` and `carry-you` live under the same address. A fault in one could reach this site's sign-in. Only an address of its own solves it.
2. **Two-step sign-in is off until you turn it on**, and has no recovery codes. Add two apps.
3. **A backup without a password can be read by anyone who has the file.**

## 4. Tests performed

- The frame attack from another website, in Chromium and WebKit, on a copy and on the live site. The copy also in Firefox.
- A hostile course page that tries about 20 ways out, in three engines.
- The project's own database rules, with two users, an anonymous visitor, and two-step sign-in on and off.
- Damaged, foreign and hostile packages and backups.
- A search of all files and the history for secret keys. `npm audit`. Supabase's security advisor.

## 5. Not performed

- A test by an outside expert.
- Attacks on the live database or on Supabase's sign-in service.
- Special code scanners, such as Semgrep, CodeQL or Trivy.
- Real phones, and the Supabase and GitHub accounts themselves.

## 6. Recommendations, in order

1. Give the site an address of its own.
2. Turn on two-step sign-in for your GitHub and Supabase accounts, then for the site.
3. Set the password length to 12 and the Site URL in Supabase.
4. Require the checks on `main`, and turn on Dependabot.
5. Decide about the file type limit.

The full order is in the [remediation report](03-REMEDIATION-REPORT.md).

## 7. Privacy in brief

The site stores your email address, study records and notes, in one Supabase project. There are no analytics and no advertising. Lessons can load pictures from other sites, which then see that the picture was loaded. The repository is public and holds course texts, but no study records.

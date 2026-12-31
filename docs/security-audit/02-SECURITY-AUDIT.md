# Security audit

31 December 2026, commit `854ed18`. It joins the reviews of 30 and 31 December 2026. Read the [summary](01-EXECUTIVE-SUMMARY.md) first. "Proven" means tried or queried. "Read" means seen in the code only.

## 1. What is protected, and from whom

| Worth protecting | Threat |
|---|---|
| The sign-in, kept in the browser | A hostile website, a hostile course page, another site at the same address |
| Notes, progress and library | Someone else's account, a stolen password, a lost database |
| The published site | A bad change or package that reaches `main` |

## 2. Architecture

```mermaid
flowchart LR
  G[GitHub: code and checks] --> P[GitHub Pages: static files]
  P --> B[Browser: the app]
  B --> F[Closed frame: a course's own page]
  B --> S[Supabase: sign-in, database, files]
```

In words: GitHub checks and publishes static files. The app runs in the browser and talks straight to Supabase. A course's own page runs in a frame inside the app and can only send it messages. There is no server of our own, so the database's rules are the real boundary. The key in the site is public by design.

| Border | Control |
|---|---|
| Visitor to database | No rights for anonymous visitors on any table or function |
| Account to account | Owner rule on all 14 tables and on file paths. References include the owner |
| Password only to full access | A restrictive rule on tables and files asks for the second step when it is on |
| Course page to app | Sandbox without the site's own identity, a policy that blocks loading, checked messages |
| Other website to frame | The frame does nothing outside the sandbox |
| Package or backup to library | Names, types, sizes and records are checked. What can't be used is left out and named |
| Change to live site | Types, unit tests and browser tests must pass. The publishing job installs no packages |

## 3. OWASP Top 10:2025

| Category | Result | Findings |
|---|---|---|
| A01 Broken Access Control | Owner rules tested with two users. No gap found | SL-16 |
| A02 Security Misconfiguration | Shared address, no headers from the host, some dashboard settings unseen | SL-02, SL-12, SL-17 |
| A03 Software Supply Chain Failures | Locked versions, 8 runtime packages, no known vulnerability on 31 December 2026. `main` isn't protected | SL-05, SL-06 |
| A04 Cryptographic Failures | HTTPS. Backup lock with the browser's own AES-GCM and PBKDF2 | SL-13 |
| A05 Injection | HTML in lessons is ignored. Course pages run only in the frame. Database calls go through Supabase's library | SL-01, SL-03 |
| A06 Insecure Design | Conflicts between devices are kept, not overwritten | SL-04, SL-07 |
| A07 Authentication Failures | Closed sign-up, optional second step, one answer for every address | SL-08, SL-11 |
| A08 Software or Data Integrity Failures | Checksums in backups, all-or-nothing imports, checks before publishing | SL-05, SL-14 |
| A09 Security Logging and Alerting Failures | None of our own. Supabase keeps its logs. You wouldn't be told of a strange sign-in | Not numbered, accepted |
| A10 Mishandling of Exceptional Conditions | Lost connections, half uploads and lost replies are tested | SL-14 |

This is a reading aid, not a certificate. The site wasn't measured against the full ASVS standard.

## 4. Browser security

| Control | State |
|---|---|
| Content policy of the site | Own scripts and styles, connections to this Supabase project only, no plugins or form targets. Pictures from any `https` address |
| Content policy of the frame | Nothing from outside. Inline code only |
| Messages | Accepted from the frame only. Type, form and size are checked in `src/practice.ts` |
| Frames of other sites | GitHub Pages can't send the header that forbids showing the site inside another page |
| Stored in the browser | Sign-in, unsent changes, drafts, appearance and menu. Other sites at the same address could reach these |

**A limit that remains:** browsers can't fully stop WebRTC and connection hints in a course page. A hostile course could send out its own practice results that way. It sees nothing else. Import only courses you trust.

## 5. Findings

SL-01 to SL-17 are findings 1 to 17 of the [baseline](../production-readiness/00-baseline-assessment.md), where the details are.

| ID | Finding | Severity | Evidence | Status |
|---|---|---|---|---|
| SL-01 | Another website could run code on the site's address and read the sign-in | High | Proven | **Fixed**, checked live |
| SL-02 | Two other sites share the address and the browser storage | Medium | Proven | **Open** |
| SL-03 | File names in packages and backups weren't all checked | Low | Proven up to the request | **Fixed** |
| SL-04 | An old offline note replaced a newer one | Medium | Proven | **Fixed** |
| SL-05 | Browser tests didn't stop a bad publish | Medium | Read | **Fixed** |
| SL-06 | The publishing job ran install scripts with publishing rights | Low | Read | **Fixed** |
| SL-07 | Text typed while the library was loading could be lost | Medium | Proven | **Fixed** |
| SL-08 | A password request could show whether an address has an account | Low | Read | **Fixed in the app** |
| SL-09 | Development used the live database, with no way to swap the key | Low | Read | **Fixed** |
| SL-10 | Migration names differed from the live history | Low | Proven | **Fixed** |
| SL-11 | Leaked password protection is off | Low | Proven | **Open**, needs the Pro plan |
| SL-12 | The file store accepts any type | Low | Proven | **Ready, not run** |
| SL-13 | Backups weren't encrypted | Low | Read | **Fixed**, optional password |
| SL-14 | Closing the page during an import leaves unused files | Low | Read | **Accepted** |
| SL-15 | Tests had no type checks | Low | Proven | **Fixed** |
| SL-16 | A table made in the dashboard starts open | Low | Proven | **Accepted**, on the checklist |
| SL-17 | Any website can show the app inside its own page | Low | Read | **Accepted**, the host can't prevent it |

## 6. Data and privacy

| Data | Where it goes |
|---|---|
| Email and password | Supabase's sign-in service |
| Courses, notes, progress | Supabase, only the owner's account |
| Backup | The owner's computer. The password never leaves the browser |
| Visits | GitHub and Supabase see normal connection data, such as the IP address. The site has no analytics |

To take everything with you, download a backup. To delete everything, delete the account and its files in Supabase. The app has no button for that.

## 7. Limits of this audit

- The writer of the code and the reviewer were the same AI assistant. The first review missed SL-01.
- Tests stand in for the hosted sign-in, email and file store.
- Settings of the GitHub and Supabase accounts weren't visible.
- It describes one day. Repeat it after changes to sign-in, the frame, the database rules or publishing.

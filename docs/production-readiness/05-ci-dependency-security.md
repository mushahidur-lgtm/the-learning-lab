# 5. Packages and GitHub security

1 January 2027. GitHub's settings were read, not changed.

## Result

The build was already in good order: few rights, no secrets, and nothing is published before every check passes. Two small things were added. Three settings wait for you.

## What was looked at

| Subject | Found | Status |
|---|---|---|
| Known vulnerabilities | `npm audit`: none | PASS |
| Where packages come from | All from npm's registry. 279 have a verified signature | PASS |
| Locked versions | `npm ci` installs exactly what the lock file says | PASS |
| Rights of the workflow | Read only. Just `publish` may publish, and it installs no packages | PASS |
| The default for new workflows | Read only, and Actions can't approve pull requests | PASS |
| Publishing | Needs `checks` and `browsers`. Only from `main`, also in the settings of the `github-pages` environment | PASS |
| Secrets in Actions | None exist, and none are needed | PASS |
| Secrets in the repository | Nothing in the files or in all 77 commits: no Supabase secret key, GitHub or Anthropic token, AWS key, private key or database address with a password. PDFs and the lock file weren't searched | PASS |
| The published site | Holds the publishable key only, which is meant to be public. Row security decides what it can reach | PASS |
| GitHub's secret scanning | On, also for pushes. No alerts | PASS |
| Third-party actions | None. All five come from GitHub itself, by major version | PASS |
| Recordings of failed browser tests | Made-up data only, kept for 7 days | PASS |
| `main` protected | No | REQUIRES OWNER APPROVAL |
| Dependabot alerts and security updates | Off | REQUIRES OWNER APPROVAL |
| Two-step sign-in on your GitHub account | Can't be seen from here | NOT VERIFIED |

## Added

| Change | Why |
|---|---|
| `.github/dependabot.yml` | Once a month, pull requests for new package and action versions. Small ones come together. The library that talks to the database comes by itself, because it deserves a closer look. Nothing is merged by itself. It starts working once it is on `main` |
| `npm audit` for pull requests | It ran on Mondays only. Now a pull request with a seriously vulnerable package fails. It doesn't run when publishing, so that a fault reported overnight can't hold up an urgent repair |
| The course check | See [Tests and publishing](../testing/TESTS-AND-PUBLISHING.md#what-the-course-check-finds). It is a step of `checks`, which `publish` already needs |

## Left alone, on purpose

- **Actions by exact commit.** That protects against a stolen third-party action. Here all are GitHub's own. If you ever add someone else's, pin that one.
- **More scanners.** For one owner and no server of its own, the present checks are in proportion.

## Findings

| Level | Finding | What to do |
|---|---|---|
| Medium | `main` isn't protected. Anyone with your GitHub sign-in can push to it directly. It still can't publish when a test fails | You, below |
| Low | Dependabot doesn't warn about faults in packages between Mondays | You, below |
| Informational | Every commit carries the author's email address, and the repository is public | If you mind, GitHub can hide it for new commits: your settings, Emails, "Keep my email addresses private" |

## For you, on GitHub

1. **Protect `main`:** Settings, Rules, Rulesets, New branch ruleset. Target the default branch. Tick "Require a pull request before merging" with 0 approvals, and "Require status checks to pass" with `checks` and `browsers`. Tick "Block force pushes". Then set it to Active. **Effect:** every change goes through a pull request, as it has done lately.
2. **Dependabot:** Settings, Advanced Security. Turn on Dependabot alerts and Dependabot security updates.
3. **Your account:** two-step sign-in, under Password and authentication.

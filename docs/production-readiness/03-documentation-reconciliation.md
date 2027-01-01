# 3. Documents compared with the project

1 January 2027. Compared with the code, the courses, GitHub and the live database on this date.

## Corrected

| Document | Was | Is now |
|---|---|---|
| `PRODUCT.md` | CCAO-F is the one interactive course | CCAO-F and CCDV-F, with their numbers |
| `README.md` | Practice described for CCAO-F only. The course check needed a folder | Both courses. `npm run course:check` checks everything, and GitHub runs it before publishing |
| `CHANGELOG.md` | The owl design was the next release. CCDV-F's practice was missing | The owl design has its date. CCDV-F has an entry. The course check stands under "Not published yet" |
| `docs/reviews/KNOWN-ISSUES.md` | Only CCAO-F has practice answers | Both. Added: the courses without practice, backups without a password, and a look at the list of accounts |
| `docs/testing/TESTS-AND-PUBLISHING.md` | The last release had 92 unit and 35 browser tests | The release of 1 January with 132 and 58, the course check, and what it finds |
| `docs/SUPABASE-AND-GITHUB-SETTINGS.md` | Seen on 31 December | Says what was looked at again today |
| `docs/BACKUP-AND-RESTORE.md` | Didn't say what a plain file can't show | Says it, and the size that is tested |
| User guide, study flow, navigation tree, feature inventory | Practice for CCAO-F only | Both courses |
| Knowledge base and review inventory | CCDV-F's questions weren't named | Named, as not yet checked by a second person |
| `docs/README.md` | | Leads to these reports |

The PDFs of the user guide, the knowledge base and the review pack were made again, because their text changed.

## Security work that is done, and where it is written

| Subject | Where |
|---|---|
| The frame for course pages, sign-out on all devices, file names, messages from other windows | [Remediation report](../security-audit/03-REMEDIATION-REPORT.md) |
| Row security, two-step sign-in, functions, file store, seen live | [Supabase review](02-supabase-security-review.md) |

What is still open stays in [Known issues](../reviews/KNOWN-ISSUES.md).

## Left as they are, on purpose

The security audit 01 to 04, the test report and the final verification of 31 December 2026 are records of that day. Their numbers, such as 92 and 35, were right then. The improvement plan is a record too.

## Where the brief and the project differ

| The brief says | The project |
|---|---|
| Vitest | Node's own test runner |
| `KNOWN-ISSUES.md` at the top | `docs/reviews/KNOWN-ISSUES.md` |
| YAML files to check | Packages have none. They hold JSON and Markdown |
| 35 browser tests | 58 |

## Not done

- The question bank in the knowledge base lists CCAO-F only. CCDV-F's questions are in its `practice.json`.
- The pictures in the user guide weren't taken again. They show CCAO-F, which looks the same.

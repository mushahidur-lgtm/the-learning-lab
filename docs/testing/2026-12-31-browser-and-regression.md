# Browser and regression tests

31 December 2026. Release `854ed18`, merged from pull request [mushahidur-lgtm/the-learning-lab#1](https://github.com/mushahidur-lgtm/the-learning-lab/pull/1).

## Result

| Where | Types and build | Unit tests | Browser tests |
|---|---|---|---|
| Owner's computer, Windows 11, Node 26.14 | Passed | 92 of 92 | 32 passed, 3 skipped: Firefox can't start there |
| GitHub, pull request, [run 53024353865](https://github.com/mushahidur-lgtm/the-learning-lab/actions/runs/53024353865) | Passed | 92 of 92 | 35 of 35, Firefox included |
| GitHub, `main`, [run 53026114933](https://github.com/mushahidur-lgtm/the-learning-lab/actions/runs/53026114933) | Passed | 92 of 92 | 35 of 35, none skipped. Then published |

On the owner's computer, 29 older checks kept outside the repository also passed, and `npm audit` found no known vulnerability.

## What the browsers did

| Area | Engines |
|---|---|
| Hostile course page, the frame used by another site, CCAO-F practice with saved results | Chromium, Firefox, WebKit |
| Every page at three sizes, light and dark, keyboard, accessibility rules | Chromium |
| Offline, two devices, notes, bookmarks, paths, import, backup, sign-in | Chromium |

WebKit is the engine of Safari, not Safari itself.

## Problems found while testing

| Problem | Outcome |
|---|---|
| Hours of writing one note offline could make its request too long to send | Fixed before publishing, with a test |
| Two note tests failed now and then | The test database counts time in milliseconds. The tests now wait between saves. 12 of 12 runs passed |
| Firefox can't start on the owner's computer | It runs on GitHub, where a browser that can't start counts as a failure |

## Not tested

- The hosted Supabase service: sign-in, emails, codes, API and file store are stood in for.
- Real phones and tablets, and screen readers.
- What happens when a check fails on `main`. The rule that stops publishing is written, but no failing run has been seen.
- The test database is Postgres 19, the live one is 17.12.

## Run it again

```sh
npm ci
npx playwright install
npm run typecheck
npm test
npm run test:e2e
```

No test reaches the live project or needs a password. Details are in [Tests and publishing](../production-readiness/02-testing-and-ci.md).

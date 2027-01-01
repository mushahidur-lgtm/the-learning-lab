# Design tokens

All values live in `src/tokens.css`. Components use the names, never raw colours, and a test checks that. The practice page (`tools/practice.html`) can't load the file, so it repeats the values, and a test compares them.

## Colour
| Token | Light | Dark | Use |
|---|---|---|---|
| paper | #EEF0FB | #1D2044 | Page |
| surface | #FFFFFF | #282C58 | Panels, fields, lesson pages |
| wash | #E2E6F7 | #343869 | Hover, code, step numbers |
| pick | #E5DEF5 | #433A78 | Current item, a chosen option |
| right | #D9EEEB | #1F4A58 | Finished and correct, as a ground |
| glow | #FFF1C9 | #4B4350 | The rule worth remembering in a lesson |
| ink | #2B2F55 | #ECEBFA | Text |
| grey | #575C82 | #B9BCE0 | Secondary text on paper and surface |
| grey-strong | #484D74 | #CFD1EE | Secondary text on the tinted grounds |
| rule | #D5D9EE | #41467C | Dividers and panel edges |
| control | #767BA3 | #8F93C4 | Edges of anything you can operate |
| track | #D0D5EC | #474C86 | Unfilled part of a plain bar |
| plum | #5A3E8C | #CBB8F7 | Main action, links, where you are |
| plum-hover | #452D72 | #DED0FF | Main action under the pointer |
| on-plum | #FFFFFF | #1D2044 | Words on plum |
| teal | #1E7F78 | #6FCFC4 | Finished and correct |
| teal-ink | #14635D | #8FE0D6 | The same, for words |
| on-teal | #FFFFFF | #12283A | Words and marks on teal |
| spark | #FFC94D | same | Gold on a book, and celebrations. Never for words on a light ground |
| on-spark | #2B2F55 | same | Marks on gold |
| danger | #B0261F | #FFB0A8 | Errors, warnings, wrong answers |
| danger-wash | #FBE5E4 | #55304F | Their ground |
| stamp | #9E3644 | #FFB0A8 | The due date in Revision |
| book-1 | #9E3644 | same | Cloth of the first category |
| book-2 | #2A5C94 | same | The second |
| book-3 | #43692F | same | The third |
| book-4 | #86560F | same | The fourth |
| book-5 | #2B6A72 | same | The fifth |
| book-6 | #6D4079 | same | The sixth. Then from the start again |
| on-book | #FFFFFF | same | Words on a book |
| wood | #B97F49 | same | The shelf |
| wood-light | #D9A56C | same | Its front edge |
| qr | #FFFFFF | same | Ground of the code for an authenticator app, which a scanner needs white |

`groove`, `sheen` and `shade` are see-through black and white that give a book its form. `veil` dims the page behind a dialog.

Night, plum, spark, teal and moonlight come from Pip's picture, in the owner's brief. The others were added because the brief has no colour for them. `tests/tokens.test.ts` checks the contrast of every pair in use, in both themes: 4.5:1 for words and 3:1 for edges and marks.

## Type
| Typeface | For | Why |
|---|---|---|
| Corben, 700 | Headings and the name of the app | A warm face with the weight of an old paperback cover. Its joined letters are off, because "sk" and "ck" were hard to read |
| Atkinson Hyperlegible Next | Everything else | Made for the Braille Institute so that similar letters and figures can't be confused. That matters for codes like AI-103 and CCAR-P |
| JetBrains Mono | Code | |

All are self-hosted. Course codes never use Corben on a book.

| Role | Size / line height |
|---|---|
| Next lesson on the dashboard | 44 / 1.15, tablet 36, phone 31 |
| Page title | 32 / 1.22, phone 27 |
| Section | 20 / 1.3 |
| Card or lesson title in a list | 18 / 1.35 |
| Lesson text | 18 / 1.65 |
| Interface | 16 / 1.5 |
| Supporting | 13 to 15 / 1.45 |

## Space, shape, motion
- Spacing in steps of 4. Page margin 48 px, 32 below 1100 px, 16 below 640 px.
- Radius: 12 px panels, 8 px buttons and fields, 5 px chips. Buttons and fields have a 2 px edge.
- One barely visible shadow on panels, one larger for drawers, dialogs and Pip's words.
- Motion: 150 ms for state changes, 420 ms for Pip's hop, under a second for a finished module or course. Off under reduced motion, and with nothing missing.

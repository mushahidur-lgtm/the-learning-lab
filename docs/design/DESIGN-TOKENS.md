# Design tokens

All values live in `src/tokens.css`. Components use the names, never raw colours.

## Colour
| Token | Light | Dark (derived) | Use |
|---|---|---|---|
| paper | #FAFAF7 | #171B1A | Page |
| surface | #FFFFFF | #1F2423 | Panels, fields |
| wash | #F0F1ED | #272D2B | Hover, code, group headers |
| sage | #DCE9DF | #2A3B33 | Current item, key rules, tips, right answers |
| ink | #252A2B | #E9ECE8 | Text |
| grey | #66716E | #A3ADA8 | Secondary text on paper and surface |
| grey-strong | #55605D | #B9C3BE | Secondary text on wash and sage |
| rule | #E4E7E2 | #343B38 | Dividers and panel edges |
| control | #84908B | #7A8681 | Edges of anything you can operate |
| track | #DFE3DD | #3A423F | Unfilled part of a bar |
| green | #245C48 | #8FC7AE | Main action, progress, where you are |
| gold | #D9B96E | same | Finished courses, as a fill behind a dark icon |
| danger | #A13A2C | #F0A092 | Errors, warnings, wrong answers |

The brief's nine colours are used as given. Four were added because it has no colour for them:
- **grey-strong:** #66716E is 4.46:1 on #F0F1ED, just under the 4.5:1 AA needs.
- **control:** #E4E7E2 is about 1.25:1 on white. A field's edge needs 3:1; this is 3.31.
- **danger:** 6.65:1 on white. Always comes with an icon or words.
- **track:** the unfilled part of a bar.

Contrast: ink on paper 13.90, grey on paper 4.84, green on paper 7.44, green on sage 6.21, white on green 7.78, dark icon on gold 7.69.

## Type
Inter for everything, JetBrains Mono for code. Both are self-hosted.

| Role | Size / line height | Weight |
|---|---|---|
| Page title | 32 / 1.2, phone 28 | 600 |
| Section | 20 / 1.3 | 600 |
| Card or lesson title in a list | 16 to 17 / 1.35 | 600 |
| Lesson text | 16 / 1.7 | 400 |
| Interface | 15 / 1.5 | 400 to 550 |
| Supporting | 13 to 14 / 1.45 | 400 |

Form fields use 16 px, so phones don't zoom in on them.

## Space, shape, motion
- Spacing in steps of 4. Page margin 48 px, 32 below 1100 px, 16 below 640 px.
- Radius: 10 px panels, 8 px buttons and fields, 5 px chips. Nothing pill-shaped.
- One barely visible shadow on panels, one larger for drawers. No gradients.
- Motion: 150 ms for state changes, none on page load, off under reduced motion.

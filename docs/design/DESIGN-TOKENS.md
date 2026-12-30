# Design tokens

## Colour
| Token | Light | Dark (derived) | Use |
|---|---|---|---|
| paper | #FFFFFF | #171717 | Page |
| wash | #F5F5F5 | #212121 | Course outline, hover |
| ink | #171717 | #FFFFFF | Text, main rules, primary button |
| grey | #707070 | #A3A3A3 | Secondary text, control borders |
| rule | #D6D6D6 | #3A3A3A | Light dividers, unfilled bars |
| red | #E53935 | #E53935 | Marks, bars and large type only |
| red-text | #C62828 | #FF6B66 | Red text below 24 px |

**Why there is a second red:** #E53935 on white is 4.23:1. WCAG AA needs 4.5:1 for normal text. #C62828 is 5.62:1. The brand red stays wherever AA allows it.

Contrast on white: ink 17.93, grey 4.95. #D6D6D6 is 1.45, so it never outlines a control; inputs use grey.

Right and wrong answers use no extra hue. Correct is solid ink with a tick and the word "Correct". Wrong is a red outline with a cross and the words "Your answer".

## Type
Inter Tight for headings and interface. Inter, its wider-spaced sibling, for lesson text, because Inter Tight is too tight for long reading. Both are self-hosted. The system monospace is used for code only.

| Role | Size / line height | Weight | Tracking |
|---|---|---|---|
| Course code | Up to 148 / 1.0; a long code shrinks to fit, 32 at least | 700 | -0.035em |
| Page title | 60 / 1.0, phone 44 | 700 | -0.035em |
| Lesson title | 50 / 1.05, phone 36 | 700 | -0.035em |
| Row code | 27 / 1.1 | 700 | -0.03em |
| Subheading | 22 / 1.2 | 700 | -0.015em |
| Lesson text | 17 / 1.65 | 400 | 0 |
| Interface | 15 / 1.4 | 500 | 0 |
| Section label | 12 / 1.3, uppercase | 600 | 0.06em |

Uppercase labels are for sidebar group names and table headings only.

## Space, shape, motion
- Spacing: 4, 8, 12, 16, 24, 32, 48, 72 px.
- Grid: 12 columns, 24 px gutters, 56 px page margin (16 px on phones).
- Rules: 1 px rule (rows), 1 px ink (regions), 4 px ink (groups).
- Radius 0. No shadows, no gradients as decoration.
- Motion: 150 ms for state changes, none on page load, off under reduced motion.

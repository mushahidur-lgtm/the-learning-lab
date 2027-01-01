# The Learning Lab: design direction

Status: the owl design, from the owner's brief of 31 December 2026. It replaces the green "Premium Learning Platform". [wireframes.html](wireframes.html) shows an even earlier version.

## Idea
Studying in a cosy, slightly magical library, with a friend who is glad you came. Playful and warm, for an adult. The boldness is in two places, the shelf and Pip. Everything around them stays plain.

## Signature: courses are books
Every course is a book. Its spine is split by what the exam covers, each band as thick as that part counts, and the bands fill with gold as lessons are finished. A finished book gets a spark.
- A book is thicker when it has more lessons. Nothing else about it varies, because a shelf where heights differ looks like a chart.
- Each category has a cloth of its own colour. The same colour marks the category in the menu, in paths and in Organise library.
- Books stand on a shelf where there is room, and lie flat on a phone. The full name is always there, and never sideways.
- Published ranges use their midpoint and show the range as text. Weights are never guessed: a course without them uses equal parts.

## Pip
An owl with a graduation cap, tortoiseshell glasses and a navy vest, holding a purple book with gold sparks.
- **The pictures are used as they are.** Never redrawn, recoloured or stretched. Only the whole picture moves.
- **Pip stands on something:** the book you are reading, a piece of shelf, or the edge of the screen. The pictures end in a flat edge.
- **Where:** sign-in, dashboard, revision, empty pages, results, page not found, slow loading, the logo, and when something is finished.
- **Where not:** in lesson text, on forms for passwords or deleting, and beside errors.
- **Voice:** warm, short, a little witty. At most one owl joke on a screen. No baby talk, no guilt, no fake excitement. Every line is in `src/pip.ts`, and every number in it is real.
- **Decoration:** screen readers hear the line, not the picture.
- **The owner decides:** Lively, Quiet or Hidden, in Settings.
- More pictures, for thinking, celebrating or sleeping, go in `src/Mascot.tsx`, one line each.

## Principles
1. Resume first. The next lesson is the headline of the dashboard.
2. One meaning for each colour. Plum is what to do and where you are. Teal is finished or correct. Gold is progress on a book, and celebration.
3. Colour is never the only sign. Status also has a mark or words.
4. Only real data. No streaks, scores or activity that wasn't recorded.
5. Reading comfort wins over decoration. Lessons are on a plain page.
6. Things move only in answer to something you did, plus one small welcome when the app is opened. Nothing waits for a movement to end.

## Screens
| Screen | First thing seen | Main action |
|---|---|---|
| Dashboard | The next lesson, and Pip on the book it is in | Resume |
| Course Library | The shelves | Open a course |
| Course overview | Title, then what is up next | Resume lesson |
| Lesson | Title and text at reading width | Mark done and continue |
| Revision | How many lessons are due back, each with the day stamped | Knew it, or Need more work |
| Interactive course | The package's own page inside the shell, with the same colours | Set by the course |

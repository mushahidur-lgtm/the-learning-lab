# The Learning Lab: design direction

Status: approved 29 December 2026. Phase 2 (sidebar, library, course workspace, reading) is built in `src/`. The approved [wireframes.html](wireframes.html) show the intent; the app is now the reference.

## Idea
The library is an index of exams, set like a Swiss timetable. Each course is identified by its code (CCAO-F, AI-901) in large, tight type, not by a thumbnail, icon or coloured card.

## Signature: the weight rule
Every course has a horizontal bar divided in proportion to its real exam domains. Finished work fills it black, and a red mark shows where you are. It is thin in the library and large on the course page. No two exams have the same bar, so it identifies the course, shows progress and tells you what matters most.
- Published ranges use their midpoint for width and show the range as text.
- A course without verified weights says "Outline not verified". Weights are never guessed.
- A course with no exam uses equal parts, one per module.

## Principles
1. Resume first. The strongest action on any course screen is the next lesson.
2. Rules and space separate things. Boxes are only for controls.
3. Red means "you are here" or "this matters". It is never decoration.
4. Numbers appear only where order or weight is real, such as lesson 6 of 21 or 20%.
5. Everything aligns left to the 12-column grid.

## Screens
| Screen | First thing seen | Main action |
|---|---|---|
| Dashboard | The lesson to resume, as the headline | Resume |
| Course Library | Courses grouped by subcategory, one row each | Open a course |
| Course overview | The code, then the large weight rule | Resume lesson |
| Lesson | Title and text at reading width | Mark done and continue |
| Interactive course | The package's own page inside the shell | Set by the course |

## References: what is kept and what is not
- **OpenStudy Swiss:** kept the fixed sidebar, black rules, tight headlines and selective red. Dropped the monospaced labels, decorative 01/02 numbering, off-white page, per-course colours and the row of four statistics.
- **LearnPack:** kept the course outline, reading column, completion marks and portable course packs. Dropped the cover-art cards, shadows, streak ring and weekly chart.

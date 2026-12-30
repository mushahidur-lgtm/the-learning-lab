There are two ways to break up work. A fixed pipeline suits steps you can predict. Adaptive decomposition suits work where each finding changes what to do next.

## What to know

- Prompt chaining runs set steps, each feeding the next. It is easy to test and debug.
- Adaptive plans create subtasks from what is discovered, which suits investigations.
- Split a large code review into one pass per file, then a separate pass across files.
- For an open task such as "add tests to this old codebase", map the structure, find the high-impact areas, then plan and adjust.

## How to decide

> Can you write the steps before you start? Chain them. If not, let the plan adapt.

## Common trap

Reviewing 14 files in one pass. Attention thins out, so some files get detail, others get little, and comments may contradict.

## Try it

Pick a big task and write its first three steps. Mark any step you can't define until another has finished.

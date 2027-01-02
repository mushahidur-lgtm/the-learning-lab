There are two ways to break up work. A fixed pipeline suits steps that you can predict. Adaptive decomposition suits work where each finding changes what to do next.

## What to know

- **Prompt chaining** runs set steps, and each one feeds the next. It is easy to test, and you can check the result between two steps.
- **Adaptive decomposition** makes new subtasks from what it discovers. It suits investigations.
- **Large reviews need two kinds of pass:** one for each file, for local problems, and then one across the files, for how data moves between them. One pass over everything spreads attention too thin.
- **Open tasks start with a map.** Look at the structure, find the areas where work matters most, make a plan with priorities, and change it when you discover dependencies.

## Worked example

**Predictable.** Every new supplier contract gets the same review: extract the terms, compare them with the company's rules, then write a summary. The steps never change, so they become a chain. After step 1, code checks that the end date was found.

**Not predictable.** "Find out why the night job has become slow." The first look shows that one query takes ten minutes. That leads to an index, and the index to a change last week. Nobody could have written these steps on Monday.

**Open and large.** "Make this old system safe to change." The agent does this:

1. It maps the modules and sees which ones have tests.
2. It ranks them. Payments changes often and has none, so it comes first.
3. It starts there and discovers that payments depends on a date library that nobody tests either. The plan changes, and the library moves up.

An agent that starts with the first file in the alphabet would spend days on code that nobody touches.

## How to decide

> Can you write the steps before you start? Chain them. If not, let the plan adapt.

## Common trap

Giving a model with more context all the files at once. Everything fits, but some files still get detailed comments and others almost none, and two comments may contradict each other.

## Try it

Pick a big task and write its first three steps. Mark each step that you can't define until another one has finished.

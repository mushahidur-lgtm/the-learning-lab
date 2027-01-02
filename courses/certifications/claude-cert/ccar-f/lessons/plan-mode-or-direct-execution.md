In plan mode, Claude explores and proposes before it changes your files. It is worth it when a wrong start would be expensive.

## What to know

| Plan first | Go direct |
|---|---|
| Changes across many files | One file, clear scope |
| Several good ways to do it | One obvious way |
| Decisions about the architecture | A bug with a clear error message |
| You don't know the code yet | You could describe the change in a sentence |

- In plan mode, Claude reads and asks, writes a plan, and waits for your approval. So you can correct the direction before anything has to be undone.
- **The Explore subagent** searches in its own context, and returns a summary. Use it when a search would fill your conversation with output.
- **Combine both:** plan the work, approve the plan, then let Claude carry it out directly.

## Worked example

Four tasks on a Monday morning:

| Task | Choice | Why |
|---|---|---|
| "The date field accepts 31 February. Add a check." | Direct | One condition in one function |
| "Replace our logging library in 70 files." | Plan | Many files, and the order matters |
| "Add live updates to the dashboard." | Plan | Several ways, each needs a different server |
| "The error log names line 88 in `cart.ts`." | Direct | The place and the cause are clear |

The logging library in detail:

1. In plan mode, Claude sends Explore to find all uses. It reads 200 places, and returns ten lines: three patterns, and two special cases.
2. Claude proposes: first a thin layer around the old library, then folder by folder, then remove the old one.
3. The team knows that one folder will be deleted soon, and says so. The plan leaves it out.
4. After approval, Claude makes the changes.

Without step 3, a day of work would have gone into code that nobody needs.

## How to decide

> Would two good engineers choose different ways? Plan. Would they write nearly the same change? Go direct.

## Common trap

Starting a large change directly, and planning only when it gets complicated. The request already said "70 files". The opposite also costs time: a plan for a one-line fix.

## Try it

Sort five items from your list of tasks into plan or direct, with one reason each.

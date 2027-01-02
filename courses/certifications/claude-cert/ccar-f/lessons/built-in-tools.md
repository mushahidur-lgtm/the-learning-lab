Each built-in tool answers a different question. Choosing well saves time and context.

## What to know

| Tool | Use it to |
|---|---|
| **Grep** | Search **inside** files: who calls a function, an error message, an import |
| **Glob** | Find files by **name or path**: `**/*.test.tsx` |
| **Read** | Open a file |
| **Edit** | Change one piece of text that is unique in the file |
| **Write** | Create a file, or replace a whole one |
| **Bash** | Run a command: tests, git, a build |

- **If Edit finds its text more than once**, it can't know which one you mean. Give it more of the surrounding text, or let it replace all of them. If nothing is unique, use Read and then Write. The exam guide names this last way.
- **Explore in small steps.** Find the entry point with Grep, then Read along the imports. Don't read everything at the start.
- **To trace a function through a wrapper**, first find all names under which it is exported. Then search for each name.

On macOS and Linux, current versions of Claude Code leave out Grep and Glob by default, and search with commands in Bash. The question stays the same: content or file name?

## Worked example

"Who uses `calcTax`? We want to change it."

| Step | Tool | Finds |
|---|---|---|
| 1 | Grep for `calcTax` | The definition in `tax.ts`, and one use in `index.ts` |
| 2 | Read `index.ts` | It exports the function again, as `getTax` |
| 3 | Grep for `getTax` | 14 uses in 9 files |
| 4 | Read two of them | How the result is used |

After step 1, it looked as if almost nobody used the function. The second name showed the truth.

Then the change. In `tax.ts`, the line `return rate;` appears four times, so Edit refuses. With the function's first line added to the text, it is unique, and Edit works.

To see which tests exist, Glob finds `**/*tax*.test.ts`. No file has to be opened for that.

## How to decide

> Looking for content: Grep. Looking for file names: Glob. Changing a few lines: Edit. A whole new file: Write.

## Common trap

Reading every file in the folder to be sure. It fills the context with things that don't matter, and the important part gets less attention.

## Try it

Choose a function in your project. Write the searches that would find all its users, also under other names.

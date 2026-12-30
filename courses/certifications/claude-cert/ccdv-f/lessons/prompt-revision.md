Change a prompt in response to evidence. Find the failing cases, state the gap, make one change and run the tests again.

## What to know

- Put lasting rules in the system prompt, and the task and its data in the user message.
- Say what to do. "Reply in plain paragraphs" works better than "don't use markdown".
- Add examples when the instruction is clear but the results still vary.
- Mark untrusted input clearly, for example with tags, and treat it as data.
- Add each fixed failure to the regression set.

## How to decide

> Is the instruction missing, unclear or ignored? Add it, clarify it, or show it with an example.

## Common trap

Changing five things at once. You won't know which one helped or which one broke something.

## Try it

Take a weak prompt. Write the gap in one sentence, then the smallest change that closes it.

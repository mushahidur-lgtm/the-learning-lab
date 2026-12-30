Claude can apply a clear rule consistently. It can't apply "be careful" consistently.

## What to know

- Say exactly what to report and what to skip: report bugs and security problems, skip local style.
- "Flag a comment only when it contradicts the code" works better than "check comments are accurate".
- Define each severity level with a short code example.
- False alarms in one category make people ignore the good categories too.

## How to decide

> If a category is mostly noise, turn it off for now, fix its prompt, then bring it back.

## Common trap

Adding "only report high-confidence findings". The model's confidence isn't the same as your criteria.

## Try it

Rewrite one vague review instruction as a rule that two people would apply the same way.

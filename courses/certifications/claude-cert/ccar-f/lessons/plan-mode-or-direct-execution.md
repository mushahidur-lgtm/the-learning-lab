Plan mode lets Claude explore and propose before it changes anything. It is worth it when a wrong start would be expensive.

## What to know

- Use it for big changes, several valid approaches, architecture choices or edits across many files.
- Go direct when the scope is clear, such as one validation check or a bug with a clear stack trace.
- The Explore subagent does noisy searching in its own context and returns a summary.
- The two combine well: plan the migration, then carry out the agreed plan.

## How to decide

> Would two good engineers choose different approaches? Plan. Would they write nearly the same diff? Go direct.

## Common trap

Starting a service split directly and planning only when it gets complicated. The complexity was visible in the request.

## Try it

Sort five items from your backlog into plan or direct, with one reason for each.

Hooks run your code at fixed points around a tool call. They act every time, whatever the model decides.

## What to know

- `PreToolUse` runs before a call. It can deny it, so it suits rules such as "no refunds above $500".
- `PostToolUse` runs after a call. It can tidy the result before Claude reads it.
- Normalising helps when tools disagree: Unix timestamps, ISO 8601 dates and numeric status codes become one format.
- A blocked call should lead somewhere useful, such as passing the case to a person.

## How to decide

> Guaranteed rule: hook. Preference or style: prompt.

## Common trap

Using `PostToolUse` to stop a harmful action. By then the action has happened.

## Try it

Take one business rule from your work and decide which hook it needs, what it checks and where a blocked request goes.

A tool is an interface for a reader who sees only its name, description and schema.

## What to know

- Describe what it does, when to use it, when not to, and what it returns.
- Use specific parameters with enums and examples, not one free-text field.
- Return only what the next step needs. Large raw responses waste context.
- Errors should say what went wrong and what to try.
- Client tools run in your code. Server tools run on Anthropic's side.
- Risky tools need an approval step.

## How to decide

> Could a new colleague use this tool correctly from its description alone?

## Common trap

Wrapping every API endpoint as a tool. A few task-level tools work better.

## Try it

Cut a long tool response to the five fields the agent really uses.

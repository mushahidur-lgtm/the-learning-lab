Code that reads Claude's output needs a fixed shape and a plan for when it doesn't get one.

## What to know

- Structured outputs return JSON that follows your schema. Set them with `output_config.format`.
- `strict: true` on a tool does the same for tool inputs.
- Check the stop reason before parsing. A refusal or a cut-off may not match the schema.
- Validate meaning as well: ranges, totals, IDs that exist.
- If you must parse free text, look for the value carefully and fail clearly.

## How to decide

> Schema for shape, your own checks for truth, and a defined path for failure.

## Common trap

Repairing broken JSON with string replacement and passing the result on.

## Try it

List three valid-JSON answers that would still break your application. Write a check for each.

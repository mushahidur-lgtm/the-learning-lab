A tool with a JSON schema makes Claude return data in a fixed shape. It removes syntax errors, not wrong facts.

## What to know

- `tool_choice: any` guarantees a tool call when there are several schemas and the document type is unknown.
- Forcing one tool makes sure that extraction happens first.
- Make a field nullable if the source may not contain it. A required field invites an invented value.
- Add `unclear` for ambiguous cases, and `other` with a detail field for new categories.
- The API now also has structured outputs and strict tool use, which follow a schema directly.

## How to decide

> Ask what Claude should return when the answer isn't there. Your schema must allow that.

## Common trap

Trusting valid JSON. Line items may still not add up to the total.

## Try it

Design a schema for an invoice in which any field could be missing.

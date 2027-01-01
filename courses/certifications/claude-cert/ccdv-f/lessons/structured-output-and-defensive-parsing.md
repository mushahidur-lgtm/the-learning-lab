Code that reads Claude's answer needs a fixed shape, and a plan for the day that it doesn't get one. Structured outputs take care of the shape. Your own checks take care of the truth.

## What to know

- **JSON outputs:** put a JSON schema in `output_config.format`. The answer arrives as text that follows it.
- **Strict tools:** `strict: true` on a tool makes its inputs follow the tool's schema. You can use both in one request.
- Every object in the schema needs `additionalProperties: false`. Limits such as `minimum` and `maximum` aren't supported, so check ranges in code.
- **The shape can still fail.** With `refusal` or `max_tokens`, the output may be incomplete. Newer models can also stop with `schema_enforcement_failed`. Throw that reply away. Read the stop reason before you parse.
- **A valid shape isn't a correct answer.** Check ranges, totals, dates, and that an ID really exists.
- Give Claude a way out: a field that can be null, or a status such as `not_found`. Otherwise it has to fill the field with something.
- Citations and JSON outputs can't be used in the same request.
- **Free text as a fallback:** look for one clearly marked value, accept only the values that you expect, and fail with a clear message. Never guess.

## Worked example

An invoice reader returns this:

`{"supplier": "Nordlys AS", "net": 1000, "tax": 250, "total": 1520}`

It is valid JSON and follows the schema. It is also wrong, because 1,000 plus 250 isn't 1,520. A schema can't see that. The team adds a check in code, and sends the invoice back once with the message "net plus tax must equal total". If the second answer fails too, the invoice goes to a person. Nothing wrong reaches the accounts.

## How to decide

> Use a schema for the shape, your own checks for the truth, and a defined path for failure.

## Common trap

Repairing broken JSON by replacing characters, and passing the result on. You may turn a visible fault into a wrong number that nobody notices.

## Try it

Write a small schema for one of your documents. Then list three answers that follow it and would still break your application, and write the check that catches each.

You can only debug what you recorded, but you shouldn't record everything.

## What to know

- One trace per request, with a span for each model call and tool call.
- Record model, prompt version, stop reason, tokens, cache reads and writes, duration and cost.
- Keep the request ID from each API response. Support will ask for it.
- Treat prompt and response content as sensitive: off by default, redacted, short retention.
- A retention promise covers your own logs as well as the API.

## How to decide

> For each field: does it help to explain a failure, and may we keep it?

## Common trap

Agreeing to zero data retention while your own logs store every prompt.

## Try it

Design the span for a tool call. List its fields and mark any that need redaction.

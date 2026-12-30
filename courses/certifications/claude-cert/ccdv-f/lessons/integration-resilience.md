Different errors need different responses. Retrying everything wastes time and can make an outage worse.

## What to know

- 400 `invalid_request_error`: fix the request. A retry will fail again.
- 401 and 403: fix the credential or permission.
- 429 `rate_limit_error`: wait for as long as `retry-after` says, if it is there. A spend cap has no such header and keeps failing.
- 500, 504 and 529 `overloaded_error`: retry with exponential backoff and jitter, then use a fallback.
- A stream can fail after it starts with a 200. Only `message_stop` means it finished.
- Files API: upload once and reuse the `file_id`. Check that the file type suits the block you use.

## How to decide

> Would the same request succeed later? If yes, back off and retry. If no, change something.

## Common trap

Treating a cut-off stream as a complete answer.

## Try it

Write a table with one row per error class: retry or not, how long to wait, and the fallback.

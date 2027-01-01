Errors differ, and so do the right answers to them. Retrying everything wastes time and can make an outage worse. Retrying nothing turns a short problem into a failed job. Read the error class first.

## What to know

| Error | Meaning | What to do |
|---|---|---|
| 400 `invalid_request_error` | The request is wrong | Correct it. A retry fails again |
| 401, 403 | Bad key, or no permission | Correct the key or the access |
| 413 `request_too_large` | Too many bytes | Send less, or use the Files API |
| 429 `rate_limit_error` | You are over a limit | Wait as long as `retry-after` says |
| 500, 504 | A fault or a timeout | Back off and retry. Stream long requests |
| 529 `overloaded_error` | The service is busy | Back off and retry, then use a fallback |

- A 429 from a spending cap has no `retry-after` and keeps failing until the cap is lifted.
- Backoff means waiting longer after each attempt. Add a random part, called jitter, so that your clients don't all return at once. Limit the number of attempts.
- The official SDKs retry twice by default. Your own retries come on top, so count them together.
- **Streams:** the status is already 200 when the stream starts, so an error can arrive later as an event. `content_block_stop` closes one block. Only `message_stop` ends the message.
- **Files API:** upload once and reuse the `file_id`. PDFs and plain text go in a `document` block, images in an `image` block, and files for code execution in a `container_upload` block. Turn Word and Excel files into text first.

## Worked example

A nightly job gets a 400 error for one bad record. Its code retries every failure ten times, then stops. The other 900 records are never processed.

The correction separates the classes. A 400 is logged with its `request_id` and skipped. A 429 waits for `retry-after`. A 529 backs off, and after the third attempt goes to a fallback model. The job finishes, and one record needs a person.

## How to decide

> Would the same request succeed later? If yes, back off and retry. If no, change something first.

## Common trap

Treating a cut-off stream as a complete answer. Check for `message_stop` and read the stop reason before you save anything.

## Try it

Write a table for your own application with one row for each error class: retry or not, how long to wait, how often, and what the user sees when it still fails.

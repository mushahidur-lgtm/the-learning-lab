When an extraction fails a check, send back the document, the failed result and the exact error. A plain retry repeats the mistake.

## What to know

- Retries fix format and structure. They can't find information that isn't in the document.
- Semantic checks catch what schemas miss: totals that don't match or values in the wrong field.
- Extract both `stated_total` and `calculated_total`, then compare them.
- Record a `detected_pattern` with each finding, so you can see which patterns people keep dismissing.

## How to decide

> Is the answer in the text I supplied? Yes: retry with the error. No: stop and return null or ask a person.

## Common trap

Retrying five times for a value that is in another document.

## Try it

Write the follow-up message for an extraction whose line items don't add up to the stated total.

When an extraction fails a check, send back the document, the failed result and the exact error. Without the error, Claude doesn't know what to change.

## What to know

Two kinds of error:

| Kind | Example | Who finds it |
|---|---|---|
| Form | A missing bracket, text where a number belongs | The schema. Tool use avoids most of these |
| Meaning | Items don't add up, a name in the address field | Your own check, in code |

- **A new try helps** if the answer is in the text and was read wrongly, or has the wrong form.
- **A new try doesn't help** if the information isn't there, for example because it is in another document. Return `null`, or ask a person.
- **Build the check into the data.** Ask for `stated_total` (what the document says) and `calculated_total` (the sum of the items). If they differ, something is wrong. A field `conflict_detected` marks a source that contradicts itself.
- **Learn from rejected findings.** If each finding names its `detected_pattern`, you can see which patterns people reject most.

## Worked example

An order form is read. The code compares the two totals and finds a difference. The next message holds three things:

```text
Here is the document again: ...

Your result was:
{ "items": [120, 45, 30], "calculated_total": 195,
  "stated_total": 240 }

Error: calculated_total is 195, but stated_total is 240.
Check if an item is missing, or if a number was read wrongly.
```

Claude looks again and finds a fourth item, 45, on the second page. Now both are 240.

On the next form, the delivery date fails the check, because it is empty. The form says "see contract for the date". The contract wasn't sent. Five new tries would bring five empty answers, or worse, an invented date. So the code marks it for a person after the first one.

In a review tool, the team looks at 300 rejected findings. In 190 of them, `detected_pattern` is "unused variable in a test". Now they know which rule to change.

## How to decide

> Is the answer in the text that I sent? Yes: try again, with the error. No: stop, and return `null` or ask a person.

## Common trap

Sending the same request again and hoping. Another trap is trying ten times for a value that isn't in the document. After a few tries, Claude may invent one.

## Try it

Write the message for an extraction in which the end date is before the start date.

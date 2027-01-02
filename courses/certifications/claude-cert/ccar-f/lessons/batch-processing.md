The Message Batches API costs half the normal price, in exchange for time. Most batches finish within an hour, but nothing promises that. The limit is 24 hours.

## What to know

| Good for a batch | Not for a batch |
|---|---|
| Reports for the next morning | A check that a merge waits for |
| A weekly audit | A chat with a customer |
| Thousands of old documents | Work that needs your tools in the middle |

- **`custom_id`** connects each result with its request. The order of the results isn't guaranteed.
- **One request can't stop for your tool** and then go on with the result. Each request in a batch is one call. If you need a loop, use normal requests.
- **If some requests fail,** send only those again, found by their `custom_id`. Change what caused the failure, for example by splitting a document that is too long.
- **Try the prompt on a small sample first.** An error in the prompt costs little in 20 documents, and much in 20,000.

**How often to send?** In the worst case, a document waits for the next batch and then up to 24 hours for its result. So:

```text
time between batches + 24 hours = longest wait
```

## Worked example

An insurer promises: each claim letter is sorted within 36 hours. Letters arrive all day.

36 − 24 = 12. With a batch every 12 hours, the worst case is exactly 36 hours, with no time to check anything. So the team sends one every 8 hours. The worst case is 32 hours, and 4 hours are left for problems.

First it tries 50 letters. In 9 of them, the field for the damage is empty, because the letters describe it in a table. The team adds an example with a table, and then only one fails.

Then comes the first large batch: 6,000 letters, 5,940 good results. The other 60 are listed by `custom_id`. They were too long. The team splits them by chapter and sends only those again.

A colleague wants to use batches for the letter that a customer uploads in the app while waiting for an answer. That stays a normal request.

## How to decide

> Is anyone or anything waiting until it finishes? If so, use the normal API.

## Common trap

Using a batch for an urgent check because it "usually" finishes quickly. Nobody promises that.

## Try it

You must deliver within 48 hours. What is the longest time between two batches, and which time would you choose?

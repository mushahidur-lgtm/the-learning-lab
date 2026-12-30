The Message Batches API costs half the normal price in exchange for time. Most batches finish within an hour, but the only limit is 24 hours.

## What to know

- Good for nightly reports, weekly audits and bulk extraction. Bad for anything a person is waiting on.
- Match results by `custom_id`, because the order isn't guaranteed.
- One batch request can't stop, let you run a tool and then continue.
- Resubmit only the failed items, and change them if needed, for example by splitting a long document.

## How to decide

> Is anyone or anything blocked until it finishes? If so, use the normal API.

## Common trap

Using a batch for a pre-merge check because it "usually" finishes quickly.

## Try it

You must deliver within 30 hours and a batch may take 24. How often must you submit? Every 4 hours leaves some margin.

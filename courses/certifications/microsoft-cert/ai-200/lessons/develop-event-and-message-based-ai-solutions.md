Use Service Bus for work that must be done. Use Event Grid to tell others that something happened.

## What to know

- A queue delivers each message to one consumer. A topic gives a copy to each subscription, and subscriptions can filter.
- Peek-lock: receive, process, then complete. If you don't complete it, it returns.
- After too many attempts, a message goes to the dead-letter queue. Nothing empties that queue for you.
- Handlers may see a message twice, so make them idempotent. Sessions keep related messages in order.
- Event Grid pushes events to handlers, filtered by type, subject or data.
- Event Grid retries with growing delays, for 24 hours by default. Without a dead-letter location, undelivered events are dropped.

## How to decide

> A command that someone must carry out: Service Bus. A fact others may react to: Event Grid.

## Common trap

Never checking the dead-letter queue. Failed work collects there quietly.

## Try it

Design a flow: a file is uploaded, processed by AI, and failures are reviewed.

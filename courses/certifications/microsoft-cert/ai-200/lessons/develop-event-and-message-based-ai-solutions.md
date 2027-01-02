Slow AI work shouldn't keep a user waiting. Put it in a **Service Bus** queue and answer at once. **Event Grid** has another job: it tells others that something happened.

## What to know

**Service Bus**

- A **queue** gives each message to one consumer. A **topic** gives a copy to every **subscription**, and each subscription can filter. Topics need the Standard or Premium tier.
- **Peek-lock:** receive, process, then **complete**. If the app fails, the lock ends and the message comes back. In receive-and-delete mode, a crash loses it.
- The lock lasts one minute by default and five at most. Renew it for longer work.
- After too many deliveries (10 by default), the message goes to the **dead-letter queue** with a reason. Nothing empties that queue for you.
- Your code can also send a message there itself, when trying again can't help.
- A message can arrive twice, so handlers must be **idempotent**: doing it again changes nothing.
- **Sessions** keep related messages in order. **Duplicate detection** drops a second message with the same `MessageId`.

**Event Grid**

- An event is a small notice, not the data. It carries a type, a subject and a link or ID.
- A subscription filters by **event type**, by the start or end of the **subject**, or by values in the data.
- Your app sends **custom events** to a custom topic. CloudEvents is the open format.
- Event Grid delivers at least once and not always in order. It tries again with growing delays, up to 30 times or 24 hours, whichever comes first.
- It doesn't repeat errors that can't get better, such as 400 or 413.
- Without a **dead-letter location** in storage, lost events are dropped.

**Event Hubs** is for streams of many readings, such as telemetry.

## Worked example

People upload contracts, and a model pulls out the dates. It takes about three minutes each.

1. The file lands in Blob Storage. **Event Grid** sends an event, filtered to subjects that end in `.pdf`.
2. A small function puts a message with the file's address into a **queue**.
3. Workers take messages from the queue and renew the lock while the model works.

```python
async for msg in receiver:
    if await already_done(msg.message_id):
        await receiver.complete_message(msg)
        continue
    await extract_dates(str(msg))
    await receiver.complete_message(msg)
```

4. A damaged file fails each time. After ten deliveries it is in the dead-letter queue, and the other files go on.
5. An alert on the number of dead letters calls a person. They fix the cause, send the message again and remove the old one.

## How to decide

> Somebody must do this work: Service Bus. Something happened and others may react: Event Grid. A steady stream of readings: Event Hubs.

## Common trap

Completing the message before the work is done. If the app then crashes, the work is lost, and no retry or dead letter will show it.

## Try it

Draw the path for an order: payment, stock and a thank-you email. Mark where you'd use a queue, a topic or an event, and what happens if the email service is down for an hour.

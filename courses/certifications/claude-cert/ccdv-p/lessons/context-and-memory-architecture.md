Long-running agents need a policy: what stays in the context, what is summarised, what is stored, and what never comes in.

## What to know

| Tool | Use it when | Watch out for |
|---|---|---|
| Compaction | The history gets long | Exact details can get lost in the summary |
| Clearing old tool results | Big results were already used | It breaks the cache from that point |
| Memory files | A fact must last beyond the session | Someone must be able to correct it |
| Tool search | The catalogue of tools is large | A search step comes first |
| Calling tools from code | Many results, small answer | Needs code execution |

- **The cache works from the front.** Tools come first, then the system prompt, then messages. A change breaks the cache for everything behind it.
- **Change instructions late.** On newer models, you can add a system message in the middle of the conversation. The part before it stays cached. Editing the original system prompt pays for the whole prefix again.
- **Caching doesn't make room.** Cached text costs less but still fills the window.
- **Clear in large steps.** If you clear a little each time, you pay for a new cache each time.

## Worked example

A research agent works for hours. Its cost doubled this week, and the context is only 40% full.

A junior engineer suggests compaction. But the window isn't the problem. The cache numbers show almost no reads. The cause: a new feature writes the current time into the system prompt on every turn. Each request differs near the front, so nothing behind it can be reused.

The team moves the time into the newest message. Reads return, and the cost falls back.

Next month, the history does reach the limit. Now the policy is:

- At 70% full, compact. Keep decisions, open questions and sources.
- Write confirmed facts to memory files, with a source and a date.
- Load the 120 tools through tool search, and keep only the four most used ones ready.

## How to decide

> Near the context limit: clear or compact. Near the cost limit: check the cache first. Needed next week: memory. Needed rarely: load it on demand.

## Common trap

Editing the system prompt during a session, for example to add a date or a new rule. It is a small change with a large bill.

## Try it

Write a context policy for one agent: the trigger, the action, and what must survive it.

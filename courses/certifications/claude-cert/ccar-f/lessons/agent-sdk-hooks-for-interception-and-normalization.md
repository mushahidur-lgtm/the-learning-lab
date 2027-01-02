Hooks run your own code at fixed points around a tool call. They act every time, whatever the model decides.

## What to know

| Hook | Runs | Good for |
|---|---|---|
| `PreToolUse` | Before the call | Blocking it, or changing its input |
| `PostToolUse` | After the call | Changing the result, or adding a note, before Claude reads it |

- **Before:** the hook sees the tool and its input, for example an amount. It can deny the call and give a reason. Claude reads the reason.
- **After:** the hook can replace the result. This helps when tools disagree about formats: a Unix timestamp, an ISO 8601 date and a status code `3` all become one clear format.
- **Point to a way forward.** A blocked refund should lead to a person, not to a dead end.
- **Hooks are certain, prompts are likely.** If a rule must hold every time, use a hook.

## Worked example

A travel agent works with three booking systems.

**Different formats.** One system returns `1767225600`, one returns `2026-01-01T00:00:00Z`, and one returns `01/01/26` with status `7`. Claude sometimes compares them wrongly. A `PostToolUse` hook turns every date into `1 January 2026` and every code into a word such as `cancelled`. Claude never sees the raw forms.

**A limit.** Vouchers above 200 euros need a manager. A `PreToolUse` hook on `issue_voucher` reads the amount:

```text
if amount > 200:
  deny
  reason: "Above the limit. Use escalate_to_manager
           with the amount and the cause."
```

Claude asks for 350 euros, is refused, reads the reason and calls `escalate_to_manager`.

The same limit in the system prompt would work most of the time. One voucher in a few hundred would still slip through.

## How to decide

> Must it hold every time? Hook. Is it a preference or a style? Prompt. Before the action to stop it, after the action to tidy the result.

## Common trap

Using `PostToolUse` to stop a harmful action. By then, the money is gone. Another trap is asking Claude in the prompt to convert the dates. It costs tokens in each round and sometimes goes wrong.

## Try it

Take one rule from your work. Say which hook it needs, which value it checks, and what Claude should do after a refusal.

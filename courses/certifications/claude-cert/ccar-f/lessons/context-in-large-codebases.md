In a long exploration, early findings fade. A warning sign: Claude talks about "typical patterns", and no longer about the classes that it found an hour ago.

## What to know

| Tool | Does |
|---|---|
| **Scratchpad file** | Keeps the main findings outside the conversation. Claude reads it again before the next question |
| **Subagent** | Does one noisy search, and returns only the answer |
| **Summary between phases** | Closes one phase. The next subagents get it at the start |
| **`/compact`** | Shortens the conversation when it is full of search results |
| **Saved state** | Lets a long job go on after a crash |

- Give subagents **exact questions**: "Find all test files of the payment module", or "Which classes does a refund pass through?" The main agent keeps the overview.
- **For a crash:** each agent writes its state to an agreed place. A list, called a **manifest**, says which parts are done. After a restart, the coordinator reads it and puts the saved state into the new prompts.
- Write findings to the file **before** you compact. A summary can lose details, and the file doesn't.

## Worked example

Claude studies an unknown system of 4,000 files, in order to replace its login.

**Hour 1.** It finds `SessionGate`, which checks each request, and writes it to `notes.md`:

```text
LOGIN
- SessionGate (auth/gate.ts) checks every request
- Old tokens are still accepted: see legacy.ts, line 40
OPEN
- Who calls legacy.ts?
```

**Hour 2.** A subagent answers the open question. It reads 90 files and returns three names. The conversation grows by three lines.

**Hour 3.** Claude writes: "Systems like this usually have a middleware for the login." This is the warning sign, because it found the real class in hour 1. The developer says: "Read `notes.md` first." The next answer names `SessionGate` again. Then the developer runs `/compact`.

**Hour 4.** The computer restarts. Six subagents were checking six modules. The manifest says that four are done. The coordinator loads their results, and starts only the two others.

## How to decide

> Do I need the details, or only the conclusion? For a conclusion, use a subagent.

## Common trap

Hoping that more room solves it. A larger context holds more text, but attention still spreads over all of it.

## Try it

Write the headings of a scratchpad for a codebase that you don't know.

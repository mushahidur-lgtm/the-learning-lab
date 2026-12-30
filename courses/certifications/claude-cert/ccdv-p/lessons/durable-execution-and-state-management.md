A long run will be interrupted. Design it so that it continues from the last good point.

## What to know

- Save a checkpoint after each meaningful step, outside the process.
- Make side effects idempotent, because a resumed step may run twice.
- Store the task state as data (done, pending, decisions), not only as a transcript.
- Record the model and prompt version. A new model may read an old session differently.
- Test it: kill the process halfway and restart it.

## How to decide

> What must survive: the conversation, the task state or the files? Store each where it belongs.

## Common trap

Relying on a saved transcript alone. It says what was discussed, not what actually completed.

## Try it

Define the checkpoint record for a 200-file migration.

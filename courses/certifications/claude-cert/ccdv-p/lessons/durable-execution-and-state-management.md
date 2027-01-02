A long run will be interrupted. Design it so that it continues from the last good point, not from the beginning.

## What to know

- **Three things need a home.** The conversation, the state of the task and the files. They are saved in different ways.
- **The Agent SDK writes to the local disk.** Session transcripts, memory files and working files are gone when a container is replaced. A session store copies the transcript elsewhere. It doesn't copy the files.
- **Checkpoint after each meaningful step,** outside the process. Save the state as data: done, in progress, still to do, decisions.
- **Make effects repeatable.** A resumed step may run twice. Use a key for each action, so that the second attempt changes nothing.
- **Record the model and the prompt version.** After a model change, an old session may be read differently. Finish it on the old version, or start a new session from the saved state.
- **Test it.** Stop the process halfway and start it again on another machine.

## Worked example

An agent moves 200 customer contracts to a new system. At contract 87, the container restarts.

**First version.** Only the transcript was saved. The agent resumes, reads "I'm now sending contract 87" and can't tell if it was sent. It sends it again. The customer gets two emails.

**Second version.** Each contract has a record in a database:

```text
id:       contract-87
step:     sent
key:      migrate-87-v1
model:    (name of the model)
prompt:   v12
updated:  14:03
```

The mail service ignores a second message with the same key. After a restart, the program asks the database which contracts aren't `done`, and gives the agent only those.

Two weeks later the team changes the model. Open contracts start new sessions from the records. Nobody has to trust that the new model reads an old conversation in the same way.

## How to decide

> What must survive? For "what was said", save the transcript. For "what was done", save records. For "what was made", save the files.

## Common trap

Relying on a saved transcript alone. It shows what the agent said, and not what was really completed.

## Try it

Define the checkpoint record for a migration of 200 files. Which field stops a file from being changed twice?

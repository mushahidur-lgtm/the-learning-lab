A prompt is part of the program. One changed sentence can change every answer. So store it, review it and test it like code.

## What to know

**Write a prompt**

- Give clear instructions, and keep them apart from the text to work on. Headings or other marks between the parts help.
- **Examples** show a format better than a description does.
- Say what the model should do when it can't answer.
- The **Prompt Optimizer** in Foundry suggests a better text and explains each change. It is a suggestion, so test it.

**Compare variants**

- A **variant** is the same prompt with one difference: the wording, the model or a setting.
- Run all variants on the **same test questions**. Look at quality, tokens and response time together.
- Change **one thing** at a time. Otherwise you can't say what helped.
- **Prompt flow** had its own screen for variants. Microsoft retires it on 20 April 2027, so don't start anything new with it. Older material may still show it.

**Versions**

- Keep prompts in **Git**, in their own files, with the model and the settings. Branches, pull requests and history then work as for code.
- Each saved version of a Foundry agent is **fixed**. A change makes a new one. Code names the version: `support:7`.
- So rollback means going back to version 6, not typing the old text again.
- Write the version in the **traces**. Then you can find out which prompt gave a strange answer.

**Test in the pull request**

A GitHub Action can test two agent versions on the same questions. It shows if the difference is **real or only chance**. A rule can stop the merge when too few tests pass.

## Worked example

The support team keeps its prompts like this:

```text
prompts/support/system.md       the instruction
prompts/support/settings.yaml   model, version, temperature
tests/support/questions.jsonl   80 questions with expected answers
```

Someone wants friendlier answers and opens a pull request. The check compares `support:7` with the version in use, `support:6`:

| | `support:6` | `support:7` |
|---|---|---|
| Relevance | 4.4 | 4.4 |
| Groundedness | 4.6 | 3.9 |
| Tokens per answer | 210 | 340 |

The new text says "be warm and helpful". The model now adds promises that are in no document. The reviewer sees the numbers beside the changed sentence and refuses. The next version asks for a friendly first line only. It passes, and the tag in Git says which version is in production.

## How to decide

> Can you say **which prompt** gave yesterday's answer, and **who** changed it? If not, start with files in Git and the version in the traces.

## Common trap

Editing the agent in the portal "just quickly". Git then no longer shows what runs, and the next release brings the old text back.

## Try it

Plan the folders for one prompt: text, settings, test questions, results. Then write the rule that stops a bad change.

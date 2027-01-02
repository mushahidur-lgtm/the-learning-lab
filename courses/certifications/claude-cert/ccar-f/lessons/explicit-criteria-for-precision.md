Claude can apply a clear rule in the same way each time. It can't apply "be careful" in the same way each time.

## What to know

- **Say what to report and what to skip.** "Report bugs and security problems. Skip formatting and naming."
- **Describe the case, not the feeling.** "Flag a comment only if it says something that the code doesn't do" works better than "check that comments are accurate".
- **"Be conservative" and "only report what you are sure about" don't help much.** Each reader draws that line somewhere else, and so does a model. Write down the category.
- **Define each level of severity**, with a short code example.
- **False alarms spread.** If one category is mostly wrong, developers stop reading the good ones too. Turn that category off for a while, improve its prompt, and then bring it back.

## Worked example

A review tool comments on every pull request. After a month, the developers ignore it. The team counts:

| Category | Comments | Useful |
|---|---|---|
| Security | 40 | 36 |
| Wrong results | 65 | 52 |
| "Unclear comment" | 210 | 19 |

The third category drowns the others. The team does three things.

**Today:** it turns the category off. The next day, people read the security comments again.

**This week:** it writes a better rule.

```text
Before: "Flag comments that are unclear or could be better."
After:  "Flag a comment only if it contradicts the code next to
         it. Example: the comment says 'returns null if missing',
         and the function throws an error. Skip comments that
         are short, old or badly worded."
```

**Then:** it defines the levels.

| Level | Meaning | Example |
|---|---|---|
| High | Data is lost or exposed | SQL text built from user input |
| Medium | A wrong result in a normal case | `<` where `<=` is meant |
| Low | A wrong result in a rare case | An empty list isn't handled |

The team tests the new rule on old pull requests. When most of its comments are useful, the category comes back.

## How to decide

> Would two people who read your rule mark the same lines? If not, Claude can't be consistent either.

## Common trap

Adding "only report high-confidence findings". The model's confidence isn't your criterion, and it can be sure and wrong.

## Try it

Take one vague sentence from a prompt for reviews. Turn it into a rule with one example to report and one to skip.

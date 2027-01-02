A claim without its source can't be checked. Sources get lost when findings are summarised.

## What to know

- **Pass claims on as data:** the claim, the source, the exact passage and the date. Each later agent keeps these links when it combines findings.
- **If two good sources disagree, show both.** Name them, and mark the conflict. Don't choose one in silence, and don't calculate an average.
- **The agent that reads the documents** returns both values with a note. The coordinator decides what to do before the report is written.
- **Dates prevent false conflicts.** Two different numbers may simply come from two different years.
- **Separate what is settled from what is disputed.** Keep how the source describes itself, for example "estimate" or "survey of 200 people".
- **Let the content choose the form:** figures in a table, news as text, technical findings as a list.

## Worked example

"How many people in the country cycle to work?" Two subagents report:

```json
[
  { "claim": "9% cycle to work",
    "source": "National census", "date": "2021",
    "method": "question to all households" },
  { "claim": "16% cycle to work",
    "source": "Cycling association", "date": "2024",
    "method": "online survey, 1,200 members" }
]
```

A bad report says: "About 12% cycle to work." Nobody has measured that number, and no reader can check it.

A good report says:

| Source | Year | Figure | Method |
|---|---|---|---|
| National census | 2021 | 9% | All households |
| Cycling association | 2024 | 16% | 1,200 members, online |

The figures differ. They come from different years, and the second survey asked only members of the association.

Then the report has two parts. "Well supported": more cycle paths were built since 2021, which three sources confirm. "Disputed": how many more people use them.

If the subagents had sent only "9%" and "16%", the coordinator would have seen a contradiction. With the year and the method, it sees the explanation.

## How to decide

> Could a reader follow each number back to a document? If not, the link broke somewhere earlier.

## Common trap

Making the report look tidy. A single number reads better than two, but it hides the doubt from the person who has to decide.

## Try it

Write two different figures for the same market in the way a reader should see them: with source, year and method.

When results vary, show Claude what you want instead of describing it again.

## What to know

| Technique | Use it when |
|---|---|
| Two or three examples of **input and output** | A description is understood in different ways |
| **Tests first**, then share the failures | Correct results matter, and you can check them |
| **Interview:** Claude asks you questions | You don't know the area well |
| **One exact case**, with input and expected output | One special case goes wrong, such as an empty value |

- Write tests for normal behaviour, edge cases and speed **before** the code. Each failure is then precise feedback.
- In an interview, Claude raises things you didn't think of: what happens if the cache is old, or if the service is down?
- **Problems that affect each other** go into one message, with all the details. Claude can then find a solution that fits all of them.
- **Independent problems** go one after the other. Each fix stays small and easy to check.

## Worked example

"Turn these names into short codes." Claude makes `ANNA-K`, then `akowalska`, then `AK1`. The person explains it three times, each time with more words. Two examples end it:

```text
"Anna Kowalska"       becomes  "kowa-an"
"José de la Cruz"     becomes  "cruz-jo"
```

The second example answers questions that the description never mentioned: what happens to accents, and which part of a long name counts.

Then a script stops at people without a first name. Instead of "please handle empty values", the person writes:

```text
input:     first = null, last = "Okafor"
expected:  "okaf-xx"
now:       the script stops with an error
```

At the end, three problems are left. The codes aren't unique, they are too long for the label, and a button has the wrong colour. The first two belong together, because a longer code could be unique, but wouldn't fit. They go in one message. The button can wait for its own.

## How to decide

> Understood in two ways: examples. Must be correct: tests. New territory: an interview.

## Common trap

Writing the same paragraph for the fourth time, with stronger words. One example would end the confusion.

## Try it

Take a vague request that you made recently. Replace it with two examples, one of them an edge case.

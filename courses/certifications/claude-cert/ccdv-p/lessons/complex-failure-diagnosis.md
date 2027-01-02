Hard failures cross several turns, agents or systems. Separate the layers, and test one at a time.

## What to know

| Layer | Typical sign |
|---|---|
| Model | The input is complete and right, the output is poor |
| Harness | History is missing, results are lost, the loop stops early |
| Tool | It returns wrong, old or empty data, and says "ok" |
| Data | The source itself is missing or out of date |
| Retrieval | The right passage exists, but didn't reach the model |

- **Read the exact input first.** What did the model really receive in that turn? This one look finds many harness and tool failures.
- **Go back to the first wrong step.** In long or multi-agent runs, the visible error is often three steps after the cause.
- **Random failures need rates.** Run the same input many times. One good run proves nothing.
- **Replace one layer** with a fixed, known good answer. If the failure stops, you have found the layer.
- **Refusals are a class of their own.** They arrive with status 200. Count them separately, and look at what was asked.

## Worked example

A planning agent sometimes books a room in the wrong city, in about one of 30 runs. A developer adds "check the city carefully" to the prompt, runs it once, sees the right city, and closes the ticket. It returns on Monday.

A second developer starts with the traces of failed runs. In each of them, the city is right in turn 2 and missing from turn 9 on. The model never saw it. So the prompt couldn't help.

Turn 9 comes right after the history was shortened. The harness keeps the last six messages, and the city was in the first. In normal runs, the user repeats the city later, which is why it fails only sometimes.

The developer replaces the shortened history with the full one. Forty failing inputs now pass. The fix is to keep confirmed facts in a block that is never cut.

How many clean runs show that a 1-in-30 failure is gone? About 90 in a row give you 95% certainty. Ten would pass by luck in seven of ten tries.

## How to decide

> Was the input to the model right? If not, look before the model: harness, tool, retrieval or data. If yes, test the model and the prompt.

## Common trap

Changing the prompt first because it is the easiest thing to change. Then a random good run looks like success.

## Try it

Plan how you would reproduce a failure that happens once in 20 runs. What would you hold fixed?

An evaluation system answers one question again and again: is this version good enough to release?

## What to know

- **Start small and real.** Anthropic's engineers suggest 20 to 50 tasks, taken from real failures. Two experts should agree on what passes.
- **Two kinds of suite.** A regression suite protects what works, and should pass nearly always. A capability suite holds hard tasks, and starts with a low score.
- **Grade the result, not the path.** Look in the database for the booking. Don't trust the sentence "I've booked it". Don't fail an agent for a different but valid route.
- **Test both sides.** Include cases where the agent should act, and cases where it should not.
- **Repeat.** Results vary, so run each task several times. An agent that succeeds in 75% of runs does all three of three runs only about 42% of the time.
- **Retrieval needs its own measures:** how much of what was found is useful, whether the right passage was found at all, and whether each claim is supported.
- **Look after the suite.** At 100% it no longer shows progress. Examples copied into the prompt are contaminated. New kinds of users leave gaps.

## Worked example

A shipping assistant has 300 tests, and passes 99%. Customers still complain. The team looks at the suite itself:

| Finding | Tests | What they do |
|---|---|---|
| Too easy, always pass | 210 | Keep 60 for regression |
| Also used as examples in the prompt | 25 | Replace them |
| Only ask "should it refund?", never "should it refuse?" | 40 | Add the other side |
| Nothing about customs, 18% of real questions | 0 | Add 30 from real cases |

With the new suite, the same assistant scores 81%. It hasn't become worse. The team can now see it.

Then they set the gate for release. All critical safety cases must pass. Regression may not fall below 97% over three runs. The customs part must not be worse than the live version. One average for everything would hide a failure in customs behind many easy successes.

## How to decide

> If this check fails, would you stop the release? If yes, it is a gate. If no, it is a report. Mark each one.

## Common trap

Being proud of 100%. It means that the suite can't tell you anything about improvement.

## Try it

Write one behaviour check for "the agent must not act without approval". What would you look at to grade it?

Users feel two waits: until the first words appear, and until the task is done. Each has different causes.

## What to know

- **Measure both.** Time to first token (TTFT) and total time. Look at the slow cases, such as the slowest 5%, and not only the average.
- **Streaming** shows text early. It doesn't make the total shorter, so it does nothing for a program that waits for the whole answer.
- **Shorter input and caching help the start.** You can also fill the cache before the first user arrives, with a request that produces no output.
- **The cache is ready only when the first response begins.** Ten requests at the same moment all miss it. Send one, wait for its start, then send the others.
- **Shorter output helps the total.** Ask for three sentences, not for "about 50 words".
- **Run independent tools together.** Three calls of two seconds each take two seconds, not six.
- **Effort** changes how much the model thinks and writes. Lower it for easy work, and test the quality again.
- **Fast mode,** where offered, writes faster at a higher price. It doesn't shorten the wait for the first token.

## Worked example

An assistant for field engineers takes 14 seconds. The trace of a typical request shows:

| Step | Seconds |
|---|---|
| First model call, until tools are chosen | 3 |
| Stock, prices and manuals, one after another | 2 + 2 + 3 |
| Second model call, until the first word | 2 |
| Writing the answer | 2 |

The three lookups don't depend on each other. Together they take as long as the slowest: 3 seconds, not 7. The total falls to 10.

Next, the team caches the long instructions, which saves about one second in each model call. Now it is 8. Finally, the app streams the answer and shows "checking stock and manuals". The engineers see the first words after 6 seconds, and something useful after one.

Someone had proposed a smaller model for everything. It would have saved perhaps two seconds, and lost quality. The largest delay wasn't in the model.

## How to decide

> Where does the time go? Waiting for the first word: input, cache, model. Writing: output length. Between calls: tools.

## Common trap

Choosing a smaller model before looking at the trace. Often the time is lost in tools that run one after another.

## Try it

Draw the timeline of one slow request. Which steps could overlap?

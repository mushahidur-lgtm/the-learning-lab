Claude isn't the same in every product. The Claude app, Claude Code and your own application each give it different instructions, tools and context. Through the API, Claude knows only what you send. Your application's boundary is the line that this content crosses.

## What to know

- Don't assume that something from the Claude app exists in an API call. Project files, memory and the app's own system prompt don't come along.
- Claude Code reads `CLAUDE.md` and settings files. The Agent SDK also loads them by default, unless you choose other setting sources. The Messages API never does.
- Skills don't sync between surfaces. One that you upload in the app isn't available through the API until you add it there.
- Cloud platforms such as Amazon Bedrock and Google Cloud offer Claude too. Features and model names can differ from the first-party API, so check before you move.
- **Going in:** send only the fields that the task needs. Remove personal data that Claude doesn't need. Mark outside content as data.
- **Coming out:** validate the shape and the meaning before the answer reaches a database, a page or another system.
- **Sessions:** decide who keeps the conversation: your database, the Agent SDK's files, or a managed service. Then decide how long it is kept, and who can read it.
- **Schema:** choose fields for the code that will use them, and include a way to say "unknown".

## Worked example

A team writes a good prompt in a Claude Project that holds their price list. They paste the prompt into an API call, and Claude invents prices.

Nothing is wrong with the prompt. In the app, the Project supplied the price list. In the API, nobody did. The correction is to send the current prices with the request, or to offer a lookup tool, and to say what to answer when a price is missing.

## How to decide

> For each piece of data, ask who supplies it, whether Claude needs it, and where it is stored afterwards. If you can't answer all three, the boundary isn't designed yet.

## Common trap

Testing in the app and shipping through the API. You tested the prompt plus everything that the app added.

## Try it

Draw your application as a box. List everything that crosses its edge, in each direction. Mark what is personal, what comes from strangers, and what you check before you use it.

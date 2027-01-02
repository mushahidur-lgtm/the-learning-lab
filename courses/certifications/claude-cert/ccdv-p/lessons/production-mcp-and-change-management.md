Servers, models and prompts all change. Each change needs a version, a test and a way back.

## What to know

- **Remote MCP servers need an owner,** monitoring and authentication. Over HTTP, MCP uses OAuth. A server must accept only tokens that were issued for it, and must not pass a client's token on to another service.
- **Adding an optional field is safe.** Renaming or removing one breaks clients. Offer the new version next to the old one, then retire the old.
- **A description is part of the behaviour.** A new sentence in a tool description can change when Claude calls it, with no change in code.
- **Models retire.** Anthropic announces it, with at least 60 days' notice for public models. After that, requests fail. Cloud platforms can have their own dates.
- **Keep a list of differences** between platforms: features, limits, model names, dates. A gateway gives you one place for access, routing and logs, but it doesn't remove those differences.
- **Version prompts like code:** a number, a reason, a test result, and the number in each trace.
- **Release in stages.** A small share first, compared with the old version at the same time.

## Worked example

A team must leave a model that retires in eight weeks. Someone suggests changing the model name and "tidying the prompt" on the same day.

They plan it in steps instead:

1. Run the test suite on the new model with the old prompt. Scores stay the same, but answers are longer, and one parser fails.
2. Change the prompt for that one problem. Test again.
3. Send the new pair a copy of live traffic, without showing its answers.
4. Give it 5% of users for three days, then 25%, then all.
5. Stop and return if solved cases fall by two points, or if cost rises by 20%.

At 25%, complaints rise a little in one country. The prompt number in the traces shows that only the new version is affected. They go back in two minutes, fix it, and start again at 5%.

## How to decide

> Could you undo this change in five minutes, and would you notice that you need to? If not, it isn't ready.

## Common trap

Changing the model and the prompt in one step. If quality falls, you can't tell which one did it.

## Try it

Write a rollout plan for a new prompt: the stages, what you compare, and the number that sends you back.

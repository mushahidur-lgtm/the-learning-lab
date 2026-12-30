In Microsoft Foundry you deploy a model, try it in the playground, then call it from an app. An agent adds instructions and tools.

## What to know

- The system prompt sets the role, rules and tone. The user prompt asks the question.
- Good prompts are specific and give context, a format and sometimes an example.
- Deploy a model from the catalogue. Your code refers to the deployment name.
- A chat app keeps the conversation and sends it with each new message.
- An agent has a model, instructions and tools. Test it in the portal, then connect a small client.
- Prefer signing in with Microsoft Entra ID to storing keys in code.

## How to decide

> Only answers questions: a chat app. Needs tools or actions: an agent.

## Common trap

Using the model's catalogue name when the code expects your deployment name.

## Try it

Deploy a model, write a system prompt that limits it to one topic, and try to get it off topic.

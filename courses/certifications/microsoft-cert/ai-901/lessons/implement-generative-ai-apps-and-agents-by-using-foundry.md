In Microsoft Foundry you choose a model, deploy it and try it in the playground. Then you call it from your own code. An agent goes one step further: it keeps its instructions and tools in Foundry, and your app only talks to it.

## What to know

- The **system message** sets the role, the limits, the tone and the format. It guides the model but doesn't guarantee that it obeys, so test it. Say what to do when a request is out of scope.
- The **user prompt** holds the question and its data. Good prompts are specific, and give context, a format and sometimes an example.
- **Deploying** a model gives it a deployment name. By default that is the model's name, and you can change it. Your code sends the **deployment name** as `model`.
- The **playground** lets you test a deployment without code.
- `AIProjectClient` connects to a project by its **endpoint**. `DefaultAzureCredential` signs in with Microsoft Entra ID, so no key sits in your code.
- A model remembers nothing by itself. Send the earlier messages again, or let the service link them with `previous_response_id` or a conversation.
- An **agent** has a model, instructions and tools. Each change makes a new version.

## Worked example

A small chat app for a library, in Python:

```python
from azure.identity import DefaultAzureCredential
from azure.ai.projects import AIProjectClient

project = AIProjectClient(
    endpoint="your_project_endpoint",
    credential=DefaultAzureCredential(),
)
client = project.get_openai_client()

first = client.responses.create(
    model="library-chat",  # the deployment name
    instructions="Answer only questions about the library. "
    "For anything else, say that you can't help.",
    input="When are you open on Sunday?",
)
print(first.output_text)
```

The next question is "And on Monday?". It makes sense only with the first one, so the app adds `previous_response_id=first.id` to the next call. It sends the instructions again too.

Later the library wants the app to look up books. The team creates an agent in Foundry with a search tool and tests it there. The client then passes `agent_name="library-agent"` to `get_openai_client` and sends only the question. The instructions live in the agent.

## How to decide

> It only answers: call a model. It needs tools, or several apps share the same instructions: make an agent.

## Common trap

Sending the catalogue name of a model when its deployment has another name. The call fails, although the model is there. Look up the name in your list of deployments.

## Try it

Deploy a model and write a system message that limits it to one topic. Say what it should answer to anything else. Then try five ways to get it off topic, and improve the message after each one that works.

An agent chooses its own next step. You give it a role, tools and limits, and your code does the work that it asks for. Most of the exam's agent questions are about those limits.

## What to know

**Defining an agent**

- Instructions hold the **role, the goal, the limits** and what to do when it's stuck.
- A **conversation** keeps the messages of one talk. **Memory** (preview) keeps facts about a user for longer.
- Each change makes a new **version**, so you can compare and go back.

**Tools**

| Tool | Use it for |
|---|---|
| Function | Your own code, run by your app |
| OpenAPI | An existing web API |
| MCP | A server that offers several tools |
| Search or knowledge base | Facts from documents |
| Content Understanding | Data from documents, images or recordings |
| A2A | Another agent |

- The model reads the **name, description and parameters** of a tool to choose it. Unclear texts lead to wrong calls.
- With `strict`, the arguments must follow the schema. They can still be wrong, so check them.
- `tool_choice` says whether the model may, must or must not call a tool.

**Several agents**

- **In sequence:** each passes its result on. **Handoff:** one passes the whole talk to a specialist. **With a manager:** one agent plans and gives out the work.
- Build these in code with **Microsoft Agent Framework**. Foundry's visual workflows were retired on 1 December 2026.

**Evaluating**

- Look at the steps, not only at the end: right tool, right arguments, result used, task finished.

## Worked example

With function calling, the model never runs your code. It asks, and your app answers:

```python
response = client.responses.create(
    input="Where is order 815?",
    conversation=conversation.id,
)
results = []
for item in response.output:
    if item.type == "function_call" and item.name == "get_order":
        order = get_order(**json.loads(item.arguments))
        results.append({
            "type": "function_call_output",
            "call_id": item.call_id,
            "output": json.dumps(order),
        })
if results:
    response = client.responses.create(
        input=results,
        conversation=conversation.id,
    )
print(response.output_text)
```

The `call_id` links each result to its request. In `get_order`, the code checks that the order belongs to this customer. The model can't be trusted with that.

Later the agent should cancel orders too. That changes something, so the app shows the order to the customer and waits for a yes before it runs the call.

## How to decide

> Start with one agent and a few good tools. Split it when parts need other permissions, other knowledge or another owner.

## Common trap

Judging only the final answer. An agent can be right by luck after calling the wrong tool, and fail the next time. Read the trace and score the steps.

## Try it

Write two tool schemas for an agent that changes delivery dates. One reads and one writes. Say which needs approval, and what your code checks before each.

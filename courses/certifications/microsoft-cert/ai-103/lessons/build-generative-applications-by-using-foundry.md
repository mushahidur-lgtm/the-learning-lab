A generative app sends a model instructions, context and a question, and checks what comes back. The model call is a few lines. The work is in the context, the format and the test.

## What to know

**Calling a model**

- `AIProjectClient` connects to your **project** by its endpoint. `DefaultAzureCredential` signs in without a key.
- The client from `get_openai_client()` calls any deployment in the project. You pass the **deployment name** as `model`.
- The app, its deployments, its connections and its traces then belong to one project.
- Pick the model by the task: a large one, a small one, one for code, or a multimodal one for images.

**Retrieval-augmented generation (RAG)**

1. Search your own content with the question.
2. Put the best pieces, with their sources, into the prompt.
3. Tell the model to answer only from them, and to say so when the answer isn't there.

**Workflows**

- Use fixed **steps in code** when you know the order, such as extract, check, write.
- Use a **tool** when the model needs live data or an action.
- Use **structured output** when code reads the answer. The model then follows your JSON schema.

**Evaluation**

| Question | Evaluator |
|---|---|
| Is it invented, or in the sources? | Groundedness |
| Does it answer the question? | Relevance |
| Is anything important missing? | Response completeness (preview) |
| Did the search find the right text? | Retrieval |
| Is it harmful? | Safety evaluators |

Response completeness needs a model answer to compare with.

## Worked example

A hotel group turns guest emails into bookings. Code reads the result, so it must have a fixed shape:

```python
from pydantic import BaseModel

class Booking(BaseModel):
    guest: str
    arrival: str
    nights: int

client = project.get_openai_client()
result = client.responses.parse(
    model="booking-model",  # the deployment name
    instructions="Read the booking from the email. "
    "Write the arrival date as YYYY-MM-DD.",
    input=email_text,
    text_format=Booking,
)
booking = result.output_parsed
```

`project` is an `AIProjectClient`, as in the course for AI-901. The schema guarantees the shape, but not the truth. So the code also checks that the date lies in the future and that the hotel has a free room. If the email names no date, the app asks the guest.

Before release, the team runs 100 old emails through the app and compares each field with the real booking.

## How to decide

> Facts from your content: RAG. Live data or an action: a tool. Fixed order: steps in code. Code reads the answer: structured output.

## Common trap

Blaming the model for a wrong RAG answer. First look at the pieces that the search returned. If the right text isn't among them, a better prompt or a larger model can't help.

## Try it

Write ten questions for an app that answers from documents you know. Two of them should have no answer there. Decide for each what a good reply looks like. That's your first test set.

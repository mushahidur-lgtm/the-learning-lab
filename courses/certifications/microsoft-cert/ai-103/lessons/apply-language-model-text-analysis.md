A model can pull facts out of a text, judge its tone, translate it and shorten it. The skill is to ask in a way that code can use, and to notice when a ready-made service does it better.

## What to know

**Facts from a text**

- Name the fields, describe each one and give a **JSON schema**. Say what to do when something is missing, or the model may invent it.
- Give a fixed list for topics. Free topics come back in ten different spellings.

**Tone and risk**

- Sentiment says positive or negative. **Tone** says polite, angry or worried. Ask for both apart, with the sentence that shows it.
- **Content Safety** finds harmful text. **PII detection** in Azure Language finds and hides personal data.

**Model or service?**

| Task | Good start |
|---|---|
| Entities, topics, tone in your own categories | A model with a schema |
| Personal data, hidden in the same way each time | Azure Language |
| Harmful content with severity levels | Content Safety |
| Whole files translated, with the layout kept | Azure Translator |

Sentiment, key phrases and summaries in **Azure Language** retire on 31 March 2029. Use a model for them in new apps.

**Translation**

- **Azure Translator** handles large amounts, many languages and whole documents. A glossary keeps your terms. Newer versions can also use a language model of your choice.
- Call a **model** directly when the translation needs context or a certain tone.

**Summaries for a profession**

- Say who reads it, what must be in it and what must never be left out. Ask for the source of each statement, so that a person can check it.

## Worked example

A bank sorts complaints. Each needs facts for the system and a summary for the compliance team:

```python
from typing import Literal
from pydantic import BaseModel

class Complaint(BaseModel):
    product: Literal["card", "loan", "account", "other"]
    amount: float | None
    tone: Literal["calm", "worried", "angry"]
    evidence: str
    summary: str
```

1. PII detection hides names and numbers first. The model doesn't need them.
2. The model fills the schema. `None` lets it say that no amount is given.
3. `evidence` holds the sentence that shows the tone, so staff can check it.
4. The instructions say that the summary must name every deadline and every promise that the bank made.
5. Letters in other languages go through Translator, with a glossary for the product names.

The test uses 150 old complaints. At first the model calls half of them angry. With two examples of "worried", that gets better.

## How to decide

> Your own categories: a model. A standard check with the same result each time: a service. Many files with their layout: Translator.

## Common trap

Asking for a summary "for compliance" without saying what matters. It reads well and leaves out the one deadline that counts. List the parts that must be there.

## Try it

Take an email that you got. Write a schema with five fields for it. Mark those that can be missing, and say what the model should return then.

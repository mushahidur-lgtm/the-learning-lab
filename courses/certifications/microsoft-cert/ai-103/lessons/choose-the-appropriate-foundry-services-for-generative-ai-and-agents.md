Before you build, decide three things: which model answers, where its facts come from, and who runs the agent. Most questions in this part describe a need and ask for the service that meets it with the least work.

## What to know

**Models**

- A **small model** is cheaper and faster. Use it when it passes your own test. A **large model** is for hard reasoning.
- A **multimodal model** takes images as well as text, and answers questions about them.
- An **embedding model** turns content into vectors for search. It writes no answers.
- **Model router** is one deployment that sends each request to a suitable model. Use it when easy and hard requests arrive mixed.
- **Foundry Tools** are ready-made services, such as Azure Speech, Translator and Document Intelligence. Use them for a standard task with the same output every time.

**Knowledge, memory and tools**

| Need | Service |
|---|---|
| Company content for one or more agents | A Foundry IQ knowledge base |
| A few files for one agent | The file search tool |
| Facts about a user, kept between visits | Agent memory (preview) |
| The same tools for many agents | A toolbox |

Azure AI Search is now called **Foundry IQ**. The exam may use either name.

**Ways to search**

- **Keyword** search finds exact words, codes and names.
- **Vector** search finds the same meaning in other words.
- **Hybrid** search runs both and merges the results.
- **Agentic retrieval** splits a complex question into smaller searches. It takes more time.

**Agents**

- A **prompt agent** is a model, instructions and tools. Foundry runs it.
- A **hosted agent** is your own code in a container, in any framework. Foundry gives it an endpoint, an identity and scaling.

## Worked example

A bike maker wants a help agent for its repair shops. Mechanics send a photo and a question. The answer must come from 3,000 manuals, and part numbers must match exactly. The agent should also remember each shop's language.

1. The photos call for a **multimodal model**.
2. The manuals go into a **knowledge base**. Two other agents need them too, so they share it.
3. Part numbers need exact words, and questions need meaning. That makes it **hybrid search**.
4. The language is a fact about one user. It belongs in **memory**, not in the manuals.
5. A model, instructions and tools are enough, so a **prompt agent** will do. Nobody has to run a container.

## How to decide

> Take the simplest service that meets every stated need. Move to your own code or a larger model only when a test shows that you must.

## Common trap

Mixing up memory and knowledge. Memory holds what the agent learned about a user. A knowledge base holds what the organisation wrote down. A return policy in memory goes out of date, and nobody notices.

## Try it

Think of an assistant for your own work. Write down its model, its source of facts, its way to search and its type of agent. Give one reason for each. Then change one need, such as "it must also read photos", and see which choices change.

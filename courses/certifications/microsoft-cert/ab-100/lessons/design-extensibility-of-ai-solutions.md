Extending means giving an agent more: another model, another system, or another place to work.

## What to know

**Agents for Microsoft Copilot**

| | Declarative agent | Custom engine agent |
|---|---|---|
| You bring | Instructions, knowledge, actions | Your own orchestration and models |
| Model and hosting | Copilot's | Yours, at extra cost |
| Starts by itself | No | Yes |
| Where | Microsoft 365 apps | Also outside Microsoft 365 |

**Models.** A prompt in Copilot Studio can use a model from Microsoft Foundry, also one that you tuned. That changes one prompt, not the model that leads the whole agent.

**Ways to reach a system from Copilot Studio**

| Way | Use it when |
|---|---|
| Connector or REST API | The system has an API |
| **MCP** server | Many agents need the same tools and data |
| Agent flow | The steps must run the same way each time |
| Another agent, for example by **A2A** | The other side reasons for itself |
| **Computer use** | There is only a screen, no API |

- **MCP** needs generative orchestration, and a topic can't call an MCP server directly. New or changed tools on the server reach your agent by themselves. That is handy, but it is also a risk, so connect only to servers that you trust, and review them.
- **Computer use** looks at the screen, clicks and types. It copes with a changed layout better than a script (**RPA**). RPA fits a stable screen, clear rules and high volume. Computer use needs its own limited account, a machine apart, and protection against instructions hidden on a page. The reviews by a person are no guarantee, because the model decides when to ask.

**Behaviour**

- **Reasoning** models suit problems with many steps. They are slower and cost more, so use them for the hard part only.
- **Voice** needs short answers, interruption (**barge-in**) and input by keys. Basic voice agents follow topics. Real-time voice agents hold a free conversation.

**In Microsoft 365.** Publish where people already work, such as Teams. An **agent in SharePoint** answers from a site, and shows only what the user may open.

## Worked example

A logistics company connects three systems:

| System | Choice | Reason |
|---|---|---|
| Modern CRM | Connector | It has an API |
| Own stock service, used by five agents | MCP server | Build once, use five times |
| Customs program from 2009, no API | Computer use | Only a screen |

For the customs program, the team makes an account that can enter forms but not send them. A person sends them. After two months, the maker of the program offers an API. The team replaces computer use, and each entry takes two seconds, not ninety.

## How to decide

> Is there an API? Use a connector, or MCP if many agents need it. Only a screen? RPA if it is stable and simple, computer use if it changes.

## Common trap

Giving computer use the account of an administrator because "it must be able to do everything". Then a hidden instruction on a web page can also do everything.

## Try it

Choose a way to connect an old desktop program, a modern CRM and a service that the whole company uses. Name one risk for each.

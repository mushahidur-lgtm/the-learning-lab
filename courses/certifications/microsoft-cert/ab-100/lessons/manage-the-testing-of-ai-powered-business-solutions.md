An agent can give a good answer in different words each time. So you test many cases against clear rules, not one exact sentence.

## What to know

**Process.** Write the rules, build a **test set**, run it, look at the failures, change, run the same set again. Use real questions, rare ones, and questions that the agent must refuse.

**Test methods in Copilot Studio**

| Method | Use it when |
|---|---|
| Answer quality | There is no expected answer. It judges relevance, groundedness, completeness, and if the agent tried to answer |
| Meaning match | The meaning must fit, and the words may differ |
| Keyword match | Certain words must appear |
| Exact match | The answer is a code or a number |
| Tool use | The right tool or topic must be called |
| Content safety | Nothing harmful may appear |
| Custom | You have your own rule, for example a correct refusal |

- Answer quality can mark a correct refusal as bad. Use a custom rule for those cases.
- Set the **pass mark** by risk. A help agent for colleagues may fail more often than one that talks to customers about money. Safety has the highest mark.

**Custom models.** Fix the criteria before training:

- test data that the model has never seen,
- a minimum score, compared with today's way of working,
- results for each group of people or cases, not only the average,
- limits for delay and cost.

**Prompts.** A good Copilot prompt names the goal, the context, the source and the form of the answer. Test it with normal, empty and strange inputs. **Batch testing** runs one prompt on many cases and gives a score.

**End to end over several Dynamics 365 apps.** Follow one business process through all apps. Check the data after each step, the rights of each role, and what happens when one step fails. Unit tests come first, then functional, process, end-to-end and **user acceptance** tests. Run **regression** tests again after each change.

**Test cases from Copilot.** AI can draft cases from requirements, knowledge or earlier chats. A person checks them, adds rare and harmful cases, and writes the expected result.

The tool **RSAT** for finance and operations has no support after 15 May 2027, so don't plan new tests on it.

## Worked example

A process goes from lead to invoice:

| Step | App | Check |
|---|---|---|
| Agent qualifies the lead | Sales | The reason is written down |
| Quote becomes an order | Sales, Supply Chain | Same customer, price and currency |
| Stock is too low | Supply Chain | The order waits, and the seller is told |
| Invoice | Finance | The amount is the same as in the order |

Each app passed its own tests. The end-to-end test fails at step 2: Sales sends the price without tax, and Supply Chain expects it with tax. Neither team could see this alone.

## How to decide

> Can two testers agree if an answer passes? If not, the rule is unclear. Fix the rule before the agent.

## Common trap

Testing only with questions from the builder. The builder knows the right words, and users don't.

## Try it

Write six cases for one agent: two normal, two rare, one that it must refuse, and one with a broken tool. Choose a method for each.

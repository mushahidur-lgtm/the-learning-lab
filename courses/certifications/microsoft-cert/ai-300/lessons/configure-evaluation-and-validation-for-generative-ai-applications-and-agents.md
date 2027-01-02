An **evaluation** turns "it seems good" into numbers. Good numbers can stop a bad release.

## What to know

**Test data**

- One line for each case, in JSONL or CSV: the question, and if needed the context, the answer and the expected answer (**ground truth**).
- Use real questions, hard cases, and questions that the app should **refuse**.
- **Data mapping** tells each evaluator which column to read. `{{item.query}}` is a column of your data. `{{sample.output_text}}` is the answer made during the run.

**Quality**

| Evaluator | Question |
|---|---|
| Groundedness | Is everything supported by the context? |
| Relevance | Does it answer the question? |
| Coherence | Do the ideas follow each other? |
| Fluency | Is the language good? |
| Response completeness | Is anything from the expected answer missing? |
| Retrieval | Did the search find the right texts? |

- A **judge model** gives 1 to 5 points. From 3 points the case passes, unless you change the limit.
- F1, BLEU and ROUGE compare the words with an expected answer. They need no judge.

**Safety**

- Evaluators look for violence, hate, sexual content, self-harm, protected material and unsafe code. The result is a **defect rate**: the share of bad answers.
- *Indirect attack* checks if the app obeys instructions hidden in a document.
- The **AI Red Teaming Agent** attacks the app by itself. Its number is the **attack success rate**, and lower is better.

**Agents**

Also check **task completion**, **task adherence** (did it follow its rules?), **intent resolution** and **tool call accuracy**.

**Your own rules**

Start with the built-in evaluators, and add your own for what is special in your field. A **rubric** lets a judge model use your criteria. An **endpoint-based** evaluator calls your own code or service.

**Automate**

Run evaluations in the pipeline, and block the merge when the **pass rate** is too low.

## Worked example

A travel assistant answers from a rule book. Groundedness needs the texts that the search found:

```python
{
    "type": "azure_ai_evaluator",
    "name": "grounded",
    "evaluator_name": "builtin.groundedness",
    "initialization_parameters": {"deployment_name": judge},
    "data_mapping": {
        "query": "{{item.query}}",
        "context": "{{item.context}}",
        "response": "{{sample.output_text}}",
    },
}
```

The result: relevance 4.6, groundedness 2.8. The assistant answers the question well, with rules that it made up. The team looks at the lines with few points. In most of them, `context` holds only the title of the page. The search was the problem, not the prompt.

## How to decide

> Made something up: groundedness. True, but not asked: relevance. True, but half is missing: completeness. Wrong text found: retrieval.

## Common trap

Testing only questions that have an answer. Then nobody notices that the app invents one when it should say "I don't know".

## Try it

Choose four evaluators for an assistant that books rooms. Write the mapping and the pass mark for each.

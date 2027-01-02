**Fine-tuning** trains a model further with your examples. It changes **how** the model answers. For **what** it should know, use search. First try a better prompt, because training and hosting cost money.

## What to know

**Choose the method**

| Method | You give | Good for |
|---|---|---|
| Supervised (SFT) | Questions with the ideal answer | Format, style, a fixed task |
| Preference (DPO) | For each question, a better and a worse answer | Tone, taste |
| Reinforcement (RFT) | Questions and a **grader** that gives points | Tasks with several good ways |

- In **distillation**, a large model writes the examples and a small one learns from them. The small one is then cheaper and faster.
- The training type decides where it runs. **Standard** stays in the region. **Global** is cheaper, but the data may leave it. **Developer** is the cheapest and may be interrupted.

**Data**

- The format is JSONL, one example for each line. Keep three sets apart: training, validation and the final **test**.
- **Synthetic data** fills gaps. Foundry makes questions and answers from a document, or tool calls from an OpenAPI file.
- Read a sample before you train. Mistakes in the examples become mistakes of the model. Use **real** cases for the final test.

**Watch the training**

- Training loss goes down and validation loss goes **up**: the model learns by heart (**overfitting**). Use fewer epochs, a lower learning rate or more varied data.
- The last **checkpoint** isn't always the best. Compare them on the test set.

**From development to production**

1. Compare with the **base model** on the same test. No clear gain: stop here.
2. Deploy for a test, and check safety as well.
3. Give it a small part of the traffic, then more.
4. Keep the data and the settings. A tuned model has an end date too. After it, calls fail, so train again on a newer base model in time.

- Many deployments of tuned models cost money **every hour**, even without requests. Delete those that nobody uses.

## Worked example

A clinic wants letters in a fixed style. Prompts with five examples worked, but were long. A training line looks like this:

```json
{"messages": [
  {"role": "system", "content": "You write letters for the clinic."},
  {"role": "user", "content": "Knee, MRI normal, physio for 6 weeks"},
  {"role": "assistant", "content": "Dear colleague, ..."}
]}
```

(In the file, each example is on one line.) With 300 letters, the results are:

| | Style correct | Input tokens |
|---|---|---|
| Base model, long prompt | 88% | 2,900 |
| Tuned, last checkpoint | 90% | 250 |
| Tuned, middle checkpoint | 95% | 250 |

After the middle, the validation loss went up again. So the team takes the middle checkpoint. The opening hours are not in the training data. They change, so the app looks them up.

## How to decide

> Can you **show** the right answer? SFT. Can you only say which one is **better**? DPO. Can you **score** it reliably? RFT. Is it a **fact** that changes? Search, not training.

## Common trap

Testing with examples from the training set. The model has seen them, so the result looks wonderful and means nothing.

## Try it

Write three training examples for a fixed style. Then write the test that would stop the release.

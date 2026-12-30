Fine-tuning changes how a model behaves. Try prompting and RAG first, because it adds cost and upkeep.

## What to know

- Supervised (SFT): examples of input and ideal output. Good for style, format and narrow tasks.
- Preference (DPO): pairs of better and worse answers. Good for tone and judgement.
- Reinforcement (RFT): a grader scores the answers. Good when correctness can be scored.
- Synthetic data fills gaps. Check it for errors, copies and bias, and keep real data for testing.
- Watch training and validation loss. If validation gets worse while training improves, it is overfitting.
- Compare with the base model on the same tests, then release it like any other model.
- When the base model retires, you will need to tune again.

## How to decide

> Can you show the right answer? SFT. Only say which is better? DPO. Only score it? RFT.

## Common trap

Fine-tuning to add facts. Use RAG for knowledge that changes.

## Try it

Write five training examples for a consistent support tone, and say what you would test.

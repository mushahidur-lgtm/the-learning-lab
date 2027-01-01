For text, you can ask a deployed model or call a ready-made language feature. For speech, you can use Azure Speech or a model that takes audio directly. The exam asks you to choose, and to recognise the few lines of code behind each.

## What to know

Text:

- A **deployed model** can find sentiment, topics and summaries from a prompt. Ask for a fixed format, so that your code can read the answer.
- **Azure Language** has ready-made features. Microsoft recommends its entity detection, language detection and detection of personal data for new projects.
- Its key phrases, sentiment and summaries are older features. They retire on 31 March 2029, and Microsoft sends new projects to Foundry models.

Speech:

- **Azure Speech** turns speech into text, and text into speech. You need the resource's endpoint and a way to sign in.
- `SpeechRecognizer` listens, and `SpeechSynthesizer` speaks. `SpeechConfig` holds the connection, the language and the voice. `AudioConfig` chooses a microphone or a file.
- `recognize_once_async` handles one utterance. It stops at a silence, or after 30 seconds. Use continuous recognition for longer audio.
- **SSML** is a markup language for the voice, speed, pitch, pauses and pronunciation.
- An **audio model** hears the spoken prompt itself, and can answer in text or speech. For a live conversation, choose a realtime model.

## Worked example

A shop wants the mood and topic of each customer comment. The app asks a deployed model:

```python
result = client.responses.create(
    model="shop-model",
    instructions="Return one line: sentiment, main topic. "
    "Sentiment is positive, negative or neutral.",
    input="The jacket is lovely, but it came two weeks late.",
)
print(result.output_text)
```

The first test returns "mixed, delivery". The instructions allowed three words, and the model used a fourth. So the app checks each answer against the allowed words, and the team adds a rule for comments with two sides.

Next, the shop wants to take comments by phone. Azure Speech turns each call into text, and the same code does the rest. Calls last minutes, so the team uses continuous recognition.

## How to decide

> Mood, topics or a summary in a new app: a deployed model. Personal data or named entities in a fixed format: Azure Language. Transcripts and chosen voices: Azure Speech. A spoken conversation: an audio model.

## Common trap

Using `recognize_once_async` for a meeting. It returns the first sentence or so, without an error, and the rest is missing.

## Try it

Build a small app that takes a typed comment and prints its sentiment and topic. Test it with a happy, an angry, a mixed and an empty comment. Then decide what your code does when the answer isn't one of the allowed words.

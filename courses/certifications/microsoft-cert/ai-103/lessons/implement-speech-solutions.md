In speech, the main question is time. Does someone wait for the answer, second by second, or may it take an hour? After that you choose how the words are recognised, spoken and translated.

## What to know

**Speech to text**

| Situation | Use |
|---|---|
| Live talk, with words appearing as they're said | Real-time transcription |
| One recorded file, needed soon | Fast transcription |
| A large archive | Batch transcription |

- **Diarization** marks who spoke.
- A **phrase list** helps with a few names or terms. It works at once and needs no training. Batch transcription doesn't support it.
- **Custom speech** trains a model with your own text and audio, for many special terms or noisy places. Measure it by the **word error rate**: lower is better.

**Text to speech**

- **SSML** controls voice, speed, pitch, pauses and pronunciation.

**Agents that talk**

- **Chain of parts:** speech to text, then a model, then text to speech. You choose each part and can check the text in between. Each step adds delay.
- **Voice Live** joins all of this in one connection. It handles noise, echo and interruptions.
- A model that takes **audio** directly can also use how something is said, which a transcript loses.

**Translation**

- **Speech translation** turns speech into text or speech in another language while someone talks.
- **Live Interpreter** finds the spoken language by itself, and follows when it changes.

## Worked example

A clinic wants a phone line that books appointments, and a search over 20,000 old recordings.

**The phone line.** Callers talk over the agent and pause in the middle of a date. The team chooses Voice Live, which notices interruptions and waits for the end of a sentence. Twelve doctors' names are often misheard, so they go into a **phrase list**. The agent repeats the date and the name before it books.

**The archive.** Nobody waits, so it's batch transcription, with diarization. The phrase list can't help here. The team first measures the normal model on ten recordings that a person wrote down. Names of medicines are often wrong. So the team trains **custom speech** with a list of medicines and sample audio, and measures again. Only because the word error rate falls clearly do they use it.

Recordings of patients are sensitive. The clinic asks for consent, limits who can open them and deletes them on time.

## How to decide

> Someone is talking now: real time. A file, soon: fast. Thousands of files: batch. A few hard words: a phrase list. Many: custom speech.

## Common trap

Training custom speech for five names. A phrase list does that in a minute. The other way round, a phrase list with thousands of terms slows recognition down and can make it worse.

## Try it

Choose a place where people talk, such as a shop or a train. Write down ten words that a speech service would get wrong there. Would you use a phrase list or a trained model, and why?

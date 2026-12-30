Text and speech features can come from a general model with a prompt, or from a ready-made service.

## What to know

- Text analysis finds sentiment, entities, key phrases, language and summaries.
- A language model can do the same from a prompt, and handles unusual instructions better. A dedicated service gives a more predictable format.
- Azure Speech provides speech to text, text to speech and translation.
- Some multimodal models take spoken input directly and can answer it.
- SSML lets you adjust the voice, speed and pauses of synthetic speech.

## How to decide

> Fixed, common task: the dedicated service. Flexible or combined task: a model.

## Common trap

Forgetting that the app needs the right region and resource, and permission to use the microphone.

## Try it

Build a small app that takes a customer comment and returns its sentiment and the main topic.

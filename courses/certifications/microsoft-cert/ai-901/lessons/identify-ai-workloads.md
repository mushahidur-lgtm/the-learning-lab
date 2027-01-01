A workload is a type of task. Many exam questions describe a situation and ask which workload fits. You can nearly always find it by asking two things: what goes in, and what has to come out?

## What to know

| Workload | In | Out |
|---|---|---|
| **Generative AI** | A prompt | New text, code or a picture |
| **Agentic AI** | A goal | Steps and actions, taken with tools |
| **Text analysis** | Text | Facts about the text |
| **Speech recognition** | Spoken words | Text |
| **Speech synthesis** | Text | Spoken words |
| **Computer vision** | An image | A description, objects, or the text in it |
| **Information extraction** | Documents, images, audio, video | Named fields that a program can use |

Text analysis has four common techniques:

- **Keyword extraction** lists the main topics.
- **Entity detection** finds names, places, dates and amounts, and gives each one a type.
- **Sentiment analysis** says whether the tone is positive, negative or neutral.
- **Summarisation** makes the text shorter and keeps the main points.

In computer vision, **image classification** gives the whole picture one label. **Object detection** finds each object and where it is. **OCR** reads printed or written text.

Speech recognition can also tell speakers apart, which is called diarization. Speech synthesis lets you choose a voice, its speed and its pauses.

## Worked example

A hotel group receives phone calls, online reviews and paper invoices.

- Calls must become text with a name for each speaker: **speech recognition**.
- Managers want to know which reviews are unhappy: **sentiment analysis**. What do guests mention most? **Keyword extraction**.
- Each invoice must become a supplier, a date and a total in the accounts: **information extraction**.
- A guest writes "Move my stay to Friday", and the system checks the rooms and changes the booking: **agentic AI**, because it acts.

If the system only wrote a friendly reply and a person changed the booking, generative AI would be enough.

## How to decide

> Name the input and the output. Does it write something new? Generative. Does it act to reach a goal? Agentic. Does it pull set fields out of files? Information extraction.

## Common trap

Choosing entity detection when the question wants the main topics. An entity has a type, such as a person or a date. A keyword is simply something that the text is about. In "The rooms in Oslo were cold", Oslo is an entity, and "rooms" and "cold" tell you the topic.

## Try it

Name the workload for each: subtitles for a video, a satnav voice, counting cars in a photo, sorting reviews by mood, and an assistant that books a trip. Say what goes in and what comes out.

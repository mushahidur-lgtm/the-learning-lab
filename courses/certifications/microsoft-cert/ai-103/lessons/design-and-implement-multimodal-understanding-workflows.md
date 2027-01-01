A model that sees can describe a picture, answer questions and compare frames. For some jobs, a service with fixed fields or exact positions is the better choice.

## What to know

**Which tool for which result**

| Result | Use |
|---|---|
| A caption or an answer to a question | A multimodal model |
| The same fields from every picture | Content Understanding with a schema |
| The place of each object, as a box | An object detection model |
| A video in segments, with a summary of each | Content Understanding for video |

- Put the question **and** the picture in the same message. Ask for a fixed format if code reads the answer.
- One message can hold several pictures. Say if you want one caption for each or one for all, and how long it should be.
- A higher **detail** setting lets the model see small things. It costs more tokens.
- **Image Analysis** in Azure Vision finds objects and their boxes, but shuts down on 25 September 2028. Plan new apps without it.

**Text for people who can't see the picture**

- **Alt text** is short and says what the picture means on this page.
- A chart or a diagram needs more: a short alt text and a **longer description** nearby, with the data.
- A picture that is only decoration gets an **empty** alt text, so that a screen reader skips it.

**Video**

- Content Understanding returns a transcript, key frames and segments. You can describe your own segments, such as one for each news story.

**Simple and demanding analysis**

- A **single-task** analyzer handles one file with one schema. Use it for clear, fixed fields.
- **Pro mode** compared several documents and checked them against rules. It was a preview. The newest preview has an **agentic mode** instead, for one file at a time.

## Worked example

A museum puts 9,000 photos and 300 videos online.

1. For each photo, an analyzer returns the same fields: object, material, condition and a one-sentence description. Code can search and sort these.
2. The alt text depends on the page. The same vase is "Blue vase with a crack at the neck" in an article on repairs. In a row of links, the alt text says where the link goes. So a multimodal model gets the picture **and** the text of the page.
3. A chart of visitors gets the alt text "Visitors per month, details below", and a table under it.
4. Videos are cut into segments by topic, so that a visitor can jump to the part on glass.
5. Staff check 200 results. They find wrong materials in dark photos, and add "unknown" as an allowed value.

## How to decide

> One question about one picture: a multimodal model. The same fields from many files: an analyzer. Exact places: a detection model.

## Common trap

Asking a chat model for the exact position of an object and trusting the numbers. It may sound precise and still be wrong. Measure it on your own pictures, or use a model that is made to return boxes.

## Try it

Choose a photo and a chart. Write an alt text for the photo on two different pages. Then write a short alt text and a longer description for the chart.

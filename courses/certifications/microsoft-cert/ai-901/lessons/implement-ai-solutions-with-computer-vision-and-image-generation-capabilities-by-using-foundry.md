Two kinds of model work with pictures. A multimodal model looks at an image and answers in words. An image-generation model takes words and makes a picture. Each needs its own deployment.

## What to know

Understanding an image:

- Put the image and the question in the **same user message**, as two parts of its content.
- Send the image as a web address or as base64 data. Use base64 for a file on your computer that has no address.
- Ask one specific question. "How many people wear a helmet?" works better than "Describe this".
- The **detail** setting can be `low`, `high` or `auto`. Low is faster and uses fewer tokens. High helps with small text.

Making an image:

- Describe the subject, the setting, the style and the light. Say what must not be in it.
- **Size** and **quality** affect the time and the cost. `n` sets how many pictures you get.
- GPT image models return the picture as **base64** data, so your code must decode it and save it as a file.
- Some models can also edit a picture. A **mask** marks the part that may change.

Both directions go through content filters. A blocked prompt returns an error and no picture.

## Worked example

A building firm wants to check photos for helmets. The app sends the question and the photo together:

```python
answer = client.responses.create(
    model="site-vision",
    input=[{
        "role": "user",
        "content": [
            {"type": "input_text",
             "text": "How many people are there, and how many "
                     "wear a helmet? Say if you can't tell."},
            {"type": "input_image", "image_url": photo_url},
        ],
    }],
)
print(answer.output_text)
```

It works on clear photos. In a wide picture with tiny figures, the count is wrong, and the answer sounds just as sure. The firm now asks for close photos, and a person checks every photo that shows someone without a helmet.

For a safety poster, the firm uses a second deployment, with an image model. The prompt names the scene, a flat style and "no text", because the firm adds the words itself.

## How to decide

> An image goes in and words come out: a multimodal model. Words go in and an image comes out: an image-generation model.

## Common trap

Trusting exact counts, small text or positions. A vision model can be wrong without any sign of doubt. Ask it to say when it can't tell, and check what matters.

## Try it

Take one photo and ask three questions about it, from general to specific. Then send the same photo with low and with high detail, and compare the answers. Where did detail make a difference?

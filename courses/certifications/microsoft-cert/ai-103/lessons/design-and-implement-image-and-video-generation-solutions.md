Making a picture takes one call. Making the right picture, changing only one part of it and doing that a thousand times takes more care. Video adds waiting, because it's made in the background.

## What to know

**Making images**

- Name the subject, the setting, the style, the light and the framing in the prompt.
- A **reference image** shows what words can't: a product, a face, a house style. The prompt says what should happen with it.
- Size, quality and the number of images are settings of the call. Each raises the time and the price.

**Changing images**

| You want to | Use |
|---|---|
| Change one area and keep the rest | Inpainting, with a **mask** |
| Change the mood or style of the whole | An edit with a prompt only |
| Keep faces and details close to the original | High **input fidelity** |

- The mask is a PNG of the same size as the image. Its **transparent** pixels mark what may change.
- The mask says where. The prompt says what.

**Making video**

- Sora 2 in Foundry makes video from text, from an image or from an earlier video. It's in **preview**.
- It runs as a **job**: send the request, ask for the status, then download the result.
- A **remix** changes one thing in a video that was made before, and keeps the rest. Without it, a new prompt gives a new video.
- Length, size and shape are settings too. You pay for each second.

## Worked example

A furniture shop has 400 product photos. Each sofa should stand in a winter room.

1. A prompt alone draws a nice sofa, but not the one that the shop sells. So the photo goes in as the **reference**.
2. Editing with a prompt only changes the cushions a little in some pictures. So the shop adds a **mask**. The background is transparent, and the sofa isn't.
3. Now the prompt describes only the room: "a living room with a fireplace, soft evening light, no people".
4. The first tests use low quality and a small size. The final run uses high quality.
5. An employee compares each picture with the original. A mask helps a lot, but it doesn't guarantee that every detail stays.

Then marketing wants a clip of six seconds. The app sends the job, saves its id and frees the page. When the job has succeeded, the user gets a message with the video. Later they want snow at the window, so they remix the clip and don't start again.

## How to decide

> Something new: generate. One part: a mask. The whole mood: a prompt-only edit. One thing in a finished video: a remix.

## Common trap

Letting a web page wait for the video. It can take minutes, and the connection may close first. Save the id of the job and ask for its status in the background.

## Try it

Take a photo and choose one thing to change. Write the prompt, and say which area is transparent in the mask. Then write the same wish as a prompt-only edit, and note what else might change.

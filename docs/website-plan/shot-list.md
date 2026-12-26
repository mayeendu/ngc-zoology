# Photography and visual asset plan

Use this with the existing [`../phase-0/photo-shoot-plan.md`](../phase-0/photo-shoot-plan.md), which covers the shoot day, consent and file delivery. This file adds what the redesign needs.

## 1. Rules

1. **Animals, people, labs and events are real photographs.** A zoology department that shows a generated animal risks teaching the wrong anatomy and losing trust.
2. **The generated hero video is atmosphere only.** It shows a landscape without an identifiable place, person or species. Credit it as "Illustrative scene, computer generated".
3. **Real footage replaces it when available.** One steady 20-second dawn shot from a phone on a tripod, at a wetland near Narsingdi, would be better than any generated clip.
4. Every photo has a photographer, date, caption, alt text and permission.
5. People sign consent. For anyone under 18, a parent or guardian signs too.
6. Never publish exact locations of threatened species. Remove location data from files.

## 2. Hero video (optional)

**The site already has a finished hero:** a collage of ten real animals with credits on the Photo credits page. It says "zoology" faster than an empty wetland would, and it loads quickly. Keep it. Make the video only if you want to compare the two.

### What the tool can do
Higgsfield lists Muse Video 2 at [4 to 30 seconds, 720p, always with sound](https://higgsfield.ai/blog/muse-2-0-on-higgsfield), with a 16:9 option. So:
- 10 seconds at 16:9 is available.
- **720p is soft on large monitors.** A misty, low-detail scene hides this. A sharp animal close-up would not.
- Remove the sound afterwards.
- We found no documented setting that forces the first and last frames to match. The prompt asks for it, and the edit in the next step guarantees a smooth loop.

### Prompt to paste
Settings: **Muse Video 2, text to video, 16:9, 10 seconds, 720p.**

```
A single continuous 10-second shot of a quiet freshwater wetland in Bangladesh at first light. No cuts, no scene changes.

SCENE: A wide, still wetland with shallow dark water, low reeds and scattered water-lily leaves. A soft line of trees stands on the far bank under thin mist. No buildings, boats, people, roads, signs or text.

COMPOSITION: The left 55 percent of the frame is dark and calm: shaded reeds and deep green water with very little detail, reserved for white headline text. The visual interest is in the right third: mist, reflected light and distant trees. The horizon sits in the upper third and stays perfectly level.

CAMERA: Locked on a tripod. No pan, tilt, zoom, dolly, shake or focus change.

SUBJECT MOVEMENT: Only slow, continuous natural motion. Mist drifts gently to the right. Fine ripples move across the water. Reed tips sway a few centimetres. A few very small, distant birds glide as simple silhouettes across the upper right, far from camera, and leave the frame before the end. No animal appears close to the camera.

LIGHTING: Soft dawn light from the upper right, low contrast, just before the sun clears the trees. Pale light glows through the mist. No visible sun disc, lens flare or flicker. Exposure stays constant for the whole shot.

LENS: 35mm full-frame look, about f/5.6, natural perspective, deep focus, no distortion. Documentary natural-history cinematography.

COLOR GRADE: Deep forest green shadows, muted sage midtones, warm ivory highlights. Restrained saturation, gentle film contrast, no crushed blacks, no teal-and-orange look, no purple or pink.

LOOP: The first and last frames match in composition, exposure, mist density, water level and reed position. The motion is cyclical and even, with no beginning or end event, so the clip can repeat without a visible jump.

SOUND: Quiet natural ambience only. No music, no voice.

AVOID: people, faces, large animals, text, captions, logos, watermarks, fast motion, time-lapse, morphing plants, warping reflections, sudden light changes.
```

### Making the loop seamless
This blends the last second into the first and removes the sound. The method was tested on a 10-second sample clip and produced a 9-second loop.

```
ffmpeg -i hero-raw.mp4 -filter_complex "[0:v]fps=24,split[a][b];[a]trim=1:10,setpts=PTS-STARTPTS[m];[b]trim=0:1,setpts=PTS-STARTPTS[h];[m][h]xfade=transition=fade:duration=1:offset=8,format=yuv420p[v]" -map "[v]" -an -c:v libx264 -crf 26 -movflags +faststart hero-loop.mp4
```

### Accept the clip only if
- It repeats five times without a visible jump.
- White text on the left stays readable on every frame, with a contrast of at least 4.5. Add a plain dark overlay on the left if needed.
- Reeds, birds and reflections do not bend or change shape.
- The file is under 2.5 MB, and a still frame works as the phone image.

## 3. Photographs to take

**Setup:** original files, at least 2400 px wide, natural light, no filters. A recent phone is good enough for everything except specimens.

### Priority 1: needed before launch

| # | Shot | Ratio | Used in | Direction |
|---|---|---|---|---|
| 1 | Each of the five teachers | 4:5 | 04, profiles | Same wall, same window light, eyes on the same line |
| 2 | Student at a microscope | 4:5 | 02 | From the side, hands and slide visible |
| 3 | Laboratory during a practical | 21:9 | 07 | From a corner, people working, not posing |
| 4 | Eight specimens | 1:1 | 07 | Plain pale background, scale bar, label photographed separately |
| 5 | Building entrance | 3:2 | 12 | Morning, signboard readable |
| 6 | Dawn wetland | 21:9 and 4:5 | 10 | Opening scene for the wetland habitat |

### Priority 2: needed for the full homepage

| # | Shot | Ratio | Used in | Direction |
|---|---|---|---|---|
| 7 | Field trip, students observing | 3:2 | 08 | Nets, binoculars and notebooks in use |
| 8 | Seminar or competition | 3:2 | 08, 09 | Speaker and audience together |
| 9 | Campus butterflies and insects | 3:2 | 10 | Side view, wing pattern sharp, do not handle |
| 10 | One image for each research field | 3:2 | 05 | Close detail: a wing, scale, slide or pond sample |
| 11 | Educational tour | 3:2 | 08, 11 | One group photo, the rest candid |
| 12 | Campus through the seasons | Mixed | 11 | Include monsoon |

## 4. Wildlife photographs

Few departments have their own tiger or gibbon photo. Use these sources in order:
1. Teachers, former students and local wildlife photographers, with written permission.
2. Bangladesh Forest Department or conservation groups, with written permission.
3. [Wikimedia Commons](https://commons.wikimedia.org/) files that allow reuse. Record the license and credit exactly as required.

| Animal | Habitat scene | Check before use |
|---|---|---|
| Bengal tiger | Sundarbans mangrove | Prefer wild over zoo; say if captive |
| Asian elephant | Hill forest | Asian, not African: smaller ears, rounded back |
| Western hoolock gibbon | Forest canopy | Male and female differ in color; name the sex |
| Asiatic black bear | Hill forest | Pale V on chest; not a sloth bear |
| Fishing cat | Wetland edge | Often confused with leopard cat |
| Gangetic dolphin | River surface | Long narrow snout; not an Irrawaddy dolphin |
| Butterflies, invertebrates | Campus | Identify to species or write "unidentified" |

**A zoology teacher approves every species identification.** If the photo was not taken in Bangladesh, the label says where it was taken.

## 5. Graphics

| Asset | Direction |
|---|---|
| College emblem | Original vector file from the principal's office, with permission. Never redraw it. |
| Interface icons | One outline set, 1.75 px stroke, only where they help (menu, search, download, pause) |
| Habitat locator map | Simple sage outline of Bangladesh with one marked area |
| Social sharing image | Hero still with the department name, 1200 × 630 px |

## 6. Files

- Name: `area_subject_number.jpg`, for example `lab_microscope_03.jpg`.
- Keep originals in one shared folder. The site makes smaller AVIF, WebP and JPEG copies.
- Alt text says what matters: "Student focusing a compound microscope", not "image of lab".
- Track in one sheet: file, caption in both languages, photographer, date, consent, license, approved by.

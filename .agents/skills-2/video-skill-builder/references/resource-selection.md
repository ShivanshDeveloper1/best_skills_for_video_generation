# Resource Selection Guide

Use this file when deciding what supporting files a skill needs.

## Resource decision table

| Material | Put it here | Include when |
|---|---|---|
| Essential trigger, workflow, hard constraints | `SKILL.md` | Needed on most runs |
| Detailed visual breakdown or timing table | `references/` | Useful for a subset of tasks |
| Long reusable code or component implementation | `templates/` | Agent may copy/adapt it |
| Reusable prompt, JSON schema, or document skeleton | `templates/` | Structure repeats across projects |
| Distinctive visual keyframes | `resources/` | Visual comparison adds real value |
| Raw source video | Usually keep outside the skill | It is large and typically project-specific |
| Generated output from one project | Usually omit | It is not a reusable rule or template |

## Image count and selection
For a motion/design skill, begin with 3–5 images. This is a practical default, not a hard limit:
- Simple pattern: 1–3 images may be enough.
- Several distinct patterns: 3–5 selected images, or separate small groups if the skill genuinely covers multiple independent patterns.
- More than 5: justify each additional image by the unique rule it demonstrates. Otherwise remove it.

Use an image only if it helps answer a concrete question: “What is the crop?”, “Where is the card anchored?”, “How much spacing is used?”, “What does the transition look like at its midpoint?”

### Extract and organize without duplication
- Select frames that show distinct states or answer different visual questions; do not keep repeated screenshots of the same state.
- Keep one canonical copy of each selected frame. Avoid duplicate files and redundant contact sheets; use a contact sheet only when it adds useful sequence context.
- Give each retained image a timestamp or sequence-aware filename and one clear purpose. If a frame adds no information beyond the written rule or another image, omit it.
- Keep the source video outside the skill unless it is explicitly approved, portable, and necessary; record its location or provenance in analysis notes instead.

## Image quality and format
- Photographic keyframes: JPEG quality around 80–90 is a sensible starting range. Inspect details after compression.
- Screenshots containing small text, UI, line art, or sharp edges: prefer PNG or a carefully checked high-quality export.
- Use a crop that preserves the whole relevant subject and its spatial context.
- Avoid oversized originals when a smaller image preserves all needed details. Avoid tiny thumbnails that hide spacing, text, or edge treatment.
- Do not interpret “80% quality” as “80% AI understanding.” It describes an image-encoding setting only.

## Naming convention
Use filenames that explain the visual state and sort in sequence:

```text
resources/
  01-opening-layout.jpg
  02-grid-reveal-midpoint.jpg
  03-card-settled.jpg
  04-black-flash-transition.jpg
```

Avoid names such as `image1.jpg`, `final-final.png`, or `screenshot-new.jpg`.

## Describe every image in the skill
In `SKILL.md` or a nearby reference file, add a short index:

| File | What it demonstrates | What not to infer |
|---|---|---|
| `01-opening-layout.jpg` | Initial crop and text hierarchy | Exact pixel coordinates unless measured |

The description should tell the agent what to inspect. Do not repeat a full written specification that the image already shows.

## Keep the skill portable
Do not embed project-specific originals, confidential footage, large exports, or unrelated assets. Include only assets that are permitted to be reused and that materially improve future results. Keep user/project assets in the project itself and refer to their expected location through parameters or setup instructions.

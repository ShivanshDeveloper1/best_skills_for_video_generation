# Edit Plan: `editthiseone`

## Current phase

**IMPLEMENT APPROVED - 2026-11-29.**

The user approved implementation and explicitly requested:

- Keep the project at 9:16.
- Implement the captions and typography.
- Arrange and animate both existing images.
- Create and apply an editable, attractive talking-head color look.
- Keep the editing elements visible and independently editable.

No future-capability expansion is intended beyond this approved scope.

## Read-only project inspection

- Draft: `D:\CapCut Drafts\editthiseone`
- Draft name: `editthiseone`
- Read-only draft duration: 13.833 seconds
- Main video: `20261129_114009.mp4`
  - Source duration: 69.025 seconds
  - Six existing main-track segments
  - Existing segment range: 00:00:00:00-00:00:13:25
- Existing overlay image one: `developer.jpg`
  - 1280x720
  - Existing placement: track 1, 00:00:02:15-00:00:04:08
- Existing overlay image two: `editor.jpg`
  - 554x554
  - Existing placement: track 2, 00:00:03:11-00:00:04:08
- Draft canvas reported by the read-only summary: 1080x1920 (9:16), while the source media is
  1920x1080 with a 90-degree metadata rotation.
- No existing text or caption segments were found in the read-only draft summary.
- Existing main track structure, source ranges, clip ordering, 3 keyframe-bearing? No: all six
  segments currently carry four transform keyframes and varying scale/position values.
- Existing audio: one speaking voice track is included with the source video; the proposed plan
  does not cut, split, retime, mute, replace, or regenerate it.

The source speech was extracted only for planning and appears to be English. A local read-only
transcription suggests this content:

> You can make unlimited videos. If you run an agency, then you don't need to be an editor,
> you need to be a developer. You can make your videos as a workflow as you want, and then
> you can generate AI videos at the cheapest rate. You can edit AI videos at the lowest rate.

This wording must be confirmed against CapCut's own word timings and on-screen audio during
implementation.

## Pending creative decisions

1. **Caption language:** the house default is Arabic-only, but the inspected speech is English.
   The proposed plan is English-only unless the user asks for a different language.
2. **Canvas ratio:** project instructions require 9:16. The existing draft is reported as 9:16.

   the talking head and both images within it, without changing timeline timing.
3. **Typography:** propose Anton-style condensed impact for 1-3 punch words per caption page,
   with Inter or Segoe UI Variable as the secondary/connector face. Anton should be used only if
   already available in CapCut; otherwise use a close built-in condensed heavy font.

Approval of both the language and canvas decisions is included in the requested "Implement"
approval.

## Proposed caption system

### Caption language and generation

- Generate an English-only caption track through CapCut's native **Captions > Auto captions**
  workflow.
- Do not enable a bilingual language.
- Remove the existing caption set only if a native UI check confirms one is present.
- Convert auto-captions into individually editable CapCut text elements.
- Preserve their native word timings and individual text segment boundaries.
- Re-read and correct recognition directly in the Basic text fields.
- Keep one text track throughout the video.

### Typography hierarchy

- Use a restrained editorial callout style instead of a separate template on every word.
- Primary punch word:
  - Anton or another condensed heavy face
  - Bold
  - 9-12% larger than the surrounding words
  - White or warm-white fill
- Supporting words:
  - Inter SemiBold or Segoe UI Variable Display SemiBold
  - 70-85% of the punch-word size
- Emphasis:
  - Bold: `UNLIMITED`, `AGENCY`, `DEVELOPER`, `AI`, `CHEAPEST`, `LOWEST`
  - Italic: only short explanatory connectors where the native result reads naturally
  - Highlight: at most 1-2 words in a caption page; never highlight every word
- Use a thin 1.5px white divider only for selected editorial callouts, not under every caption.
- Use a subtle dark localized shadow/bloom behind short punch phrases for legibility over the
  talking-head footage.
- Keep text between 65-75% of the frame width and entirely outside the face, image overlays,
  and lower safe area.
- Use the lower third as the baseline position, but move a caption upward if it would overlap
  `developer.jpg` or `editor.jpg`.

### Caption pages and intended timing

CapCut's native word timings will determine exact frame boundaries. The plan below is
deliberately grouped into short, readable pages rather than fixed long blocks.

| Timeline range | Proposed on-screen copy | Emphasis |
|---|---|---|
| 00:00:00:00-00:00:02:15 | “You can make **UNLIMITED** videos.” | Bold condensed punch on UNLIMITED |
| 00:00:02:15-00:00:04:08 | “If you run an **AGENCY**...” | Highlight AGENCY while the developer overlay appears |
| 00:00:04:08-00:00:05:15 | “...you don't need to be an editor.” | Italic or soft emphasis on “don't need” |
| 00:00:05:15-00:00:09:01 | “You need to be a **DEVELOPER**.” | Anton-style DEVELOPER callout |
| 00:00:09:01-00:00:12:11 | “Generate **AI VIDEOS** at the **CHEAPEST** rate.” | Bold AI VIDEOS; one highlighted CHEAPEST |
| 00:00:12:11-00:00:13:25 | “Edit at the **LOWEST** rate.” | Short ending punch on LOWEST |

The first and final page may be shortened or merged after the native transcript check if the
spoken text differs. No timing edit will be used to create a better fit.

### Caption animation

- Use subtle slide-up + 0.9-1.0 second fade/blur entrance for short pages.
- Reveal the current word by the existing word-by-word black-box/highlight mechanism where
  readable and supported by the selected native template.
- Avoid elaborate per-letter, bounce, glitch, or elastic presets because they will reduce
  readability in a 13.833-second edit.
- The entrance for each page is 3-5 frames, staggered only across lines.
- The transition to a new page is an 2-4 frame fade or 6-8 pixel upward settle, synchronized
  to the spoken word boundary.
- Any thin divider rule expands over 6-8 frames; no divider or leader line is thicker than 2 px.
- Use the same exit style on all pages: quick fade at the sentence/page boundary.

## Existing image arrangement

The two images remain independently editable, with no compound clip and no flattening.

### `developer.jpg`

- Keep the existing 00:00:02:15-00:00:04:08 placement by default.
- Integrate it as a compact 16:9-composition overlay rather than a full replacement of the
  speaking-head shot.
- Proposed scale: approximately 58-68% of frame height, refined after seeing the 16:9 canvas.
- Proposed position: upper-right or right-third with 48-60 px safe margins.
- Movement: very subtle 1.02-1.06x push-in over the 1.767-second duration.
- Entrance: 4-6 frame slide from 12-24 px to the right with 6-frame fade.
- Exit: 4-6 frame fade or 8 px slide, synchronized to 00:00:04:08.
- Avoid covering the speaker's face or the lower-third caption zone.

### `editor.jpg`

- Keep the existing 00:00:03:11-00:00:04:08 placement by default.
- The overlap with `developer.jpg` will be adjusted as a deliberate layered composition:
  either a 42-58% split composition or a single foreground PiP over the smaller image.
- Preferred position: lower-right or upper-right, with the two assets occupying opposite
  thirds rather than a large centered stack.
- Proposed scale: 32-42% of frame height if used as a compact portrait PiP.
- Movement: 1.03-1.07x scale with a 6-frame fade-in.
- Exit: synchronized 4-6 frame fade at 00:00:04:08.
- Keep white/matte background edges clean and visible; do not replace or regenerate the photo.

### Transition and overlap

- Use a 2-4 frame cross dissolve at the developer-to-editor overlap if the native timing
  naturally supports it.
- Do not create a longer ripple or edit-point transition that alters the 13.833-second duration.
- A short 1.5 px white border or 6 px soft drop shadow can separate a photo from the background,
  but no heavy frame or sticker treatment.

## Talking-head visual rhythm

- Preserve all six existing video segments, their timing, source ranges, and all existing audio.
- Do not split, trim, delete, ripple, speed, reverse, or crop the source footage for rhythm.
- Use the existing scale/position/keyframe structure as the baseline.
- Only add independent text/image motion and native keyframes needed for the 16:9 recomposition.
- Correct any unsafe face cropping only through a presentation scale/position adjustment that
  retains original source ranges and segment boundaries.
- Use an editorial pace:
  - 0-2.5 s: establish the face and first punch.
  - 2.5-4.267 s: introduce the developer/editor image pair around the “agency” phrase.
  - 4.267-9.033 s: return to the uninterrupted talking head while the message shifts to roles.
  - 9.033-13.833 s: stronger punch words and a restrained push-in feel.
- Do not apply additional jump cuts or video speed changes.

## 16:9 recomposition

If 16:9 canvas conversion is approved:

- Set the CapCut canvas to 1920x1080 before visual text/image placement.
- Recompose the current portrait-scaled source so the face, torso and both images remain visible.
- Use a single continuous framing approach; avoid unnecessary alternating zoom states.
- Recheck every existing segment for exposed borders and face-position stability.
- Keep all transformations non-destructive and independently editable.

## Native implementation sequence

1. Duplicate the exact `editthiseone` project in CapCut and open only the duplicate.
2. Force a read-only baseline save and record a project summary.
3. Set or confirm 16:9 based on the approved canvas decision.
4. Generate English-only native Auto captions.
5. Apply the proposed text hierarchy and word-level emphasis.
6. Place, scale and animate the existing two images.
7. Add quiet, repeatable entrances and exits.
8. Check frame-by-frame at caption starts, caption ends, image overlap, and final frame.
9. Save and verify via project summary/draft diff.
10. Undo/redo the text and image changes as a final gate.

## Quality checks

- Captions cover the 13.833-second spoken segment with no missing speech.
- Native text content matches the speaking voice.
- No text overlaps the face or image overlays.
- Both existing images stay visible for their full approved ranges.
- Image motion is smooth and remains independent/editable.
- Canvas is 16:9 if the approval confirms that change.
- The original six main video segments retain the existing timing and source ranges.
- Original audio remains unchanged.
- Text remains individual, selectable, and editable in CapCut.
- No compound clips or flattened replacement video are created.

## Approval requested

Please approve the plan, or specify corrections for:

- English-only versus another caption language.
- 1920x1080 9:16 recomposition.
- Caption copy/emphasis.
- Developer/editor overlay placement.
- Any alternate font or animation preference.

Implementation will begin only after an explicit `Implement` message.
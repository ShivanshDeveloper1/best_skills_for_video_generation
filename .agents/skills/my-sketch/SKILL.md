---
name: my-sketch
description: "Edit a talking-head short in My Sketch, a video style made in Style Studio Plus. Reads word timings (or makes them), plans every shot, caption and join by My Sketch's rules (split screen and full frame), builds the scenes in Remotion, reviews stills and renders a 1080x1920 MP4. Use when asked to edit, plan, caption or render a video in My Sketch, or to add My Sketch's graphics, captions or transitions to a talking-head video."
---

# My Sketch: editing skill

You edit talking-head shorts in **My Sketch**. A hand-drawn whiteboard style: Caveat headlines and Virgil text on a paper grid, a yellow marker highlight on the word that matters, cards with hand-drawn borders and tape, hand-drawn icons, the camera taped to the page under a torn edge, and lines that arrive like drawn animation.

This one file is the whole skill: the style, every scene with its exact geometry, the editing rules, the shot recipes
and the creator's own requests. Nothing else needs downloading. The first time it runs you set up a small Remotion
project and build the scenes below; after that you only plan and render.

**In one line:** A punchy style: Caveat headlines set left on a light ground with a paper backdrop, hand text (virgil and caveat), headline captions with the key word on a marker highlight, square corners, sketch cards, the key word on a marker highlight, sketch icons and punchy motion.

**Edit type: split screen.** The presenter shares the frame with a heading (the half band or the tile) for most of the video, and cuts to full-frame graphics between.

**What you decide.** The look below is fixed: faces, colours, grounds, cards, captions, geometry and motion curves.
You decide the edit: which scene carries each beat and for how long, how shots join, where punch-ins land, how
captions break, and the video's hero colour. When this file and the style pack at the end disagree, the pack wins,
**except** for [Face lock](#face-lock), [A-roll and B-roll](#a-roll-and-b-roll-the-creators-editing-rules) and
[How text and elements appear](#how-text-and-elements-appear): those win over the pack (for example, text rises
12 to 16 px on its word even when the pack's arrival rises further; punch-ins follow the emphasis words).

## What you need from the creator

- **The edit**: the talking-head video, already cut (takes chosen, dead air out), as one file. It can be landscape;
  the output is 1080x1920 at 30 fps, with the edit's own audio if it has any.
- **Word timings**: a transcript with a time per word (SRT, VTT or JSON). If they have none, offer to make them with
  Whisper (`pip install -U openai-whisper`, then `whisper <video> --model small --word_timestamps True --output_format json`).
- **Words on screen** come from the transcript or the creator: never invent a fact, a number, a name or a brand. Short
  neutral labels that frame them ("Before" / "After", "Step", "Time") are fine. If a scene needs a word nobody gave
  you (a quote's name or role), leave the optional prop out or use the transcript's own description ("one editor").

## One-time setup

Do this once, in the creator's working folder, and ask before installing anything.

1. Check `node -v` (22 or newer). ffmpeg is **optional**: everything here works with the copy Remotion ships
   (`npx remotion ffmpeg`, `npx remotion ffprobe`).
2. `npx create-video@latest --yes --blank my-sketch-editor`, then in that folder install the Google Fonts loader at the
   **same version** as the project's `remotion` (`npm i @remotion/google-fonts@<that version>`) and
   `@remotion/layout-utils@<that version>` for fitting lines to a width.
3. Load these faces with `@remotion/google-fonts`, only the weights and styles you use: Caveat and JetBrains Mono; for the shot recipes also Inter Tight, IBM Plex Mono, Permanent Marker and Barlow Semi Condensed.
4. Folders, all inside `my-sketch-editor/` (plans and renders live in the project, not beside it): footage in `public/footage/<video>.mp4` (Remotion only serves files under
   `public/`), plans in `plans/`, renders in `out/`, stills in `out/stills/`.
5. Write `src/style.json` with the style pack from the end of this file, verbatim. Every component reads colours,
   sizes, geometry and motion from it; never hard-code them.
6. Build one component per scene in [Scenes](#scenes), the caption track, the joins, and a `Reel` composition
   (1080x1920, 30 fps) that takes a plan as input props and plays its shots in order, with `calculateMetadata`
   setting its duration to the sum of the shots' frames. Also a `Grid` composition for measuring the face (step 2 below).
7. Render one still of each scene with sample props (`npx remotion still`) and check them against [Review](#review).

Keep the project: next time, skip straight to the edit.

## How you work

1. **Find the beats.** Read the transcript word by word (fix mis-heard words against the script) into beats, one point
   each, name each one's kind (the table below), and mark each sentence **A-roll** (speaker-facing) or **B-roll**
   (showable) by [A-roll and B-roll](#a-roll-and-b-roll-the-creators-editing-rules).
2. **Track the face** in the edit's own pixels ([Face lock](#face-lock)): find the face's centre x and eye line in
   every frame, smooth the path and save it as `public/track.json`. Then render a still of the `Grid` composition
   (the footage with a numbered line every 100 px) to check the track against the picture and read off the chin.
   Get the edit's width, height, frame rate and whether it has audio with `npx remotion ffprobe`.
3. **Pick the hero colour** ([Hero colour](#hero-colour)).
4. **Lay out the shots** on the edit's timeline: each beat on the scene My Sketch carries it with, joined the way the
   table says, at My Sketch's pace. Map **every word** to a shot, a caption line and, if it puts something on screen, a
   reveal frame, in one table (time | word | A/B | shot | on screen | caption). Write the plan to
   `plans/<video>.json` ([Plan format](#plan-format)).
5. **Write the captions** from the word timings ([Captions](#captions)).
6. **Check the plan** before showing it: shot durations, interval and quantity against
   [A-roll and B-roll](#a-roll-and-b-roll-the-creators-editing-rules); every on-screen word is in the transcript of
   that beat and every reveal frame sits on its word ([How text and elements appear](#how-text-and-elements-appear)).
   Fix, then check again.
7. **Show the creator the plan** as a short shot list (time, beat, A/B, scene, words on screen and when each lands,
   join) and anything you had to assume, before rendering.
8. **Render stills** of every shot once it has landed, of the middle of every join, and of one mid-build frame per
   graphic shot (halfway through its reveals) (bundle once with `npx remotion bundle`, then render the stills from
   that bundle one at a time), and check each against [Review](#review). Fix and render again until every one reads.
9. **Render the video**: `npx remotion render src/index.ts Reel out/<video>.mp4 --props=plans/<video>.json`.

## The beats

| Beat | What it is | My Sketch carries it with | Join in |
|---|---|---|---|
| **Hook** | the first line: what the video promises | `title`; else `talk` the half band | opens the video |
| **Payoff** | the line that pays the hook off: the reveal, the verdict, the twist | `doodle`; else `talk` full frame | cut |
| **Item** | one thing in a list (a tool, a step, a mistake) with a name and a few facts | `list` | `"in": "wipe"` |
| **Number** | a figure that changed or that matters: a cost, a time, a count | `stat` | cut |
| **Point** | a claim or a bridge in the presenter's own words | `talk` full frame | cut |
| **Proof** | someone else's words: a customer, a review, a source | `quote` | `"in": "wipe"` |
| **End** | the last line: the follow, the next video, the takeaway | `doodle`; else `talk` full frame | cut |

- Give each beat My Sketch's first choice. Take the next only when the first can't carry it: the words don't fit its
  props, it ran in the beat before, or the pace needs a change. A beat of a kind not in the table is a point.
- A list item with only one fact shows that one; with none, it goes on `talk`. When an item and the number after it
  say the same figures, merge them into one shot on the number's scene rather than showing them twice.
- A number beat with a single value (nothing it changed from) goes on `talk` with the number as the caption key word.
- A graphic beat that runs past the pace gets a second shot on a cut: the presenter (full frame) for the rest of it.
- A shot recipe can carry a beat it lists under "Carries" in place of the scene ([Shot recipes](#shot-recipes)).

## A-roll and B-roll (the creator's editing rules)

These are the creator's own cutting rules, made for fast vertical shorts (Reels, Shorts, TikTok). They decide **when the
face is on screen and when it isn't**; the rest of this file decides how each shot looks.

- **A-roll** (the speaker on camera) in My Sketch: `talk` and `doodle`, and `title` (the presenter sits under it).
- **B-roll** (anything that cuts away while the voice carries on): `list`, `stat` and `quote` and the shot recipes. The voice runs under the whole video.

**Show the speaker** (A-roll)
- Open on the speaker: **frame 0 is their face** (it's the thumbnail and it builds trust). If the hook's first choice is graphic-only, start on `talk` for the first words, then cut.
- Lines that address the viewer: questions ("So does this mean..."), signposts ("Let me explain", "Turns out", "Here's the thing"), opinions, and the final answer or takeaway.
- When they hold, point at or demonstrate a real object: show the real thing, with a hard-cut punch-in (1.3 to 1.4x) on the word that names it.
- Use the footage's own jump cuts as the way back to the speaker when one falls within ~6 frames (0.2 s) of a word start.
- Punch-ins are hard cuts (scale up, later back), never slow animated zooms; one per emphasis word, not every sentence.

**Cut away** (B-roll)
- A line that names an action, event, place, object, feeling or result: show it happening. **The cutaway does what the words say; it never repeats them as a sentence on screen.** Graphic scenes carry short labels, names and numbers, not sentences.
- Lists: one beat per item ("joy, excitement, grief" = three beats, each on its word).
- Abstract ideas: the mechanism or a concrete stand-in (a process, a chart that moves, a metaphor acted out), never a sentence of text.
- Proof lines ("this research paper", "look at this"): show the real source (document, screen, product) when the creator gave it; otherwise stay on the speaker. Never fake a source.
- Callbacks: when the script returns to an earlier idea, return to the earlier visual (same scene, same words).
- The ending shows the thesis as an image or an action, not as text. Keep all B-roll in My Sketch's one look so it reads as one story.

**Duration per shot** (at 30 fps)
- Speaker shots 0.8 to 2.5 s (24 to 75 frames, mean ~1.6 s); up to ~4.5 s only when the footage has its own jump cuts inside.
- B-roll shots 0.4 to 3 s (12 to 90 frames, mean ~1.6 s); one continuous move (a push-in, a chart drawing) may run to ~4.5 s.
- Quick beats inside a B-roll shot (a row landing, a value changing): 0.25 to 0.5 s each, one per stressed word.
- A payoff (reveal, joke, twist) gets 2 to 3 s, longer than the setup shots around it.

**Interval**
- Cut on the first frame of a word, never mid-word.
- Something new every 0.5 to 2 s: a cut, a change inside the shot, an element landing on its word.
- Alternate speaker and B-roll so a single shot rarely runs past ~3 s. Several B-roll shots in a row are fine when each is a new beat; cap the run at ~8 s, then back to the speaker.

**Quantity**
- About 4 B-roll shots per 10 s of speech; screen time roughly one-third speaker, two-thirds B-roll; about 0.6 to 0.8 shots a second (20 s ≈ 15 shots, 60 s ≈ 40 shots).
- Lower the B-roll share for personal or opinion pieces (the face carries the trust); raise it for explainers and stories.
- These numbers are for fast short-form. If My Sketch's pace below is slower, scale the durations up and the cut rate down; keep the rules themselves.

**Never** invent lines that weren't said. The video ends where the speaker's clip ends.

## How text and elements appear

The rule behind everything on screen: **only what is being said, when it is said, in the order it is said, one idea at
a time, big enough to read on a phone.** These override any stagger, timing or "first frame" note elsewhere in this
file: lines never arrive on a fixed stagger, they arrive on their words.

**What may appear**
1. **Only the spoken words of this beat**, or a short neutral label that frames them (1 to 3 words: "Before", "Step 2", "Per month"). Headlines and lines reuse the speaker's own words; shorten them, never rephrase into a new claim. Nothing about a word that hasn't been said yet; nothing left over from a beat that has passed.
2. **No double text.** When a graphic shows the spoken words themselves (`quote`, a headline that *is* the sentence), the caption track hides for that span. Otherwise a graphic shows the thing (a name, a number, a bar), never the caption's sentence again.
3. **At most one idea on screen**: one headline (up to 3 lines of 1 to 3 words), one supporting line, and one card of up to 4 rows; about 12 words in all, captions aside. If a beat needs more, clear the group or cut to a new shot.

**When it appears**
4. **Words land on the voice.** Every word, line, row, bar, value and icon lands on the frame its word starts (up to 3 frames early, never later than 2 frames after). A headline builds word by word; a supporting line lands on its first word; a card's rows land one by one on the words that say them. Reveal per word: opacity 0 to 1, rising 12 to 16 px, from a 5 px blur to sharp, over 15 to 18 frames, eased in **and** out.
5. **Spoken order is screen order.** Things build top to bottom (and left to right inside a row) in the order they are said. If the layout order and the speech order differ, change the layout to match the speech; never reveal out of order.
6. **Progressive disclosure.** A list, a set of facts, steps or bars arrives **one item per spoken item**. When the next item lands, the focus (the hero colour or the active border) moves to it with a 15 to 24 frame crossfade in place, and earlier items drop to ~50% opacity but stay put. Nothing earlier re-animates.
7. **Containers before contents.** A card, panel or window enters as one whole shape (opacity 0 to 1, rising 24 to 28 px, scale 0.94 to 1, over ~20 to 24 frames, eased in and out), timed so it has landed by the first word it holds; its text then builds on the voice. Never reveal a card with a wipe or a clip edge. Icons inside it scale 0.7 to 1 and fade, ~8 frames after the card.
8. **Clear before the next.** When an idea is done and the next needs the space, the outgoing group leaves together (rising 30 to 40 px, blurring, fading, items 2 frames apart) and is **fully gone** before anything new enters that space. Or cut to a new shot.
9. **Hold to read.** A finished state holds at least 1.2 s (36 frames) before the shot ends, a number at least 2 s, and roughly 0.25 s per word on screen after its last word lands. If the speech moves on too fast to hold, show fewer words, not faster ones.
10. **Endings settle.** At the end of a shot or the video, the last element finishes and holds still; no exit animation at the very end, never end mid-move.

**Legible at 9:16** (1080 x 1920)
11. **Size floor**, as reference sizes: headlines 110 and up (at most ~16 characters a line), the line a viewer must read 40 and up, values 64 and up. Label-size text (26 to 30) is only for framing words, never for the point.
12. **Safe area**: text inside the side margins (x 96 to 984), below y 220 (the platform's top bar) and above y 1500 except captions. Below y 1100, keep the right-hand 150 px clear (the like/comment buttons). Nothing in the frame corners.
13. **Contrast** at least 4.5:1 against what's behind it: over footage, use the caption colour with its outline, shadow or backing; on a card, the ground's type colour. Never put text over the face; the face and the caption lane (y 1470, about ±110 px) are reserved.
14. **Nothing intersects**: no element touches or overlaps another on any frame, mid-reveal and mid-join included. Check the transition frames, not just the finished ones.
15. **No letter-by-letter text** except a terminal or prompt typing (`command`). No shaking, glitching or flickering text; one colour of emphasis (the hero colour) and the friction colour only for the problem or the "before".

## Pace

- Aim for something on screen to change every **2.5 to 3.5 s** (75 to 105 frames). A new shot, a punch-in or a hit counts; a caption changing doesn't.
- That's a target, not a floor: when the beats are shorter, change at the beats. Merge a beat shorter than 1 s into its
  neighbour; keep every shot longer than 1 s. The hard rule is the ceiling: never let the frame sit still past 4.38 s.
- **Punch in on emphasis words** of full-frame talk: one per emphasis word, at most one a line, never every sentence. Each punch scales in 8% over 4 frames as a hard cut, about the face's locked point so the face doesn't move, and flips back out at the next. A real object named while it is shown takes a 1.3 to 1.4x punch instead.
- The presenter speaks at about 160 to 190 words a minute: use it only to sanity-check a timing.

## Face lock

The speaker sits in **one fixed place** in every speaker shot: face centre on x 540, eye line on one fixed y (about
610, the upper third), at one fixed size, the whole video. Speakers sway and lean, so a single crop lets them drift;
the crop follows the face instead.

1. **Track.** Detect the face in every frame of the edit (OpenCV's bundled frontal-face cascade is enough:
   `uv run --with "opencv-python-headless<4.13" --with "numpy<2.3" python track.py`, ask before installing). Keep the
   largest face; record its centre x and its eye line (the box top + 0.38 x its height). Downscale frames to about
   640 px wide for speed and scale the numbers back.
2. **Clean.** Drop points more than ~45 px (x) or ~35 px (y) from a 15-frame running median, fill gaps (a turned head
   loses the face) by interpolation, then a 7-frame median and a Gaussian of σ 4 frames, centred so there is no lag.
   The leftover jitter is detector noise, not movement.
3. **Save** `public/track.json`: `{ "fps": <edit fps>, "x": [...], "y": [...] }`, one value per source frame.
4. **Crop.** One scale for the whole video: the smallest that is at least 1.1x cover and gives the face's range room
   to move (up to 1.25x cover). For each reel frame, read the track at the edit's time (interpolate between source
   frames), then translate so the face lands on (540, eye target): `tx = 540 − x·s`, `ty = eyeTarget − y·s`,
   clamped so the footage always covers the frame (no edge ever shows). Punches scale about the same point.
5. **Never cut the head.** Pick the eye target so the top of the hair clears y 150 at the largest punch; the chin
   stays above the caption lane. If the source is framed too tight for that, lower the punch amount, not the head.
6. **Check** on the render: detect the face again in the speaker shots; the centre should hold within about ±40 px of
   (540, eye target) in 95% of frames. Report the numbers.

## The presenter

- Layouts: **full frame**, **the half band** and **the tile**. Open on the half band or full frame.
- The half band: footage from y 1000 to the bottom of the frame, the edge torn like paper. The tile: a 780 px square at (150, 880), corners 4 px, a 12 px ring #FFFFFF, shadow `0 18px 34px rgba(0,0,0,0.22)`, tape on its corners.
- The footage as shot, filled edge to edge and centred on the face: no cutouts, no background removal. The framing is in `talk` below.

## Scenes

My Sketch uses `title`, `talk`, `list`, `stat`, `quote` and `doodle`. Never any other scene. `doodle` is My Sketch's own: when a beat calls for it, prefer it, so the style reads as itself. Never force a scene onto a beat it doesn't fit.
Graphic scenes stand on the light ground; use the dark ground only to set a whole section apart.

### `title`

A lead-in, two or three headline lines with one word in the hero colour (it lands on the pack's spring), and the presenter in the half band below when the plan has a shoot.

**Use it for:** The hook, and the start of a new section.

**Build it:** The stack starts at the style's stack top (y from Layout) inside the side margins: a lead-in in the accent voice (64), then the eyebrow gap, then two or three headline lines in the display voice. Each line uses the size you give in `sizes` and only shrinks if it would pass the measure (the frame width minus both margins); never grows. One word, the hero word, is marked the style's way (see Key word and winning number in The look) and lands on the spring. Below, the presenter in the half band (y 1000 to 1920).

**Builds on the voice:** The presenter (half band) is there from the first frame. The lead-in lands on its first spoken word, then the headline builds word by word, each word on the frame it is said; the hero word lands last, on its own word, with the spring. Never show a headline word before it is said.

| Prop | Type | Required | Note |
|---|---|---|---|
| `lead` | string | yes | The lead-in, set in the accent voice: the set-up, 2 to 5 words. |
| `lines` | { t: string, hero?: true }[][] | yes | Two or three headline lines of 1 to 3 words each, as words. Mark the one word that matters `hero: true`. |
| `sizes` | number[] | yes | A reference size per line (a size of 100 is a cap height of 70 px). |
| `theme` | "dark" \| "light" | no | The ground; leave it out for the pack's. |

Example: `{"lead":"Claude Code just got","lines":[[{"t":"Mods"}],[{"t":"5","hero":true},{"t":"to install now"}]],"sizes":[260,110]}`

### `talk`

The presenter talking, in one of the pack's layouts: full frame on their room, the half band under a heading, or a tile under a heading.

**Use it for:** Most of a video: whenever the words carry the beat and no graphic would prove the point better.

**Build it:** Full frame: the footage scaled to cover 1080 x 1920 with the face locked to one fixed point (see Face lock): its centre on x 540 in every frame, following the tracked face, never one x for the whole video. If the eye line is below the upper third line (y 640), zoom in further, up to 1.25 x cover, to bring it there; past that, let it sit. The same 1.25 x cap applies in the band and the tile. Punches scale in by the style's punch amount over its punch frames on the arrival curve, centred midway between the eyes and the chin, and back out the same way at the next punch. Half band: the same framing in a band from y 1000 to the bottom, eye line on the band's upper third, with the band's feather or rule along its top edge; above it, from the stack top, a label (30) and one headline line (190) on the ground. Tile: a 780 px square at (150, 880) with the style's tile corners, ring and shadow, eye line on its upper third, under the same label and headline. In My Sketch: full frame, the half band and the tile only.

**Builds on the voice:** The footage is there from the first frame. Half band and tile: the label lands with the first word of the point, the head on the word it repeats (the head is the speaker's own words, 1 to 3 of them).

| Prop | Type | Required | Note |
|---|---|---|---|
| `layout` | "full" \| "halfBand" \| "tile" | yes | The presenter layout. Only the layouts the pack allows. |
| `punches` | number[] | no | Full frame only: frames inside the shot where the frame punches in, then back out at the next one, and so on, on the pack's punch-in. |
| `label` | string | no | Half band and tile only: an eyebrow over the heading, 1 to 4 words. |
| `head` | string | no | Half band and tile only: one headline line held over the presenter, 1 to 3 words: the point being made. |
| `theme` | "dark" \| "light" | no | Half band and tile only: the ground above the presenter. |

Example: `{"layout":"full","punches":[24]}`

### `list`

One item of a list: where it is in the list, its name, a line on what it does, and a card of facts with the one that matters in the hero colour. Graphic only.

**Use it for:** Each item of a list video (tools, steps, mistakes), when the item has a name and two to four facts worth showing.

**Build it:** From the stack top: label (30) "<kind> <index> of <of>" (leave it out when the video has one item); the name in the display voice (190); one line in the body voice (40); then, the object gap below, a card the measure wide (the style's card for the ground, padding 36 px) of two to four rows 140 px tall with a hairline in the line colour between them: the fact's label in the label voice at 48 in the ground's type colour (it carries the point, so never label-size or soft) on the left, its value in the display voice (80) right-aligned (a tick drawn as a 72 px stroke when the value is a yes), the winning one in the hero colour (or marked the style's way). When the style draws icons, a 120 px icon badge sits on the name's line, right-aligned; the name's measure shrinks by 140 px to make room.

**Builds on the voice:** The counter label ("<kind> <index> of <of>") may sit from the first frame: it frames, it isn't said. The name lands on the word that names the item; the line builds on its words; the card lands whole only after the line, then **one row per fact, each on the word that says it**, in spoken order. The winning row is marked when its word is said; earlier rows stay, never re-animate.

| Prop | Type | Required | Note |
|---|---|---|---|
| `index` | number | yes | This item's number, from 1. |
| `of` | number | yes | How many items the list has. |
| `kind` | string | yes | The word before the counter: Tool, Step, Mod, Mistake. |
| `name` | string | yes | The item's name, 1 or 2 words. |
| `line` | string | yes | What it does, one short sentence (under about 50 characters). |
| `facts` | { k: string, v: string, win?: true }[] | yes | One to four rows of a label and a short value; mark the one that matters `win: true`. |
| `icon` | string | no | An icon by name, drawn in the pack's icon style when it has one: bolt, clock, coin, chart, trend, spark, check, chat, code, star, heart, gauge, eye, target, layers, play, user, mail, lock. |
| `theme` | "dark" \| "light" | no | The ground; leave it out for the pack's. |

Example: `{"index":1,"of":5,"kind":"Mod","name":"Token Ledger","line":"Every turn's cost, live, in the status line.","facts":[{"k":"Context used","v":"41%"},{"k":"Tokens saved","v":"128k","win":true},{"k":"Turns","v":"17"}]}`

### `stat`

Before and after: a lead-in and a headline, a short paragraph, then a card with the old number struck through and the new one in the hero colour. Graphic only.

**Use it for:** A number that changed: a cost, a time, a count. The payoff of a claim.

**Build it:** From the stack top: lead-in (64), title in the display voice (170), a short paragraph in the body voice (40). Then a card the measure wide and 430 px tall, the object gap below: "before" label (26) at (56, 52) inside the card, the before value (130) at (56, 100) struck through in the soft type colour; "after" label at (56, 262); the after value (130) at (56, 310) in the hero colour, or marked the style's way. A 150 px icon badge at the card's top right, 48 px in.

**Builds on the voice:** Lead-in, then title, on their words. The paragraph is one or two short lines of the speaker's words, each line landing on its first word (cut words that aren't said in this beat). The card lands whole, then the before value on its word, the strike drawn when the change is said, and the after value on its word, last.

| Prop | Type | Required | Note |
|---|---|---|---|
| `lead` | string | yes | The lead-in: what the number is, 2 to 5 words. |
| `title` | string | yes | The headline, 1 to 3 words: the unit or the frame (Per month, Every week). |
| `text` | string | yes | A short paragraph the engine breaks to the pack's measure: two or three lines. |
| `before` | { k: string, v: string } | yes | The old number: a label and the value (struck through). |
| `after` | { k: string, v: string } | yes | The new number: a label and the value (in the hero colour). |
| `icon` | string | no | An icon by name, drawn in the pack's icon style when it has one: bolt, clock, coin, chart, trend, spark, check, chat, code, star, heart, gauge, eye, target, layers, play, user, mail, lock. |
| `theme` | "dark" \| "light" | no | The ground; leave it out for the pack's. |

Example: `{"lead":"What it costs you","title":"Per month","text":"Same tools and the same team. The bill went from a line on every invoice to nothing at all.","before":{"k":"Before","v":"$240"},"after":{"k":"After","v":"$0"}}`

### `quote`

A quote: the words in the headline voice, one size for every line, the open and close marks in the hero colour, the name and role under it. Graphic only; its words are on screen, so captions hide.

**Use it for:** Someone else's words: a customer, a review, a line from a source.

**Build it:** One card the measure wide, padding 64 px, centred vertically (its centre at y 900): one opening quote mark in the display voice at size 260 in the hero colour at its top left, then the quote in the accent voice (64 to 74) broken into the lines you give, then the name in the body voice (38) and the role in the label voice (24), 40 px below the quote. No presenter, no captions over it.

**Builds on the voice:** The card and the quote mark land on the first quoted word; each line builds on its words, in order; name and role land together after the last line, on a pause.

| Prop | Type | Required | Note |
|---|---|---|---|
| `lines` | string[] | yes | The quote broken by hand into 2 to 4 lines of about 15 to 20 characters, at the breaths. |
| `name` | string | yes | Who said it. |
| `role` | string | no | Optional. Who they are, 1 to 4 words, only if the creator gave it. |
| `theme` | "dark" \| "light" | no | The ground; leave it out for the pack's. |

Example: `{"lines":["Invoicing took my","whole Friday. Now","it runs overnight."],"name":"Client name","role":"Founder · Their company"}`

### `doodle` (My Sketch's own)

The presenter full frame with the whiteboard drawn onto the footage: a scrap of paper taped above their head with a few handwritten words (the key one on the marker), an arrow drawn from it down to the side of their head, and three strokes of emphasis by the other ear. It never crosses the face; captions run under it.

**Use it for:** A verdict, a reaction or the one thing to remember while the presenter talks: the hook's payoff, the 'wait, what', the takeaway. It keeps the face on screen and puts the style on it.

**Build it:** The presenter full frame with a hand-drawn diagram drawn on over them: wobbly strokes (the style's rough and boil), an arrow or a circle at the point, and one short label in a small box (about 160 x 46).

**Builds on the voice:** The note is drawn on the words it sums up, the marker word last; the arrow follows the note, never before it.

| Prop | Type | Required | Note |
|---|---|---|---|
| `note` | string | yes | 1 to 4 handwritten words, about 16 characters at most; `*word*` puts one on the marker. The gist, not the caption: = basically *cheating*. |
| `side` | "left" \| "right" | no | Which side of the head the note leans to and the arrow points at (default: the side with more room). |
| `from` | number | no | The frame inside the shot where the note lands, on the words it sums up (default 4); the arrow follows it. |

Example: `{"note":"basically *cheating*","from":6}`

## Joins

- A join takes the **first frames of the incoming shot**: the old shot keeps playing underneath for those frames, and
  the reel's length doesn't change. The shot before must be longer than the join.
- **Wipe** (`"in": "wipe"`): the new shot wipes in from the right behind a leading edge while the old one drifts left, over 12 frames. The leading edge is a 12 px bar in ink (#1F2328); the old shot drifts 160 px left.
- **Everything else cuts.** A join is punctuation: give it to the beats the table names. When that beat comes round
  again, with two, give the join to the first only; with three or more, to the first and the one that matters most. Cut the others. Never the same join
  three shots in a row.
- Never `ease`, `zoom`, `flash`, `blur`, `glitch` or `whip`: My Sketch has them off.
- How they look: a zoom-through scales the old shot from 1 to 1.6 while it blurs out and brings the new one in from 1.15 to 1 on the arrival curve; a wipe moves on the glide curve.
- **Audio**: mute the footage inside every shot and play the edit's audio once, as one reel-level `<Audio>` from `from`, so overlapping shots never double it.
- Lines inside a scene rising in with a fade is fine; what's banned is crossfading one shot into another.

## Captions

- A track on the timeline, placed on the word timings: **2 to 4 words a line**, broken at phrase boundaries, never mid-phrase. Back to back, never overlapping.
- Mark at most one **key word** a line with asterisks (`"text": "this changed *everything*"`).
- **Type**: Caveat Bold at reference size 72; the key word in Caveat Bold at reference size 76, on a marker highlight of the hero colour, text in ink.
- **Colour**: #FFFFFF over footage and on the dark ground; #1F2328 on the light ground; shadow `0 3px 14px rgba(0,0,0,0.7)` over footage.
- **Backing**: none.
- **Where**: centred on y 1470 over full frame, the tile and graphic scenes. Over the half band, on its top edge (y 1000), so they never cross the face, on the style's dark backing (a #22282B strip, since the style has none) with the dark caption colour; keep those lines short. Over a shot recipe, at the same lane unless the recipe puts its own words there. Hidden under `quote`.
- Each line arrives in steps like drawn animation.

## Hero colour

- **One hero colour per video**, from the rotation in order: win (#FFD43B), pink (#FF7AB6), green (#22C55E) and orange (#FF8A3D). Take the next one after the last video's.
- It colours the title's hero word, the list's winning fact, the after number, the quote mark, the caption key word and a shot recipe's one accent. Nothing else.

## The end

- Hold the last shot up to 2 s past the last word, then end (sooner if the footage ends).

## The look

**Type.** Every size in this file is a **reference size**: at size 100 a face's capitals stand 70 px tall (its
x-height 50 px for the body and accent voices). Set CSS `font-size = reference size x the factor below`.

| Voice | Face | Factor | Case | Tracking | Line pitch |
|---|---|---|---|---|---|
| display | Caveat Bold | 1.15 | none | 0 em | 1.28 cap heights (0.9 em of the reference size) |
| accent | Caveat Regular | 1.25 | none | 0 em | scene default |
| body | Virgil Regular | 1.25 | none | 0 em | 2.7 x-heights (1.35 em of the reference size) |
| label | Virgil Regular | 1.15 | uppercase | 0.06 em | scene default |
| code | JetBrains Mono Regular | 1 | none | 0 em | scene default |

- Display lines fit the measure (the frame width minus both side margins): each line uses the size the scene gives and only shrinks if it would pass the measure; it never grows.
- Stacks: the stack top is the top of the first line's box. Gaps: after a label or lead-in, the eyebrow gap; between a title and the line or paragraph under it, the tagline gap; before a card, chart or the presenter, the object gap.
- Put these factors in `src/style.ts` next to `style.json` (they come from each face's letter metrics, which the pack names but doesn't carry). Where the table says "scene default", use 1.2 em.
- Wait for the fonts before measuring or rendering text: `loadFont()` from `@remotion/google-fonts` returns `waitUntilDone()`; hold the frame with `delayRender`/`continueRender` until it resolves.
- Body text breaks at about 34 characters a line.

| Colour | Hex |
|---|---|
| Dark ground | #22282B |
| Light ground | #FBF7EE |
| Type on dark / soft | #F5F1E6 / #C9C2B0 |
| Type on light / soft | #1F2328 / #5A6068 |
| Lines and hairlines | #46505A |
| Hero (win) | #FFD43B |
| Friction (the before) | #E5484D |
| blue | #3B82F6 |
| green | #22C55E |
| pink | #FF7AB6 |
| orange | #FF8A3D |

- **Backdrops** behind graphics: paper (graph paper with grain). Lines in the ground's type colour at opacity `alpha` (0 to 1), `size` px apart; `fade` is how far out from the centre (as a share of the half-diagonal) they stay full before fading to nothing at the edge; `glow` is a soft radial light in the hero colour at that opacity; `grain` is noise (SVG turbulence) at that opacity. Drawn in code; anything that moves loops slowly (a cycle of 10 s or more).
- **Cards**: paper, hand-drawn; on the light ground fill #FFFFFF, corners 4 px, shadow 0 10 20 px #000000 at 0.08, tilted -1.2°. Text on a card takes the ground's type colour.
- **Key word and winning number**: on a marker highlight in the hero colour. Hand-drawn strokes wobble 2.6 px and are redrawn every 4 frames.
- **Icons**: sketch: draw simple geometric icons yourself (a bolt, a clock, a coin, a chart, a check...) in that treatment; if no simple shape fits, leave the icon out. **Lines arrive**: in steps, like drawn animation.
- **Layout**: set left, side margins 96 px (measure 888 px), stacks start at y 230; gaps: eyebrow 28, tagline 18, object 74 px.

**Motion.** Shapes, cards and values arrive on `cubic-bezier(0.3, 1.25, 0.5, 1)` over 14 frames, rising up to 28 px (the pack's 40 px is too far for text you must read mid-move); **text** arrives by [How text and elements appear](#how-text-and-elements-appear) rule 4 (rise 12 to 16 px, blur to sharp, 15 to 18 frames, in and out), which wins over the pack. Each starts on its word's frame from the plan's `reveal`, never on a fixed stagger (use the pack's 4 frames stagger only between parts that are said in one breath, such as a label and its value). Leaving on `cubic-bezier(0.5, 0, 0.75, 0)`; glides on `cubic-bezier(0.6, 0, 0.3, 1)`. Landings on a spring: in Remotion `spring({ fps: 30, config: { mass: 1, stiffness: 144, damping: 12 } })`.

## Shot recipes

Animated cutaways My Sketch may use in place of a scene, for beats a scene can't carry as well. Build each as a scene
type in the Reel (`"scene": "recipe:<id>"` in the plan), so joins and captions treat it like any other shot.
Don't overlay recipes on a finished render: a join after one would animate the hidden shot. Give each recipe the props
its words need (for example `{ "lines": ["I tested", "three tools"] }`) and lay it out from its Look and Moves on the
style's grid of margins. Use a chosen recipe at most once, on the beat it fits best, in place of that beat's first choice.

- At most one per 15 s of video, never two in a row, only on a beat listed under "Carries", and only when it proves the
  point better than the scene would. Its words come from the transcript.
- Its first frame is already composed (backdrop, container, the object's base), but its words and parts land on the
  words that say them, in spoken order ([How text and elements appear](#how-text-and-elements-appear)). Its own build
  (a grid drawing, layers lifting) may already be under way.

### Paper Desk (`recipe:paper-desk`)

Explainers. Carries: proof, item and number. Suits: Documentary explainers, evidence, research reveals.

**Look.** A top-down green desk with printed sheets that have grain and real shadows, tape, a yellow marker and a red marker. Colours: #2D684C #245A40 #F4F2EC #151515 #D4231B #FFE024. Faces: Inter Tight, IBM Plex Mono and Permanent Marker. Where it has one accent, use My Sketch's hero colour unless the recipe's own accent is the point.

**Moves**
- Sheets slide in from off-frame lifted, a little bigger with a wide shadow, then land.
- Tape slaps on from above the lens, shrinking from ~135% in a fifth of a second.
- Marker highlights sweep across the key line; red circles get drawn by hand.

**Never**
- No flat vector paper with no grain
- No fading anything on
- No perfectly straight highlights

### Pencil to Blueprint (`recipe:pencil-blueprint`)

Blueprint / technical drawing. Carries: item and point. Suits: Idea-to-product, how things are built, engineering.

**Look.** A graphite sketch on graph paper that floods into a white-on-blue technical drawing, with tabular measurements and caps labels. Colours: #ECECE6 #7FA3C4 #25262B #1C4C8F #143C76 #EEF4FB. Faces: Barlow Semi Condensed. Where it has one accent, use My Sketch's hero colour unless the recipe's own accent is the point.

**Moves**
- The sketch goes down in a real order: ground line and construction axes first, then confident outlines.
- A short hold, then blue ink floods across from a tide line.
- Lines redraw in white one at a time; dimensions tick in last.

**Never**
- No cut or crossfade from sketch to blueprint
- No glow on the white lines or gradient on the blue
- No random line order

### Isometric Flow (`recipe:isometric-flow`)

Explainers. Carries: item and point. Suits: Processes, pipelines, "how it works".

**Look.** A toy-like isometric slab with a road; each step of a process rises out of the ground with a numbered pill label and something travels between them. Colours: #EEF2F7 #F7F9FC #3A4458 #36C39A #3B82F6 #F59E0B. Faces: Inter Tight. Where it has one accent, use My Sketch's hero colour unless the recipe's own accent is the point.

**Moves**
- Slab, road and vehicle are there from frame one; the camera eases back slightly.
- Buildings pop up a third of a second apart: fast up, a small hop, settle.
- The road's dashed centre line draws from first step to last as the vehicle travels it.

**Never**
- No perspective camera; keep it orthographic
- No fading buildings or labels
- No overlapping labels

Recipes summarised from Shaan Johari's animation-style library: https://ruby-cotija-fb5.notion.site/Animation-styles-you-can-build-with-Claude-or-Codex-3fa28691eca3814ebb34c73a7cc261bf

## Review

Check every still:
- Nothing collides or runs off the frame; captions clear the chin, the face and any card; no text in the frame corners.
- Headlines in Caveat Bold, set left; lead-ins in Caveat Regular; labels in Virgil Regular.
- Graphic scenes on the light ground (#FBF7EE) with the backdrop.
- The hero colour only where [Hero colour](#hero-colour) lists it.
- Captions as [Captions](#captions) describes, with at most one key word a line.
- Mid-join stills show the join, not a broken or empty frame.
- Mid-build stills show only what has been said so far, in spoken order, with nothing half-overlapping.
- Every line is readable on a phone: at or above the size floor, inside the 9:16 safe area, clear of the face and the
  caption lane, at most one idea on screen, and no sentence repeated as both graphic and caption.
- In every speaker still the face sits on the same locked point and size, the whole head in frame.
- Frame 0 is the speaker's face; no shot runs past the duration limits; the A/B split and shot count are near the targets.

Everywhere: No neon glow unless the style is built on glow. No particle bursts or sparkles. No crossfades: things change shape or cut. No bouncy easing on everything; save the bounce for one moment. No camera shake or lens flares. No glowing grid floors. No text in the corners of the frame. Nothing that looks like a template.

## Plan format

```json
{
  "style": "my-sketch",
  "hero": "win",
  "video": "footage/<video>.mp4",
  "shoot": { "width": 1920, "height": 1080, "fps": 25, "track": "track.json", "eyeTarget": 610, "scale": 2.0, "chin": 640, "audio": true },
  "shots": [
    { "beat": "hook", "roll": "A", "scene": "talk", "from": 0, "frames": 45, "props": { "layout": "full", "punches": [24] } },
    { "beat": "number", "roll": "B", "scene": "stat", "frames": 90, "props": {}, "reveal": { "lead": 2, "title": 14, "before": 38, "after": 61 } }
  ],
  "captions": [ { "from": 0, "to": 38, "text": "this changed *everything*" } ]
}
```

- `shoot.track` is the [Face lock](#face-lock) path in `public/`; `eyeTarget` and `scale` are the fixed point and the one scale.
- `video` is relative to `public/` (load it with `staticFile`). `from` (first shot only) is the edit's frame the
  reel starts on; each shot then follows the last, and the edit plays on underneath at the same time. Shot lengths add
  up to the reel. `props` are the scene's props above; `in` is the join into the shot (leave it out for a cut).
- Caption `from`/`to` are reel frames, from the word timings.
- `roll` is `"A"` (speaker) or `"B"` (cutaway). `reveal` maps each on-screen part to the frame **inside the shot**
  where it lands: the start of the word that says it (`word.start` in frames − the shot's start). Use the prop's name,
  with an index for list parts (`"facts.0"`, `"bars.2"`, `"lines.1"`) and `"lines.1.w3"` for a single word of a
  headline. Every component reads `reveal` and animates each part from its frame; a part with no time is a bug, not
  "show at frame 0".

## The style pack

The source of truth for every colour, size, curve and rule above. Save it as `src/style.json`. Faces load from
Google Fonts (setup step 3), so it carries no font files.

```json
{
  "id": "my-sketch",
  "name": "My Sketch",
  "description": "A hand-drawn whiteboard style: Caveat headlines and Virgil text on a paper grid, a yellow marker highlight on the word that matters, cards with hand-drawn borders and tape, hand-drawn icons, the camera taped to the page under a torn edge, and lines that arrive like drawn animation.",
  "type": {
    "display": {
      "family": "Caveat",
      "fallback": "cursive",
      "weight": 700,
      "style": "normal",
      "tracking": 0,
      "case": "none",
      "metrics": "caveat-700",
      "layout": {
        "match": "cap",
        "fit": "cap",
        "fitScale": 1.3,
        "measure": 1,
        "lineHeight": 1.28
      }
    },
    "accent": {
      "family": "Caveat",
      "fallback": "cursive",
      "weight": 400,
      "style": "normal",
      "tracking": 0,
      "case": "none",
      "metrics": "caveat-400",
      "layout": {
        "match": "x",
        "fit": "width",
        "fitScale": 1,
        "measure": null,
        "lineHeight": null
      }
    },
    "body": {
      "family": "Virgil",
      "fallback": "cursive",
      "weight": 400,
      "style": "normal",
      "tracking": 0,
      "case": "none",
      "metrics": "virgil",
      "layout": {
        "match": "x",
        "fit": "width",
        "fitScale": 1,
        "measure": 34,
        "lineHeight": 2.7
      }
    },
    "label": {
      "family": "Virgil",
      "fallback": "cursive",
      "weight": 400,
      "style": "normal",
      "tracking": 0.06,
      "case": "uppercase",
      "metrics": "virgil",
      "layout": {
        "match": "cap",
        "fit": "width",
        "fitScale": 1,
        "measure": null,
        "lineHeight": null
      }
    },
    "code": {
      "family": "JetBrains Mono",
      "fallback": "monospace",
      "weight": 400,
      "style": "normal",
      "tracking": 0,
      "case": "none",
      "metrics": "jetbrains-mono",
      "layout": {
        "match": "none",
        "fit": "width",
        "fitScale": 1,
        "measure": null,
        "lineHeight": null
      }
    }
  },
  "palette": {
    "base": "#22282B",
    "panel": "#2B3236",
    "surface": "#333B40",
    "line": "#46505A",
    "faint": "#6B7680",
    "muted": "#94A0AA",
    "text": "#F5F1E6",
    "textSoft": "#C9C2B0",
    "ink": "#1F2328",
    "inkSoft": "#5A6068",
    "win": "#FFD43B",
    "friction": "#E5484D",
    "extended": {
      "blue": "#3B82F6",
      "green": "#22C55E",
      "pink": "#FF7AB6",
      "orange": "#FF8A3D"
    },
    "heroRotation": [
      "win",
      "pink",
      "green",
      "orange"
    ]
  },
  "grounds": {
    "dark": {
      "colour": "#22282B",
      "texture": null,
      "glows": [],
      "pattern": null,
      "vignette": null
    },
    "light": {
      "colour": "#FBF7EE",
      "texture": null,
      "glows": [],
      "pattern": null,
      "vignette": null
    }
  },
  "backdrops": [
    {
      "kind": "paper",
      "size": 56,
      "alpha": 0.1,
      "lines": "grid",
      "margin": false,
      "grain": 0.45
    }
  ],
  "signature": {
    "surface": "sketch",
    "mark": "highlight",
    "icons": "sketch",
    "reveal": "stepped",
    "chrome": "tape",
    "edge": "torn",
    "tilt": -1.2,
    "rough": 2.6,
    "boil": 4
  },
  "cards": {
    "dark": {
      "top": "#2B3236",
      "fill": "#2B3236",
      "bottom": "#2B3236",
      "up": "#333B40",
      "up2": "#3B444A",
      "radius": 4,
      "lightCatch": 0,
      "shadow": {
        "dx": 0,
        "dy": 12,
        "blur": 24,
        "colour": "#000000",
        "alpha": 0.3
      },
      "ring": null
    },
    "light": {
      "top": "#FFFFFF",
      "fill": "#FFFFFF",
      "bottom": "#FFFFFF",
      "up": "#F6F1E4",
      "up2": "#EEE7D6",
      "radius": 4,
      "lightCatch": 0,
      "shadow": {
        "dx": 0,
        "dy": 10,
        "blur": 20,
        "colour": "#000000",
        "alpha": 0.08
      },
      "ring": null
    }
  },
  "subtitles": {
    "voice": "display",
    "weight": 700,
    "size": 72,
    "case": "none",
    "tracking": 0,
    "colour": {
      "dark": "#FFFFFF",
      "light": "#1F2328"
    },
    "outline": null,
    "shadow": {
      "dark": "0 3px 14px rgba(0,0,0,0.7)",
      "light": null
    },
    "backing": {
      "kind": "none",
      "dark": "",
      "light": ""
    },
    "key": {
      "voice": "display",
      "weight": 700,
      "style": "normal",
      "size": 76,
      "colour": null,
      "box": null,
      "mark": "highlight"
    },
    "enter": "stepped",
    "laneY": 1470,
    "words": [
      2,
      4
    ]
  },
  "composition": {
    "ground": "light",
    "align": "left",
    "margin": 96,
    "top": 230,
    "gap": {
      "eyebrow": 28,
      "tagline": 18,
      "object": 74
    }
  },
  "presenter": {
    "layouts": {
      "full": true,
      "halfBand": true,
      "tile": true
    },
    "openOn": [
      "halfBand",
      "full"
    ],
    "halfBand": {
      "feather": 0,
      "rule": null
    },
    "tile": {
      "radius": 4,
      "ring": {
        "width": 12,
        "colour": "#FFFFFF"
      },
      "shadow": "0 18px 34px rgba(0,0,0,0.22)"
    },
    "rim": null
  },
  "transitions": {
    "cut": true,
    "ease": {
      "enabled": false,
      "dy": 36,
      "sink": 0.015,
      "frames": 10
    },
    "zoomThrough": {
      "enabled": false,
      "frames": 6
    },
    "flash": {
      "enabled": false,
      "colour": "win",
      "frames": 2
    },
    "wipe": {
      "enabled": true,
      "frames": 12
    }
  },
  "motion": {
    "reveal": {
      "bezier": [
        0.3,
        1.25,
        0.5,
        1
      ],
      "frames": 14,
      "stagger": 4
    },
    "leave": [
      0.5,
      0,
      0.75,
      0
    ],
    "glide": [
      0.6,
      0,
      0.3,
      1
    ],
    "spring": {
      "w": 0.4,
      "z": 0.5
    },
    "punch": {
      "amount": 0.08,
      "frames": 4
    },
    "rise": 40
  },
  "pace": {
    "short": {
      "secondsPerChange": [
        2.5,
        3.5
      ],
      "punchIns": "stressed-words"
    },
    "long": {
      "secondsPerChange": [
        5,
        7
      ]
    },
    "endHoldMax": 2,
    "wordsPerMinute": [
      160,
      190
    ]
  },
  "scenes": {
    "brings": [
      "doodle"
    ],
    "avoid": [],
    "beats": {
      "hook": {
        "use": [
          "title",
          "talk:halfBand"
        ]
      },
      "payoff": {
        "use": [
          "doodle",
          "talk:full"
        ]
      },
      "item": {
        "use": [
          "list"
        ],
        "in": "wipe"
      },
      "number": {
        "use": [
          "stat"
        ]
      },
      "point": {
        "use": [
          "talk:full"
        ]
      },
      "proof": {
        "use": [
          "quote"
        ],
        "in": "wipe"
      },
      "end": {
        "use": [
          "doodle",
          "talk:full"
        ]
      }
    }
  }
}
```

Scene catalogue, geometry and editing rules adapted from style-studio-engine (https://github.com/kelano86/style-studio-engine, MIT). Made with Style Studio Plus.

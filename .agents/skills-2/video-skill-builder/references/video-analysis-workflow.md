# Video Reference Analysis Workflow

Use this file when the skill is being created from a video and the reference needs a structured breakdown. Do not load it for a simple audit that does not involve a video.

## A. Establish the source facts
Record only what can be inspected or reliably measured:

| Field | Record |
|---|---|
| Source | Filename or user-provided link |
| Duration | Exact if measurable; otherwise approximate |
| Frame rate | Exact if known; otherwise unknown |
| Aspect ratio / resolution | Exact if known; otherwise approximate |
| Audio | Voice, music, effects, silence, or unknown |
| Intended output | Platform, dimensions, and format from the user |
| Inspection limits | Missing footage, low resolution, unavailable audio, etc. |

Do not infer source FPS from the smoothness of playback. Do not state exact frame numbers unless the frame rate and timestamp conversion are known.

## B. Divide the video into beats
A beat is a meaningful visual or audio change, not an arbitrary fixed time interval. Typical beat changes include:
- New shot, subject, or layout.
- A graphic or text element entering or leaving.
- Start or completion of a reveal.
- Change in camera movement, scale, crop, or focus.
- A transition or flash.
- A meaningful narration, music, or sound-effect cue.

Use timestamps in `MM:SS.mmm` where available. Keep the breakdown compact; combine repeated beats that use the same pattern.

## C. Use an observation table

| Time | On-screen state | Motion / transition | Audio relationship | Reusable rule? | Confidence |
|---|---|---|---|---|---|
| 00:00–00:02 | Describe visible composition | Describe actual movement | Voice/music cue if heard | Yes / no / maybe | High / medium / low |

Confidence meanings:
- **High:** directly visible or measurable.
- **Medium:** likely interpretation, but more than one explanation is possible.
- **Low:** not enough evidence; do not turn it into a hard rule.

## D. Translate observations into implementation rules
For each reusable pattern, document:
1. Initial state.
2. Sequence of changes.
3. Final state.
4. Approximate timing or timing relationship.
5. Geometry and layering.
6. Easing or physics, if measurable; otherwise describe the perceived motion and label the implementation value as a proposed default.
7. Inputs that change between projects.
8. Failure cases and constraints.

Example distinction:
- Observation: “The photo starts as a large horizontal crop, then shrinks into a centred card while the background remains dark.”
- Reusable rule: “Accept image source, card width, target position, and transition duration as inputs; preserve the background layer during the scale transition.”
- Unverified implementation choice: “Use spring damping 14.” Mark this as a tunable default, not a fact about the source.

## E. Select keyframes
Choose frames that explain different states, not merely frames that are evenly spaced. A compact set often includes:
1. Initial composition.
2. Most informative in-between motion state.
3. Resolved/final composition.
4. A distinct alternate pattern, if present.
5. A final distinct pattern only when it adds new information.

For a complex sequence, use one small set per distinct pattern rather than a large chronological dump. If the motion cannot be understood from still images, explain the movement in text and provide a short timestamped sequence description; do not pretend a still image captures motion.

## F. Convert the analysis into the skill
Keep source-specific observations in an analysis note or reference file. Move only generalized rules into `SKILL.md`. Keep exact wording, people, logos, and source footage out of a reusable skill unless the user explicitly wants those assets reused.

## G. Final verification
Compare the generated result with the source at the same beats. Check visual state, relative scale, crop, position, timing, order, and audio synchronisation. Note where an implementation choice differs from the source and why. Do not label a stylistic approximation as an exact reproduction.

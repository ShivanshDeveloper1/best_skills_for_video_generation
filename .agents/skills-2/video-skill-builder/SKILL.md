---
name: video-reference-skill-builder
description: Create, improve, or audit reusable AI skills from reference videos, screen recordings, motion-design examples, or finished reels. Use when turning a video into a repeatable SKILL.md workflow, deciding what belongs in references/templates/resources, selecting keyframes, or balancing output quality with token efficiency.
---

# Video Reference Skill Builder

## Purpose
Turn a supplied video reference into a reusable, testable AI skill. Capture the repeatable visual language and implementation rules—not the one-off subject, script, or exact content of the reference.

## Priority order
1. **Accuracy:** describe only what the reference supports; separate observation from interpretation.
2. **Repeatability:** express reusable rules, parameters, and component contracts.
3. **Clarity:** make instructions unambiguous and easy to follow.
4. **Efficiency:** move optional detail into focused reference files and avoid duplicated content.

Never save tokens by deleting a constraint that protects visual quality, technical correctness, or user intent.

## When to use
Use this skill when the user wants to:
- Create a new `SKILL.md` from a video or visual reference.
- Convert a one-off edit into a reusable workflow or component system.
- Decide which screenshots, code, timing notes, and examples belong in a skill folder.
- Audit an existing skill for gaps, rigidity, duplication, or unnecessary token use.

Do not use it to invent a style without a reference, or to implement the entire video project unless that is also requested.

## Inputs to inspect
Use the material the user provides. Identify what is available and do not pretend missing inputs were inspected.
- Reference video or a reliable set of stills.
- Existing project/source files, if implementation details matter.
- User's intended output, platform, aspect ratio, tools, and constraints.
- Existing skill files, if this is an improvement rather than a new skill.

If a key input is missing, proceed with clearly labelled assumptions where possible. Ask only when the missing detail changes the skill's purpose or makes safe implementation impossible.

## Workflow

### 1. Define the reusable job
Write one sentence describing what the skill enables an agent to do. Identify its trigger conditions and when it should not activate. Keep the skill about one coherent capability; split unrelated workflows into separate skills.

### 2. Inspect the reference before writing rules
Watch or inspect the full reference when available. Break it into meaningful beats or scenes. Record timestamps for important changes. For each beat, capture:
- What appears on screen and how the composition is arranged.
- What moves, enters, exits, scales, rotates, reveals, or gets masked.
- Transition type and order of events.
- Approximate duration, pacing, and easing only when observable or measurable.
- Typography, color, spacing, crop, hierarchy, and background treatment.
- Relationship between motion and narration, music, or sound effects, if present.

Keep **observations** separate from **interpretations**. Example: “the card scales down while moving toward centre” is an observation; “use a spring with damping 12” is an implementation choice unless verified. Mark uncertain values as approximate instead of fabricating precision.

### 3. Extract patterns, not one-off content
Separate:
- **Reusable pattern:** a grid reveal, stacked-card transition, flash cut, caption treatment, or timing relationship.
- **Variable input:** wording, image, brand color, duration, frame rate, project path, or aspect ratio.
- **One-off content:** a person's name, campaign slogan, exact footage, or scene-specific text.

Turn variable inputs into parameters. Do not hardcode one video's script, filenames, frame numbers, or brand assets unless the skill is intentionally limited to that one project.

### 4. Choose the skill complexity
Base the implementation tier on the inspected reference and likely reuse, not on a desire to make the skill comprehensive:

- **Lightweight:** Use concise instructions and only essential references for straightforward or mostly one-off effects. Keep unique scene code local; do not add components, utilities, or templates without a clear need.
- **Reusable Components:** Add only the component(s) that meaningfully reduce repetition or are likely to be useful in future videos. Keep one-off effects local and expose only values expected to vary.
- **Advanced:** For interacting patterns or substantial layering, masking, typography, or synchronization, add the supporting code, templates, assets, and validation needed to reproduce them reliably.

These are guidelines, not thresholds. A complex effect used once may not justify a reusable component; a simple effect repeated throughout may. Select only the files and code the chosen tier and actual video require.

Before committing to a material creative interpretation that the reference does not resolve, present the uncertainty and ask for approval. Do the same before generating new creative assets unless the user has already clearly authorized them. Do not block on details that are observable or immaterial.

### 5. Choose a small set of visual references
Use reference images only when they clarify something text cannot describe reliably, such as composition, crop, spacing, layering, or a distinctive transition state.

Default guidance:
- Start with **3–5 distinct keyframes** for a visual/motion skill.
- Use fewer when the visual system is simple. Add more only when each extra image teaches a genuinely different state or rule.
- Prefer one image per important pattern or phase (for example: opening state, mid-transition, resolved state).
- Avoid near-duplicates, every-second-frame dumps, contact sheets that are too small to inspect, and images that repeat written instructions.
- Give every image a descriptive filename and explain exactly what the agent should learn from it.

For compressed photographic references, use roughly **80–90% JPEG quality** as a starting point. This is an encoding setting, not a guarantee of AI understanding. Inspect the result: text, thin lines, small UI, and crisp graphic edges may need PNG or a higher-quality export. Keep dimensions large enough to see the relevant details; crop irrelevant borders rather than shrinking the subject until it becomes unreadable.

### 6. Design the skill folder
Use only folders that have a real purpose. A good default is:

```text
skill-name/
├── SKILL.md                 # entrypoint: triggers, workflow, rules, routing
├── references/              # optional: detailed notes, timing, edge cases
├── templates/               # optional: reusable source files or document skeletons
└── resources/               # optional: selected visual reference images/assets
```

Do not create empty folders just to match a template. The meta-skill itself does not need sample images; create `resources/` in a skill being authored only when useful reference assets exist.

### 7. Write the entrypoint
Keep `SKILL.md` concise, specific, and operational. It should normally contain:
1. Valid frontmatter with a clear skill name and a trigger-focused description.
2. Purpose and when to use / when not to use.
3. Required inputs and expected output.
4. A numbered execution workflow.
5. Non-negotiable quality rules and technical constraints.
6. Configurable parameters and defaults only when the skill has meaningful variable inputs.
7. A routing map to supporting files only when such files are needed.
8. Relevant validation checks and known failure modes.

Put the information needed on almost every run in `SKILL.md`. Do not make the agent open five files just to understand the basic task.

### 8. Put detail in the right place
- `SKILL.md`: essential instructions, decisions, constraints, and file-routing directions.
- `references/`: detailed timing tables, geometry, design rationale, troubleshooting, compatibility notes, or long-form analysis.
- `templates/`: reusable code, component skeletons, JSON schemas, prompts, or document templates.
- `resources/`: selected reference stills, diagrams, or assets that provide visual evidence.

Keep one source of truth. Do not paste a full component into `SKILL.md` and also maintain a separate copy in `templates/`. Link to the canonical file and summarize its interface in the entrypoint.

### 9. Parameterize and define contracts
For every reusable component or operation, state:
- Name and purpose.
- Required inputs and optional inputs.
- Defaults and allowed variants.
- Expected output/side effects.
- Dependencies and project assumptions.
- What must remain configurable.

For code-based video workflows, specify relevant assumptions such as framework/version, composition dimensions, frame rate, asset location, font-loading method, and rendering method—but only when they are known or explicitly chosen. State that project-specific assumptions must be checked before editing.

### 10. Validate the skill
Do not judge a skill only by how polished its document looks. Test it in two passes:
- **Reference pass:** can an agent reproduce the important visual behaviours from the source without inventing missing details?
- **Transfer pass:** can the same instructions work on a different video/topic by changing inputs rather than rewriting the skill?

Check output against the reference for timing, order, geometry, crop, typography, transitions, and audio relationship. Record failures, fix the rule or parameter that caused them, and test again.

For Remotion code, first inspect the target project's scripts, Remotion version, entry point, and composition IDs. Use its existing workflow where possible. Render representative stills, then a short frame range; inspect them in Studio or an image/video viewer against the reference and revise mismatches. For example, use `npx remotion still <entry-file> <composition-id> <output.png> --frame=<frame>` and `npx remotion render <entry-file> <composition-id> <output.mp4> --frames=<start>-<end>` only after confirming the installed CLI supports those options. Check the rendered dimensions, frame rate, duration, fonts, and required assets. Get approval before a final full render.

Scale validation to the tier: keep it lightweight for simple instruction-only skills; render and compare the affected states when code or motion behavior is involved. Do not claim a visual or transfer test passed unless it was actually performed.

### 11. Refine without bloating
After testing, add only the missing rule that explains a real failure. Remove duplicated, vague, obsolete, and unused material. Keep a short change note when a meaningful behaviour changes. Do not keep adding examples merely to make the skill look comprehensive.

## Token-efficiency rules
- Prefer one clear rule over several paraphrases.
- Store long code once in `templates/`; keep only interface and usage notes in `SKILL.md`.
- Store deep technical detail in a focused reference file and direct the agent to it only for the relevant task.
- Use compact tables for timing/parameter data when they are easier to scan than prose.
- Use a few representative reference images, not a frame dump.
- Parameterize changing content instead of cloning the skill for every video.
- Avoid repeating project facts in multiple files; link to their source of truth.
- Do not remove quality-critical steps, verification, error handling, or constraints merely to reduce length.

## Final quality gate
Before delivering a skill, confirm:
- [ ] The description clearly says when the skill should activate.
- [ ] The skill describes one coherent reusable capability.
- [ ] Rules are grounded in inspected evidence or clearly labelled decisions.
- [ ] Reusable patterns are separated from one-off content.
- [ ] Changing values are parameters, not accidental hardcoding.
- [ ] Images are few, distinct, legible, and explained.
- [ ] Code/templates have one canonical location.
- [ ] Dependencies and project assumptions are explicit.
- [ ] The agent knows which supporting files to read and when.
- [ ] A second video/topic has been used to test transferability, or this limitation is disclosed.
- [ ] Token savings have not weakened output quality.

## Supporting files
Read only the file relevant to the current step:
- `references/video-analysis-workflow.md` — detailed reference inspection and timestamp notes.
- `references/resource-selection.md` — image and supporting-file selection rules.
- `references/token-efficiency.md` — practical quality-first token budgeting.
- `templates/SKILL-TEMPLATE.md` — copy-ready skeleton for a new skill.
- `templates/VIDEO-ANALYSIS-NOTES.md` — worksheet for documenting a reference video.

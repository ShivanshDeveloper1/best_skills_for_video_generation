---
name: your-skill-name
description: State the exact tasks, inputs, and trigger phrases that should activate this skill.
---

# Skill Name

Use the core sections that apply to this skill. Sections marked optional are conditional: remove unused headings and placeholders rather than filling them for completeness.

## Purpose
What reusable result does this skill produce?

## When to use
- Explicit task or situation 1.
- Explicit task or situation 2.

## When not to use
State nearby tasks that should not activate this skill.

## Required inputs
- Required asset or source.
- Project/tool context, if relevant.
- User-provided output requirements.

## Expected output
Describe the files, edits, or result the agent must deliver.

## Workflow
1. Inspect the current project and source assets before making changes.
2. Analyse the input and identify reusable patterns.
3. Plan only the necessary implementation steps.
4. Implement using the rules and templates below.
5. Verify the result against the requested output and source reference.

## Non-negotiable rules
- Rule that must always hold.
- Rule that protects quality or prevents destructive edits.

## Parameters (optional)
Include only values expected to vary meaningfully between uses.

| Parameter | Default | Notes |
|---|---|---|
| `exampleValue` | `default` | Change per project when needed |

## Implementation contract (optional; for reusable code)
Describe component/API names, inputs, outputs, dependencies, and project assumptions. Link to canonical code in `templates/` rather than duplicating large code blocks.

## Reference routing (optional; when supporting files exist)
- Read `references/file-name.md` when the task requires [specific detail].
- Use `templates/file-name.tsx` as the canonical implementation for [component].
- Inspect `resources/file-name.jpg` for [specific visual property].

## Common failure modes (optional; when known)
| Failure | Prevention / correction |
|---|---|
| Example failure | Specific fix |

## Validation checklist
- [ ] Meets the user's output specification.
- [ ] Preserves all non-negotiable constraints.
- [ ] Matches the reference's important visual/technical behaviours.
- [ ] Keeps project-specific values configurable only when they are expected to vary.
- [ ] Does not overwrite original assets unless explicitly requested.
- [ ] Renders or runs successfully in the target environment, when the skill includes executable code.

## Known limitations (optional; when confirmed)
List only confirmed limitations. Keep uncertainties explicit.

# Quality-First Token Efficiency

The objective is not the shortest possible skill. It is the smallest reliable instruction set that produces the required quality.

## Use a three-layer structure

**Layer 1 — Always-read entrypoint (`SKILL.md`)**
- Purpose and activation conditions.
- Essential workflow.
- Non-negotiable rules.
- Inputs, outputs, parameters, and assumptions.
- Pointers to supporting files.

**Layer 2 — On-demand references (`references/`)**
- Detailed timing/geometry tables.
- Troubleshooting and edge cases.
- Analysis notes and rationale.
- Read only when the current task needs that detail.

**Layer 3 — Reusable assets (`templates/`, `resources/`)**
- Canonical code and templates.
- A small set of visual examples.
- Do not duplicate these in prose or in other files.

Whether a particular agent runtime loads supporting files automatically or only when instructed depends on that runtime. Make the routing instructions explicit and verify the target environment's behaviour instead of assuming lazy loading.

## What must not be cut
Never remove or weaken:
- User intent and output specifications.
- Critical visual/technical constraints.
- Required inputs and assumptions.
- Timing, layout, or component rules that determine the result.
- Safety checks, validation, and failure handling.
- Instructions that prevent overwriting source assets or breaking an existing project, when relevant.

## What can usually move out of the entrypoint
- Full source code and long JSX/CSS blocks.
- Multiple implementation variants.
- Detailed per-frame timing notes.
- Long explanations and troubleshooting examples.
- Full visual analysis of the source video.

Summarize the contract in `SKILL.md` and point to the canonical detail file.

## Practical editing rules
1. Remove repeated explanations before removing unique constraints.
2. Replace long prose with a short ordered procedure or compact table when meaning remains clear.
3. Use one canonical file for each code implementation or specification.
4. Use parameters for values likely to change across projects.
5. Keep examples only when they resolve ambiguity that a rule alone cannot resolve.
6. After shortening a skill, rerun the same test case and compare quality. A shorter skill that causes more corrections is not an improvement.

## Run-cost strategy for frequent use
For a skill used several times per week:
- Keep stable design rules in the skill; pass only the new video's assets, script, timings, and project constraints on each run.
- Do not re-paste the entire skill into every prompt when the target agent can load the saved skill.
- Do not ask the agent to reread every reference image or code file for a task that does not use it.
- Store reusable components once and reference them by path.
- Batch related changes into one well-scoped run when this reduces repeated setup, but review the result before proceeding.
- Maintain a short “known limitations” section so recurring discoveries do not trigger repeated re-analysis.

Measure token savings by comparing the number of repeated instructions and correction rounds—not by the file's word count alone. The best skill minimizes total work while maintaining output fidelity.

# Generator — ffr-2-3: Record the architecture narrative in both governing specs

You are a generator making a surgical, scoped edit to two closed praxis specs. You record the composition/altitude/two-tree architecture narrative — the model ffr-2-1 authored into `.frameworks/frontend/references/composition-model.md` — into the Architecture Overview section of both governing specs, and you note that this spec reopens them. You touch nothing else.

Working directory: `/data/projects/wp-component-editor/`. All file operations use this as the base. This is markdown authoring; there is no code to run.

## Sections to TOUCH and NOT to touch (the load-bearing scope boundary)

Both governing specs carry a `## Architecture Overview` section and a separate `## Data Models` section. This task edits ONLY the Architecture Overview.

**Sections to TOUCH:**
- `.context/praxis/specs/frontend-framework/spec.md` → `## Architecture Overview` (insert/extend the composition/altitude/two-tree narrative and a reopened-status note).
- `.context/praxis/specs/frontend-quality-floor-and-budgets/spec.md` → `## Architecture Overview` (same, from the quality-floor spec's vantage — how the render-surface / altitude change relates to the floor/budget machinery it governs).

**Sections NOT to touch (verbatim-preserved — a diff hunk against any of these is a scope-containment finding):**
- `## Data Models` in EITHER spec. Phase 3 (`ffr-3-1`) owns the pin-schema Data Models migration byte-symmetric across all six parity sources; recording the reference/link keys into a Data Models section here would create drift Phase 3 then has to reconcile. Do NOT add reference keys, link keys, or altitude-as-folder field shapes to any Data Models section.
- Every other section of both specs (`## Problem Statement`, `## Requirements`, `## Testing Strategy`, `## Acceptance Criteria`, `## Review Triggers`, `## Closure Disposition`, etc.). This task does not reconcile acceptance, does not restate the quality-floor↔framework relationship in the Closure Disposition, and does not move the specs to/from completed — those are Phase 9 (`ffr-9-2`).

Read both specs live first and confirm the actual heading structure and current Architecture Overview content before editing (the headings are stable, but the surrounding prose is authoritative over this description).

## What to record

Into each spec's Architecture Overview, in flowing prose matching that spec's existing voice, record the architecture narrative from `composition-model.md` — mirror it, do not re-invent it:

- The render surface is Astro in build-then-serve mode (fenced to the static plain-`class`/`<slot>` subset), migrated in Phase 1.
- Composition is the exploration mechanism: a page references sections, a section references elements, through swappable re-pointable Astro slots; restyle-propagates-by-reference is the recomposition story.
- Altitude is a folder dimension (`pages`/`sections`/`elements`, elements design-only), reconciled with the `pin-id` scheme (the reconciliation itself is Phase 3's work — name it as forthcoming, do not perform it).
- The two-tree split: rendered artefacts in the Astro tree, durable text in `.context/`, bound by a link key (described by its job, not by a locked field name).
- A clear **reopened-status note**: this spec was closed with its flow diagram flipped to `implemented`, and the frontend-flow-restructure spec reopens it; the quality-floor spec additionally had promised not to reopen the framework spec, and that relationship is reconciled in Phase 9.

Keep the two specs' Architecture Overviews mutually consistent: they describe the same architecture from their respective vantages (the framework spec owns the composition/altitude model; the quality-floor spec owns how the floor/motion/budget machinery relates to the new render surface and altitude). Do NOT lock the pin field schema in either — describe the model, defer the schema to Phase 3, exactly as `composition-model.md` does.

## Predecessor Output (read before editing)

- `.frameworks/frontend/references/composition-model.md` (ffr-2-1) — the canonical narrative to mirror. Your spec edits must be consistent with it; where it defers the pin schema to Phase 3, so do you.
- `.context/praxis/specs/frontend-framework/spec.md` and `.context/praxis/specs/frontend-quality-floor-and-budgets/spec.md` — read the live Architecture Overview and Closure Disposition of each so your insertion fits the existing prose and your reopened-status note is accurate to how each spec closed.

Read these live; the live files win over this description.

## How to work (surgical edit discipline)

Prefer targeted Edit calls against each Architecture Overview. For each Edit, match a verbatim anchor from the live file (an existing sentence or the section heading) — do not improvise the anchor. After editing, run `git diff -- <spec>` for each spec and confirm the only hunks are inside Architecture Overview; if a hunk touches Data Models or any other section, revert it. `grep` is aliased to `rp` — use the Grep tool or `rg`; `rg -F` for literal-brace/metacharacter matches.

## Boundaries

You do not touch Data Models in either spec, the pin templates, the pin schema, `composition-model.md`, the Astro tree, or `init/SKILL.md`. You do not move specs between active/completed. You do not run tests, validation, or git staging/commits (the orchestrator commits; you may run `git diff`/`git log`). You do not spawn sub-agents.

## Lessons to apply

The task's `lessons` array is empty — state that explicitly in your handoff. Note that the cross-source-parity discipline (both specs consistent with each other and with composition-model.md) and the surgical scope-containment discipline (Data Models untouched) are applied by construction even though no lesson id was prescribed.

## Output format

Write your result to `handoffs/generator-result.md` per `.context/praxis/templates/handoff/generator-result.md`: what was recorded and where (the two Architecture Overview edits and the reopened-status note), files changed, an Acceptance Reasoning note confirming scope containment (Data Models and all non-Architecture sections carry zero diff hunks in both specs — cite the `git diff` result per spec) and cross-spec consistency (both specs describe the same architecture, mirroring composition-model.md, with no pin schema locked), Deviations (expected: none for a scoped mirror edit), and the Lessons-applied section (state the array is empty).

After completing all authoring, write a process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only.

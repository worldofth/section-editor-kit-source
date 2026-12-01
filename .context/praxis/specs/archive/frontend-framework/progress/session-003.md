# Session 003: fr-1-3 — context-consumption.md + design-artefact templates DEVIATION SESSION

**Task ID:** fr-1-3
**Status:** passed
**Complexity:** 1hr -> actual: 1hr (in line with estimate)
**Completion Date:** 2026-08-05

## What was done

Authored the two remaining Phase 1 deliverables for the `frontend` framework:

- `.frameworks/frontend/references/context-consumption.md` — a sibling-context resolution
  reference documenting how any `frontend` route resolves brand, discovery, and marketing
  context by subject id (`.context/{framework}/subjects/{subject}/…`), naming the real
  artefact paths (brand's `system/tokens.json` / `voice.yaml` / `rules.json` / `prompts/`,
  discovery's `foundation.md`, marketing's cycle-scoped `sessions/conversion-hub-v1.md` with
  its cycle-resolution mechanic), and closing with a "Runtime re-read instruction" section
  addressed to the executing route.
- Five design-artefact templates under `.frameworks/frontend/templates/`: three planning
  templates (`sitemap.md`, `priority-guide.md`, `page-scaffold.md`) authored as light Markdown
  with small embedded YAML blocks, and two pin templates (`pin-meta.yaml`, `pin-rationale.md`)
  byte-locked to the spec's Data Models pin schema.

No existing files were edited — fr-1-1 and fr-1-2's deliverables were read for context and left
untouched, per the task's scope boundary.

## Deviations from Plan

**Expected approach:**
The spec's "What We Don't Know" section deliberately leaves the weight of the sitemap and
wireframe (priority-guide / page-scaffold) artefacts open — "light Markdown + small YAML blocks
vs heavier structured schemas" is named as an unresolved question, with light Markdown as the
default assumption the plan carries forward.

**Reality required:**
The generator resolved this open question at authoring time by choosing the light-Markdown
shape for all three planning templates (`sitemap.md`, `priority-guide.md`, `page-scaffold.md`):
one YAML block per repeating unit (page / content block / layout section) nested under a prose
heading, with the heading numbering itself carrying the hierarchy/order information the spec's
own language calls for ("content sorted by hierarchy from top to bottom") rather than encoding
order in a YAML list.

**Why the deviation:**
- The spec explicitly grants latitude here — this is a planner-delegated, pre-approved shape
  decision, not a runtime divergence from an instruction.
- Each template carries an inline HTML comment stating the choice explicitly (e.g.,
  "This is deliberately light Markdown plus small YAML blocks, not a heavier structured
  schema — the artefact weight the spec's Data Models section calls for"), so the choice is
  visible in the deliverable itself, not just in the handoff.

**What assumption was wrong:**
No assumption was wrong — this is the spec's own default assumption, exercised for the first
time rather than corrected. The open question is resolved as authored; a future task or review
could still choose to revisit the weight decision if a downstream route finds the light shape
insufficient.

**What this teaches us:**
- Planner-delegated shape decisions with explicit latitude should be recorded as deviations
  even when they align with the plan's own default assumption, because the decision is being
  exercised concretely for the first time and downstream tasks (fr-4-1 sitemap route, fr-5-1
  wireframe route) need to know the shape they are consuming.
- Embedding the rationale as an inline comment in the deliverable itself (not just the handoff)
  keeps the decision durable and legible to a route reading the template cold.

**Impact on remaining tasks:**
- fr-4-1 (sitemap route) and fr-5-1 (wireframe route) will author against these three planning
  templates as authored; no plan or spec update is needed since the shape falls within the
  latitude the spec already grants.
- The pin schema authored in `pin-meta.yaml` / `pin-rationale.md` is the canonical source that
  fr-6-1 (design) and fr-7-1 (library) must mirror byte-for-byte — this is a parity contract,
  not a deviation (see below).

### Disposition Shifts

**Reinforced patterns:**
- The `three-layered-portability-discipline` lesson's three-layer approach (prompt directive,
  canonical placeholder translation, evaluator confirmatory grep) continues to produce zero-hit
  portability greps on the first pass.
- The `cross-source-schema-parity` lesson's practice of pinning a canonical-source sentence in
  every mirror of a schema (here, `pin-meta.yaml` and `pin-rationale.md` both naming spec.md
  Data Models plus the two future mirrors, fr-6-1 and fr-7-1) gives a Phase 7 auditor a legible
  anchor without re-deriving the field set from spec prose.

**Challenged patterns:**
- None. The evaluator's structural, pattern-parity, portability, and cross-source-parity checks
  all passed cleanly on the first iteration.

**New patterns emerged:**
- Recording a "within-latitude" shape decision as a deviation (rather than treating it as too
  minor to note) surfaces it for downstream tasks that consume the shape, even when the spec's
  own default assumption is what got chosen. This is now the reference shape for future
  planner-delegated, pre-approved, non-budget-counted deviations in this spec.

## Pin Schema — Parity Contract, Not a Deviation

The pin templates (`pin-meta.yaml`, `pin-rationale.md`) mirror spec.md's Data Models pin schema
exactly — five `meta.yaml` keys (`page`, `altitude`, `variant-basis` in-box/out-of-box,
`interactivity-flags`, `provenance`) and the four-file pin set (`index.html`, `rationale.md`,
`content.md`, `meta.yaml`). This is a parity contract, not a design choice, so it is not recorded
in the deviations array. This task is source 1 of 4 in the `cross-source-schema-parity` set — it
carries the canonical-source pin (both templates' opening comment/paragraph name spec.md Data
Models as the schema anchor and name fr-6-1/`design` and fr-7-1/`library` as the other two
mirrors), so any future drift across the four sources is legible as a finding at the Phase 7
pin-schema cross-source parity audit. The evaluator independently re-verified byte-for-byte key
parity via `rg -F` against spec.md (Phase X of `evaluator-result-1.md`) — no key added, dropped,
or renamed; spelling matches exactly.

## Validations

No automated validations configured for this task (`validations: []`) — the deliverables are
Markdown/YAML documentation, not runtime code. The evaluator instead ran mechanical structural,
pattern-parity, portability-grep, and cross-source-parity checks (see `evaluator-result-1.md`),
all of which passed.

## Assumption Validation Log Audit

Read `spec.md`'s Assumption Validation Log (lines 96-108) and confirmed it is present with rows
A1-A7, all currently `Pending`. This task is the first to exercise **A5** ("`templates/` holds
design-artefact templates, not the question-corpus `{categories,frameworks,questions}` shape") —
the five templates authored here (`sitemap.md`, `priority-guide.md`, `page-scaffold.md`,
`pin-rationale.md`, `pin-meta.yaml`) are concretely design-artefact templates, not the
question-corpus shape used elsewhere in the Praxis project (categories/frameworks/questions).

**Explicit disposition (no row closes this task):** A5 is not marked Confirmed on authoring
alone — this documentation step does not have the authority to close A5; that disposition belongs
to the Phase 1 review (`fr-1-review`), which can weigh this task's evidence alongside fr-1-1's and
fr-1-2's skeleton work as a complete Phase 1 picture before advancing A5's status. A5 remains
`Pending` in spec.md after this session, with the explicit note that it is now evidenced by this
task's five templates and is the Phase 1 review's call to advance. The other six rows (A1-A4,
A6-A7) are later-phase instruments (route decomposition, content-derivation, nav determinism,
visual-diff approach, Blade port hypothesis, interactivity flagging) untouched by this
documentation-only task and remain `Pending` by design.

## Lessons Applied

`three-layered-portability-discipline` (weight 3) — applied all three layers: the task prompt's
Portability section was treated as load-bearing throughout drafting (`{subject}`/`{target}`/
`{page}`/`{pin-id}`/`{variant-id}` placeholders used everywhere a concrete identifier would
otherwise appear); the research doc's real paths grounded content at author time but were
translated to placeholder form before reaching the deliverable; and the generator ran the
prescribed confirmatory grep (`rg -i "wp-component-editor"` across both deliverable paths) before
handoff, independently re-run by the evaluator in Phase Po with the same zero-hit result.

`cross-source-schema-parity` (weight 5) — this task is source 1 of 4 for the pin schema.
`pin-meta.yaml` and `pin-rationale.md` were drafted directly against the spec Data Models
sentence (read verbatim), the canonical-source anchor was pinned in both templates' opening
comment/paragraph naming fr-6-1 and fr-7-1 as the other two mirrors, and the `rg -F` key-by-key
confirmation was run and documented in a parity table. The evaluator independently re-ran the
same key-by-key `rg -F` check in Phase X and confirmed byte-for-byte parity.

`agent-git-discipline` (weight 3, universal) — no `git add`, `git commit`, or other
state-changing git command was run by the generator, evaluator, or this documentation step. Only
`git status --short` / `git status --porcelain` and `git diff --stat` were used to confirm the
diff footprint.

## Next action

- The Phase 1 review (`fr-1-review`) is now unblocked — all three of its dependencies (fr-1-1,
  fr-1-2, fr-1-3) are `passed`. `next_task` advances to `fr-1-review`.
- The Phase 1 review should weigh this session's A5 disposition note (evidenced but not closed)
  alongside fr-1-1's and fr-1-2's evidence before deciding whether to advance A5's status in
  `spec.md`.

---

**No other tasks remain in Phase 1 to be re-queued; Phase 1 implementation work (fr-1-1, fr-1-2,
fr-1-3) is complete and gates only on the phase review.**

# Task Creation Result: psl-2-review

## Task overview

psl-2-review is the Phase 2 phase review. It re-proves the rename complete without leaning on the phase's own mapping, using a boundary-free enumeration and the spec's sweep tokens run independently of `check:prefix`. It re-proves Plugin Check's prefix enforcement with a planted control. It checks that free and Pro agree on every renamed name. It exercises both dev sites in the browser, reads the dev databases, and verifies the regenerated artefacts. It closes the phase with an appendix judging the Phase 2 goal and the Prefix rename requirements under the AC Domain Rule.

## Template catalogue patterns referenced

The review pipeline uses all four templates: `review/phase-review.md`, `review/human-decision.md`, `review/review-fix.md` and `documentation/review.md`. `review/prompt.md` follows the psl-1-review overlay shape. It defers the three-section spine, pre-spine headers and output scaffold to the base template, and adds Phase 2 focus areas, decided scope, out-of-scope items and shell facts. Phase-specific output is one appendix under `## Phase 2-Specific Analyses` after Section 3.

## Validations rationale

Validations are `[]`, by review convention. The review prompt re-runs every Phase 2 gate itself.

## Prompt design choices

The coordination-note scaffold lists the three notes actually in the register at authoring, none addressed to Phase 2. It names possible Phase 2 notes as candidates without hard-coding a state. Section 2 is seeded with the boundary finding from this phase's task creation: the plan's `\b`-anchored enumeration would have missed 321 `_sek_data` occurrences. Section 3 is seeded with two template gaps the prompts had to fill: the slice ownership rule and longest-match attribution in `refactor.md`'s rename sub-variant, and an inventory frozen at run time in `mechanical-sweep.md`. Docs-site's clause of the first requirement is capped at MET-PROVISIONALLY, with psl-5-1 as owner.

## Concerns and risks

The review is heavy: every gate, two release gates, a Plugin Check plant plus a real run, a browser pass on both sites across three themes and four islands, two Playwright projects, and two database reads, all sequential. The global-section insertion check and the theme switches need restoration, which the prompt states.

## Phase-level observations (for this phase's tasks)

Validations were widened beyond the proposal in two places while writing the prompts: `release-free` and `plugin-check` on psl-2-4 (it changes `plugin-check.sh`'s starter smoke), and `type-check-pro` on psl-2-5 (it edits `pro/src/`, which the root type-check does not cover). The psl-2-1 prompt gained a rule that no `psl-2-6` row lives in a theme file, because psl-2-6's kit ZIP builder writes the ZIP and then exits 1 when the theme trees are dirty. Both changes are recorded in the affected manifests.

## Revisions after review

Round 1 (`task-creation-review-1.md`, full: 12 H, 12 M, 12 L across the phase; the maker said fix all) found issues in every Phase 2 task, and each task's own record lists its fixes. This task changed in four ways:

- The Plugin Check focus area now reads prefix evidence from the WARNING items in `pcp-report.json` (H3).
- The decided-scope list of widened validations is complete, now including `lint-config` and `lint-config-field-types` (L3, M7).
- The register is described as three distinct notes in five tokens (L4).
- The pre-brand `wce` diagram residue is a focus item, a decided-scope entry and a sign-off point (H12).

The phase-wide fixes from round 1 are:

- regex rows for the root namespace declarations;
- `lint-config` gates on every rename slice;
- evaluator sweeps limited to the checker's domain;
- staging of every `git status` path;
- `make up` before the first Docker call;
- psl-2-5 staging the theme trees.

Round 2 (`task-creation-review-2.md`, delta: 4 H, 2 M, 3 L across the phase) made two changes here:
- **R2-H1.** The Plugin Check focus area reads every pass; the first-party items sit in V and V_repo.
- **R2-H3.** The register is described correctly: three originals and two re-carries.

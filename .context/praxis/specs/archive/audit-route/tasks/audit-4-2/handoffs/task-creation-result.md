# Task Creation Result: audit-4-2

## Task Overview

- **ID**: audit-4-2
- **Title**: Implement Phase 4 (verifier pass per finder); reality-test single-area audit
- **Phase**: 4 (Finder Wave + Verifier Pass)
- **What it accomplishes**: Expands the Phase 4 (verifier pass) stub in `.frameworks/praxis/routes/audit/SKILL.md` into the full procedure (per-finder dispatch; deterministic-checks-first with source-re-read fallback; verified/contradicted/uncertain verdicts; contradicted-dropped discipline; verifier-replaces-finder authoritative findings; manifest-update pattern). Runs a single-area finder + verifier reality-test that validates assumptions A1 (verifier precision), A2 (deterministic-pre-filter signal-to-noise), A10 (per-area-per-category dispatch). Documentation step Edits the three spec.md rows.

## Template Catalogue Patterns Referenced

- **Generator**: `templates/generator/skill-implementation.md` (base, heavy adaptation). Mirrors audit-3-3's structural pattern for Phase N stub expansion + reality-test + assumption-row updates, retargeted from recon (Phase 1+2) to verifier (Phase 4) with three rows (A1/A2/A10) instead of one (A5). Four static context files matching audit-3-3's pattern.
- **Evaluator**: `templates/evaluator/prompt-markdown-only.md` (base, adapted) **with Phase R ON**. Phase R was promoted to a first-class optional phase by Phase 3 review (S3-2). audit-4-2 is the second task to exercise it (audit-3-3 was the first via per-task adaptation). Phase Po SKIPPED with the project-bound-by-design rationale.
- **Documentation**: `templates/documentation/deviation.md` (base, adapted). Step 3a is load-bearing for **three** rows (A1, A2, A10) instead of one — the multi-row pattern extends audit-3-3's single-row pattern.

## Validations Rationale

- `[lint]` — only `npm run lint`. The deliverable is markdown (SKILL.md) plus audit-folder artefacts (markdown + YAML). No TypeScript/PHP changes. The reality-test produces handoffs in markdown format consumed only by other audit-route agents.

Confirmed `lint` command exists in `.context/praxis/config/commands.json` under `validation.lint`.

## Prompt Design Choices

**Generator prompt** optimised for:
- **Double-predecessor runtime-read.** audit-4-1 is the most recent SKILL editor (line numbers shifted). audit-3-3 is the canonical reality-test reference (dispatch shape, observation discipline, A-row update flow). The protocol lists both reads explicitly.
- **Reality-test discipline split.** The protocol distinguishes the generator role (authoring Phase 4 prose; the orchestrator-never-reads-content discipline is preserved in prose) from the reality-test executor role (during the test only; reads finder + verifier output to ground A-verdicts). The split mirrors audit-3-3's protocol and is named explicitly in `reality-test-protocol.md`.
- **Audit folder reuse vs creation.** The protocol gives the generator Option A (reuse `2026-05-12-1`) vs Option B (fresh folder) with a recommendation (Option A — cheaper, sufficient for validating A1/A2/A10). The choice and rationale are documented in the handoff.
- **A2 evidence requires both pre-filter and non-pre-filter categories.** The protocol explicitly directs the generator to pick an area with BOTH category types, or to add a second category if needed. Without this, A2 cannot be grounded.
- **Three-row A-verdict structure.** The handoff's Reality-Test Execution Notes section is explicit about per-row evidence requirements (A1: finder-vs-verifier counts and finding-ids; A2: pre-filter vs no-pre-filter comparison data; A10: dispatch-shape observation). Boilerplate verdicts fail Phase A.

**Evaluator prompt** optimised for:
- **Phase R as load-bearing.** Phase R caught two iter-1 violations in audit-3-3 (uncatalogued category ID; TypeScript-only categories in PHP areas). audit-4-2's Phase R checks: verifier handoff schema compliance (no `contradicted` status in the findings list); per-finder dispatch shape preserved; three A-verdicts grounded in real observations.
- **Spec.md non-edit at evaluator time.** The evaluator runs BEFORE documentation. spec.md should NOT yet show A-row updates in the diff — that is the documentation step's job. Phase S step 3 explicitly checks for this.
- **Independent A-verdict verification.** Phase R step 5 confirms each A-verdict is grounded in handoff-cited evidence, not boilerplate. Phase A Pass 2 re-runs the parity self-check independently.

**Documentation prompt** uses the deviation template's structure with three-row Step 3a. Three separate Edits (one per row) are cleaner than one combined Edit. Outcome-column guidance per row gives the haiku-model documentation agent concrete shape to follow.

**Static context files** (4 — matches audit-3-3's reality-test-bearing pattern):
- `predecessor-briefing.md` — audit-3-3 (existing audit folder usable as starting point) + audit-4-1 (Phase 3 procedure stylistic reference) + the Phase 3-review carry-forwards (audit-recon Step 7, prompt-markdown-only Phase R, rg-Fc discipline note, L1a convention).
- `canonical-sources.md` — audit-pipeline.yaml `verifier` block; spec.md Phase 4 architecture + requirements + acceptance criteria; A1/A2/A10 row text verbatim; audit-verifier.md expectations; work-next grep-content anchors; project-plan.md audit-4-2 task spec + gotchas.
- `cross-source-parity-table.md` — 10 SKILL.md identifiers (clusters A–J) + 3 spec.md row references + 4 reality-test clusters (R1–R4) + `rg -Fc` discipline note.
- `reality-test-protocol.md` — discipline split (generator role vs executor role); area-choice guidance (`react-editor-fields` recommended); 8-step protocol (Step A pick → Step H verify cleanup); in-scope fix discipline naming each potential bug-target (SKILL prose, templates, catalogue); subagent type guidance (`general-purpose`); explicit list of what the reality-test does NOT exercise.

## Concerns and Risks

- **Reality-test subagent dispatch friction.** The Task tool's parallel-dispatch practical cap (~10–20) means a category-heavy area (e.g., `react-editor-fields` with 8+ categories) needs the wave to fit within capacity. The protocol's per-area batching recommendation handles this, but if a category set exceeds capacity, the generator must split the wave or pick a smaller area. Documented in the protocol's Step D/E.
- **Verifier subagent prompt size.** audit-verifier.md is ~100 lines. Passing it inline via the Task tool's `prompt` parameter at dispatch time, plus per-instance context (working directory, area, category, finder handoff path), may produce large prompts. The generator should observe this and document any friction in the process-reflection.
- **A2 evidence sufficiency.** A2 requires a pre-filter category AND a non-pre-filter category in the same area, with comparable scope. If the chosen area's category set is all-pre-filter or all-no-pre-filter, A2 cannot be grounded. The protocol calls this out and asks the generator to either pick a different area or add a second category.
- **Manifest simulation correctness.** Option A (reuse audit folder) requires simulating Phase 2 by manually populating `manifest.scope.areas`. If the simulation doesn't match what a real Phase 2 dispatch would produce (e.g., wrong field names, missing `effort_estimate`), downstream readers (the verifier looking up the area's path) may fail. The protocol's Step B gives the YAML shape to match.
- **In-scope fix scope creep.** `test-failures-never-out-of-scope` (weight 5) applies, but the bug-target list is broad (SKILL prose for any of 5 predecessors, two templates, 14 catalogue entries). The discipline is: surgical fix + Deviations record + flag fundamental issues for human review. Phase R step 6 verifies fix targeting.
- **Phase R interaction with `requires_human_review: true`.** Phase R catching findings produces `iterate`. After eventual `pass`, the human reviews per `requires_human_review: true`. The human review is independent of Phase R — both are real gates.

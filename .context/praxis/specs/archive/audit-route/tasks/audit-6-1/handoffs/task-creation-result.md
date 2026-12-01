# Task Creation Result: audit-6-1

## Task Overview

- **ID**: audit-6-1
- **Title**: Finalise documentation and composition-diagram integration; author README.md getting-started note
- **Phase**: 6 (Documentation + Composition-Diagram Integration)
- **What it accomplishes**: Closes out the audit-route spec's authoring phase with a documentation pass: verifies the routes.md Audit-section entry (authored by audit-3-1) is still consistent; audits composition-diagram.md across the 10-entry audit-route catalogue surface (Pipeline Types section, six audit-* generators, one handoff, two review templates, plus Template Reference list) for cross-source-schema-parity; lands the audit-5-review M2 DEFERRAL as a half-sentence Edit to the spec.md A4 row Outcome column; authors `.frameworks/praxis/routes/audit/README.md` as the first README under any praxis route (a concise 80–150-line getting-started note for first-time users). This is the conservative final task before the Phase 6 review and the cross-spec full-spec review (Phase 999).

## Template Catalogue Patterns Referenced

**Generator**: adapted `templates/generator/skill-implementation.md` — single-task documentation + audit-pass variant. Distinct from the paired-phase shape audit-5-1/5-2 used (only one task in this phase); distinct from the reality-test-bearing shape audit-3-3/4-2/5-3 used (no live-pipeline exercise here). Three static context files: predecessor-briefing.md (audit-5-review M2 DEFERRAL + L1 ACCEPTANCE + Phase 5 review-fix's already-landed five of six Section 3 recs in composition-diagram.md + current state of three target files), canonical-sources.md (routes.md Audit-section verbatim, composition-diagram.md audit-surface verbatim with audit-2-1 and audit-2-3 attributions, spec.md A4 row before-state at line 59, run-e2e/SKILL.md voice-and-density precedent for the README), cross-source-parity-table.md (12-identifier surface organised into three deliverable groups — 5 trigger phrases for three-source parity + 6 composition-diagram catalogue-surface identifiers + 1 A4 caveat phrase). Lessons prescribed: `cross-source-schema-parity` (weight 5). Lessons layered: `handoff-runtime-read` (weight 5), `acceptance-criteria` (weight 4), `two-pass-acceptance-audit` (weight 3).

**Evaluator**: adapted `templates/evaluator/prompt-markdown-only.md`. Phase 1 runs lint (validations: [lint]). Phase S verifies four artefacts on disk (routes.md verified-unchanged or minor-edit; composition-diagram.md audit pass clean or minor Edit; spec.md A4 row Edit landed; README.md exists with no frontmatter and 80–150 lines). Phase P checks three-source trigger-phrase parity (SKILL.md ↔ routes.md ↔ README.md), composition-diagram audit-surface counts (6 generator + 1 handoff + 2 review subsections expected), and Phase 5 review-fix amendment anchor-phrase parity (paired-phase Edit pattern, Reality-Test Execution Notes, Resume Instructions, default-skip-for-praxis-framework, single-area horizontal). Phase Po SKIPPED — TENTH consecutive across audit-route (audit-2-3 + audit-3-1/3-2/3-3 + audit-4-1/4-2 + audit-5-1/5-2/5-3 + audit-6-1); the codified default-skip-for-praxis-framework rationale (per Phase 5 review-fix's `prompt-markdown-only.md` codification, Recommendation 6) applies. Phase A two-pass on the seven-cluster Acceptance Reasoning shape (A: routes.md verification, B: composition-diagram audit pass, C: Phase 5 review-fix amendments verified, D: A4 Edit applied, E: README authored, F: three-source parity, G: scope containment). Phase Q reads all four deliverables end-to-end. Phase R OFF — no reality_test.

**Documentation**: adapted `templates/documentation/standard.md`. Step 3a (Assumption Validation Log audit) is LOAD-BEARING for this task — the A4 row Edit IS the Step 3a outcome. The documentation step audits A4 + audits the other A-rows for unintended changes + records the audit outcome in an "Assumption Log audit" notes block. No current_phase advance (stays at 6). next_task: audit-6-review on pass. Commit type: chore.

## Validations Rationale

`validations: [lint]`. Project-wide baseline gate (lint per `commands.json` § `validation.lint`). No `type-check`, `test`, `build` — all four deliverables are markdown content (routes.md, composition-diagram.md, spec.md edit, new README.md). The baseline (per Phase 5 evaluator runs) is 2 errors + 1 warning in `.claude/parallel-worktrees/wt-discovery/` files; baseline-reproduction is acceptable, new lint failures are not.

## Prompt Design Choices

**Single-task scope (NOT paired-phase shape)**: Phase 6 has a single implementation task (vs Phase 5's three implementation tasks). The paired-phase Edit pattern codified at Phase 5 review-fix is NOT invoked because there is no second SKILL.md phase section to author here. The generator prompt explicitly names this distinction so the executing agent does not try to apply the paired-phase shape inappropriately.

**Audit-pass-not-rewrite framing**: the prompt repeatedly emphasises that composition-diagram.md and routes.md edits are conditional on finding concrete inconsistencies — NOT a default rewrite. The project-plan § Phase 6 gotcha explicitly states: "If `audit-3-1` already added the `routes.md` entry, `audit-6-1` only needs to verify it's still correct and possibly refine wording. The task is conservative — make sure things are in order, don't re-do work." The prompt applies this discipline to composition-diagram.md as well.

**A4 caveat is the one mandatory Edit**: the spec.md A4 row Edit is the only NEW write to an existing file that the generator MUST apply (the README.md is a NEW file). The audit-5-review human-decision and review-fix handoffs prescribe the exact caveat phrasing; the prompt cites this verbatim with adaptability rationale (the wording can be adapted if a more natural fit emerges, but the caveat MUST include the multi-run-validation acknowledgement AND the § Review Triggers pointer).

**README as first-of-its-kind**: no other route under `.frameworks/praxis/routes/*/` has a README. The audit route is establishing the convention. The prompt names this explicitly, provides a six-section suggested structure (philosophy / when-to-run / invocation / reading-output / SKILL.md pointer / optional L1 lifecycle note), and points at run-e2e/SKILL.md's voice as the closest sibling precedent. Target length 80–150 lines (concise enough to be a getting-started note; substantive enough to cover the route's mechanics).

**Three-source trigger-phrase parity**: the five trigger phrases create a 3-way parity surface (SKILL.md ↔ routes.md ↔ README.md). This is the largest cross-source-schema-parity exercise in this task, and the prompt's Layer 1 + Layer 2 + Layer 3 architecture (cross-source-parity-table.md as prompt directive + canonical-sources.md as verbatim quotes + handoff Acceptance Reasoning Cluster F as enumerated claims) is structurally identical to the Phase 5 audit-5-1 paired-phase parity exercise, just at a different identifier scale.

**Seven-cluster Acceptance Reasoning shape**: the audit pass over composition-diagram.md plus the three other deliverables warrants a more granular Acceptance Reasoning enumeration than prior Phase 5 tasks (which used 7–10 clusters depending on the parity surface). Cluster A (routes.md), Cluster B (composition-diagram audit pass), Cluster C (Phase 5 review-fix amendments verified), Cluster D (A4 Edit), Cluster E (README authoring), Cluster F (three-source parity), Cluster G (scope containment). The evaluator's Phase A two-pass audit spot-checks each cluster.

**Phase Po skip is at tenth consecutive instance**: per Phase 5 review Recommendation 6 codification in `prompt-markdown-only.md`, default-skip for praxis-framework markdown tasks is the routine default. The rationale section is still required (not silent) but the skip itself can be taken as the expected branch with the codified-precedent citation. This task documents the tenth consecutive skip, reinforcing the codification.

**No reality-test**: distinct from audit-5-3 (the spec's only reality-test-bearing task). audit-6-1's deliverables are prose + edits + a new README — no live-pipeline exercise. The reality-test protocol files and Phase R apparatus that audit-5-3 used are deliberately absent here.

## Concerns and Risks

- **Risk: composition-diagram audit pass reveals identifier drift requiring SKILL.md edits**. The Phase 5 review and audit-5-3 reality-test did not surface composition-diagram drift, but the audit pass may catch a subtle inconsistency missed earlier. If a Template Reference list entry has no matching body subsection (or vice versa), the generator must apply a targeted Edit. If the inconsistency traces back to SKILL.md as the canonical source, the prompt allows SKILL.md edits but flags this as a deviation. Mitigation: the prompt names this case explicitly; the deviation handoff captures the rationale.

- **Risk: A4 Edit wording adaptation drift**. The audit-5-review review-fix handoff prescribes a specific caveat sentence verbatim. If the generator adapts the wording (the prompt allows this), the documentation step's Assumption Log audit must verify the adapted text carries both load-bearing elements (multi-run-validation acknowledgement + § Review Triggers pointer). Mitigation: the documentation prompt's Step 3a explicitly names both elements as the audit criterion.

- **Risk: README first-of-its-kind establishes the wrong convention**. No prior route README exists; the audit-6-1 README sets the template for future route READMEs (if any). If the shape proves wrong in practice, future tasks can establish a different convention without retroactively rewriting this one. Mitigation: the prompt points at run-e2e/SKILL.md as the voice precedent and prescribes a 6-section structure as advisory (not mandatory); the README's shape is open to adaptation if a more natural structure emerges during authoring.

- **Risk: Three-source trigger-phrase parity drift introduced inadvertently**. The trigger phrases appear in three files; the README is the third source. The generator must copy the trigger phrases byte-for-byte from SKILL.md frontmatter (canonical source). Mitigation: Layer 3 self-check grep (run after publishing) confirms each of the five phrases resolves to ≥3 hits across the three files; the evaluator re-runs the parity grep at Phase P.

- **Risk: Scope creep into SKILL.md or template files**. The prompt is conservative — verify-not-rewrite for routes.md and composition-diagram.md; one half-sentence Edit for spec.md; a new file for README.md. Scope-containment is verified at Phase S (`git status`). Mitigation: the prompt explicitly enumerates files NOT to edit; the evaluator's Phase S re-checks.

- **Risk: Phase 5 review-fix amendments may have drifted since application**. The four Phase 5 review-fix amendments in composition-diagram.md (paired-phase Edit pattern, Reality-Test Execution Notes, Resume Instructions, default-skip-for-praxis-framework, single-area horizontal) landed during audit-5-review's review-fix step. If any of them were inadvertently reverted by intervening work, the audit pass surfaces this. Mitigation: the prompt's Cluster C parity grep explicitly anchor-checks each amendment; the evaluator's Phase P re-greps independently.

## Template Catalogue Recommendations Surfaced

This task does NOT itself propose template catalogue recommendations — those route through audit-6-review's Section 3 if surfaced. But the design choices above are themselves expressions of patterns that may warrant catalogue codification:

- **Single-task documentation + audit-pass variant of skill-implementation.md** — first single-task variant in Phase 6 after three Phase 5 paired-phase and reality-test variants. The pattern is conservative (verify-not-rewrite) and may be worth tracking if recurrence emerges across future routes' Phase 6 / Phase N tasks.

- **Tenth-consecutive Phase Po skip in the prompt-markdown-only.md codification** — the codified default-skip pattern (Phase 5 Recommendation 6) is now at ten-consecutive recurrence. This is documentation-only — no new codification action is needed; the existing codification already names "nine-consecutive recurrence" and the tenth instance is confirmation, not a new threshold.

- **Three-source trigger-phrase parity pattern** — the SKILL.md ↔ routes.md ↔ README.md three-source parity exercise may recur for future routes with READMEs. If a second route authors a README, this would be a two-instance pattern. Worth tracking at audit-6-review and beyond.

These are observations for audit-6-review to consider, not action items for audit-6-1's task-creation.

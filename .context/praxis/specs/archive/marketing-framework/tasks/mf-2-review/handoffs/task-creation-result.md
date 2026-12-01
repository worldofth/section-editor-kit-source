# Task Creation Result — mf-2-review

## Task overview

mf-2-review closes Phase 2 (Categories 1–2 definitions & corpora) with the review-pipeline shape: an opus review step producing the three-section report, the main-thread human-decision gate with its three sequential decisions, a conditional opus review-fix, and the always-run haiku documentation step that owns the status write and advances `current_phase` to 3 on a pass. The phase it reviews is the first consumer of mf-1-3's canonical schemas and the schema anchor Phase 3 will runtime-read as its immediate predecessor — so this gate is the cheapest moment to catch schema drift, lens-contract breaks, or answer-shaped corpus content before the pattern replicates across the remaining eight definitions and corpora.

## Template catalogue patterns referenced

All four prompts adapt their review-pipeline templates, following mf-1-review's approved structure with the phase-specific content swapped. `review/prompt.md` follows the adaptation contract precisely: the base `phase-review.md` is runtime-read and its spine, pre-spine headers, and severity scheme are explicitly not restated (the spine was verified against the canonical template at authoring time, per the phase-review-format-drift lesson — not inherited from the Phase 1 precedent); the authored prompt adds phase context, seven focus areas (requirement coverage for Requirements 4 and 9, the A3 below-the-grep audit, facilitation-posture fidelity, coverage-map friction disposition, an independent portability re-grep, a source-citation spot-check, and AVL dispositions), the Validation Results N/A adaptation, and two appendices in the canonical after-Section-3 position. Appendix A re-runs the schema-parity surface as a first-consumer audit (definitions vs File 2, registry three-way sync vs File 1 with the deviation cross-check and the substring-grep caveat, corpus indexes vs File 5, detail files vs File 6, donor-key anti-greps). Appendix B re-runs the lens-reconciliation contract independently (three-surface tables per framework, sizing and pointer-resolution checks, with severity routing that distinguishes coverage-map weakness from corpus thinness).

`review/human-decision.md` is near-verbatim from the template with the three gates intact and a presenter note routing appendix findings into Decision 1 with an explicit inheritance-cost flag (Phase 3 reads this phase as its anchor). `review/review-fix.md` is the minimal adaptation carrying the semantic-drift compensation as its lead section (scoping already decided; honour verbatim; never re-ask), plus phase-specific remediation notes: canonical-side-wins direction for parity fixes, ownership-direction rules for lens fixes with a three-surface coherence requirement at wave close, evergreen-rewrite-not-delete for answer-shaped questions, and spec-text citation for content-register fixes. `documentation/prompt.md` adapts the `review.md` variant with the Phase 2 boundary mechanics (current_phase → 3, next_task → mf-3-1) and directs the session to carry the appendix outcomes and friction dispositions forward, since Phase 3's task-creation reads it.

## Validations rationale

`validations: []` — review tasks carry no mechanical validations; the review's own verification surface is the grep-and-reconcile work its prompt prescribes. Confirmed consistent with the plan.

## Prompt design choices

The design centre carries over from mf-1-review: layering-without-competing (every Phase 2 addition is a Section 1 focus area or an after-Section-3 appendix) and independence (both appendices re-run verification rather than trusting the per-task evaluators, because parity and lens drift are exactly the failure shapes that survive a same-context evaluator pass and compound downstream). The Phase 2-specific choice is the deviation cross-check discipline promoted into the context-loading instruction: mf-2-1 held id-rename authority, so the reviewer is told up front that a recorded backport makes the registry legitimately differ from the Phase 1 seed — this closes the known friction mf-1-review's task-creation flagged (a legitimate deviation reading as a grep finding) rather than leaving it to the human-decision gate to absorb.

No static context files: the base template's own context-loading procedure enumerates everything the reviewer needs, and both task-creation-result handoffs exist in the phase's task folders.

## Concerns and risks

The lens-reconciliation audit is O(nine frameworks × lenses × questions) of table work; a reviewer under time pressure might sample instead of enumerating. The prompt makes the per-framework table a required deliverable of Appendix B, so sampling would be visible as missing rows rather than silent.

The A3 below-the-grep audit and the posture-fidelity check are judgment surfaces where the reviewer could produce style findings the phase does not need; the base template's severity discipline plus the premise-vs-illustration rule bound this, but some noise risk remains — the human-decision gate is positioned to scope it.

The review-fix scoping dependency was closed structurally at the phase-review fix: the index declares `dynamic: handoffs: all` for the review-fix step (a deliberate, documented departure from the template's historical `from:review` convention), so the human-decision handoff arrives mechanically per the task-folder schema rather than via an out-of-band orchestrator instruction. The inline comment above the step records the departure and its rationale; review-fix.md's stop-and-surface rule remains as the fallback for ambiguous recorded decisions.

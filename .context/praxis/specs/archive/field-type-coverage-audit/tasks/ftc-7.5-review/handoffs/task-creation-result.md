# Task Creation Result — ftc-7.5-review

## Task overview

`ftc-7.5-review` (Phase 7.5, complexity 1hr, `requires_human_review: true`) closes Phase 7.5 — the adhoc reclassification of `block-padding`, `link`, and `icon` from premium-tier to free-tier — with a human-in-the-loop review gate. Phase 7.5 contains one substantive task (`ftc-7.5-1`) plus this review task, matching the single-substantive-task + review-task pattern uniform across Phases 1–7 of this spec.

The review's load-bearing focus is the cross-source schema parity discipline: the reclassification touched three cross-source artefacts (coverage table, spec.md data-model table, prevention diagram) that describe the free/pro distribution. The phase-review template's three-section spine (Code Findings / Lesson Recommendations / Template Catalogue Recommendations) is the universal review structure; this task adapts the template by layering four phase-specific appendices after Section 3, per the canonical Phase 4 worked-example pattern documented in the template's `Phase-Specific Adaptation` section.

The four appendices each operationalise a verification that the spine alone does not surface:

- **Appendix A — Group-Narrowing Disposition** captures the structural verdict on the `compound-fields` group split (the load-bearing decision in ftc-7.5-1).
- **Appendix B — Cross-Source Schema Parity Verdict** is the load-bearing parity audit, mirroring the evaluator's A.3/A.4 audits at reviewer scope with independent re-reads of all three artefacts.
- **Appendix C — YAML Migration Audit Trail** verifies post-commit `git log --follow` chains for the three migrated YAMLs back through ftc-5-1 to pre-Phase-5 locations.
- **Appendix D — Predecessor-Scaffolding-Cleanup Audit** is the independent reviewer's discriminator-grep verification against the generator's classification table.

The phase is bounded (single substantive task), so canonical Critical-eligible findings are narrow: (a) reclassification didn't land in the free build, (b) the group split broke premium coverage, (c) out-of-scope edits (React, PHP, Playwright). Canonical REQUEST_CHANGES candidates: cross-source parity divergence (Appendix B DIVERGE rows), predecessor-scaffolding-cleanup mis-classification (Appendix D disagreements), stale `compound-fields` references in forward-looking docs (incomplete cleanup per refactors-replace).

## Template catalogue patterns referenced

The review prompt adapts `.context/praxis/templates/review/phase-review.md`. The three-section spine is preserved verbatim with equal prominence:

- **Section 1 — Code Findings**: severity-categorised with `C{n} / H{n} / M{n} / L{n}` numbering per the template's enforcement.
- **Section 2 — Lesson Recommendations**: contains the `### Prescribed vs Applied Analysis` and `### Suggested Actions` sub-headers per the template's sub-header enforcement.
- **Section 3 — Template Catalogue Recommendations**: contains the `### Task Design Assessment`, `### Manifest Summary`, `### Pattern Observations`, and `### Specific Recommendations` sub-headers per the template's enforcement.

The pre-spine headers (`## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`) precede Section 1 per the template's pre-spine enforcement.

The phase-specific dimensions are layered as appendices under a single `## Phase 7.5-Specific Analyses` header that follows Section 3 and precedes the final `## Recommendation` per the template's canonical layering pattern (the Phase 4 worked example referenced in the template). Each appendix is a named subsection (Appendix A / B / C / D) with explicit verification procedures.

The human-decision prompt adapts `.context/praxis/templates/review/human-decision.md` with the three-gate structure intact. The phase-specific wording adjustments are minimal: a one-paragraph context note that Phase 7.5 is a single-task adhoc phase with bounded surface; a brief enumeration of phase-specific BLOCK / REQUEST_CHANGES / APPROVE canonical patterns to help the human map review findings to verdicts; explicit named summary placeholders for each of the four appendices so the orchestrator's main-thread presentation of the report has structured slots.

The review-fix prompt adopts `.context/praxis/templates/review/review-fix.md` as-is — the template is already generic and conversational. The adaptation adds a "Phase 7.5-Specific Scope Note" section observing that most Phase 7.5 findings are inline-eligible (the scope is small: markdown edits to cross-source artefacts, lesson index edits, template catalogue edits, bounded code edits to feature-flag-groups and build-profiles). Task creation is unlikely; sub-phase creation only warranted if a finding surfaces a fundamental architectural concern about the group-driven feature-flag pattern itself.

The documentation prompt adapts `.context/praxis/templates/documentation/review.md` — the correct variant for review tasks (the `standard.md` / `deviation.md` variants don't have the `review_handoff`, `human_decision_handoff`, `review_fix_handoff`, `task_status_intent` context fields). The adaptation specifies the next_task computation explicitly (after ftc-7.5-review passes, next_task = ftc-8-1 since all four of ftc-8-1's dependencies — ftc-5-1, ftc-6-1, ftc-7-1, ftc-7.5-1 — are passed) and the diagram-evaluation step is conditional on whether review-fix touched the coverage table or prevention diagram during remediation.

The pipeline base is `templates/base/review-pipeline.yaml`. The four pipeline steps are: `review` (opus, reads all handoffs + progress path), `human-decision` (no model — runs in orchestrator's main conversation thread), `review-fix` (opus, conditional on REQUEST_CHANGES), `documentation` (haiku, reads all handoffs + progress path).

## Validations rationale

The task's `validations` array is `[]` — review tasks have no automated validations. The review IS the validation. Mechanical gates (type-check, lint, test, build, lint-config-field-types) are re-run by the review subagent at review-time per the master template's context loading step 9, but those are validation-the-implementation checks, not validation-of-the-review-itself.

## Prompt design choices

The review prompt is optimised for the reviewer to produce a structured report that the human-decision step can present cleanly and the review-fix step can route mechanically. The most load-bearing elements:

- **Three-section spine enforcement**: the prompt opens by explicitly naming the spine as non-negotiable and warning against the failure modes the template documents (flat numbered list collapsing the spine; phase-specific findings categories as peers of the three sections; Section 2 or 3 missing entirely). This is the prophylactic against the canonical failure mode the template's enforcement section catches.
- **Phase-specific focus areas (F1–F6)**: enumerated to inform Section 1 findings and Sections 2/3 recommendations, with explicit framing that they do NOT become top-level sections in the report. The framing prevents the focus areas from being mistaken for additional spine sections.
- **Four phase-specific appendices** with explicit verification procedures: each appendix has its own evidence-gathering shape (tabulated rg results, independent re-reads, post-commit `git log --follow` chains, classification disagreement audits). The appendices are structured so a reader can audit Phase 7.5's closure without reading the prior session files.
- **Canonical BLOCK / REQUEST_CHANGES / APPROVE patterns** named in the Recommendation section. The patterns map common Phase 7.5 outcomes to verdicts so the reviewer's recommendation aligns with the human's mental model.

The human-decision prompt is optimised for the orchestrator's main-thread presentation. The three-gate structure carries through unchanged; phase-specific wording adjustments add structured slots for the appendix summaries so the orchestrator can populate the placeholders mechanically from the review report.

The review-fix prompt is optimised for inline execution since the Phase 7.5 finding shape is bounded. The "Phase 7.5-Specific Scope Note" observation guides the complexity assessment toward Inline as the default path; task creation thresholds (the master template's 4+ findings collectively touching 6+ files) are unlikely to be hit.

The documentation prompt is optimised for the review-task closure shape: read three handoffs (review + human-decision + optional review-fix), write the progress session with appendix-summary inclusion, update task status per `task_status_intent`, compute next_task = ftc-8-1, craft a commit message in the `[ftc-7.5-review]: review - ...` shape.

No static context files are placed in the task folder. The review subagent reads everything from the spec path and task folder paths it's dispatched against. The review-fix subagent reads the review report; lessons/templates from the canonical locations.

## Concerns and risks

- **Review-prompt three-section-spine enforcement risk**: the phase-review template's enforcement section is explicit that the spine is the load-bearing structural contract. The prompt's adaptation preserves the spine verbatim, but a reviewer model under context pressure could collapse the spine into a flat numbered list or subordinate Section 2/3 to Section 1's findings. The mitigation is the explicit enforcement language at the top of the prompt; residual risk is low if the reviewer reads the master template first per the prompt's instruction.

- **Appendix-vs-section confusion risk**: the prompt explicitly frames the four appendices as appendices (after Section 3, before Recommendation, under a single `## Phase 7.5-Specific Analyses` header), not as additional spine sections. If the reviewer mistakes appendices for sections, the report becomes a five-section pseudo-spine that competes with the canonical three. The mitigation is the template's canonical pattern (Phase 4 worked example) named explicitly in the prompt.

- **Cross-source parity audit completeness risk**: Appendix B requires independent re-reads of three artefacts (coverage table, spec.md, prevention diagram). If the reviewer skips one (e.g., the prevention diagram, which may have no per-field enumeration relevant to the three reclassified types), the appendix's verdict is incomplete. The prompt names all three explicitly with paths; the audit is enumerated rather than discretionary.

- **Historical-artefact mutation risk in review-fix**: if review-fix remediates an Appendix D finding by editing a historical artefact (ftc-5-1's handoffs, progress sessions, task-creation-result), the audit trail is corrupted. The review-fix prompt's Phase 7.5-Specific Scope Note explicitly forbids editing historical artefacts; the master template's review-fix discipline (fixes REPLACE the problematic code, not add workarounds) reinforces this.

- **Re-review trigger risk**: if the human chooses REQUEST_CHANGES and review-fix applies non-trivial remediation, a re-review is recommended per the master review-fix template's discipline. The documentation prompt's Output Format mentions this; whether the orchestrator actually dispatches the re-review is the human's call at the documentation step's close. If the re-review is skipped, the post-remediation state is unverified; for Phase 7.5 the risk is low (the changes are bounded; the re-review surface is the same as the original review surface re-walked).

- **Next-task computation risk**: the documentation prompt prescribes `next_task: ftc-8-1` after ftc-7.5-review passes. This is correct given the current tasks index state (ftc-8-1's dependencies are ftc-5-1, ftc-6-1, ftc-7-1, ftc-7.5-1 — all four are passed after ftc-7.5-1 lands and ftc-7.5-review approves). If the tasks index shifts between authoring and execution (e.g., a new task is inserted between Phase 7.5 and Phase 8), the documentation step's prescribed next_task may be wrong. The documentation step's Step 4 recomputes next_task per the priority order; the prescribed value is informational, not load-bearing — the recomputation is the source of truth.

- **No prescribed lessons**: the task's `lessons` array is `[]`. The review subagent may surface lesson recommendations in Section 2, but the prescribed-vs-applied analysis has nothing to compare against for this specific task (the ftc-7.5-1 task's six prescribed lessons are the subject of the Prescribed-vs-Applied analysis, not the review task's own prescribed lessons). The prompt's Section 2 sub-header structure (`### Prescribed vs Applied Analysis` + `### Suggested Actions`) accommodates both empty-prescribed and non-empty-applied; no special handling needed.

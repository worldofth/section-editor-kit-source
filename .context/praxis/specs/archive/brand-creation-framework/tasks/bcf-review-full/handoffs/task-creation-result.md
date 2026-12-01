# Task Creation Result — bcf-review-full

## Task Overview

- **ID**: bcf-review-full
- **Title**: Full-spec review
- **Phase**: 999 (Spec closure)
- **What it accomplishes**: The full-spec review verifies the brand-creation-framework spec is coherent as a whole — end-to-end data flows across the seven implementation phases, cross-phase consistency held, completeness achieved, component boundaries are clean, previous-review findings did not fall through cracks, the implementation matches spec.md, and the framework deliverables remain portable for client work. On APPROVE the spec advances `next_task` from `bcf-review-full` to `bcf-final`; bcf-final then moves the spec entry from `.context/praxis/specs/active.yaml` to `.context/praxis/specs/completed.yaml`. The review's closure-time pass is the spec's final substantive gate.

## Template Catalogue Patterns Referenced

### Review: `templates/review/full-spec-review.md` — ADAPTED (four-appendix pattern at closure-phase scale)

Full-spec review template. **Adapted with four Phase 999-specific appendices layered under a single `## Phase 999-Specific Analyses` header after Section 3 and before the final Recommendation.** The pattern mirrors bcf-7-review's four-appendix structure (canonical for behavioural-validation phases per phase-review.md's worked example) but pivots the dimensions toward closure-time holistic analysis:

- **Appendix A — Dual-Write Retroactive Sweep**: walks `meta.phases` (1, 2, 3, 4, 5, 6, 7) and verifies every `reviews/phase-{N}-review.md` exists. Mechanical for-loop check via shell. This is the spec-specific realisation of the base template's Section 5a discipline. Expected outcome at brand-spec scale: vacuous-PASS (the reviews directory listing already confirms all seven files exist).
- **Appendix B — Brand-Subject Deliverable Audit**: cross-checks `.context/brand/subjects/wp-component-editor/` against the eight SKILL schemas across five sub-audits: B.1 six-key YAML appendix parity on session artefacts, B.2 nine-file bundle inventory at `system/`, B.3 Logic-Treatment carry-through (session YAML → rules.json), B.4 visual artefact embed integrity (session prose → index.html), B.5 foundation-impact + check artefact integrity. Phase 7 verified all five behaviourally; Appendix B is the closure-time structural backstop.
- **Appendix C — AC Closure Re-Affirmation**: re-reads Phase 7 bcf-7-review's Appendix D AC1-AC13 closure verdicts and independently re-verifies each against the now-quiescent spec state. A 13-row table with Phase 7 verdict + re-affirmation source + Phase 999 verdict (MET / DRIFTED). DRIFTED is a Critical finding (closure-phase re-affirmation contract broken).
- **Appendix D — Cross-Spec Portability Residue**: runs `rg -F 'wp-component-editor'` and `rg 'TODO|FIXME|XXX'` sweeps over `.frameworks/brand/routes/`, `.frameworks/brand/references/`, `.frameworks/brand/templates/`, `.frameworks/brand/docs/`, and `.claude/skills/brand.md`. Zero matches expected; hits are findings (AC13 invalidated until scrubbed).

The three-section spine (Section 1 Code Findings / Section 2 Lesson Recommendations / Section 3 Template Catalogue Recommendations) is **non-negotiable** per the base template's repeated emphasis. The pre-spine headers (Executive Summary, Changes Overview, What's Good) are also non-negotiable. The appendices come AFTER Section 3 under a single `## Phase 999-Specific Analyses` header — they layer on top of the spine, do not compete with it.

This adaptation mirrors bcf-7-review's manifest verbatim — bcf-7-review is the canonical worked example named in phase-review.md.

### Human-Decision: `templates/review/human-decision.md` — ADAPTED (Phase 999-specific BLOCK/REQUEST_CHANGES criteria)

The three-gate structure (Decision 1 code findings, Decision 2 lesson recommendations, Decision 3 template catalogue) is preserved verbatim. Phase 999-specific tuning:

**Decision 1 BLOCK criteria** named explicitly: a phase review missing from `reviews/` (dual-write retroactively broken at closure); an architectural concern requiring v2-scale rework (escalation rather than inline fix); portability residue in `.frameworks/brand/` (AC13 invalidated); an AC re-verified UNMET under Appendix C (closure-phase re-affirmation contract broken).

**Decision 1 REQUEST_CHANGES criteria** named explicitly: YAML appendix schema drift surfacing in Appendix B.1; a bundle file missing under Appendix B.2; Logic-Treatment carry-through gap (B.3) or visual artefact embed integrity gap (B.4); a process-observation pattern that warrants a small template / lesson update; cross-phase data flow drift; composition-diagram inaccuracy.

**Decision 2 default expectation**: zero or one minor lesson recommendation. The conversational-skill-validation-discipline weight 3 → 4 promotion was already evaluated at bcf-7-review (Phase 7 close); if applied at Phase 7 close the full-spec review reports it as already-applied. If deferred, re-evaluate against the Phase 999 cross-phase aggregate.

**Decision 3 default expectation**: zero or one minor template catalogue recommendation, typically a refinement of `templates/review/phase-review.md`'s worked-example list (e.g., adding bcf-7-review as the second canonical instance of the four-appendix pattern).

**Closure-Phase Sidebar EXPLICITLY DOES NOT APPLY**: the brand spec has no live-site reproduction work. All behavioural validation was main-thread conversational SKILL exercise. The `live-user-reproductions-belong-to-agent-browser-not-playwright` lesson does NOT invert here.

### Review-Fix: `templates/review/review-fix.md` — ADAPTED (three non-negotiable Phase 999 Boundaries)

The base template's two-path structure (inline-execution path + task-creation path) is preserved. Phase 999-specific addition:

**Boundary 1 — Phase 7 evidence + AVL are the audit trail.** Review-fix MUST NOT modify `validation-evidence.md` or the spec.md AVL except to correct provable factual errors; even then, fixes are "re-record the correct excerpt" not "delete the offending observation." Phase 7 ratified the evidence; closure-time tampering breaks the audit chain.

**Boundary 2 — wp-component-editor brand subject artefacts are real published work.** Review-fix MUST NOT edit them except to correct YAML appendix metadata errors. Reauthoring substantive prose, regenerating bundle files for cosmetic reasons, or "improving" the existing brand work is out of scope at closure.

**Boundary 3 — Architectural concerns escalate, do not execute inline.** A finding surfacing structural strain (brand-framework runner category-density, dual-format synthesis incompatibility, foundation-impact granularity) belongs in a follow-up spec per the spec.md Review Triggers section. The escalation discipline: surface, name the v2 concern, recommend pause, do not author inline.

Likely in-scope remediation paths under Boundaries 1–3: portability-residue scrubs in `.frameworks/brand/` (pure prose edits); dual-write sweep gap fixes (copy per-task handoff to canonical path); YAML appendix metadata corrections on session artefacts; composition-diagram sync; lesson index updates; targeted prose refinements in specific template files.

Task creation and sub-phase creation are unlikely at closure — the closure-time pipeline cannot absorb new implementation tasks without re-opening the spec. If a finding warrants more than inline remediation, escalate per Boundary 3.

### Documentation: `templates/documentation/review.md` — ADAPTED (Phase 999 closure shape)

Used for review-task documentation (not `standard.md` or `deviation.md`). Phase 999-specific adaptations:

- Required session sections updated to name the four Phase 999 Appendix outcomes (Dual-Write Sweep, Brand-Subject Audit, AC Closure Re-Affirmation, Portability Residue).
- `current_phase` stays at 999 (already at the spec-closure phase); no further advancement.
- `next_task` advances `bcf-review-full` → `bcf-final` on APPROVE or successful REQUEST_CHANGES; holds at `bcf-review-full` or routes to retry candidate / null on BLOCK or unresolved REQUEST_CHANGES.
- Three commit-message variants prescribed for the three outcomes (APPROVE-clean, APPROVE after REQUEST_CHANGES, BLOCK).
- Diagram evaluation explicitly skipped per the spec's `## Diagram Impact` section (no diagrams affected).
- The optional `audit_summary` block in the documentation-result handoff captures the four Phase 999-Specific Appendix outcomes structurally.

## Validations Rationale

`validations: []`

Review tasks produce a markdown review report; no automated checks apply during the review step itself. The review-fix step may run validation commands as part of its remediation pass per the base template's Step 3, but the task-level validations array remains empty because the deliverable is markdown. The four Phase 999-Specific Appendices are the load-bearing verification surface; the Validation Results table records N/A.

## Prompt Design Choices

### Spine Preservation

The three-section spine (Section 1 / Section 2 / Section 3) is preserved VERBATIM in the review prompt's Output Format section. The prompt embeds the canonical section headings with explicit "non-negotiable" language at the top and again in the Output Format scaffolding. The Phase 999-specific appendices come under a single `## Phase 999-Specific Analyses` header after Section 3 — they layer on top of the spine, do not compete with it.

This guards against the failure mode that `create-next-tasks` Step 3r names explicitly: a review prompt that flattens the spine into a numbered list of "things the report must include" produces a review report missing Section 2 and Section 3 even when the same content is technically requested.

### Phase 999-Specific Boundaries Layered Independently of Template Defaults

The review-fix prompt's three Phase 999-specific Boundaries (Phase 7 evidence + AVL immutability except provable factual errors, brand-subject artefact protection, architectural-escalation gate) are named explicitly in a "Phase 999-Specific Boundaries" section that supersedes any conflicting template guidance. This is the same pattern bcf-7-review's review-fix used (three Phase 7-specific boundaries layered identically) — the precedent is preserved.

The Boundaries are particularly load-bearing at closure: the closure-time pipeline has no phase-loop to absorb a new implementation task, and the spec's deliverables are real published artefacts (not test fixtures) that should not be casually edited at closure. The Boundaries make the closure-time scope of review-fix explicit and bounded.

### AC Closure Re-Affirmation Walk in Appendix C

Phase 7's bcf-7-review Appendix D walked AC1-AC13 explicitly. Phase 999's Appendix C re-walks them at closure time. This dual-walk guards against state drift between Phase 7 close and full-spec review — a scenario where the spec's wp-component-editor brand subject artefacts were edited (or `.frameworks/brand/` prose was edited) between Phase 7 close and the full-spec review without the AC verdicts being re-verified.

The Phase 999 verdict column is MET / DRIFTED. DRIFTED is a Critical finding (closure-phase re-affirmation contract broken). The reviewer must quote the specific drift evidence — not mark DRIFTED on suspicion.

### Portability Residue Sweep in Appendix D

The framework's portability promise (AC13: framework copies cleanly to another project; spec.md Problem Statement explicit) requires `.frameworks/brand/` to be free of project-specific identifiers (`wp-component-editor`) and in-flight markers (`TODO|FIXME|XXX`). The rg sweeps are mechanical. Hits are Critical findings; they invalidate AC13 until scrubbed.

### Working-Directory Literal Substitution

The literal absolute path `/data/projects/wp-component-editor/` is substituted throughout the review, human-decision, review-fix, and documentation prompts (no `{working-directory}` placeholders remain).

## Context Files Chosen

`context: []` for all four pipeline steps. The review pipeline's dynamic context (handoffs: all + handoffs: from:review + progress: path) provides everything the review and downstream steps need. The full-spec review prompt names the specific files (every task's task-creation-result.md handoff, every progress session, every phase review report, the eight SKILL files, the wp-component-editor subject artefacts, the spec + plan + AVL) the reviewer reads at runtime via Context Loading Procedure steps 1-10.

Static context files were considered but not added: the prompt is already long, and the dynamic context (progress + all handoffs) covers the reviewer's needs. Adding static context would be redundant.

## Predecessor Deviations

bcf-review-full's predecessors are all seven phase reviews (bcf-1-review through bcf-7-review). Each phase review passed APPROVE.

Recorded deviations across the spec:

- **bcf-6-1** (Phase 6 synthesise-system authoring): three deviations, all `pre_approved: true, budget_counted: false`. HTML rendering shape decisions, per-content-type prompts structure, llms.txt section ordering — all authoring-latitude on aspects spec.md/project-plan.md named but did not specify in shape.
- **bcf-7-1** (Phase 7 behavioural validation): three deviations. Two `pre_approved: true, budget_counted: false` (brand-state-authored-by-simulation; scenario-2-setup-via-direct-runner-dispatch). One `pre_approved: false, budget_counted: true` (scenario-3-system-synthesis-minimal-stub — the System category had zero real workshop artefacts; authored minimal-stub synthesis explicitly flagging the gap rather than fabricating content).

bcf-review-full's Appendix B should re-verify that the System category gap is appropriately flagged in the bundle's index.html and index.md (not silently papered over). The `meta.deviation_tracking.current_count: 1` should match the count of `budget_counted: true` deviations across all tasks; bcf-review-full's Spec Fidelity dimension cross-checks this.

## Concerns and Risks

### Spine Preservation Under Closure-Time Pressure

The most likely failure mode for bcf-review-full is the reviewer (running under the review prompt) collapsing the spine to focus on Appendix A (Dual-Write Sweep) and Appendix C (AC Closure Re-Affirmation), both of which are mechanical-feeling and may feel like the load-bearing closure deliverables. The prompt's explicit "non-negotiable" language at the top and the Output Format scaffolding's verbatim section headings are designed to prevent this, but the reviewer may still inadvertently subordinate Section 2 or Section 3 to Section 1.

The mitigation: the human-decision step presents three sequential gates, one per spine section. If a section is missing in the review report, the corresponding decision gate has nothing to populate, and the human notices.

### Boundary 3 Escalation Probability

The Boundary 3 architectural-escalation gate may fire if the holistic-analysis dimensions surface a structural mismatch. The most likely surface is End-to-End Data Flow (a producer-consumer chain break across phases) or Component Boundary Analysis (a SKILL contract gap between two routes). The spec's Phase 5 brand-framework runner and Phase 6 synthesise-system bundle are the largest single-component changes; both passed phase review, but a holistic closure-time pass may surface inter-phase friction the per-phase reviews missed.

If Boundary 3 fires, the closure pauses for human consideration of a v2 spec. This is the precise escalation pathway the spec.md Review Triggers section anticipates. The probability is unknown but non-trivial.

### AC Closure Re-Affirmation Drift

Appendix C's MET / DRIFTED verdict for each of 13 ACs depends on the now-quiescent spec state matching Phase 7's verdict surface. If wp-component-editor brand subject artefacts were edited between Phase 7 close and full-spec review (e.g., a check note authored after Phase 7), the artefact tree may have drifted in a way that affects AC4 (per-framework commit discipline) or AC10 (visual artefact embed). The reviewer must check current state against Phase 7 verdict, not assume the Phase 7 verdict holds at closure.

### Portability Residue Discovery

Appendix D's rg sweeps are mechanical but exhaustive. The framework was authored across seven phases; any single phase introducing a `wp-component-editor` identifier into `.frameworks/brand/` (rather than `.context/brand/`) would invalidate AC13 until scrubbed. The probability is low (each phase review applied this check at phase scope), but closure-time sweep is the final exhaustive check.

## New Template Catalogue Patterns Identified

No new templates proposed. The four-appendix-at-closure-phase-scale pattern is now demonstrated twice (bcf-7-review's four Phase 7-specific appendices and bcf-review-full's four Phase 999-specific appendices); a Section 3 recommendation may surface updating `templates/review/phase-review.md`'s worked-example list and `templates/review/full-spec-review.md` to point at bcf-review-full as the canonical closure-phase instance. This would be a documentation refinement rather than a new template file.

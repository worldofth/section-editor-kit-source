# Review Fix: Phase 6 — df2-6-review

```yaml
agent_step: review-fix
iteration: 1
verdict: complete
input_handoffs:
  - handoffs/review-result-1.md
  - handoffs/human-decision-result-1.md
report_path: .context/praxis/specs/discovery-framework-v2/reviews/phase-6-review.md
```

## Summary

Phase 6 of discovery-framework-v2 closed at REQUEST_CHANGES with two Low findings (L1 gate-count phrasing; L2 stat precision) plus three approved template recommendations (T1 generator/general.md Conversational-vs-Autonomous; T2 evaluator/prompt-markdown-only.md Phase Behavioural-S; T3 review/phase-review.md Phase 6 worked example) and one approved new lesson (`conversational-skill-validation-discipline`, weight 3, process). All four items in scope landed cleanly. No Phase 6 boundary violations: validation-evidence.md was not edited (Boundary 1 respected — no recording was provably wrong); no edits to `.context/discovery/subjects/wp-component-editor/` files (Boundary 2 respected); no AVL Invalidations surfaced (Boundary 3 N/A — A5 was Refined, not Invalidated, so no escalation required).

## Findings Addressed

| Finding | Severity | Status | Notes |
|---|---|---|---|
| L1 — `scenario-procedures.md` Step 5 gate-count phrasing ambiguity | Low | Fixed | Updated Scenario 1's Goal preamble and Step 5 acceptance criterion to phrase the gate count as "between orchestrator invocation and the framework-SKILL's Phase 1 dispatch surface" rather than "to the first ikigai question." The discovery-framework SKILL's internal Phase 1 gate is now explicitly excluded as structurally orthogonal per the SKILL's own Phase-Gated Session Flow contract. |
| L2 — `stat` precision implicit in evaluator prompt's Behavioural-S2 | Low | Fixed | Replaced epoch-seconds `stat -c "%Y %n"` references with human-readable nanosecond `stat --format='%y %n'` in BOTH the evaluator prompt's Behavioural-S2 section AND `scenario-procedures.md` Scenario 2 Step 3. The 3.3-millisecond mass-edit spread requires `%y` to distinguish artefacts; the rationale is now embedded inline at both surfaces. |

## Deferred Findings

| Finding | Severity | Reason |
|---|---|---|
| (none) | — | All in-scope findings were addressed. No findings were deferred. |

## Lesson Changes Applied

**New lesson codified: `conversational-skill-validation-discipline`** (weight 3, category process).

Two-step pattern applied per the review-fix prompt's Step 4:

1. Wrote `.context/praxis/lessons/conversational-skill-validation-discipline.md` — full detail file capturing the three load-bearing disciplines (main-thread execution / verbatim-recording-from-SKILL-prose / three-layer cross-check), the simulated-user-input vocabulary (canonical short affirmatives, named decline-all paths, stop-at-routing for probe scenarios), the cross-layer reconciliation pointers, the counterexample-discipline for Refined/Invalidated AVL outcomes, the operational shape, and the validation record (Phase 6 of `discovery-framework-v2` as the first codified instance).
2. Edited `.context/praxis/lessons/index.yaml` — appended a new entry at the end of the `lessons:` array (after `feature-flag-constants-live-in-two-places`) with `id: conversational-skill-validation-discipline`, `weight: 3`, `category: process`, comprehensive summary capturing the three disciplines + severity scheme + simulated-user-input vocabulary + Refined/Invalidated counterexample-discipline, and `file: conversational-skill-validation-discipline.md`. Incremented `total_lessons: 60 → 61`.

Deferred lesson candidates per the reviewer's judgment (not contested by human): simulating-user-input discipline (contained inside `conversational-skill-validation-discipline`) and AVL closure-audit pattern (template concern, not lesson concern). Both correctly NOT codified.

## Template Catalogue Changes Applied

**T1 — Append Conversational-vs-Autonomous Validation section to `generator/general.md`.** Added a section before the "Write a process reflection" closing directive. The section codifies the three load-bearing disciplines, the simulated-user-input vocabulary, the cross-layer reconciliation pointers (generator → evaluator → reviewer Appendix A), and the counterexample-discipline for Refined/Invalidated AVL outcomes. Cites lesson `conversational-skill-validation-discipline` (weight 3, category process) and names Phase 6 of `discovery-framework-v2` as the worked example.

**T2 — Extend `evaluator/prompt-markdown-only.md` with optional Phase Behavioural-S.** Added a `## Phase Behavioural-S: Behavioural-Evidence Audit (Optional-by-Default)` section between Phase Q and Phase R. The five sub-checks are codified: (S1) quote-source verification against named source files with the severity scheme (Critical/High/Medium/Low); (S2) content-surface source-artefact verification using `stat --format='%y %n'` nanosecond precision (with the NOT-epoch-seconds rationale inline); (S3) routing-sort verification against glob-and-sort with auto-dispatch as Critical; (S4) AVL grounded-citation verification flagging boilerplate Validation Method and missing counterexamples on Refined/Invalidated outcomes as Medium; (S5) cleanup verification confirming test-only scaffolds were removed. The phase's verdict rules and cross-reference to the lesson + worked example are included.

**T3 — Add Phase 6 worked example to `phase-review.md`'s Phase-Specific Adaptation section.** Added a "Worked Example: Four-Appendix Pattern for Behavioural-Validation Phases" subsection after the existing "Reuse Guidance" subsection. The four-appendix shape is codified: (1) Behavioural-Evidence Reconciliation (five sub-audits); (2) Assumption Validation Log Closure Audit (per-row OK/THIN/WRONG table); (3) SKILL-Fix Disposition (conditional, with vacuous-satisfaction reasoning for preventive-mode lesson application); (4) Spec-Level Acceptance Closure. Reuse guidance for the four-appendix shape is included; the cross-phase shape is named as "well-established" (third demonstration in the codebase). Cross-references lesson `conversational-skill-validation-discipline`.

**Composition diagram sync**: composition-diagram.md was updated with three coordinated edits:

1. `### generator/general.md` entry — added a sentence at the end of the What-it-contains paragraph naming the new Conversational-vs-Autonomous Validation section, citing the discipline summary and the lesson cross-reference.
2. `### evaluator/prompt-markdown-only.md` entry — added a sentence at the end of the What-it-contains paragraph naming the new Phase Behavioural-S section with the five sub-checks summarised and the worked example named.
3. `### review/phase-review.md` entry — added a sentence at the end of the existing description naming the second worked example (four-appendix pattern for behavioural-validation phases) and citing the lesson + that the four-appendix shape is now demonstrated three times in the codebase.
4. `generator/general.md` Suited-for list — added "Behavioural validation of conversational SKILLs (main-thread execution, NOT subagent dispatch)" bullet and a worked example entry.
5. `evaluator/prompt-markdown-only.md` Suited-for list — added "Behavioural validation of conversational SKILLs (use Phase Behavioural-S — recording-vs-source cross-checking, NOT re-execution)" bullet and a worked example entry.

## Phase 6 Boundary Audit

- **Boundary 1 (validation-evidence.md)**: **Respected**. No edits applied to `.context/praxis/specs/discovery-framework-v2/tasks/df2-6-1/generator/validation-evidence.md`. The Critical/High findings from Appendix A that would have triggered re-recording (quote-source mismatch, content-surface artefact-source mismatch, recording-vs-execution drift, cross-layer count parity break) did not surface in the Phase 6 review — Appendix A audit verdicts were all OK. No provable-wrong condition surfaced.
- **Boundary 2 (immutable session artefacts)**: **Respected**. No edits to any file under `.context/discovery/subjects/wp-component-editor/`. The L1 fix landed on the orchestrator-runbook prose (`scenario-procedures.md`); the L2 fix landed on the runbook + evaluator prompt; the A5 Refined verdict's documentation-refinement opportunity was correctly framed in the review report as a future `identity.md` edit (NOT applied in this review-fix; the runbook discipline restricts edits to identity.md to a downstream documentation pass, not as a Phase 6 review-fix surface).
- **Boundary 3 (architectural concerns escalated, not executed)**: **N/A**. No AVL Invalidations surfaced in Phase 6. A5 is Refined (not Invalidated); Refined verdicts are within the spec's Acceptance Criteria's transition vocabulary and do not invoke the Review Triggers architectural concerns. No escalation required.

## Files changed

- `/data/projects/wp-component-editor/.context/praxis/specs/discovery-framework-v2/tasks/df2-6-1/generator/scenario-procedures.md` — L1 fix (Scenario 1 Goal + Step 5 acceptance criterion phrasing); L2 fix (Scenario 2 Step 3 `stat --format='%y %n'` with nanosecond rationale).
- `/data/projects/wp-component-editor/.context/praxis/specs/discovery-framework-v2/tasks/df2-6-1/evaluator/prompt.md` — L2 fix (Behavioural-S2 sub-check `stat --format='%y %n'` with nanosecond rationale).
- `/data/projects/wp-component-editor/.context/praxis/lessons/conversational-skill-validation-discipline.md` — NEW lesson detail file codifying the three disciplines + simulated-user-input vocabulary + cross-layer reconciliation + counterexample-discipline + validation record.
- `/data/projects/wp-component-editor/.context/praxis/lessons/index.yaml` — `total_lessons: 60 → 61` + new entry appended for `conversational-skill-validation-discipline` (weight 3, category process).
- `/data/projects/wp-component-editor/.context/praxis/templates/generator/general.md` — T1: appended Conversational-vs-Autonomous Validation section before the closing "Write a process reflection" directive.
- `/data/projects/wp-component-editor/.context/praxis/templates/evaluator/prompt-markdown-only.md` — T2: inserted Phase Behavioural-S section (with five sub-checks, verdict rules, cross-reference to lesson + worked example) between Phase Q and Phase R.
- `/data/projects/wp-component-editor/.context/praxis/templates/review/phase-review.md` — T3: added "Worked Example: Four-Appendix Pattern for Behavioural-Validation Phases" subsection in Phase-Specific Adaptation section.
- `/data/projects/wp-component-editor/.context/praxis/templates/composition-diagram.md` — Composition diagram sync: updated three entries (generator/general.md, evaluator/prompt-markdown-only.md, review/phase-review.md) with new descriptive sentences naming the additions; extended generator/general.md and evaluator/prompt-markdown-only.md Suited-for lists with behavioural-validation bullets and example entries.

## Validation

N/A — Phase 6 validations array is empty (per `tasks/index.yaml`'s entry for df2-6-1). No type-check / lint / test / build commands apply. Markdown-only deliverables across all touched files; structural integrity verified by re-reading each edit's surrounding context after the Edit calls.

## Recommend Re-Review

**Not recommended.** The review-fix applied:
- Two surgical Low-finding edits (L1 phrasing, L2 stat precision) to predecessor task prompts that have already passed their evaluator + review (df2-6-1 is `passed` in `tasks/index.yaml`).
- One new lesson codified following the canonical two-step pattern (detail file + index entry).
- Three template additions following each template's existing extension pattern (each addition is additive — no existing content was removed or restructured).
- Composition-diagram sync entries that are purely descriptive.

None of these changes alter Phase 6's behavioural-validation outcomes or the spec's AVL row transitions. The validation-evidence.md was not touched (Boundary 1 respected); session artefacts were not touched (Boundary 2 respected); no architectural concerns surfaced (Boundary 3 N/A). The fixes are downstream documentation refinements layered atop a clean Phase 6 close.

Per the review-fix prompt's Step 8, re-review is recommended when the review-fix "landed substantive code changes (more than a few AVL row edits or a single excerpt re-record)." The changes here are template additions and runbook clarifications, not code changes; the orchestrator should proceed to mark Phase 6 review passed and continue to the documentation step.

## Lessons applied

- **`conversational-skill-validation-discipline`** — codified in this review-fix (not applied as a prescription). The lesson's content captures the discipline that materialised across df2-6-1's execution.
- The review-fix did NOT operate against a prescribed lessons array — the work is remediation per the human's decision verdicts, and the lessons-applied discipline applies to generator dispatches with prescribed lessons. No prescribed lessons existed for this review-fix step.

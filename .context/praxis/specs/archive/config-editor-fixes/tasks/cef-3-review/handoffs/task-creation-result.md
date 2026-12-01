---
task_id: cef-3-review
title: "Phase 3 review — Audit findings"
phase: 3
template_variants:
  review: templates/review/phase-review.md
  human-decision: templates/review/human-decision.md
  review-fix: templates/review/review-fix.md
  documentation: templates/documentation/review.md
customisations_count: 6
validations: []
lessons_prescribed: []
---

# Task Creation Result — cef-3-review

## Task overview

cef-3-review is the phase-3 review task. Its title is "Phase 3 review — Audit findings" and it reviews the single Phase-3 implementation task, cef-3-1. The task's purpose is to validate the audit produced in cef-3-1 before Phase 4's task list is generated from findings.md — the review is the quality gate between "we catalogued drift" and "we plan fix tasks". The human's APPROVE vote in the human-decision step triggers the manual next step (running `/create-tasks` against findings.md), which is explicitly called out in both the human-decision prompt and the documentation prompt so the post-approval workflow is not forgotten.

Phase 3 is unusual among reviewed phases in this spec because it produced a document, not code. The review is therefore a meta-audit of the audit: was categorisation sound, were citations plausible, was scope contained to findings.md, and is the document sharp enough for `/create-tasks` to plan from. The four prompts are structured to carry this framing end-to-end.

## Template catalogue patterns referenced

The review step adapts `templates/review/phase-review.md`. The standard template's "Changes Overview" and "Validation Results" tables are explicitly noted as N/A (no code changes, no validations ran). The template's three-section output structure (Code Findings, Lesson Recommendations, Template Catalogue Recommendations) is preserved, with an added "Audit Quality Assessment" dimension that sits inside Code Findings — five axes covering severity categorisation soundness, citation plausibility, cosmetic grouping discipline, scope containment evidence, and Phase-4 readiness. The Phase-4 readiness gate is the most unusual addition: if findings.md is under-specified to the point `/create-tasks` cannot plan from it, the reviewer recommends iteration rather than approve.

The human-decision step adapts `templates/review/human-decision.md`. The three-gate structure (code findings, lessons, templates) is preserved intact. Phase-3 specifics are in the option descriptions and in a "post-approval workflow reminder" footer that surfaces the manual `/create-tasks` step to the human. For this phase, "code findings" are actually "findings.md quality findings" — the prompt names this drift explicitly so the human isn't confused by the mismatch between terminology and subject matter.

The review-fix step adapts `templates/review/review-fix.md`. The standard template's "inline execution" path is framed as the default for Phase 3 because remediation here will most likely edit findings.md directly — re-categorisations, grouping fixes, citation rewrites — rather than creating tasks or sub-phases. Steps 1 and 2 from the standard template (Present Findings, Get Human Scoping Decisions) are explicitly skipped because the human-decision handoff has already recorded the scope, matching the semantic-drift note in the create-next-task skill: orchestrators compensate by passing the human-decision handoff to review-fix at dispatch time, and the subagent is expected to honour the recorded decisions rather than re-asking. The template's `composition-diagram.md` sync rules stay in place in case Decision 3 creates a new template variant.

The documentation step uses `templates/documentation/review.md` — the review-task variant whose context contract includes `review_handoff`, `human_decision_handoff`, `review_fix_handoff`, and `task_status_intent`. The standard.md and deviation.md variants would not work here: their context contract expects a generator and evaluator, neither of which exists in a review pipeline. Adaptations carry Phase-3 specifics on session number (session-008 based on progress-index state), session type (review vs review-fix based on whether the review-fix step ran), `next_task` computation (cef-4-1 on pass, with a note that its folder is unpopulated pending `/create-tasks`), and commit-message variants for APPROVE/BLOCK/REQUEST_CHANGES paths.

## Validations rationale

The validations array is `[]`. This matches the existing task-index entry. No automated validations apply to a review of a document-only phase. Review-fix would run validation commands if it landed code changes, but Phase 3 makes that scenario extremely unlikely — the review-fix prompt frames findings.md editing as the default remediation path and flags source-code remediation as almost always wrong for this phase.

The documentation step's commit-message guidance and session-file writing are bookkeeping; they do not require validation beyond the documentation agent's own self-check that the session file was written and the indexes were edited correctly.

## Prompt design choices

The review prompt is optimised for keeping the reviewer in meta-audit mode. The five-axis Audit Quality Assessment section is placed explicitly to guide the reviewer toward the specific failure modes that matter for this phase: miscategorised findings (which mislead Phase 4), implausible citations (which waste Phase 4's time), ungrouped cosmetic sections (which bloat findings.md), scope-containment violations (the `out-of-scope-validation` failure mode), and under-specification (which blocks Phase 4 entirely). Each axis calibrates its findings to the Critical/High/Medium/Low severity scale in the Severity Categories section so the reviewer is not left to guess whether a miscategorisation is High or Medium — the guidance says Medium, consistently.

The human-decision prompt is optimised for two things: not confusing the human about subject matter (findings are about findings.md quality, not code quality — named explicitly), and not letting the human forget the manual post-approval step. The `/create-tasks` reminder is not buried in a footer — it is a labelled section at the end of the prompt.

The review-fix prompt is optimised for honouring the human-decision handoff without re-asking for scoping. Two sentences in the Phase-3 adaptations section explicitly say "Do not re-ask the human for scoping" and "The decisions are already made." Steps 1 and 2 from the standard template are marked as skipped. This addresses the known semantic drift between the standard review-fix template (which assumes it handles scoping itself) and the actual pipeline (where human-decision handles scoping separately).

The documentation prompt is optimised for correct index bookkeeping across the paths. Four status-intent paths are enumerated with explicit field-update instructions; the `current_phase` advancement to 4 and `next_task` computation to cef-4-1 are spelled out so the documentation agent does not have to derive them. The note about cef-4-1 having no folder yet (pending manual `/create-tasks`) is critical — without it, work-next would see a phase-4 task with no runnable pipeline and flag an error.

No static context files were added to any of the four step folders. The review template is long and thorough enough that adding Phase-3-specific context duplicates what the prompt's adaptations already carry. The human-decision and review-fix templates are similarly self-contained. A "known drifts catalogue" context file was considered for the review step (to help the reviewer verify citation plausibility quickly) but omitted — the reviewer reads ConfigTransformer.php directly and the Integration Points section of project-plan.md lists the likely candidates already.

## Concerns and risks

The most serious concern is the "document-audit-review is a code review with no code" framing. Reviewers, including Opus, are trained to look for code quality issues — security vulnerabilities, type safety violations, missing error handling. When the subject is a markdown document, those lenses do not apply, and a careless reviewer might produce a lot of vacuous findings ("no error handling in findings.md") or miss the actually-important findings (miscategorised severity on drift M1). The prompt's explicit Audit Quality Assessment section is the primary mitigation, but the residual risk is real: expect the first review pass to possibly overreach on trivial formatting or underreach on substantive categorisation mistakes. The human-decision step is the safety net — the human can REQUEST_CHANGES with targeted fix instructions if the review is shallow.

The second concern is the post-approval workflow gap. `/create-tasks` against findings.md is a manual step that the orchestrator does not automate. If the human forgets to run it, Phase 4 silently stalls — the `next_task` field will say `cef-4-1` but the folder will be empty. The human-decision prompt and the documentation prompt both surface the reminder, and the documentation prompt's commit-message body suggests noting the next manual step in the commit. Residual risk: the reminder may still be missed if the human's next action is to close the terminal and come back later.

The third concern is the review-fix semantic drift. The review-fix template was written as a standalone "read review, scope with human, execute" step before the human-decision step existed as a pipeline stage. The review-fix prompt's Phase-3 adaptations compensate by saying "skip Steps 1 and 2; honour the human-decision handoff", but this contradicts the template's own body text where it still describes "Step 1: Present Findings" and "Step 2: Get Human Scoping Decisions" in some depth. If a future review-fix template update removes this drift, the adaptations note in this task's prompts may itself become stale. Flagging for awareness; no immediate action.

The fourth concern is documentation-step session numbering. The progress index currently says `last_session: 6`. cef-3-1 writes session-007, and cef-3-review writes session-008 — but if cef-3-1 fails and is retried, the numbering shifts. The documentation prompt addresses this by referring to the current `last_session` value and computing `last_session + 1` rather than hardcoding 008, but a careless reading might still produce a collision. Standard praxis risk; mitigated by the two-step write pattern that ensures the index update happens after the session file is named.

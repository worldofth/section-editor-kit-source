# Task Creation Result: cef-2-review

## Task overview

`cef-2-review` is the Phase 2 review task — a single-phase review of the showcase fixture extension produced by cef-2-1. Phase 2 is small (one implementation task, one file changed, no runtime code touched), so this review is largely a sanity gate before Phase 3's no-fix audit consumes the fixture. The phase closes cleanly only if the three planned showcase additions landed in correct shape, the dev mirror at `src/dev/configs/showcase.yaml` is byte-identical to HEAD (per the project-wide policy captured during Phase 2 planning), and no edits leaked outside the showcase YAML.

## Template catalogue patterns referenced

The pipeline shape is `templates/base/review-pipeline.yaml` — review, human-decision, optional review-fix, documentation. Same shape as cef-1-review, applied verbatim with no structural modifications.

The review prompt adapts `templates/review/phase-review.md`. The template's analysis dimensions, severity categories, lesson-alignment verification, template-evolution analysis, and output structure are preserved verbatim; a Phase 2 Focus Areas section is injected near the top with seven concrete checks: fixture-path discipline (the dev mirror as a high-priority gate), inline-children shape correctness, hidden-field minimal shape, presence of at least one `triggersPreviewRefresh: true`, scope containment, validation alignment with the project decision (`lint-config` not `lint-config-dev`), and Phase 3 readiness. The fixture-path check was strengthened post-review to flag anomalous git-log entries against the dev mirror as High findings even when the current file matches HEAD — an edit-then-revert sequence still reflects a prompt/evaluator gap worth recording. The validation-run section enumerates the full check suite even though Phase 2's own validations array is `[lint-config]` — running the full suite at review time catches regressions the scoped validation could not see.

The human-decision prompt adapts `templates/review/human-decision.md` verbatim — three gates intact (code findings, lessons, template catalogue). No unusual decisions are anticipated for Phase 2; the Decision 2 placeholder block flags two plausible candidate lessons (out-of-scope-mirror trap, validation-array drift after policy change) with the evidence-gate guidance leading the block ("approve only with real evidence, not hypothetical") so the constraint is read before the candidates. Wording was tightened post-review to lead with the gate rather than trailing it.

The review-fix prompt adapts `templates/review/review-fix.md`. The template's historical assumption that this step scopes with the human is overridden — the human-decision step now owns scoping, and the prompt instructs the subagent to read `handoffs/human-decision-result.md` as the contract. Phase 2 likely remediation shapes are enumerated (revert dev-mirror modification, reshape inline-children block, add missing `triggersPreviewRefresh`, revert stray edits to field-type YAML or PHP) so the agent has a quick mental map of expected fix kinds. The validation suite to run after fixes mirrors what cef-1-review used, plus `lint:config` as the Phase 2-specific check.

The documentation prompt is `templates/documentation/review.md` adapted with Phase 2-specific signals: the session must explicitly record (a) whether the dev mirror was confirmed untouched, (b) whether all three planned additions are present and correctly shaped, and (c) which validation command actually ran. These three signals are the load-bearing inputs for Phase 3 — the review session is the place they get permanently archived.

## Validations rationale

The validations array is `[]` per the global tasks index — review tasks have no per-task validations of their own; they run their own broader validation suite as part of the review prompt. This matches cef-1-review's pattern.

## Prompt design choices

The review prompt is optimised for catching the dev-mirror trap (the single most consequential potential failure for Phase 2) and for confirming the three planned additions landed in shape. The "fixture-path discipline" focus area is intentionally placed first under Phase 2 Focus Areas and tagged HIGH-priority — it reflects a project-wide policy change made during Phase 2 planning, and the review is the final gate before that policy gets tested in Phase 3.

The human-decision prompt does not pre-fill specific findings or recommendations — the orchestrator fills those at run time from the review report. The placeholder structure mirrors cef-1-review verbatim so the orchestrator has a stable, predictable shape to populate.

The review-fix prompt is intentionally shorter than cef-1-review's because Phase 2's expected remediation surface is much smaller (single file, no transformer, no React). The prompt tells the agent that a fix touching anything other than the showcase YAML or a `git checkout` of an out-of-scope file is itself a red flag warranting escalation.

The documentation prompt's Phase 2-specific signal list (dev mirror untouched / additions present / which validation ran) is the new piece beyond what `templates/documentation/review.md` ships with. These three signals do not need a section in the standard template, but for this phase they are the difference between Phase 3 starting cleanly and Phase 3 starting from a corrupted base.

No static context files are written under `review/` or `documentation/`. All referenced material lives in the working tree or in handoffs from prior pipeline steps.

## Concerns and risks

**The dev-mirror trap recurrence.** The same risk that dominated cef-2-1's authoring exists at review time — a review subagent with broad situational awareness might propose "syncing" the dev mirror as a follow-up. The review prompt explicitly classifies any modification to `src/dev/configs/showcase.yaml` as a High finding and the human-decision prompt makes BLOCK an option for that case (process failure flag). The risk is low at review time because review agents are observers, not editors, but worth restating.

**Lesson over-collection.** Phase 2's small scope means the review may struggle to find substantive code findings and may compensate by inventing lesson recommendations. The human-decision prompt's Decision 2 explicitly tells the human to "skip candidate lessons that the review proposes purely on theoretical grounds" — the lessons system gains its value from real, repeated incidents.

**Documentation step diagram skip.** Phase 2 has no diagrams in scope. The documentation prompt instructs the agent to state "no diagrams in scope; no evaluation performed" rather than skipping the diagram step silently. This explicit-skip pattern preserves auditability when later phases ask "did this review evaluate diagrams?".

**Predecessor: cef-2-1's deviations.** No predecessor deviations are known at task-authoring time (cef-2-1 has not yet executed). If cef-2-1 deviates significantly (e.g., places `triggersPreviewRefresh: true` somewhere unexpected, or the inline-children example bloats well beyond the prompt's "two or three inner fields per section is plenty" guidance), the review prompt's "scope containment" and "Phase 3 readiness" focus areas will catch them. No update to this prompt is needed pre-emptively.

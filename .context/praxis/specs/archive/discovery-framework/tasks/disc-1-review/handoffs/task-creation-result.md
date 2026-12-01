# Task Creation Result: disc-1-review

## Task overview

disc-1-review is the Phase 1 boundary review. It reads the work produced by disc-1-1 and disc-1-2 (the `.frameworks/discovery/` directory shell, routes.md, communication-style reference, docs README stub, and the `### discovery` entry in `.frameworks/README.md`), produces a structured review report, gates the outcome on a human decision across three categories (code findings, lessons, template catalogue), optionally runs a review-fix remediation step, and records the outcome via a documentation step. It uses the review-pipeline shape (review → human-decision → review-fix → documentation), not the standard pipeline, because phase-boundary reviews are human-gated and have a fundamentally different step sequence.

## Template catalogue patterns referenced

The task uses `base/review-pipeline.yaml` as the pipeline base. Four steps are declared: `review` (opus, reads `review/prompt.md`), `human-decision` (runs in the main conversation thread without a model field, reads `review/human-decision.md` as its script), `review-fix` (opus, conditional on REQUEST_CHANGES, reads `review/review-fix.md`), and `documentation` (haiku, reads `documentation/prompt.md`).

The review prompt adapts `templates/review/phase-review.md`. The adaptation strips runtime-analysis dimensions (Security/OWASP, Type safety, Performance, Test coverage) because Phase 1 is markdown-only and those dimensions have no signal here. The remaining dimensions — Pattern consistency, Assumption validation log, and the phase-specific focus areas — are retained and augmented with a dedicated "Portability discipline (primary)" dimension that names the three-layered-portability-discipline's evaluator grep command explicitly. Task Design Assessment, Process Observations, and Template Evolution Analysis are retained verbatim because they apply identically to this phase.

The human-decision prompt is adapted from `templates/review/human-decision.md` with minor re-contextualisation: Decision 1's "code findings" wording is softened to "documentation findings" since the deliverable is markdown, and the "when to use REQUEST_CHANGES" list names the phase-specific failure modes (portability hits, Status paragraph clarity gaps, pattern parity breaks, communication-style drift). The three-gate structure and response-format conventions are preserved.

The review-fix prompt points at the canonical `templates/review/review-fix.md` for the overall procedure and adds a "Phase 1 remediation specifics" section naming the expected finding categories (portability bleed, Status paragraph clarity, pattern-parity gaps, trigger-phrase completeness, communication-style drift). A scoping-discipline section reminds the review-fix subagent to read the human-decision handoff rather than re-prompt the human — the known semantic-drift note from the create-next-task skill (the canonical review-fix template was written before human-decision was its own step and still reads as if it scopes itself).

The documentation prompt points at `templates/documentation/review.md` for the procedure and supplies Phase 1-specific context values (spec path, task_id, review_type, phase_number) plus a callout around the portability-discipline narrative that should appear in the progress session.

## Validations rationale

The validations array is `[]`. This is a review task — the review step reads existing artefacts and produces a report; no runtime code executes. The review-fix step, if it runs, applies markdown edits to Phase 1 deliverables and inherits their validations surface (also empty). No `type-check`, `lint`, `test`, `build`, `php-test`, or `browser` check applies. The evaluator-style mechanical-checks phase is not part of the review pipeline; quality assessment happens via the review prompt's analysis dimensions directly.

## Prompt design choices

The review prompt is optimised for a markdown-only phase with portability discipline as the dominant quality. Its critical instructions are:

- Read the prescribed lesson (`three-layered-portability-discipline`) in full and run its layer-3 grep command as a first-class analysis step
- Compare routes.md byte-for-byte-of-shape against the praxis original and flag parity gaps
- Diff communication-style.md against the praxis original (the files must match exactly)
- Check the Status paragraph in routes.md for explicit wording that the SKILL.md paths do not yet resolve
- Limit scope-containment checks to `.frameworks/discovery/**` and `.frameworks/README.md` with task-folder bookkeeping as the only allowed additional changes

The human-decision prompt keeps the three-gate structure (findings, lessons, template catalogue) because it applies to any review, including this phase. Phase-specific language is added only where it sharpens the decision criteria (for example, the "even a single portability hit is structurally significant" note under REQUEST_CHANGES).

The review-fix prompt is deliberately thin — the canonical template already handles the inline-vs-task-creation routing and complexity assessment. The phase-specific section only names the expected remediation categories so the subagent can anticipate the shape of edits it will apply.

The documentation prompt is thin for the same reason: the canonical review documentation template handles the session-writing, index updates, and status mechanics; this task's prompt supplies only the orchestrator-level context values (spec_path, phase_number, review_type) and a callout around the three-layered-portability-discipline weight-signal observation. Three independent applications of the three-layer pattern (far-4-1 original plus disc-1-1 and disc-1-2 in this phase) is a candidate promotion signal worth surfacing in Decision 2.

Context files: none. The review prompt names every file it needs to read inline (spec, task index, progress sessions, task-creation handoffs, previous review reports, git log/diff, lessons index, config commands). Adding static context files would duplicate those instructions and invite drift.

## Concerns and risks

The review prompt's portability grep and shape-parity comparisons depend on disc-1-1 and disc-1-2 having completed cleanly. If either task has lingering deviations that were marked as "acceptable" by its generator-result handoff but not flagged as an out-of-scope finding, the review may under-weight them. The review prompt asks the reviewer to read the task-creation-result handoffs for each task, which should surface any intent-versus-execution gaps, but this depends on the reviewer reading carefully rather than skimming.

The review-fix step's semantic-drift note (canonical template assumes it scopes itself; this pipeline has human-decision doing the scoping) is a known issue in create-next-task's broader guidance. The task's review-fix prompt addresses it by instructing the subagent to read the human-decision handoff first and honour its recorded scope, but a subagent that defaults to the template's own scoping instructions could still re-ask the human. If this fires, the human can simply refer back to the earlier decision rather than re-deciding.

The `three-layered-portability-discipline` lesson weight signal is a judgement call. The lesson is currently at weight 2 (emerging-to-repeated). If the Phase 1 review fires zero portability hits across two independent scaffold tasks that both explicitly prescribed the lesson, that is evidence the three-layer pattern is reliable — a weight increase to 3 (established) would be warranted. If Phase 1 fires one or more portability hits despite the lesson being prescribed, the lesson is working (caught in review) but the layer-1 prompt directive needed sharpening — no weight change. The review prompt does not prescribe a specific verdict here; it surfaces the signal for Decision 2.

Finally, the review reports live under `.context/praxis/specs/discovery-framework/reviews/` — a directory the review step must create if it does not exist. The review prompt does not explicitly instruct creation of this directory. If the reviewer subagent assumes the directory exists and attempts to write into a nonexistent path, the write will fail. The conventional praxis pattern is that the reviews directory is created lazily; if this is a problem in practice, a future task-creation-result for a review task should include an explicit `mkdir -p` instruction in the review prompt.

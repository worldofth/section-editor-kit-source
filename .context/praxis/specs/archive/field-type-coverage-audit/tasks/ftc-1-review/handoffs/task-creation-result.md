# Task Creation Result — ftc-1-review: Phase 1 review (Coverage Table)

## Task overview

ftc-1-review is the phase-boundary review for Phase 1 of the `field-type-coverage-audit` spec. The phase has one implementation task (`ftc-1-1`) which authored the spec's load-bearing baseline artefact: `.context/praxis/diagrams/architecture/field-type-coverage.md`, a hand-maintained reference table snapshotting every field type's compliance against the touchpoint surface. The review's job is to verify that the baseline holds against the codebase — if a baseline ❌ cell does not match reality, the rest of the spec plugs the wrong gap.

This review is the third pass on the table's accuracy (after the generator's Pass 2 self-audit at authoring time, and the evaluator's Phase A two-pass audit during ftc-1-1's evaluation). The review's value is in catching anything both prior passes missed, in confirming the spec's load-bearing baseline holds, and in surfacing any Section 2 (Lessons) or Section 3 (Template Catalogue) observations a single-task markdown-only phase reveals.

The review pipeline has four steps: `review` (AI-driven analysis using `templates/review/phase-review.md` adapted with Appendix A), `human-decision` (orchestrator-driven dialogue in the main conversation thread), conditional `review-fix` (inline-only for this phase's bounded scope), and `documentation` (records the outcome and advances `current_phase` from 1 to 2 on success).

## Template catalogue patterns referenced

The review prompt adapts `templates/review/phase-review.md`. The three-section spine (Code Findings / Lesson Recommendations / Template Catalogue Recommendations) is preserved verbatim. One Phase 1-specific appendix appears AFTER Section 3 and BEFORE the final Recommendation block: **Appendix A — Coverage Table Reality-Audit**, which independently re-walks every row of the coverage table against the source-of-truth files it cites (the FieldType union for row count, the YAML directories for misplacement annotations, the kitchen-sink fixtures for the kitchen-sink column, etc.). The appendix's findings typically map to Section 1 severities — a row-count contradiction is Critical or High (the table's row contract is broken); a missing misplacement annotation is High (Phase 5's migration scope is read from this table).

The appendix pattern follows the base template's "Phase-Specific Adaptation" guidance: appendices appear after the spine, not as competing top-level sections. The single-appendix shape (vs the four-appendix pattern from `manual-worktrees-and-parallel-mode-removal`'s Phase 5) is justified because Phase 1's deliverable is git-tracked, has no separate cross-spec residue concern, and has only one load-bearing audit (the coverage-table-vs-codebase reality check); the multi-appendix pattern is reserved for phases with multiple independent verification surfaces.

Appendix A's internal structure carries a load-bearing distinction added during the ftc-1-review iter-1 fix-pass: the "Appendix A — Summary (Findings Roll-up)" sub-section closes the appendix as a clear summary surface, NOT as a peer of A1–A7. The summary's role is to feed Section 1 / Section 2 / Section 3 with a consolidated view (a sub-check-to-severity-bucket table); the spine sections then feed the final Recommendation. This avoids the ambiguity the initial draft had where "Appendix A Verdict" read as just another sub-section.

The human-decision prompt adapts `templates/review/human-decision.md` with one omission: the Closure-Phase Sidebar is dropped because Phase 1 is not a closure phase and the spec's live-verification gates apply at the full-spec review (`ftc-review-full`), not here. The three decision gates (code findings, lessons, template catalogue) are preserved intact.

The review-fix prompt adapts `templates/review/review-fix.md` with two scope adjustments: (a) it reads the human-decision handoff at dispatch time to learn the approved scope, rather than re-asking the human (compensating for the known semantic drift between the template's "scope-with-human" framing and the actual pipeline shape where the human-decision step handles scoping separately); (b) it emphasises the inline-execution path because Phase 1's bounded findings are unlikely to warrant task creation.

The documentation prompt adapts `templates/documentation/review.md`. The `task_status_intent` mappings are specialised to Phase 1: APPROVE → status passed, advance current_phase to 2, next_task to ftc-2-1; REQUEST_CHANGES with successful review-fix → same status passed; BLOCK → status failed with current_phase stay at 1 and ftc-1-1 reverted to failed.

A "Context Loading Procedure" section was added during the ftc-1-review iter-1 fix-pass, paralleling the review prompt's equivalent section. The documentation step's prior shape jumped from the orchestrator-passed context list straight into Step 1 of "How to Work"; the new Context Loading section enumerates the files the agent must read before starting (review report, four prior step handoffs, current state of indexes-to-edit, session template, deliverable file). This makes both ends of the pipeline (review + documentation) parallel in their context-loading discipline.

## Validations rationale

The review task's `validations` array is `[]` (empty). This is correct: the review's deliverable is the review report, the human-decision handoff, and (if applicable) the review-fix changes. None of these are automated-test surfaces. The review's quality is verified by the human-decision step (the human reads the report and decides APPROVE / REQUEST_CHANGES / BLOCK); the review-fix's correctness is verified by the post-fix re-review or by Phase 10's full audit re-walk.

The review report's structural correctness (three-section spine, severity-prefixed findings, appendix shape) is enforced by the `phase-review.md` template's explicit "non-negotiable" framing; the review subagent reads the template at dispatch time and produces the report against the prescribed scaffold.

Running validation commands (`type-check`, `lint`, `test`, `build`) is part of the review's standard Validation Results section per the base template, but the expected outcome is "unchanged from baseline" because Phase 1 modifies no source code. A regression in any gate is an out-of-scope finding flagged per `test-failures-never-out-of-scope` (weight 5).

## Prompt design choices

The review prompt is optimised for **catching anything the generator's Pass 2 and the evaluator's Phase A missed at the coverage table's load-bearing baseline**. Key instructions:

- **Spine preserved verbatim** — the three-section structure is enforced; appendix sits after Section 3, before Recommendation; appendix does not compete with the spine.
- **Phase-specific focus areas section** — explicitly names the two load-bearing concerns (coverage-table-vs-codebase parity; misplacement / global-section annotation completeness) so the reviewer prioritises these in the report rather than getting distracted by lower-leverage cosmetic concerns.
- **Appendix A's seven sub-checks** — A1 (row count vs FieldType union), A2 (misplacement annotation count ≥11), A3 (global-section row + missing flag), A4 (five-row spot-check against source-of-truth: text, post-object, tab, global-section, shortcode), A5 (frontmatter shape parity against sibling architecture diagrams), A6 (legend / Known gaps / How to update completeness), A7 (spec.md Assumption Validation Log row A5 updated). Each sub-check carries its own Bash command invocation so the review's audit is auditable.
- **Process reflection consumption** — instructs the reviewer to read the three `process-reflection-*.md` files from ftc-1-1 and route observations to Section 1 (Process Observations) and Section 3 (Pattern Observations).
- **Validation Results expectation** — names "unchanged from baseline" as the expected result for all four commands, so a regression surfaces as a clear deviation rather than mixing in with noise.

The human-decision prompt is optimised for **walking the human through the three decision gates without dropping decisions**. Key adaptations:

- The Closure-Phase Sidebar is dropped (Phase 1 is not a closure phase).
- Each decision gate has illustrative bullet points for likely Phase 1 outcomes (e.g., "row-count mismatch is Critical"; "missing misplacement annotation is High"; "frontmatter drift is Medium") so the human can quickly map review findings to the right gate.
- The "After All Three Decisions" section explicitly names the orchestrator's routing per Decision 1 verdict (APPROVE → skip review-fix; REQUEST_CHANGES → run review-fix; BLOCK → mark ftc-1-1 failed).

The review-fix prompt is optimised for **inline remediation of bounded markdown findings**, with the task-creation path documented but de-emphasised. Key adaptations:

- Reads the human-decision handoff at dispatch time to learn the approved scope (compensating for the semantic drift between the base template's scope-with-human framing and the actual pipeline shape).
- Names the common Phase 1 review-fix patterns (cell-value correction, missing annotation, frontmatter drift, missing section, Assumption Validation Log update) so the agent maps findings to fix shapes without re-deriving the catalogue.
- Instructs the agent to bump the coverage table's `updated:` date and append a changelog entry naming the review-fix work — keeping the table's audit trail aligned with the file's edit history.
- Explicit "no `/mermaid-diagram` invocation needed" note for the `type: reference` diagram (which is markdown, not mermaid).

The documentation prompt is optimised for **closing Phase 1 cleanly and advancing to Phase 2**. The `task_status_intent` mappings are explicit per Decision 1 outcome; the commit message templates are pre-written for APPROVE / REQUEST_CHANGES / BLOCK so the haiku agent does not have to compose them from scratch.

Context files staged in the task folder: **none**. All required references are read at runtime by the four step subagents (the review report, the human-decision handoff, the review-fix handoff if it ran, the coverage table file, the spec.md and project-plan.md, the lessons index, the composition diagram, commands.json). Static context staging would duplicate these without adding signal.

## Concerns and risks

The review's load-bearing reality-audit (Appendix A) depends on the source-of-truth files being readable at review time. If the spec runs concurrently with a sibling spec that adds a new field type to the FieldType union, the runtime row count read by Appendix A could differ from the count ftc-1-1 wrote to the table — a row-count "contradiction" that is actually a sibling-spec landing rather than a ftc-1-1 error. The review prompt mitigates by instructing the reviewer to read `src/types/index.ts` at review time AND read ftc-1-1's handoff Deviations section; if the handoff records the row count it observed at authoring time, the comparison is reviewer-time count vs handoff-time count, and a divergence is the legitimate signal of "the field-type roster has changed since ftc-1-1 ran."

The review-fix template's known semantic drift (it assumes it handles scoping, but the pipeline shape has the human-decision step handle scoping separately) is compensated by the orchestrator passing the human-decision handoff to review-fix at dispatch time, AND by the review-fix prompt's explicit "read the human-decision handoff to learn the approved scope" instruction at the top. Until the underlying template is updated, this compensation is the right shape.

The Phase 1 review-fix scope is small enough that task creation is unlikely, but the base template's task-creation path is preserved in case a finding genuinely requires a wholly new artefact (e.g., the spec author later decides the coverage table should be split into multiple files for size). The fallback path is documented but de-emphasised.

The human-decision step's "Decision 2: Lessons" and "Decision 3: Template Catalogue" gates may have nothing to vote on for Phase 1 — a single-task markdown-only phase with one well-established prescribed lesson is the canonical "no new lessons recommended" / "no template catalogue changes" Phase. The prompt explicitly handles this with the `No lesson recommendations — proceeding.` and `No template recommendations — proceeding.` response formats.

The documentation step's `task_status_intent` mappings depend on the orchestrator passing the correct value based on the human-decision outcome and the review-fix outcome (if any). The prompt names the three mappings explicitly; if the orchestrator passes an unexpected value, the agent flags it in the handoff rather than guessing.

# Task Creation Result — ifm-7-review

## Task overview

ifm-7-review is the Phase 7 closure task: it runs a multi-step review pipeline (review → human-decision → review-fix → documentation) over the Phase 7 implementation work (ifm-7-1 and ifm-7-2) and produces the audit-trail closure for the phase. The deliverable is `reviews/phase-7-review.md`, a record of human decisions across the three-section spine (Code Findings / Lesson Recommendations / Template Catalogue Recommendations), and (conditional on REQUEST_CHANGES) inline or task-creation remediation. Phase 7 also closes spec.md Assumption A5 ("Per-change manually-edit action is genuinely useful UX") — the review's Appendix A is the canonical closure verdict, reconciled by the documentation step.

The review task is the final gate before `ifm-review-full` (the spec's full-spec review at phase 999) and `ifm-final` (the spec completion task that removes inactive-fields-and-migrations from the active spec list).

## Template catalogue patterns referenced

The pipeline uses the review-pipeline shape from `templates/base/review-pipeline.yaml` (four steps: review, human-decision, review-fix, documentation). Each step's prompt adapts a corresponding template:

- **review/prompt.md** adapts `templates/review/phase-review.md`. The three-section spine (Section 1 Code Findings / Section 2 Lesson Recommendations / Section 3 Template Catalogue Recommendations) is preserved verbatim — non-negotiable per the template. Phase 7-specific verifications layer as FOUR APPENDICES after Section 3 and before the final Recommendation, per the template's Phase-Specific Adaptation guidance and the canonical worked example (the four-appendix pattern from manual-worktrees-and-parallel-mode-removal Phase 5). The appendices are: Assumption A5 Closure Verdict; Per-Row Action Coherence Audit; Multi-Layer Assertion Discipline Verification; Cross-Task Contract-Shift Cleanup Verification. None are subordinated to the spine — they're appendices, not pseudo-spine sections.

- **review/human-decision.md** adapts `templates/review/human-decision.md`. The standard three-gate script (Decision 1 Code Findings; Decision 2 Lesson Recommendations; Decision 3 Template Catalogue Recommendations) is preserved. Phase 7-specific anchors are notes for the orchestrator: the A5 reconciliation may surface in Decision 1 if the review verdict disagrees with the documentation-step's prior decision; the cross-task scaffold cleanup may surface in Decision 1 as a Medium finding the human approves for review-fix.

- **review/review-fix.md** adapts `templates/review/review-fix.md`. Adaptation is minimal — the template is generic. Phase 7-specific anchors: how to update spec.md's A5 row inline; how to remediate surviving scaffold via inline cleanup of MassMigrationPage.tsx; how to refactor `if (count > 0)` fallthroughs in the Playwright spec. The known semantic drift between the review-fix template (which assumes it does scoping) and the human-decision step (which has already scoped) is compensated by skipping Step 1 + Step 2 of the template.

- **documentation/prompt.md** adapts `templates/documentation/review.md` (the review variant). It consumes review_handoff, human_decision_handoff, and (conditional) review_fix_handoff. The documentation step performs the final A5 reconciliation in spec.md and computes `next_task` (which becomes `ifm-review-full` once ifm-7-review passes — Phase 999's first task).

## Validations rationale

The validations array is empty (`[]`). Review tasks do NOT have validations of their own — the review step reads validation outputs from the prior implementation tasks' evaluator handoffs (ifm-7-1 and ifm-7-2). The review-fix step (if it runs) executes validation commands as part of its remediation cycle, but those are review-fix's responsibility, not ifm-7-review's. The documentation step writes status based on the human-decision step's verdict mapped through task_status_intent.

The review step DOES run validation commands as part of its own assessment (per `templates/review/phase-review.md` "Running Validation"), but those are diagnostic — they inform the report's "Validation Results" table — not gating on the review task's status.

## Prompt design choices

The review prompt is optimised for getting three things right that a generic review-template adoption would not enforce:

1. **The three-section spine is non-negotiable.** The prompt re-states this at the top in case the underlying template's directive is missed. Section 2 and Section 3 must appear even when empty ("No new lessons recommended" / "No template catalogue recommendations" with rationale). The canonical anti-pattern is flat-numbered output that subordinates the three sections to phase-specific items; the prompt explicitly forbids this and points at the spine-preservation discipline.

2. **Four appendices for Phase 7-specific concerns.** Each appendix has a name, a load-bearing question, and a verification procedure. Appendix A is the most important — A5 closure is what Phase 7 was scoped to produce, and the reviewer is the second voice (alongside the documentation step) on the verdict. Appendix D's mechanical `rg` sweep is the cleanest cross-task cleanup audit; without it, the predecessor-scaffolding-cleanup-at-contract-shift lesson would be unenforced at the review tier.

3. **Reading the implementation tasks' folder content as part of context loading.** The review reads not just the progress sessions but the task-creation handoffs, the generator/evaluator/documentation prompts, and the process reflections. This is what enables the Template Catalogue Recommendations section (Section 3) — the review can compare task-author intent (from task-creation-result.md) against actual execution (from generator-result + evaluator-result handoffs), surfacing template-evolution candidates. Without this read, Section 3 degenerates to "no recommendations" by default.

The human-decision prompt names two Phase 7-specific anchors the orchestrator must not skip: A5 reconciliation (Decision 1 may include scope to align spec.md if the review and documentation-step decisions disagree) and refactors-replace cleanup (Decision 1 may include scope to fix surviving scaffold).

The review-fix prompt names three Phase 7-specific inline-fix shapes: spec.md A5 edit (small, atomic); MassMigrationPage.tsx scaffold cleanup (≤2 files, no test rewrites); Playwright spec fallthrough refactor (one spec file, refactoring assertions). All three fit the inline path's defaults. A fourth shape — A5 Invalidated → cut manually-edit affordance — is escalated to a follow-up task per the template's sub-phase creation guidance.

The documentation prompt's A5 reconciliation step is the canonical closure: it ensures spec.md's A5 row reflects the reviewer's verdict, the documentation-step's earlier decision (from ifm-7-2), and any review-fix edits, in a coherent final state. Without this step, A5 may end up with different statuses in three places (the documentation handoffs from ifm-7-2 and ifm-7-review, plus spec.md itself).

No context files were created. The review template embeds the methodology; the appendix structure is in the prompt itself; lazily reading the lessons index + spec.md + tasks/index.yaml + the implementation tasks' handoffs gives the review subagent enough context. A static context file would duplicate what the underlying template already requires.

## Concerns and risks

1. **A5 reconciliation is non-trivial.** Three parties have an opinion: the ifm-7-2 documentation step (which may or may not have updated A5); the reviewer's Appendix A verdict; the review-fix step (if it ran and edited spec.md). The ifm-7-review documentation step is the final reconciler. If the parties disagree, the documentation step must adjudicate — and the audit trail depends on a clear decision. The prompt names the reconciliation step explicitly and instructs that disagreement be resolved in favour of the reviewer's final position (the review is later than ifm-7-2 and has more evidence).

2. **The review subagent's context budget.** Reading every implementation task's folder content (task-creation handoffs, prompts, generator-result, evaluator-result, documentation-result, process reflections, manifests) is heavy. The review template's context-loading procedure is comprehensive but produces a large reading footprint. The subagent may need to skim some artefacts (e.g., process reflections) rather than read in full. The prompt doesn't enforce this — the subagent decides how to budget. If context becomes a bottleneck, the appropriate fix is to spawn a sub-research-subagent within the review step (NOT this skill — review subagents already operate in their own context window).

3. **The human-decision step requires live human dialogue.** The orchestrator runs this step in the main conversation thread, not a subagent. The orchestrator must read the review report, populate the human-decision script's placeholders verbatim, and walk the human through three gates. There's no automation here — this is the framework's deliberate human-in-the-loop point. The risk is that the orchestrator skips the human-decision step entirely and routes APPROVE by default; the agent-git-discipline lesson (weight 3) and the review-pipeline.yaml note both flag this as a forbidden shape.

4. **Cross-task scaffold cleanup may produce findings the human approves but review-fix struggles to apply cleanly.** If ifm-7-1's generator left scaffold hits in MassMigrationPage.tsx (a Medium finding under Appendix D), the inline-fix is straightforward (relocate or delete). But if the scaffold is entangled with other code paths (e.g., a helper function used by both the relocated four-action row AND by Apply All), the cleanup may require a small refactor. The template's complexity assessment routes this correctly — small refactor stays inline; larger refactor → task creation.

5. **The Playwright spec's contract-shift refresh discipline is auditable but expensive to fix at review time.** If Appendix C surfaces fallthroughs the human approves for fix, review-fix must refactor each assertion to fixture-setup-and-assert-unconditionally. The setup helpers may already exist (from ifm-7-1's tests); the refactor is mechanical. But the test execution time (the Playwright dispatch is slow on the kitchen-sink budget) makes iteration painful. Mitigation: the review-fix prompt instructs to verify the fixture seeding works against the live test container BEFORE writing the assertion refactor, reducing the risk of an iter-N cycle.

6. **The phase review is the last step before phase-999 (full-spec review).** If ifm-7-review passes (APPROVE or successful REQUEST_CHANGES), the next task is ifm-review-full, which spans all 7 phases. A defective phase-7 review (e.g., one that misses a Critical finding) propagates that defect into the full-spec review's input. The phase review is the right place to catch this — it's the only review with focused Phase-7 attention; the full-spec review is breadth-first across all phases and won't deeply re-examine any single phase.

7. **No lessons prescribed for ifm-7-review itself.** The task's lessons array is empty (per tasks/index.yaml). The review-fix step records any lessons it cites as applied; the documentation step appends them to the task entry. This is the canonical shape for review tasks — they apply lessons via the review step's methodology rather than via prescription.

8. **The follow-up task path for A5 Invalidated.** If the reviewer's Appendix A verdict is Invalidated AND the human approves the cut recommendation, the review-fix step creates a follow-up task (e.g., ifm-7.5-1 for the manually-edit cut) rather than executing the cut inline. This is correct per the template's sub-phase creation guidance — a cut is bigger than a review-fix scope. The risk is that the human or the review-fix step skips the formal task-creation step and inline-cuts instead, leaving the audit trail in disrepair. The prompts name the sub-phase shape explicitly to mitigate.

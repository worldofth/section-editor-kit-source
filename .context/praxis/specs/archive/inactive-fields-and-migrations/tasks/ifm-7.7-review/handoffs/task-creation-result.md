# Task Creation Result: ifm-7.7-review

## Task overview

ifm-7.7-review is the phase review for Phase 7.7 (`Post-closure UI parity and content-type mass-migration gap fixes`). It runs after the three implementation tasks (ifm-7.7-1, ifm-7.7-2, ifm-7.7-3) close and applies the standard four-step review pipeline (review → human-decision → review-fix → documentation). The review uses the three-section spine non-negotiably, with two phase-specific appendices appended AFTER Section 3 to surface the verifications the spine alone does not catch: Appendix A audits ifm-7.7-1's refactor cleanup (SectionHandleSelect removal sweep), Appendix B audits ifm-7.7-2's three-outcome diagnostic decision and the resulting fix scope.

## Template catalogue patterns referenced

The four prompts adapt the canonical review-pipeline templates:

- `review/prompt.md` adapts `templates/review/phase-review.md`. The three-section spine is preserved verbatim with a load-bearing reminder at the top of the prompt. Phase-7.7-specific focus areas (refactor completeness for ifm-7.7-1; diagnostic discipline and outcome verification for ifm-7.7-2; triage discipline for ifm-7.7-3) inform the review without competing with the spine. The two appendices (A: refactor cleanup verdict; B: three-outcome diagnostic audit) follow Section 3 and precede the Recommendation, mirroring the canonical four-appendix pattern from `manual-worktrees-and-parallel-mode-removal` Phase 5 but scaled down to two phase-specific concerns.
- `review/human-decision.md` adapts `templates/review/human-decision.md`. The three-gate structure (code findings / lessons / template catalogue) is preserved; phase-specific framing notes appear inline (appendix findings route into Section 1 for Decision 1, not as separate gates).
- `review/review-fix.md` adapts `templates/review/review-fix.md`. Minimal adaptation — the canonical template's three execution paths (inline / task creation / sub-phase) apply directly. The semantic-drift note at the top reminds the review-fix subagent to read the human-decision handoff for scoping rather than re-asking.
- `documentation/prompt.md` adapts `templates/documentation/review.md`. The review-pipeline documentation flow records review verdict, finding counts, applied lessons, applied templates, and any out-of-scope items carried forward to a future phase.

## Validations rationale

The task validations array is empty `[]` — review tasks do not run mechanical validation gates themselves. The validation evidence comes from the implementation tasks' evaluator handoffs, which the review step reads as part of context loading. The review-fix step runs its own validation post-remediation (per the standard pattern) to confirm the fix didn't regress.

## Prompt design choices

The review prompt is optimised for the three-section spine non-negotiability. The phase-specific focus areas (ifm-7.7-1 refactor; ifm-7.7-2 outcome; ifm-7.7-3 triage) inform the review without subordinating the spine. The two appendices operationalise the phase-specific verifications without competing with Section 1, 2, or 3 — they appear AFTER Section 3 by canonical convention.

No static context files are needed for the review task. The review step's `dynamic: handoffs: all` resolution surfaces every prior handoff in the task tree (the three implementation tasks' generator-result, evaluator-result, documentation-result, plus all task-creation-result handoffs).

The human-decision prompt preserves the three-gate structure with phase-specific framing notes inline. Out-of-scope items surfaced during decision-making are explicitly framed as carve-forward candidates per the Phase 7.5 / 7.6 / 7.7 precedent — three rounds of this pattern have demonstrated that mid-phase scope-creep is best handled by capturing-and-carving rather than silently expanding the current review-fix.

The review-fix prompt's semantic-drift note addresses the known drift between the canonical template (which assumes it does its own scoping) and the actual pipeline (where the human-decision step handles scoping separately). The note instructs the subagent to honour the human-decision handoff's recorded decisions rather than re-asking.

The documentation prompt uses the `review` commit type uniformly per the commit-type selector guidance ("a task that adds tests AND fixes a bug is `fix`, not `test`; a review task that applies lessons AND fixes is `review`, not `fix`").

## Concerns and risks

The review prompt's three-section spine reminder is load-bearing. Phase 7.7's review must not collapse into a code-findings-only report; Decisions 2 and 3 in the human-decision step depend on Section 2 and Section 3 existing. The review-prompt-structural-integrity audit in the create-tasks Step R1 review subagent should verify the spine is preserved.

The two appendices (A and B) may produce findings that route into Section 1 (code findings) rather than standing alone. The human-decision prompt frames this: "appendix findings may route to Section 1 — present them alongside the Section 1 list above." The review prompt and human-decision prompt are aligned on this routing.

The review-fix step's scoping comes from the human-decision handoff (per the semantic-drift note). If the canonical `review-fix.md` template still leads the subagent to ask the human for scoping, the orchestrator must pass the human-decision handoff at dispatch time as an additional dynamic context — the task index's `dynamic: handoffs: from:review` is the canonical declaration, but the orchestrator should ALSO pass the human-decision handoff so the subagent has both. This is the documented compensation pattern until the template is updated.

The diagram-evaluation step in documentation is conditional — only fires if review-fix touched architectural code. The candidate diagrams (`reconciliation-flow.md`, `overall-architecture.md`) are named explicitly in the prompt; the documentation step decides per-diagram whether to flag as `outdated`.

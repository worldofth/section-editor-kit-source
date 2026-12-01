# Task Creation Result — scd-3-review

## Task overview

scd-3-review is Phase 3's review task. It runs after scd-3-1, scd-3-2, and scd-3-3 have all passed, and it audits whether the three sweep tasks combined to retire bare-form slash-command references across the praxis docs/diagrams tree, the four in-scope praxis route SKILL.md files, the seven in-scope discovery route SKILL.md files, and whether the new `deterministic-dispatch-vs-dynamic-execution` lesson is well-formed and registered. It follows the same four-step pipeline pattern as scd-2-review (review → human-decision → review-fix → documentation), with the documentation step advancing `current_phase` from 3 to 999 on APPROVE — Phase 999 houses the spec's remaining tasks scd-review-full and scd-final.

Phase 3 is the last implementation phase of the slash-command-dispatch spec. After this review approves, the spec proceeds to its full-spec review and admin closure.

## Template catalogue patterns referenced

All four pipeline prompts adapt the praxis review templates. The review prompt adapts `templates/review/phase-review.md` by layering two Phase 3-specific appendices (Appendix A — Sweep Verification Grep Audit, Appendix B — Lesson Authoring Verification) after Section 3 and before the final Recommendation. The three-section spine (Code Findings, Lesson Recommendations, Template Catalogue Recommendations) is preserved verbatim per the canonical adaptation pattern scd-1-review and scd-2-review established.

The human-decision prompt adapts `templates/review/human-decision.md` to surface the three decision gates with Phase 3-specific framing. The Closure-Phase Sidebar is omitted — Phase 3 is not a closure phase. The three decision gates (code findings, lessons, template catalogue) survive intact.

The review-fix prompt adapts `templates/review/review-fix.md` to the Phase 3 finding shape: likely findings are sweep escapes, confounder mishandling, or lesson-body issues. Most remediations are expected to be inline; task-creation is flagged as unexpected for Phase 3.

The documentation prompt adapts `templates/documentation/review.md` to advance `current_phase` from 3 to 999 on APPROVE and to set `next_task` to `scd-review-full`. The Assumption Log audit names A3 as the Phase-3-bound row (the spec's args-relay-verbatim assumption for discovery routes).

## Validations rationale

Validations array is empty (`[]`) — Phase 3 deliverables are markdown only. No source code, no test suite, no build pipeline applies. The validation surface is grep-based: the three sweep verification greps (Appendix A) and the lesson authoring verifications (Appendix B) are the structural catches. These run inside the review step (independently of the sweep tasks' own evaluator grep) and again inside the review-fix step if remediation lands.

## Prompt design choices

The review prompt is optimised for **independent verification of the three sweep tasks' aggregate state** plus **structural verification of the new lesson**. The reviewer reads each task's generator and evaluator handoffs but does not trust them — Appendix A's three sweep greps are run independently to confirm the post-sweep state matches the handoffs' claims. Appendix B is the structural check on the new lesson.

The three-section spine is enforced. The phase-specific concerns are layered as appendices, not interleaved with the spine. This matches the canonical adaptation pattern established by scd-1-review and scd-2-review — those two reviews used Appendix A for the behavioural re-test and Appendix B for cross-reference audits; scd-3-review uses Appendix A for the sweep grep audit and Appendix B for lesson authoring verification.

The human-decision prompt notes one specific guard: if the review report's Section 2 recommends re-authoring the `deterministic-dispatch-vs-dynamic-execution` lesson, that is a documentation error — scd-3-2 already authored it. The note keeps the human from accidentally approving a duplicate authoring loop.

The review-fix prompt's flag against task-creation for Phase 3 is preserved from scd-2-review's pattern. Most Phase 3 findings are inline-fixable; if review-fix finds itself in a task-creation path, the human-decision step's scoping is probably wrong and the orchestrator should re-route.

The documentation prompt's Step 4a names A3 specifically as the Phase-3-bound assumption row. The other rows (A1, A2, A4, A5) were Phase-1- or Phase-2-bound and should remain at whatever state those phases set them to.

## Concerns and risks

The primary risk is cross-task aggregation correctness. The review must read three generator handoffs (one per Phase 3 implementation task) and aggregate their per-task confounder resolutions into a phase-level view. If a confounder was resolved differently across tasks (e.g., scd-3-1 rewrites a `/review` reference to `/praxis review-spec`, but scd-3-2 rewrites a similar reference to `/praxis review-progress`), the review must catch the inconsistency. The prompt names this dimension explicitly in the Analysis Dimensions section.

A secondary risk is Appendix A grep brittleness. The three sweep greps have different patterns — scd-3-1 and scd-3-2 use backtick-anchored greps, scd-3-3 uses a discriminator-aware grep. The review prompt names each grep verbatim so the reviewer runs them as written rather than improvising. If the reviewer improvises a "broader" grep that catches out-of-scope references (paths, prose mentions), the false positives flood the findings. The prompt's "documented out-of-scope category" framing handles this — out-of-scope hits are observation-only.

A tertiary risk is the lesson body fidelity check. Appendix B confirms the five sections are present, but the qualitative check (does the body faithfully convey the spec source's framing?) requires the reviewer to re-read the spec's Lesson Recommendations section and compare. A surface-level "yes the sections exist" pass without the qualitative check would miss a body that has the right sections but the wrong content. The prompt names this explicitly in step 2 of Appendix B and in the Analysis Dimensions section ("Lesson authoring quality").

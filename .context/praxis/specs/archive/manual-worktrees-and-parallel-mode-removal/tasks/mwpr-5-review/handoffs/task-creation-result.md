# Task Creation Result — mwpr-5-review

## Task overview

`mwpr-5-review` is the Phase 5 review task — the closing task of Phase 5 and the last phase-specific review before the spec advances to the phase-999 tasks (`mwpr-review-full` and `mwpr-final`). It reviews `mwpr-5-1`'s deliverable: the removal of the "Parallel Worktree Execution Notes" section from `/home/tom/.claude/projects/-data-projects-wp-component-editor/memory/MEMORY.md` and the discovery-then-classify audit of the memory directory's detail files.

Phase 5 has a structurally distinctive review surface: the deliverable lives OUTSIDE the project repo and is NOT git-tracked. The reviewer's independent re-classification of detail files is load-bearing because git is not available as a backstop — a misclassification by the generator that the reviewer fails to catch becomes unrecoverable if the affected file is deleted. This asymmetry shapes the review prompt's emphasis on the Detail-File Classification Audit appendix.

The task depends on `mwpr-5-1` and is the predecessor for `mwpr-review-full` (phase 999), which depends on all five phase reviews having passed. A BLOCK verdict on `mwpr-5-review` would prevent the spec from advancing — the demolition arc cannot be considered complete until the memory-tree cleanup is verified clean by an independent reviewer.

## Template catalogue patterns referenced

The review prompt adapts `.context/praxis/templates/review/phase-review.md`. The plan prescribed `review/phase-review.md` (single-phase review, narrow surface). The adaptation preserves the three-section spine (Section 1: Code Findings, Section 2: Lesson Recommendations, Section 3: Template Catalogue Recommendations) verbatim — this is the template's non-negotiable contract — and layers Phase 5-specific verification surfaces as appendices AFTER Section 3 and BEFORE the Recommendation. The appendix pattern is the canonical Phase 4 worked example carried forward to Phase 5.

Four appendix surfaces:

1. **Memory-Tree Cleanup Verdict** — re-runs the cross-grep sanity gate (`rg -i 'parallel.worktree|parallel mode'` over the memory tree) independent of the generator's claim, and verifies MEMORY.md's H2 spine is intact. Cites the exact grep result. Closes acceptance criterion #12.

2. **Detail-File Classification Audit** — independently re-classifies every `.md` file in the memory directory using the three-bucket framework (`parallel-worktree-exclusive` / `unrelated` / `mixed`), compares against the generator's classifications, and flags any disagreement by severity:
   - Generator `unrelated` but reviewer `parallel-worktree-exclusive` → High (missed deletion)
   - Generator `parallel-worktree-exclusive` but reviewer `unrelated` → **Critical (over-deletion; unrecoverable)**
   - Generator `mixed` but reviewer different → Medium (incorrect scope)

   The Critical-severity flag for over-deletion reflects the unrecoverability of the underlying action — once a not-git-tracked file is deleted, recovering it requires reconstruction from memory or from cross-references in surviving spec files. The asymmetric severity (Critical for over-deletion, High for missed deletion) mirrors the asymmetric blast radius. The borderline case `feedback_sequential_only.md` is explicitly flagged: its correct classification is `unrelated` because the sequential-preference framing is forward-meaningful; over-deletion is the failure mode this appendix exists to catch.

3. **Spec-Level Acceptance Closure** — verifies acceptance criterion #12 is met, confirms acceptance criterion #13 (`wt-discovery` worktree continues to function) via `git worktree list`, and runs a cross-spec residue check to catch any stray parallel-mode references outside the demolition's intended surface.

4. **Not-Git-Tracked Audit Trail Verification** — confirms the progress session faithfully records the not-git-tracked split (in-repo / in user auto-memory tree), confirms the Memory Files Audit table is copied verbatim into the session, and confirms the commit message body explicitly states the memory-tree-not-git-tracked nature. The audit trail is the canonical record for git-invisible work; any missing element is a Medium finding.

The human-decision prompt adapts `.context/praxis/templates/review/human-decision.md` with no phase-specific changes — the three-gate structure handles Phase 5's findings without modification. The prompt does note that Phase 5-Specific Analyses findings should be sorted into the appropriate severity bucket alongside Section 1's findings when presented to the human; this is a small adaptation that prevents the appendix findings from being orphaned in a parallel decision flow.

The review-fix prompt adapts `.context/praxis/templates/review/review-fix.md`. The standard template's semantic-drift note (template assumes it handles scoping; human-decision step handles scoping separately) is acknowledged — the human-decision handoff is passed to review-fix as additional dynamic context at dispatch time so the subagent honours recorded decisions. The prompt includes a Phase 5-specific worked example: over-deletion recovery for `feedback_sequential_only.md`, capturing the reconstruction discipline (read the spec/project-plan for surviving references; Write the reconstructed file; re-add the index line; re-run the cross-grep). The worked example is documented for the rare case where the human chooses REQUEST_CHANGES on a Critical finding instead of BLOCK; the natural response to over-deletion is BLOCK, so the worked example is operational guidance rather than the default path.

The documentation prompt adapts `.context/praxis/templates/documentation/review.md` (NOT `standard.md` or `deviation.md`). Review tasks have a different shape — the inputs are review/human-decision/review-fix handoffs, not a generator/evaluator pair. The documentation step is the single writer of the review task's status to `tasks/index.yaml` and the progress session to `progress/index.yaml`. The Phase 5 documentation prompt has one phase-specific addition: the documentation result must surface the Phase 5-Specific Analyses verdict summary (four appendix verdicts) so downstream readers can see the load-bearing verifications at a glance, without re-reading the full review report. This is captured in the prompt's Output Format addendum.

Since `mwpr-5-review` is the last phase review before the spec's phase-999 tasks, the documentation prompt's `next_task` recomputation guidance explicitly names the expected target (`mwpr-review-full`) rather than describing the priority order abstractly. This is a small concession to clarity given the spec's known end-state.

## Validations rationale

The task's `validations` array is `[]`. Review tasks do not run mechanical checks at the task level — the review prompt internally runs the validation commands (`npm run type-check`, `npm run lint`, `npm run test`, `npm run build`) and records results in the Validation Results table of the review report. This is the standard pattern for review tasks; the framework distinguishes between "the task's evaluator runs mechanical checks" (standard tasks) and "the review step runs mechanical checks as part of its review methodology" (review tasks). Phase 5 changes do not touch source code, so all four validations should pass — but per `test-failures-never-out-of-scope`, any pre-existing failure surfaces as a Medium finding.

## Prompt design choices

The review prompt is optimised for **independent verification of not-git-tracked deliverables**. Three observations drove the design:

1. **The three-section spine is non-negotiable.** The base template flags spine-violation as a structural failure that must be redone. Phase 5's narrow surface might tempt a flatter "findings + verdict" structure, but the spine catches the systemic patterns the spec's earlier reviews have surfaced (lesson recommendations, template catalogue evolution) — capturing them in Sections 2 and 3 keeps the audit trail consistent across all phase reviews. The appendix pattern preserves the spine while exposing the phase-specific verifications.

2. **Independent re-classification is the load-bearing check.** The user's auto-memory tree is not git-tracked. The reviewer's three-bucket re-classification is the final defence against an over-deletion that destroyed forward-meaningful user-preference guidance. The Critical-severity flag for over-deletion reflects the unrecoverability of the underlying action — distinguishing this from missed deletion (High) which is structurally recoverable (the file can be deleted in a follow-up edit). The borderline-case flag for `feedback_sequential_only.md` is explicit because the file is the canonical worked example of forward-meaningful sequential-preference guidance framed against the rejected parallel-mode alternative.

3. **Audit trail verification is first-class.** Since the deliverable is git-invisible, the progress session is the canonical record. The appendix's fourth surface (Not-Git-Tracked Audit Trail Verification) confirms the progress session faithfully records the not-git-tracked split, the Memory Files Audit is preserved in the session prose, and the commit message body explicitly states the git-invisible nature. Missing audit-trail elements are Medium findings — the audit trail is what makes the work auditable in the absence of git.

The human-decision prompt is optimised for **scope-clarity across the three decision points**. Phase 5-Specific Analyses findings sort into the appropriate Section 1 severity bucket so they reach the human in a single decision flow rather than as parallel orphan findings. This prevents the failure mode where the human approves Decision 1 without seeing appendix findings because they were segregated.

The review-fix prompt is optimised for **honouring the human-decision handoff scope** and provides a worked example for the rare over-deletion-recovery path. The semantic-drift note acknowledges the template's historical assumption (review-fix scopes its own work) and instructs the subagent to honour the recorded human-decision scope instead.

The documentation prompt is optimised for **completing the audit trail and surfacing the load-bearing verifications**. The Phase 5-Specific Analyses verdict summary in the documentation result handoff lets downstream readers (full-spec review, retrospective documentation) parse Phase 5's outcome structurally without re-reading the full review report. The phase-advancement guidance (`next_task: mwpr-review-full`) is named concretely because the spec's end-state is known.

## Concerns and risks

Three concerns worth flagging:

**Generator over-deletion of `feedback_sequential_only.md` or similar.** The file references parallel mode but frames it as the rejected alternative — under the discovery-checklist's borderline rule, it classifies as unrelated. If the generator misclassifies it as parallel-worktree-exclusive (over-application of literal pattern-matching), the over-deletion would destroy user-preference guidance unrecoverable. The reviewer's S5-equivalent (the Detail-File Classification Audit appendix) is the backstop, with explicit Critical-severity flagging for over-deletion. The risk is reviewer-leniency: if the reviewer accepts the generator's classification without independent re-classification, the Critical finding is missed. The prompt's emphasis on independent verification and the explicit borderline-case worked example are the primary defences.

**Cross-spec residue.** The Spec-Level Acceptance Closure appendix runs a cross-grep over `.frameworks/`, `.context/praxis/lessons/`, and the memory tree. Hits inside `.context/praxis/specs/<this-spec>/` are audit-trail and acceptable. Hits outside are Live and indicate the demolition arc is incomplete. The risk is missed residue: the grep over `.frameworks/` and the lessons tree should already be clean post-Phase 4, but if a residual reference survived (e.g., in an audit category file other than `lessons-compliance.md:31`), this appendix surfaces it.

**Validation regression.** Phase 5 changes do not touch source code, but the validation commands run as part of the review prompt. If a pre-existing failure surfaces (e.g., a flaky test, an out-of-date snapshot), per `test-failures-never-out-of-scope` it is in-scope for the review-fix step. The risk is failure-passthrough: a "pre-existing" failure being noted but not fixed contradicts the project's explicit rule. The prompt is clear that any validation failure is a Medium finding requiring remediation; the review-fix prompt is explicit that all validation failures get fixed.

The task is in good shape for execution. The three-section spine is preserved, the four appendix surfaces operationalise the Phase 5-specific verifications, the unrecoverability concern is explicit at both the review and human-decision steps, and the documentation step's verdict summary closes the audit trail for downstream readers.

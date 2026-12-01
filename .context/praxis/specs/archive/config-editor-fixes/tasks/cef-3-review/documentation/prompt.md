# Documentation: cef-3-review — Phase 3 audit findings

You are the documentation step for cef-3-review. Follow [.claude/templates/documentation/review.md](.claude/templates/documentation/review.md) as your base. Phase-3-specific notes are below — read them before executing the standard flow.

## Phase-3 specific notes

**Inputs are not a generator/evaluator pair.** Read the review handoff (`handoffs/review-result.md`), the human-decision handoff (`handoffs/human-decision-result.md`), and the review-fix handoff (`handoffs/review-fix-result.md`) if it ran. These three together define what happened; do not paraphrase them into a lossy summary.

**Session type.** Use `type: review-fix` in the progress-index entry when review-fix ran (REQUEST_CHANGES path). Use `type: review` for clean APPROVE outcomes and for BLOCK outcomes. This matches the pattern from cef-1-review (session-003) and cef-2-review (session-005).

**Session number.** The progress-index currently has `last_session: 6`. cef-3-1 writes session-007 first; your session is `session-008.md`. Write the `.md` file first, then Edit `progress/index.yaml` — the two-step pattern in [.claude/templates/documentation/review.md](.claude/templates/documentation/review.md) Step 3.

**Session content — Phase-3 specifics.** The standard review.md template prescribes sections for Review findings, Human decisions, Remediation applied, Deferrals, Follow-on tasks, Lessons applied, and Validation. Populate them faithfully, but note these phase-specific shapes:

- Review findings: findings from cef-3-review are about findings.md quality, not code — reflect that in the framing. Reference specific entries in findings.md by severity ID (M1, L2) when describing what the review called out.
- Human decisions: quote the three-gate verdicts verbatim. Include the post-approval workflow note — on APPROVE, the human must manually run `/create-tasks` against findings.md before Phase 4 can start. State this as a clear next-action in the session.
- Remediation applied: if review-fix ran, document what was edited in findings.md (re-categorisations, grouping fixes, citation rewrites) and any lesson/template changes. If review-fix did not run (APPROVE path), this section is a single sentence stating no remediation was needed.
- Validation: "Not applicable — phase produced a document, not code." This mirrors the review report.
- Deferrals: if findings.md now contains items deferred to Phase 4 via `/create-tasks` rather than fixed inline, list them here as a pointer to findings.md's Data Loss and Shape Drift sections.

**Task status intent.** The orchestrator passes `task_status_intent`. Apply it:

- `APPROVE` → `status: passed`, `failure_count` unchanged, `last_failure_reason` cleared.
- `REQUEST_CHANGES` with successful review-fix → `status: passed`.
- `REQUEST_CHANGES` with unresolved findings → `status: failed`, increment `failure_count`, write `last_failure_reason` (e.g., "review-fix iteration 3 left M2 and M3 unresolved").
- `BLOCK` → `status: failed`, increment `failure_count`, write `last_failure_reason` citing the critical finding (e.g., "scope violation: cef-3-1 committed ConfigTransformer.php edit during no-fix audit").

**Next task computation and phase advancement.** On a passing cef-3-review:

- Advance `current_phase` at the top of `tasks/index.yaml` from `3` to `4`.
- Compute `next_task`: the first pending task with all dependencies satisfied. That is `cef-4-1` per the current index — but `cef-4-1` has no `folder` field yet because Phase 4 is planned via `/create-tasks` against findings.md as a manual post-approval step. Write `cef-4-1` to `next_task` anyway; the work-next flow will detect the empty folder and route the human through `/create-next-task` (or the equivalent) before execution.

On a failing cef-3-review (BLOCK or unresolved REQUEST_CHANGES):

- Do not advance `current_phase`.
- Recompute `next_task` using the priority order: retry candidates first (`cef-3-review` itself if `failure_count < 3`, or `cef-3-1` if the failure flipped it to failed), then next pending. If cef-3-1 was flipped to failed due to a scope violation surfaced by the review, `next_task` is `cef-3-1`.

**No diagram updates expected.** The phase's `diagrams` array is empty for both cef-3-1 and cef-3-review; the audit does not modify architectural code. Skip Step 5 (Evaluate Diagrams) of the review.md template.

**Commit message.** Per [.claude/templates/documentation/review.md](.claude/templates/documentation/review.md) Step 6:

- APPROVE clean: `[cef-3-review]: chore - Mark Phase 3 review passed (clean), record session-008`
- APPROVE with review-fix landed: `[cef-3-review]: chore - Mark Phase 3 review passed, record session-008` — body notes the remediation that review-fix applied to findings.md (or lessons/templates if applicable).
- BLOCK: `[cef-3-review]: chore - Mark Phase 3 review failed (blocked), record session-008` — body cites the blocking finding.
- Unresolved REQUEST_CHANGES: `[cef-3-review]: chore - Mark Phase 3 review failed (unresolved), record session-008` — body lists the unresolved finding IDs.

Keep the first line under 72 characters; use your actual model name in the Co-Authored-By line.

**Re-review recommendation.** Per the standard template, recommend a re-review in the handoff's "re-review recommended" field if review-fix applied non-trivial remediation. For Phase 3, "non-trivial" includes any change to findings.md content (re-categorisation, citation rewrites). Lesson-only or template-only changes do not warrant a re-review.

## Output format

Return the documentation-result handoff per [.claude/templates/handoff/documentation-result.md](.claude/templates/handoff/documentation-result.md). Include the session file path, final task status, top-level index fields updated (`current_phase`, `next_task`), the commit message, any follow-on tasks carried forward, and the re-review recommendation.

Write the process reflection to `handoffs/process-reflection-documentation.md` using [.claude/templates/handoff/process-reflection.md](.claude/templates/handoff/process-reflection.md). Focus on friction reading the three prior handoffs, editing the progress index and tasks index, and writing the session file.

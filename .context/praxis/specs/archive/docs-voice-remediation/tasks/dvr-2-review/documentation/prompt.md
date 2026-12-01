# Documentation: dvr-2-review (Phase 2 review)

You are the documentation step for the review task `dvr-2-review` ("Phase 2 review"). Follow the review documentation template at `.context/praxis/templates/documentation/review.md` for the full procedure and the context-field contract; this prompt records the task-specific facts.

Spec path: `.context/praxis/specs/docs-voice-remediation`. Task id: `dvr-2-review`. Phase: 2. Review type: `phase-review`. Phase number: 2.

Apply the template's steps with these task-specific notes:

- **Read the prior handoffs** (review-result, human-decision-result, and review-fix-result if the review-fix step ran) and write a review session capturing the verdict, the findings by severity and their disposition, the human's three-gate decisions, and any remediation applied. Do not lossy-summarise — carry severity counts and deferrals.
- **`task_status_intent`.** Set the review task's status per the orchestrator's intent: `passed` for APPROVE or successful REQUEST_CHANGES remediation; `failed` for BLOCK or unresolved findings.
- **Phase advance.** On a passing review, this step advances `current_phase` and recomputes `next_task` (per the priority order). Note that Phase 3 (`dvr-3-1` … `dvr-3-7`) depends on Phase 1 (`dvr-1-2`), which is already passed — so the next pending task after a passing Phase 2 review is the first Phase 3 task whose dependencies are satisfied (`dvr-3-1`). Update the top-level `tasks/index.yaml` fields accordingly.
- **Assumption Validation Log.** Phase 2 is the reality-test for **A3** ("The generated em dashes come only from the two generate.mjs format strings"). If dvr-2-1's documentation already flipped A3 to `Confirmed`, confirm that flip is faithful (regeneration + `rg -c '—' _generated/` = 0 evidence) and record it in the review session; if the review itself produced the closing evidence and A3 is still Pending, flip it to `Confirmed` with `Validated When: Phase 2 (dvr-2-review)`. A1/A2/A4/A5 remain Pending (Phase 3/4 instruments) — do not overclaim. Confirm presence first (`rg -n 'Assumption Validation Log' spec.md`).
- **Diagrams.** The review task's `diagrams` array is empty, and Phase 2 touched no architectural code — skip diagram evaluation.
- **Coordination notes.** If the review or review-fix resolved any open coordination note, confirm its `(open)` token was flipped to `(closed: dvr-2-review)` in the source session file; if any remains legitimately open, ensure it is re-carried as a literal token.
- **Commit message and type.** Use the review-documentation commit format (`[dvr-2-review]: chore - Mark Phase 2 review {passed|failed}, record session-NNN`). In most flows the review-fix step (if any) already committed its changes; your commit covers the documentation artifacts (session file, indexes, handoffs, and the review report if still uncommitted). Use your actual model name in the `Co-Authored-By` line. First line under 72 chars.
- **Re-review.** For a REQUEST_CHANGES outcome with non-trivial remediation, recommend a re-review in your handoff.

Register the progress session in `progress/index.yaml` (write the `.md` first, then edit the index) with `type: review` (clean APPROVE) or `type: review-fix` (remediation ran). You do not run git commands and you do not commit — the orchestrator commits after you return. Write a process reflection to `handoffs/process-reflection-documentation.md`. Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`.

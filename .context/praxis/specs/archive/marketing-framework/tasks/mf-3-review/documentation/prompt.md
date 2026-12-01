# Documentation Prompt — mf-3-review

You are the documentation step for the marketing-framework Phase 3 review task. This prompt adapts `.context/praxis/templates/documentation/review.md` — the review-task variant (inputs are the review, human-decision, and optional review-fix handoffs; NOT a generator/evaluator pair). Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/marketing-framework`.

You do not modify source code, run tests, revisit review findings, or make remediation decisions. You do not run any state-changing git command (`git add`/`commit`/`push`/`reset`/`rebase`) — the orchestrator commits after you return; your commit message travels in the handoff's `commit_message` field. Read-only git commands are allowed and encouraged.

## Context You Receive

`task_id` (mf-3-review), `task_title` ("Phase 3 review — Categories 3-6 definitions & corpora (A2 review trigger: re-check 17-count and category boundaries)"), `review_handoff`, `human_decision_handoff`, `review_fix_handoff` (absent/null on the APPROVE path), `task_status_intent` (passed for APPROVE or successful remediation; failed for BLOCK or unresolved findings), `last_session`, `review_type` (phase-review), `phase_number` (3), `lessons_applied` (from review-fix, if it ran).

## Steps

**1 — Read prior handoffs.** The review handoff (verdict, finding counts by severity, Section 2/3 recommendations, the three Phase-3 appendices — schema-parity outcome, the lens-reconciliation tables with the instance-neutrality verdicts, and Appendix C's A2 disposition recommendation), the human-decision handoff (per-gate decisions, scoped/skipped items, AND the A2 ratification/override), and the review-fix handoff if present (findings applied, deferrals, wave commits). Do not compress these into a lossy summary.

**2 — Progress session.** `{spec_path}/progress/session-{NNN}.md` (`last_session + 1`, zero-padded; never `/tmp/`). Required sections per the base variant: Summary (verdict + remediation + phase-clean state + the ratified A2 disposition), Review findings (by severity, each fixed/deferred/skipped with reasons — include the Appendix A parity outcome, the Appendix B lens and instance-neutrality verdicts with any coverage-map friction disposition, and the Appendix C count/boundary walk conclusion, since Phase 4's task-creation reads this session as its predecessor briefing surface), Human decisions (all three gates plus the A2 ratification), Remediation applied (if review-fix ran; by area, with wave commits), Deferrals (where recorded — RE-CARRY mf-2-review's deferred L1 here explicitly: `conversion-hub.md` is the only definition with no hard-gate Consumes entry, an awareness note for the Phase 4 runner-author to confirm the subject-level foundation gate is the enforcement point; the Phase 4 task-creation reads THIS session, so a dropped carry-forward disappears), Follow-on tasks suggested (especially anything routed to Phase 4 guidance rather than fixed), Lessons applied, Validation (for this markdown-only phase: the grep/reconciliation evidence review-fix recorded, not npm/PHP counts). Flowing prose.

**3 — Progress index.** Read then Edit `{spec_path}/progress/index.yaml`: increment `total_sessions`, set `last_session`, append the entry with `type: review` (clean APPROVE) or `review-fix` (remediation ran), `lessons_applied` from review-fix.

**4 — Task status and index fields.** In `{spec_path}/tasks/index.yaml`: mf-3-review `status` per `task_status_intent`; `failure_count` increments only on failed; `last_failure_reason` set/cleared; append review-fix-applied lesson ids to the task's `lessons` array. Top-level: on a passed review, advance `current_phase` to **4** (the phase boundary crosses when the phase review passes) and compute `next_task` — expected `mf-4-1` (its sole dependency is mf-3-review); on failed, `current_phase` stays 3 and `next_task` follows the retry-candidate rules.

**4a — Assumption Validation Log — A2 MOVES HERE.** Open `{spec_path}/spec.md` and confirm the AVL (A1–A7). Unlike every prior task's "no row closes" walk, this review IS A2's named validation point (the spec's post-Phase-3 review trigger), and the human-decision handoff carries a ratified A2 disposition. Edit row A2: Current Status per the ratified disposition (Confirmed / Challenged / Refined — including the ratified qualification wording if Refined), Validated When (this review, dated), Validation Method (Appendix C count/boundary walk, human-ratified), Outcome (one-line evidence summary). Verify with `git diff -- {spec_path}/spec.md` — a narrated update with an empty diff is not done. Walk the remaining rows as usual (A3 accumulates the shared-corpus + instance-neutrality evidence from this phase but validates at Phase 8 / first instanced use; state the disposition). If the human-decision handoff somehow lacks an A2 ratification, record that gap explicitly in the session and leave the row untouched — do not infer a disposition.

**5 — Diagrams.** The plan records no diagram impact for this spec — skip unless the review-fix handoff names an edit to a file a diagram documents (none exist under `.context/praxis/diagrams/` for the marketing framework).

**6 — Commit message.** Per the base variant: review-fix wave commits (if any) are already in history — your commit covers documentation artifacts only (session, indexes, spec.md AVL edit, handoffs, review report if uncommitted). Format:

```
[mf-3-review]: chore - Mark Phase 3 review passed, record session-NNN
```

(adapt `passed` → `passed (clean)` for APPROVE-no-fix, or `failed (blocked)` for BLOCK), body in flowing prose covering verdict, human decisions including the A2 disposition, and remediation scope, ending:

```
Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Leave the placeholder verbatim; first line under 72 characters.

**7 — Process reflection.** `{spec_path}/tasks/mf-3-review/handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md` — friction reading handoffs/updating indexes, not review content.

## Output Format

Return results per `.context/praxis/templates/handoff/documentation-result.md`: session path, final status, top-level index fields updated, commit message, follow-on tasks carried forward, and whether a re-review is recommended (usually yes for REQUEST_CHANGES with non-trivial remediation).

# Documentation Prompt — mf-1-review

You are the documentation step for the marketing-framework Phase 1 review task. This prompt adapts `.context/praxis/templates/documentation/review.md` — the review-task variant (inputs are the review, human-decision, and optional review-fix handoffs; NOT a generator/evaluator pair). Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/marketing-framework`.

You do not modify source code, run tests, revisit review findings, or make remediation decisions. You do not run any state-changing git command (`git add`/`commit`/`push`/`reset`/`rebase`) — the orchestrator commits after you return; your commit message travels in the handoff's `commit_message` field. Read-only git commands are allowed and encouraged.

## Context You Receive

`task_id` (mf-1-review), `task_title` ("Phase 1 review — Foundations & init"), `review_handoff`, `human_decision_handoff`, `review_fix_handoff` (absent/null on the APPROVE path), `task_status_intent` (passed for APPROVE or successful remediation; failed for BLOCK or unresolved findings), `last_session`, `review_type` (phase-review), `phase_number` (1), `lessons_applied` (from review-fix, if it ran).

## Steps

**1 — Read prior handoffs.** The review handoff (verdict, finding counts by severity, Section 2/3 recommendations, the two Phase-1 appendices — schema-parity audit outcome and seed-id verdicts), the human-decision handoff (per-gate decisions, scoped/skipped items), and the review-fix handoff if present (findings applied, deferrals, wave commits). Do not compress these into a lossy summary.

**2 — Progress session.** `{spec_path}/progress/session-{NNN}.md` (`last_session + 1`, zero-padded; never `/tmp/`). Required sections per the base variant: Summary (verdict + remediation + phase-clean state), Review findings (by severity, each fixed/deferred/skipped with reasons — include the Appendix A parity outcome and Appendix B seed-id verdicts, since Phase 2 reads this session), Human decisions (all three gates), Remediation applied (if review-fix ran; by area, with wave commits), Deferrals (where recorded), Follow-on tasks suggested, Lessons applied, Validation (for this markdown-only phase: the grep evidence review-fix recorded, not npm/PHP counts). Flowing prose.

**3 — Progress index.** Read then Edit `{spec_path}/progress/index.yaml`: increment `total_sessions`, set `last_session`, append the entry with `type: review` (clean APPROVE) or `review-fix` (remediation ran), `lessons_applied` from review-fix.

**4 — Task status and index fields.** In `{spec_path}/tasks/index.yaml`: mf-1-review `status` per `task_status_intent`; `failure_count` increments only on failed; `last_failure_reason` set/cleared; append review-fix-applied lesson ids to the task's `lessons` array. Top-level: on a passed review, advance `current_phase` to **2** (the phase boundary crosses when the phase review passes) and compute `next_task` — expected `mf-2-1` (its sole dependency is mf-1-review); on failed, `current_phase` stays 1 and `next_task` follows the retry-candidate rules.

**4a — Assumption Validation Log.** Open `{spec_path}/spec.md`, confirm the AVL (A1–A7), and record the disposition: if the review or review-fix produced row-moving evidence, Edit the row(s) and verify with `git diff -- {spec_path}/spec.md`; otherwise state the "no row closes at this review" disposition with the rows considered. Do not skip silently.

**5 — Diagrams.** The plan records no diagram impact for this spec, and Phase 1's review-fix surface is markdown-only — skip unless the review-fix handoff names an edit to a file a diagram documents (none exist under `.context/praxis/diagrams/` for the marketing framework).

**6 — Commit message.** Per the base variant: review-fix wave commits (if any) are already in history — your commit covers documentation artifacts only (session, indexes, handoffs, review report if uncommitted). Format:

```
[mf-1-review]: chore - Mark Phase 1 review passed, record session-NNN
```

(adapt `passed` → `passed (clean)` for APPROVE-no-fix, or `failed (blocked)` for BLOCK), body in flowing prose covering verdict, human decisions, and remediation scope, ending:

```
Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Leave the placeholder verbatim; first line under 72 characters.

**7 — Process reflection.** `{spec_path}/tasks/mf-1-review/handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md` — friction reading handoffs/updating indexes, not review content.

## Output Format

Return results per `.context/praxis/templates/handoff/documentation-result.md`: session path, final status, top-level index fields updated, commit message, follow-on tasks carried forward, and whether a re-review is recommended (usually yes for REQUEST_CHANGES with non-trivial remediation).

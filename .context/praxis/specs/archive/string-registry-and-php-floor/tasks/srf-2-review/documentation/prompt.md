# Documentation: srf-2-review — Phase 2 (i18n safety-net + getter scaffolding)

You are the documentation step for the review task `srf-2-review`. Follow `.context/praxis/templates/documentation/review.md` in full — it is the review-task variant, whose context contract (`review_handoff`, `human_decision_handoff`, `review_fix_handoff`, `task_status_intent`) matches this pipeline. Do NOT use `standard.md` or `deviation.md`. This prompt notes only the task-specific specifics.

Spec path: `.context/praxis/specs/string-registry-and-php-floor`. You do not modify source, run tests, revisit findings, or run any state-changing git command — the orchestrator commits after you return. `cat`/`sed`/`rg` do not satisfy the Read-before-Edit precondition; Read each file before editing it.

## Step specifics

- **Read prior handoffs**: the review handoff (`handoffs/review-result.md` / `reviews/phase-2-review.md`), the human-decision handoff, and the review-fix handoff if that step ran. Capture the verdict, finding counts by severity, the human's decisions, any remediation applied, and the `.pot` Baseline Verification appendix result — do not lossily paraphrase.
- **Progress session**: write `progress/session-{NNN}.md` (next = `last_session + 1`), then register it in `progress/index.yaml`. Use `type: review` for a clean APPROVE with no remediation, or `type: review-fix` if review-fix ran. Populate the review-session sections (Summary, Review findings, Human decisions, Remediation applied, Deferrals, Validation).
- **Coordination-note sweep**: run `rg 'COORDINATION-NOTE \(open\)'` across the spec's progress sessions. If srf-2-2 opened one for an audit warning and the review dispositioned it, flip the token to `(closed: srf-2-review)` in place (origin tag + body preserved verbatim); if it remains genuinely open (owned by a later reshape phase), re-carry it faithfully per the review.md / deviation.md carry-forward discipline.
- **Task status + index fields**: set `srf-2-review` status from `task_status_intent` (`passed` for APPROVE or successful remediation; `failed` for BLOCK or unresolved findings). This is the phase boundary: on a pass, advance `current_phase` to 2 (if not already) and recompute `next_task` — the next pending task whose dependencies are satisfied is `srf-3-1` (Phase 3's DocsLinks conversion, which depends on `srf-2-review`), so set `next_task: srf-3-1`. Append any lessons the review-fix step cited to the relevant task's `lessons` array.
- **Diagrams**: the task's `diagrams` array is empty and Phase 2 changed no architectural code — skip Step 5.
- **Commit message**: use the review-task chore form, e.g. `[srf-2-review]: chore - Mark Phase 2 review passed, record session-NNN` (adapt to `passed (clean)` for a no-review-fix APPROVE, or `failed (blocked)` for BLOCK). Keep the first line under 72 characters. Most review-fix waves (if any) will already be committed, so your commit covers the review report, session, and index updates.

## Output

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md` (session path, final status, index fields updated, commit message, whether a re-review is recommended), and write a process reflection to `handoffs/process-reflection-documentation.md`.

# Documentation — rsh-1-review: Phase 1 (Authorization hardening)

You are the documentation step of a **review task**. The review step produced a report, the human-decision step recorded the human's decisions, and (if REQUEST_CHANGES) the review-fix step applied remediation. Follow `.context/praxis/templates/documentation/review.md` for the full procedure. You do NOT modify source code, run tests, revisit findings, or run any state-changing git command — the orchestrator owns commits.

## Context you receive

`spec_path` = `.context/praxis/specs/rest-security-hardening`; `task_id` = `rsh-1-review`; `review_type` = `phase-review`; `phase_number` = `1`; plus the review handoff, human-decision handoff, review-fix handoff (if that step ran), `task_status_intent`, and last session number.

## Steps

1. **Read the prior handoffs** — the review report's verdict and finding counts, the human's decisions across the three gates, and (if present) what review-fix actually applied. Do not lossily paraphrase; capture the concrete decisions and the Authorization Surface Audit outcome (exactly three writes raised, four untouched, both halves tested).

2. **Progress session** — write `{spec_path}/progress/session-{NNN}.md` (last_session + 1, zero-padded) with the review-session sections from the template: Summary (verdict, whether remediation ran, whether Phase 1 is now clean), Review findings (by severity, each fixed/deferred/skipped), Human decisions, Remediation applied (if any), Deferrals, Follow-on tasks, Lessons applied, Validation (final `make test` counts across both suites). Flowing prose.

3. **Progress index** — write the `.md` first, then Edit `{spec_path}/progress/index.yaml`: increment `total_sessions`, update `last_session`, append the entry with `type: review` (clean APPROVE) or `type: review-fix` (remediation ran).

4. **Task status + index fields** — Edit `{spec_path}/tasks/index.yaml`: set `rsh-1-review` `status` per `task_status_intent` (APPROVE or successful REQUEST_CHANGES → `passed`; BLOCK or unresolved → `failed`, increment `failure_count`, write `last_failure_reason`). This review passing is the phase boundary: advance top-level `current_phase` to `1` if not already, and recompute `next_task` by the priority order — with Phase 1 complete, the next pending task whose dependencies are satisfied is `rsh-2-1` (depends on rsh-1-1, now passed) or `rsh-3-1` / `rsh-4-1` per phase-then-position ordering; write the correct selection or `null`.

5. **Assumption Validation Log audit** — if the review confirmed A4 (three writes raised, no legitimate caller broken) and/or A5 (server-only) and the rows in `spec.md` are not yet updated (e.g. rsh-1-1's documentation did not land them), update them here. After any narrated row update, run `git diff -- {spec_path}/spec.md`, confirm non-empty hunks, and quote the changed rows in your handoff.

6. **Diagrams** — the task's `diagrams` array is empty; skip unless review-fix touched architectural code (it will not for a capability change).

7. **Commit message** — most review-fix changes (if any) are already committed as wave commits before you run, so your commit covers the review report + session + index updates. Use `[rsh-1-review]: chore - Mark Phase 1 review {passed|passed (clean)|failed (blocked)}, record session-NNN`. Use your actual model name in the Co-Authored-By line; first line under 72 chars.

8. **Process reflection** — write `handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md` (friction reading the handoffs / updating indexes, not review content).

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`, noting whether a re-review is recommended (usually yes for non-trivial REQUEST_CHANGES remediation).

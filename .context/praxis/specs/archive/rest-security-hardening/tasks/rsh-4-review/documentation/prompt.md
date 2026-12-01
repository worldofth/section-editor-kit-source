# Documentation — rsh-4-review: Phase 4 (File-path hardening)

You are the documentation step of a **review task**. The review step produced a report, the human-decision step recorded the human's decisions, and (if REQUEST_CHANGES) the review-fix step applied remediation. Follow `.context/praxis/templates/documentation/review.md` for the full procedure. You do NOT modify source code, run tests, revisit findings, or run any state-changing git command — the orchestrator owns commits.

## Context you receive

`spec_path` = `.context/praxis/specs/rest-security-hardening`; `task_id` = `rsh-4-review`; `review_type` = `phase-review`; `phase_number` = `4`; plus the review handoff, human-decision handoff, review-fix handoff (if that step ran), `task_status_intent`, and last session number.

## Steps

1. **Read the prior handoffs** — the review report's verdict and finding counts, the human's decisions across the three gates, and (if present) what review-fix actually applied. Do not lossily paraphrase; capture the concrete decisions and the Phase 4-Specific Analyses outcome: the File-Path Hardening Coverage Matrix result (Sage `view()` gate hardened on the shared `isAllowedPath` seam covering both callers, classic branch not regressed, `ConfigFileManager` write/duplicate/rename extension whitelist present and tested).

2. **Progress session** — write `{spec_path}/progress/session-{NNN}.md` (last_session + 1, zero-padded) with the review-session sections from the template: Summary (verdict, whether remediation ran, whether Phase 4 is now clean), Review findings (by severity, each fixed/deferred/skipped), Human decisions, Remediation applied (if any), Deferrals, Follow-on tasks, Lessons applied, Validation (final `make test` counts across both suites). Flowing prose.

3. **Progress index** — write the `.md` first, then Edit `{spec_path}/progress/index.yaml`: increment `total_sessions`, update `last_session`, append the entry with `type: review` (clean APPROVE) or `type: review-fix` (remediation ran).

4. **Task status + index fields** — Edit `{spec_path}/tasks/index.yaml`: set `rsh-4-review` `status` per `task_status_intent` (APPROVE or successful REQUEST_CHANGES → `passed`; BLOCK or unresolved → `failed`, increment `failure_count`, write `last_failure_reason`). This review passing is the phase boundary: advance top-level `current_phase` to `4`, and recompute `next_task` by the priority order — with Phase 4 complete, the next pending task whose dependencies are satisfied is `rsh-5-1` (depends on `rsh-2-2`, which is `passed`) per phase-then-position ordering; write the correct selection or `null`.

5. **Assumption Validation Log audit** — Phase 4 owns **A6** (Blade `view()` traversal exposure real vs pure defense-in-depth). rsh-4-1's documentation step should already have flipped/refined the A6 row. Confirm it did: if A6 is still `Pending` in `spec.md` and the review/generator evidence bears on it, update it here (`Confirmed` if the Sage traversal was reachable through the prefix-only gate, `Refined` if the fix is pure defense-in-depth because Laravel's view-finder already rejects `..`), setting `Validated When` = `Phase 4 (rsh-4-1)` / this review, a concrete `Validation Method`, and a one-sentence `Outcome`. If A6 was already resolved by rsh-4-1, do not re-flip — note the prior resolution. After any narrated row update, run `git diff -- {spec_path}/spec.md`, confirm non-empty hunks against the A6 row, and quote the changed row in your handoff. Phase 4 does not own A1/A2/A3/A4/A5.

6. **Diagrams** — the task's `diagrams` array is empty. Phase 4 is path-safety hardening (behavioural), not an architectural reshape — no diagram is implicated. If review-fix touched a render/config-write path in a way that affects an existing diagram, note it; otherwise record none.

7. **Commit message** — most review-fix changes (if any) are already committed as wave commits before you run, so your commit covers the review report + session + index updates. Use `[rsh-4-review]: chore - Mark Phase 4 review {passed|passed (clean)|failed (blocked)}, record session-NNN`. Use your actual model name in the Co-Authored-By line; first line under 72 chars.

8. **Process reflection** — write `handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md` (friction reading the handoffs / updating indexes, not review content).

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`, noting whether a re-review is recommended (usually yes for non-trivial REQUEST_CHANGES remediation, especially where a fix touched the render gate or the classic branch).

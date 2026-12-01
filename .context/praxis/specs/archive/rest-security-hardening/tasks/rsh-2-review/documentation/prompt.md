# Documentation — rsh-2-review: Phase 2 (Save-time XSS sanitizer)

You are the documentation step of a **review task**. The review step produced a report, the human-decision step recorded the human's decisions, and (if REQUEST_CHANGES) the review-fix step applied remediation. Follow `.context/praxis/templates/documentation/review.md` for the full procedure. You do NOT modify source code, run tests, revisit findings, or run any state-changing git command — the orchestrator owns commits.

## Context you receive

`spec_path` = `.context/praxis/specs/rest-security-hardening`; `task_id` = `rsh-2-review`; `review_type` = `phase-review`; `phase_number` = `2`; plus the review handoff, human-decision handoff, review-fix handoff (if that step ran), `task_status_intent`, and last session number.

## Steps

1. **Read the prior handoffs** — the review report's verdict and finding counts, the human's decisions across the three gates, and (if present) what review-fix actually applied. Do not lossily paraphrase; capture the concrete decisions and the Phase 2-Specific Analyses outcomes: the four-callsite coverage matrix result and the reality-test evidence (which of CF7 / admin-rich-HTML / Contributor-script-top+nested were verified live vs corroborated by fallback), plus the Trust-Model Note verdict (save-time boundary correct, render path byte-unchanged).

2. **Progress session** — write `{spec_path}/progress/session-{NNN}.md` (last_session + 1, zero-padded) with the review-session sections from the template: Summary (verdict, whether remediation ran, whether Phase 2 is now clean, and whether the mandatory reality-test passed live or by fallback), Review findings (by severity, each fixed/deferred/skipped), Human decisions, Remediation applied (if any), Deferrals, Follow-on tasks (include the OPTIONAL save-time-sanitizer-boundary diagram the plan flagged, now that Phase 2 has landed), Lessons applied, Validation (final `make test` counts across both suites, plus the reality-test outcome). Flowing prose.

3. **Progress index** — write the `.md` first, then Edit `{spec_path}/progress/index.yaml`: increment `total_sessions`, update `last_session`, append the entry with `type: review` (clean APPROVE) or `type: review-fix` (remediation ran).

4. **Task status + index fields** — Edit `{spec_path}/tasks/index.yaml`: set `rsh-2-review` `status` per `task_status_intent` (APPROVE or successful REQUEST_CHANGES → `passed`; BLOCK or unresolved → `failed`, increment `failure_count`, write `last_failure_reason`). This review passing is the phase boundary: advance top-level `current_phase` to `2`, and recompute `next_task` by the priority order — with Phase 2 complete, the next pending task whose dependencies are satisfied is `rsh-3-1` (depends on rsh-1-1, passed) or `rsh-4-1` (no deps) per phase-then-position ordering; write the correct selection or `null`.

5. **Assumption Validation Log audit** — if the review confirmed A1 (config loadable at every write callsite, or Confirmed-with-exception where a fallback was used), A2 (`wp_kses_post` allowlist adequate — admin rich HTML round-tripped), and/or A3 (save-time-only acceptable), and the rows in `spec.md` are not yet updated (e.g. rsh-2-2's documentation did not land them), update them here. After any narrated row update, run `git diff -- {spec_path}/spec.md`, confirm non-empty hunks, and quote the changed rows in your handoff.

6. **Diagrams** — the task's `diagrams` array is empty. The plan flags an OPTIONAL save-time-sanitizer-boundary diagram tied to this phase; record it as a non-blocking follow-on (Step 2, Follow-on tasks) rather than creating it. If review-fix touched architectural code, note whether any existing diagram is now stale.

7. **Commit message** — most review-fix changes (if any) are already committed as wave commits before you run, so your commit covers the review report + session + index updates. Use `[rsh-2-review]: chore - Mark Phase 2 review {passed|passed (clean)|failed (blocked)}, record session-NNN`. Use your actual model name in the Co-Authored-By line; first line under 72 chars.

8. **Process reflection** — write `handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md` (friction reading the handoffs / updating indexes, not review content).

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`, noting whether a re-review is recommended (usually yes for non-trivial REQUEST_CHANGES remediation, especially where a fix touched a sanitization write path the reality-test pinned).

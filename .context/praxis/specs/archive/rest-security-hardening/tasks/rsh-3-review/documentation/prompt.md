# Documentation — rsh-3-review: Phase 3 (Input bounding & resource limits)

You are the documentation step of a **review task**. The review step produced a report, the human-decision step recorded the human's decisions, and (if REQUEST_CHANGES) the review-fix step applied remediation. Follow `.context/praxis/templates/documentation/review.md` for the full procedure. You do NOT modify source code, run tests, revisit findings, or run any state-changing git command — the orchestrator owns commits.

## Context you receive

`spec_path` = `.context/praxis/specs/rest-security-hardening`; `task_id` = `rsh-3-review`; `review_type` = `phase-review`; `phase_number` = `3`; plus the review handoff, human-decision handoff, review-fix handoff (if that step ran), `task_status_intent`, and last session number.

## Steps

1. **Read the prior handoffs** — the review report's verdict and finding counts, the human's decisions across the three gates, and (if present) what review-fix actually applied. Do not lossily paraphrase; capture the concrete decisions and the Phase 3-Specific Analyses outcomes: the Input-Bounding Coverage Matrix result (all six bounds present + tested) and the A5-Tension Outcome Note (which of A/B/C rsh-3-2 selected, whether A5 held, whether dual-recording was honoured).

2. **Progress session** — write `{spec_path}/progress/session-{NNN}.md` (last_session + 1, zero-padded) with the review-session sections from the template: Summary (verdict, whether remediation ran, whether Phase 3 is now clean, and the A5 outcome), Review findings (by severity, each fixed/deferred/skipped), Human decisions, Remediation applied (if any), Deferrals, Follow-on tasks, Lessons applied, Validation (final `make test` counts across both suites). Flowing prose.

3. **Progress index** — write the `.md` first, then Edit `{spec_path}/progress/index.yaml`: increment `total_sessions`, update `last_session`, append the entry with `type: review` (clean APPROVE) or `type: review-fix` (remediation ran).

4. **Task status + index fields** — Edit `{spec_path}/tasks/index.yaml`: set `rsh-3-review` `status` per `task_status_intent` (APPROVE or successful REQUEST_CHANGES → `passed`; BLOCK or unresolved → `failed`, increment `failure_count`, write `last_failure_reason`). This review passing is the phase boundary: advance top-level `current_phase` to `3`, and recompute `next_task` by the priority order — with Phase 3 complete, the next pending task whose dependencies are satisfied is `rsh-4-1` (no dependencies) per phase-then-position ordering; write the correct selection or `null`.

5. **Assumption Validation Log audit** — Phase 3 exercised **A5** (no React/TypeScript changes) via rsh-3-2's outcome decision. If the review confirmed A5 held (Outcome A/B, zero `.ts`/`.tsx`) and rsh-3-2's documentation did not already reinforce the A5 row, note the re-confirmation here (A5 is already Confirmed from Phase 1 — reinforce, do not re-flip). If Outcome C surfaced and A5 was challenged, ensure the AVL row records the pending human decision rather than a silent flip. After any narrated row update, run `git diff -- {spec_path}/spec.md`, confirm non-empty hunks, and quote the changed row in your handoff. Phase 3 does not own A1/A2/A3/A4/A6.

6. **Diagrams** — the task's `diagrams` array is empty. Phase 3 is behavioural (bounds + pagination), not architectural — no diagram is implicated. If review-fix touched a query/pagination path in a way that affects an existing diagram, note it; otherwise record none.

7. **Commit message** — most review-fix changes (if any) are already committed as wave commits before you run, so your commit covers the review report + session + index updates. Use `[rsh-3-review]: chore - Mark Phase 3 review {passed|passed (clean)|failed (blocked)}, record session-NNN`. Use your actual model name in the Co-Authored-By line; first line under 72 chars.

8. **Process reflection** — write `handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md` (friction reading the handoffs / updating indexes, not review content).

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`, noting whether a re-review is recommended (usually yes for non-trivial REQUEST_CHANGES remediation, especially where a fix touched the pagination write-path or the outcome-decision record).

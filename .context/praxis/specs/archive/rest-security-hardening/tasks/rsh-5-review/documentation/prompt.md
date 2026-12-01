# Documentation — rsh-5-review: Phase 5 (CSRF audit, DoS docs & escaping hygiene)

You are the documentation step of a **review task**. The review step produced a report, the human-decision step recorded the human's decisions, and (if REQUEST_CHANGES) the review-fix step applied remediation. Follow `.context/praxis/templates/documentation/review.md` for the full procedure. You do NOT modify source code, run tests, revisit findings, or run any state-changing git command — the orchestrator owns commits.

## Context you receive

`spec_path` = `.context/praxis/specs/rest-security-hardening`; `task_id` = `rsh-5-review`; `review_type` = `phase-review`; `phase_number` = `5`; plus the review handoff, human-decision handoff, review-fix handoff (if that step ran), `task_status_intent`, and last session number.

## Steps

1. **Read the prior handoffs** — the review report's verdict and finding counts, the human's decisions across the three gates, and (if present) what review-fix actually applied. Do not lossily paraphrase; capture the concrete decisions and the Phase 5-Specific Analyses outcome: the CSRF/Nonce Coverage Table result (all admin-action handlers verify nonce + capability; the inventory-independent sweep surfaced the un-planned GET-nonce delete-config action; the readme documents `sek_migrations_sweep_chunk_size` + `[1,200]`, closing rsh-3-review L3) and the Escaping-Sweep Reconciliation Audit result (all three themes + both dialects reconciled; url-in-href esc_url'd incl. the classic esc_html correction; color hex-validated; raw sek_text sinks intact + annotated).

2. **Progress session** — write `{spec_path}/progress/session-{NNN}.md` (last_session + 1, zero-padded) with the review-session sections from the template: Summary (verdict, whether remediation ran, whether Phase 5 is now clean), Review findings (by severity, each fixed/deferred/skipped), Human decisions, Remediation applied (if any), Deferrals, Follow-on tasks, Lessons applied, Validation (final `make test` counts across both suites; agent-browser spot-check outcome if re-run). Flowing prose.

3. **Progress index** — write the `.md` first, then Edit `{spec_path}/progress/index.yaml`: increment `total_sessions`, update `last_session`, append the entry with `type: review` (clean APPROVE) or `type: review-fix` (remediation ran).

4. **Task status + index fields** — Edit `{spec_path}/tasks/index.yaml`: set `rsh-5-review` `status` per `task_status_intent` (APPROVE or successful REQUEST_CHANGES → `passed`; BLOCK or unresolved → `failed`, increment `failure_count`, write `last_failure_reason`). This review passing is the phase boundary: advance top-level `current_phase` to `5`, and recompute `next_task` by the priority order — with Phase 5 complete, the next pending task whose dependencies are satisfied is `rsh-6-1` (depends on rsh-1-1, rsh-2-2, rsh-3-2, rsh-4-1, rsh-5-2, all passed); write the correct selection or `null`. Confirm `rsh-5-1` and `rsh-5-2` are both `passed` before advancing the phase.

5. **Coordination-note closure confirmation** — Phase 5 is where the rsh-3-review L3 coordination note (document `sek_migrations_sweep_chunk_size` in the readme) closes, via rsh-5-1. Confirm the closure is recorded (in the rsh-5-1 session and/or as a greppable closed token per this spec's convention) and note it in this review session so the Phase 6 / full-spec closure sweep sees it resolved.

6. **Assumption Validation Log** — Phase 5 is where **A3** (save-time-only sanitization acceptable for v1) bears on evidence. rsh-5-2's documentation should already have refined A3 (if its evidence bore on it) or left it Pending for Phase 6 with a rationale. Confirm which: if A3 was refined, note the resolution; if it was left Pending, confirm that was the correct call (the escaping sweep is template-side pedagogy — Phase 6's full-surface review is the more natural place to confirm A3). Only update the A3 row here if review-fix's evidence changed the picture and the row is now stale. After any narrated row update, run `git diff -- {spec_path}/spec.md`, confirm non-empty hunks against the A3 row, and quote the changed row in your handoff. Phase 5 does not own A1/A2/A4/A5/A6.

7. **Diagrams** — the task's `diagrams` array is empty. Phase 5 is CSRF confirmation + docs + template escaping (behavioural/pedagogy), not an architectural reshape — no diagram is implicated. If review-fix touched a render path in a way that affects an existing diagram, note it; otherwise record none.

8. **Commit message** — most review-fix changes (if any) are already committed as wave commits before you run, so your commit covers the review report + session + index updates. Use `[rsh-5-review]: chore - Mark Phase 5 review {passed|passed (clean)|failed (blocked)}, record session-NNN`. Use your actual model name in the Co-Authored-By line; first line under 72 chars.

9. **Process reflection** — write `handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md` (friction reading the handoffs / updating indexes, not review content).

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`, noting whether a re-review is recommended (usually yes for non-trivial REQUEST_CHANGES remediation, especially where a fix touched a render/escaping path or a nonce/capability gate).

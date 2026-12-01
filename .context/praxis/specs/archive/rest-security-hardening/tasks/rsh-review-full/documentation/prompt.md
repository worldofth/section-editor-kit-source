# Documentation — rsh-review-full: full-spec review (rest-security-hardening)

You are the documentation step of a **review task** (a full-spec review). The review step produced a report, the human-decision step recorded the human's decisions, and (if REQUEST_CHANGES) the review-fix step applied remediation. Follow `.context/praxis/templates/documentation/review.md` for the full procedure. You do NOT modify source code, run tests, revisit findings, or run any state-changing git command — the orchestrator owns commits.

## Context you receive

`spec_path` = `.context/praxis/specs/rest-security-hardening`; `task_id` = `rsh-review-full`; `review_type` = `full-spec-review` (NOT a phase review — `phase_number` is absent); plus the review handoff, human-decision handoff, review-fix handoff (if that step ran), `task_status_intent`, and last session number.

## Steps

1. **Read the prior handoffs** — the full-spec review report's verdict and finding counts, the human's decisions across the three gates (including the resolution of the closure-phase live-verification gate — run-now / waived / blocked), and (if present) what review-fix actually applied. Do not lossily paraphrase; capture the concrete decisions and the Phase 999-Specific Analyses outcome: the Dual-Write Retroactive Sweep result (all six canonical phase reviews present), the Five-Part Scanner Checklist Closure Re-Walk result (each CVE category cites a landed artefact + guarding test verified at closure), the AVL Terminal-State Audit result (A1–A6 all terminal; how A3 resolved), and the Coordination-Note Closure Sweep result (the hero `<style>` block-padding residual dispositioned to closure).

2. **Progress session** — write `{spec_path}/progress/session-{NNN}.md` (last_session + 1, zero-padded; the last recorded session is 016, so this is normally 017 — confirm against `progress/index.yaml`) with the review-session sections from the template: Summary (verdict, whether remediation ran, whether the spec is now closure-clean), Review findings (by severity, each fixed/deferred/skipped), Human decisions (three gates + the live-verification resolution), Remediation applied (if any), Deferrals, Follow-on tasks, Lessons applied, Validation (final `make test` counts across both suites; agent-browser closure outcome if the live pass ran; any closure-gate re-run if review-fix touched runtime source). Flowing prose.

3. **Progress index** — write the `.md` first, then Edit `{spec_path}/progress/index.yaml`: increment `total_sessions`, update `last_session`, append the entry with `type: review` (clean APPROVE) or `type: review-fix` (remediation ran).

4. **Task status + index fields** — Edit `{spec_path}/tasks/index.yaml`: set `rsh-review-full` `status` per `task_status_intent` (APPROVE or successful REQUEST_CHANGES → `passed`; BLOCK or unresolved → `failed`, increment `failure_count`, write `last_failure_reason`). Advance top-level `current_phase` to `999` (the review task's phase is higher than the current value). Recompute `next_task` by the priority order — with `rsh-review-full` passed, the only remaining pending task is `rsh-final` (Phase 999, depends on `rsh-review-full`), so `next_task` = `rsh-final`. Write that selection (or `null` only if `rsh-final` were somehow already terminal).

5. **Coordination-note carry-forward** — this is the closure review. Run `rg -n 'COORDINATION-NOTE \(open\)' {spec_path}` and confirm no open token survives into closure unresolved. If review-fix closed the hero `<style>` block-padding note, confirm the source token was flipped to `(closed: …)` in place (not only mentioned in this session). If the human decision recorded it as a named post-ship follow-up rather than closing it, record that disposition explicitly — do not silently drop an open note into a closed spec. Run the mandatory self-grep against the session file you wrote and record the count in the handoff.

6. **Assumption Validation Log** — the full-spec review's job included confirming the AVL is terminal. If review-fix flipped A3 (or any row) in `spec.md`, note the resolution here; do not re-edit `spec.md` unless a row is still stale and the review-fix handoff's evidence supports the change. After any narrated row update, run `git diff -- {spec_path}/spec.md`, confirm non-empty hunks against the changed row, and quote the changed row in your handoff. By close, A1–A6 should all be terminal.

7. **Diagrams** — the task's `diagrams` array is empty, and a review/verification task reshapes no architecture. Record none unless review-fix escalated a hardening finding that changed a render/auth path affecting an existing diagram (unlikely at closure).

8. **Commit message** — most review-fix changes (if any) are already committed as wave commits before you run, so your commit covers the full-spec review report + session + index updates. Use `[rsh-review-full]: chore - Mark full-spec review {passed|passed (clean)|failed (blocked)}, record session-NNN`. Use your actual model name in the Co-Authored-By line; first line under 72 chars.

9. **Process reflection** — write `handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md` (friction reading the handoffs / updating indexes, not review content).

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`. Note whether a re-review is recommended (usually yes for non-trivial REQUEST_CHANGES remediation, especially if a fix escalated a hardening finding or touched runtime source). This review does NOT close the spec or edit `active.yaml`/`completed.yaml` — that is `rsh-final`'s job; your deliverable ends at marking the review passed and pointing `next_task` at `rsh-final`.

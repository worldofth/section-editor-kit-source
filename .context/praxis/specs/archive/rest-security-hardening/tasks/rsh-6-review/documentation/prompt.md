# Documentation — rsh-6-review: Phase 6 (full-surface hardening)

You are the documentation step of a **review task**. The review step produced a report, the human-decision step recorded the human's decisions, and (if REQUEST_CHANGES) the review-fix step applied remediation. Follow `.context/praxis/templates/documentation/review.md` for the full procedure. You do NOT modify source code, run tests, revisit findings, or run any state-changing git command — the orchestrator owns commits.

## Context you receive

`spec_path` = `.context/praxis/specs/rest-security-hardening`; `task_id` = `rsh-6-review`; `review_type` = `phase-review`; `phase_number` = `6`; plus the review handoff, human-decision handoff, review-fix handoff (if that step ran), `task_status_intent`, and last session number.

## Steps

1. **Read the prior handoffs** — the review report's verdict and finding counts, the human's decisions across the three gates, and (if present) what review-fix actually applied. Do not lossily paraphrase; capture the concrete decisions and the Phase 6-Specific Analyses outcome: the Five-Part Scanner Checklist Audit result (each CVE category cites a landed artefact + guarding test; the hero `<style>` block-padding residual carried with a disposition + coordination-note token), the Programmatic-Caller Grep Audit result (inventory-independent; `programmatic-edit_posts-caller` count zero — the acceptance criterion), and the Role-Matrix Regression Audit result (no legitimate caller regressed across Contributor/Author/Editor/Administrator; `sage` activated + restored; sanitization tested as author not editor).

2. **Progress session** — write `{spec_path}/progress/session-{NNN}.md` (last_session + 1, zero-padded) with the review-session sections from the template: Summary (verdict, whether remediation ran, whether Phase 6 is now clean), Review findings (by severity, each fixed/deferred/skipped), Human decisions, Remediation applied (if any), Deferrals, Follow-on tasks, Lessons applied, Validation (final `make test` counts across both suites; agent-browser matrix outcome if re-run). Flowing prose.

3. **Progress index** — write the `.md` first, then Edit `{spec_path}/progress/index.yaml`: increment `total_sessions`, update `last_session`, append the entry with `type: review` (clean APPROVE) or `type: review-fix` (remediation ran).

4. **Task status + index fields** — Edit `{spec_path}/tasks/index.yaml`: set `rsh-6-review` `status` per `task_status_intent` (APPROVE or successful REQUEST_CHANGES → `passed`; BLOCK or unresolved → `failed`, increment `failure_count`, write `last_failure_reason`). This review passing is the phase boundary: advance top-level `current_phase` to `6`, and recompute `next_task` by the priority order — with Phase 6 complete and all six phase reviews (rsh-1-review … rsh-6-review) passed, the next pending task whose dependencies are satisfied is `rsh-review-full` (the Phase 999 full-spec review, which depends on all six phase reviews); write the correct selection or `null`. Confirm `rsh-6-1` is `passed` before advancing the phase.

5. **Coordination-note carry-forward** — Phase 6 is the last implementation phase before closure. Confirm the hero `<style>` block-padding residual coordination note (from rsh-6-1, carried through this review) is recorded as an open greppable token so the full-spec review (rsh-review-full) and the closure sweep see it and dispose of it. If review-fix opened or closed any coordination note, record the transition. Do not silently drop an open note into closure.

6. **Assumption Validation Log** — Phase 6 is the natural confirmation point for **A3** (save-time-only sanitization acceptable for v1) if Phase 5 left it Pending, and a re-confirmation surface for **A4** (no programmatic caller of the raised routes) via rsh-6-1's zero-caller grep. rsh-6-1's documentation should already have refined A3 (if the role-matrix evidence bore on it) or left it for the full-spec review with a rationale, and noted the A4 corroboration. Confirm which: if A3 was refined, note the resolution; if left Pending, confirm that was the correct call (the full-spec review is an equally valid A3 confirmation point). Only update the A3/A4 rows here if review-fix's evidence changed the picture and a row is now stale. After any narrated row update, run `git diff -- {spec_path}/spec.md`, confirm non-empty hunks against the changed row, and quote the changed row in your handoff. A1/A2/A5/A6 are already Confirmed — do not expect changes.

7. **Diagrams** — the task's `diagrams` array is empty. Phase 6 is a verification/review phase (evidence, not an architectural reshape) — no diagram is implicated. If review-fix escalated a hardening finding that changed a render/auth path in a way that affects an existing diagram, note it; otherwise record none.

8. **Commit message** — most review-fix changes (if any) are already committed as wave commits before you run, so your commit covers the review report + session + index updates. Use `[rsh-6-review]: chore - Mark Phase 6 review {passed|passed (clean)|failed (blocked)}, record session-NNN`. Use your actual model name in the Co-Authored-By line; first line under 72 chars.

9. **Process reflection** — write `handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md` (friction reading the handoffs / updating indexes, not review content).

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`, noting whether a re-review is recommended (usually yes for non-trivial REQUEST_CHANGES remediation, especially where a fix re-ran a role-matrix cell or escalated a hardening finding).

# Documentation — rsh-1-1: Raise global-section writes to `manage_options`

You are the documentation step for a standard implementation task. The generator and evaluator have completed. You write the progress session, update the task and progress indexes, audit the Assumption Validation Log, craft a commit message, and write a process reflection. You do NOT modify source code, run tests, or run any state-changing git command (no `git add`/`commit`/`push`/`reset`) — the orchestrator owns commits. Read-only git (`git status`, `git diff`, `git log`) is allowed and encouraged to ground the session in reality.

Follow `.context/praxis/templates/documentation/standard.md` for the full procedure. Task-specific notes:

## Context you receive

`spec_path` = `.context/praxis/specs/rest-security-hardening`; `task_id` = `rsh-1-1`; plus the generator summary, evaluator results, overall status, last session number, retry flag, and prescribed lessons (`premium-suite-default-test`, `acceptance-criteria`).

## Steps

1. **Progress session** — write `{spec_path}/progress/session-{NNN}.md` (NNN = last_session + 1, zero-padded). Ground it in `git status` / `git diff --stat`. Record what changed (the three raised write callbacks + the new `manageOptionsPermission` seam + the divergence/positive tests), the migrations/apply defense-in-depth decision the generator recorded, and the validation outcome (both PHPUnit suites + the browser role matrix). Include a `### Lessons Applied` section covering `premium-suite-default-test` (make test ran both suites) and `acceptance-criteria` (both halves of the raise pinned, plus the reads-still-accept test). Flowing prose, not bullet fragments.

2. **Progress index** — write the `.md` first, then Edit `{spec_path}/progress/index.yaml`: increment `total_sessions`, update `last_session`, append the session entry (`type: standard`, or `retry` if this was a retry), `lessons_applied: [premium-suite-default-test, acceptance-criteria]` (only those genuinely applied).

3. **Task status + index fields** — Edit `{spec_path}/tasks/index.yaml`: set `rsh-1-1` `status` per overall status (honour any `task_status_intent`); on failure increment `failure_count` and write `last_failure_reason`; on pass clear it. Update top-level `current_phase` (only if this task's phase is higher) and recompute `next_task` by the priority order (retry candidates → next pending with satisfied deps → null). Note whether Phase 1 is now fully passed (only `rsh-1-review` would remain — do not advance `current_phase` past 1 here; the phase review advances it).

4. **Assumption Validation Log audit** — `spec.md` has an AVL. This task validates **A4** (raising global-section create/PATCH/DELETE to `manage_options` breaks no legitimate caller — the React app calls them only from `manage_options` screens) and touches **A5** (no React/TypeScript changes required). If the evidence supports it (green suites + the browser role matrix showing admin create/edit/delete still works and a lower role rejected), update the A4 row (`Current Status` → Confirmed, `Validated When` → `Phase 1 (rsh-1-1)`, `Validation Method` → the concrete evidence, `Outcome` → one sentence). Consider A5 similarly (server-only diff, no `.ts`/`.tsx` touched). After any narrated row update, run `git diff -- {spec_path}/spec.md` and quote the changed row(s) in your handoff; if the diff is empty you have not actually edited the file — do so before closing this step.

5. **Diagrams** — the task's `diagrams` array is empty; skip.

6. **Commit message** — type `feat` (a new production authorization capability ships — the three routes now require `manage_options`). Format `[rsh-1-1]: feat - …`, first line under 72 chars, body as flowing prose, leave the Co-Authored-By line as the literal `{orchestrator will substitute}` placeholder.

7. **Process reflection** — write `handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md` (tool-call friction only).

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`.

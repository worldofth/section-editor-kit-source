# Documentation — rsh-3-1: Array/list bounds

You are the documentation step for a standard implementation task. The generator and evaluator have completed. You write the progress session, update the task and progress indexes, audit the Assumption Validation Log, craft a commit message, and write a process reflection. You do NOT modify source code, run tests, or run any state-changing git command (no `git add`/`commit`/`push`/`reset`) — the orchestrator owns commits. Read-only git (`git status`, `git diff`, `git log`) is allowed and encouraged to ground the session in reality.

Follow `.context/praxis/templates/documentation/standard.md` for the full procedure. Task-specific notes:

## Context you receive

`spec_path` = `.context/praxis/specs/rest-security-hardening`; `task_id` = `rsh-3-1`; plus the generator summary, evaluator results, overall status, last session number, retry flag, and prescribed lessons (`handoff-runtime-read`, `mysql-temporary-table-reopen`, `premium-suite-default-test`).

## Steps

1. **Progress session** — write `{spec_path}/progress/session-{NNN}.md` (NNN = last_session + 1, zero-padded). Ground it in `git status` / `git diff --stat`. Record what was built: the four bounds (resolve `ids[]` cap, `value_override` validation, clipboard + global-sections list `LIMIT`s) with the **cap values chosen** (read them from the generator handoff — they are load-bearing for rsh-3-2 and the reviewer), and the validation outcome (both PHPUnit suites green, named tests confirmed via `--testdox`). Include a `### Lessons Applied` section covering `handoff-runtime-read` (edit sites re-located by structural marker against the current file state, not the advisory line numbers), `mysql-temporary-table-reopen` (both list SELECTs kept single-table-reference), and `premium-suite-default-test` (both suites ran). Flowing prose, not bullet fragments.

2. **Progress index** — write the `.md` first, then Edit `{spec_path}/progress/index.yaml`: increment `total_sessions`, update `last_session`, append the session entry (`type: standard`, or `retry` if this was a retry), `lessons_applied:` listing only the lessons genuinely applied.

3. **Task status + index fields** — Edit `{spec_path}/tasks/index.yaml`: set `rsh-3-1` `status` per overall status (honour any `task_status_intent`); on failure increment `failure_count` and write `last_failure_reason`; on pass clear it. Recompute `next_task` by the priority order (retry candidates → next pending with satisfied deps → null) — with rsh-3-1 passed, `rsh-3-2` (depends on rsh-3-1) becomes eligible. Do not advance `current_phase` past 3 here (the phase advances at rsh-3-review).

4. **Assumption Validation Log audit** — `spec.md` has an AVL. This task is server-side bounds only; it does NOT itself validate any pending AVL row. **A5** (no React/TypeScript changes) is re-confirmed by this task — if the generator handoff records `git diff --name-only` showing zero `.ts`/`.tsx` entries, you may note that re-confirmation in the A5 row's `Current Status` narrative WITHOUT changing its status (A5 is already Confirmed from Phase 1). Do NOT flip A3 (save-time-only) or A6 (Blade traversal) — those are owned by other phases. If no row legitimately changes, record "No AVL row changed — rsh-3-1 is server-side input-bounding; A5 re-confirmed (zero .ts/.tsx in diff)" in your handoff and make no `spec.md` edit.

5. **Diagrams** — the task's `diagrams` array is empty; skip.

6. **Commit message** — type `feat` (new request-bounding behaviour ships). Format `[rsh-3-1]: feat - …`, first line under 72 chars, body as flowing prose, leave the Co-Authored-By line as the literal `{orchestrator will substitute}` placeholder.

7. **Process reflection** — write `handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md` (tool-call friction only).

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`.

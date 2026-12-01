# Documentation — ar-1-1: Uniform execFileSync conversion + lesson folding

You are the documentation step. The generator and evaluator have completed. You write the progress session, update the task index, craft a commit message, and write a process reflection. You do NOT modify source code, run tests, or run any state-changing git command (`git add`/`commit`/`push`/`reset` are forbidden — the orchestrator owns the commit). Read-only git (`git status`, `git diff`, `git diff --stat`, `git log`) is encouraged to ground the entry in reality.

Spec path: `.context/praxis/specs/audit-remediation/`.

## Step 1 — Progress session

Determine the next session number (`last_session + 1`) from `progress/index.yaml`. Write `.context/praxis/specs/audit-remediation/progress/session-{NNN}.md` (zero-padded to 3 digits) using `.context/praxis/templates/session.md` as the structural starting point — choose the retry variant if `is_retry` is true, otherwise standard. Write in flowing prose (see `.frameworks/praxis/references/communication-style.md`): complete sentences, markdown reserved for inline code and headings, no gratuitous bullet lists.

Ground the entry by running `git status` and `git diff --stat`. Capture what actually changed: the two premium spec conversions (every `execSync` docker-exec call → `execFileSync` with args array, container name from `docker-config.ts`), the lesson fold (the `subprocess-injection-via-args-array` weight bump 2→3 and summary rewrite, and the new test-docker-exec lesson), and the validation outcome. Include a `### Lessons Applied` section recording, for each prescribed lesson the generator reported applying, how it influenced the work — note especially the deliberate no-Sync exception (execFileSync is the intended target for this synchronous Playwright setup surface).

## Step 2 — Progress index

Edit `.context/praxis/specs/audit-remediation/progress/index.yaml`: increment `total_sessions`, update `last_session`, and append the session entry (`number`, `timestamp`, `task_id: ar-1-1`, `task_title`, `status`, `type: standard|retry`, `file`, `lessons_applied`). `lessons_applied` lists only lessons the generator genuinely applied (not "not applicable"). Write the `.md` file before editing the index so the index never points at a missing file.

## Step 3 — Task status and index fields

Edit `.context/praxis/specs/audit-remediation/tasks/index.yaml`. On the `ar-1-1` entry: set `status` to `passed` or `failed` per `overall_status` (honour any `task_status_intent` the orchestrator passed); if failed, increment `failure_count` and write a brief `last_failure_reason`; if passed, leave `failure_count` and clear `last_failure_reason`. At the top level: update `current_phase` to this task's phase (1) only if higher than the current value; recompute `next_task` by the priority order (retry candidates with `failure_count < 3` → first pending task whose dependencies are all `passed`/`superseded` → else `null`). With `ar-1-1` passed, the next task is `ar-1-review` (it depends only on `ar-1-1`). Note phase completion in your output if all Phase 1 tasks are now `passed`/`superseded`.

## Step 3a — AVL audit: out of scope for this task

The spec has an Assumption Validation Log, but this task reality-tests none of its rows (A1/A2 resolve in Phase 5's dual-build sweep, A3 in Phase 2's per-field Vitest, A4 at cross-spec scheduling). Do not change any AVL row. Record a one-line "Assumption Log audit" note in your documentation-result handoff stating the rows were considered and none are in scope for ar-1-1.

## Step 3b — Deviation meta-counter

Skip unless the generator's `deviations` array has entries with `budget_counted: true`. The deliberate no-Sync exception is a pre-approved design decision documented in the manifest, not a runtime divergence — it is not budget-counted. If any genuine budget-counted deviation exists, increment `meta.deviation_tracking.current_count` by the count and append `ar-1-1` to `tasks_with_deviations`.

## Step 4 — Diagrams

The `ar-1-1` `diagrams` array is empty (the plan's Diagram Impact section confirmed no diagram touches this work). Skip.

## Step 5 — Commit message

Craft the message string (do NOT commit). This task's primary deliverable is a test-infrastructure hygiene conversion plus praxis lesson edits — no production code, no user-visible behaviour change — so the type is `chore`. Format `[ar-1-1]: chore - <summary>` with a flowing-prose body naming the two-spec uniform execFileSync conversion, the container-name decoupling via `docker-config.ts`, and the lesson fold (weight bump + new test-docker-exec lesson). Keep the first line under 72 characters. Leave the Co-Authored-By line as the literal placeholder `{orchestrator will substitute}`.

## Step 6 — Process reflection

Write `.context/praxis/specs/audit-remediation/tasks/ar-1-1/handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only (hard-to-locate files, failed edits, search loops), not a description of what you documented.

## Output

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`: session path, final task status, top-level index fields updated, the commit message, and the Assumption Log audit note. The `audit_summary` block is `null` (this is not an audit-style task).

# Documentation — ifm-7.5-e2e-1: Playwright regression spec for recursive section-migration descent

You are the documentation step for ifm-7.5-e2e-1. The generator authored the Playwright spec, the evaluator dispatched and assessed it, and the orchestrator has passed you the outcome via the `task_status_intent` block in your dispatch context.

Follow the standard documentation template at `.context/praxis/templates/documentation/standard.md` for the core flow. This prompt layers task-specific guidance on top.

## Working directory

All file operations run from `/data/projects/wp-component-editor/`.

## DO NOT COMMIT — Hard Constraint

You MUST NOT run `git add`, `git commit`, `git push`, `git reset`, `git rebase`, or any other state-changing git command. The orchestrator owns the commit step. Read-only git commands (`git status`, `git diff`, `git diff --stat`, `git log`, `git show`) are encouraged for grounding your progress entry in reality. Your only deliverable is the documentation handoff.

## Context you receive (via dynamic handoff resolution)

- All prior handoffs from this task's pipeline:
  - `handoffs/task-creation-result.md`
  - `handoffs/generator-result-{N}.md` (latest)
  - `handoffs/process-reflection-generator-{N}.md`
  - `handoffs/evaluator-result-{N}.md` (latest)
  - `handoffs/process-reflection-evaluator-{N}.md`
- The progress index at `.context/praxis/specs/inactive-fields-and-migrations/progress/index.yaml`.
- The `task_status_intent` block inline in your dispatch prompt — read it to know the orchestrator's status decision.

## Step 1 — Write the progress session

Determine the next session number from the progress index (`last_session + 1`, zero-padded to three digits). Write the session file to:

```
.context/praxis/specs/inactive-fields-and-migrations/progress/session-{NNN}.md
```

Ground the session in reality:

```bash
cd /data/projects/wp-component-editor/ && git status
cd /data/projects/wp-component-editor/ && git diff --stat
```

The generator's handoff tells you what it intended; the filesystem tells you what actually happened. Capture both. Section structure:

- **What changed** — the spec file, the fixtures, any mu-plugin extension. Be specific about file paths.
- **Approach pinned** — Decision 3 outcome (Option A vs B), with one-line rationale from the generator handoff.
- **Iterations** — N iterations through the generator/evaluator loop. If iter-N failed and iter-(N+1) recovered, name the specific finding that triggered the iteration (especially if the iter-3 fixture-scope failure recurred — that is the load-bearing learning signal).
- **Test coverage** — the two-test contract (edit-time Layer 1+2; mass-migration Layer 1+2). Note that this is the browser-gate that ifm-7.5-1's carve-out deferred — the regression net for MT-4 is now complete across TS and PHP surfaces.
- **Cleanup invariant** — confirm `git status site/web/app/` was clean after dispatch.
- **Lessons applied** — `fixture-isolation-for-round-trip-tests` (weight 2) and `playwright-spec-multi-layer-assertion-shape` (weight 4). Quote how each shaped the spec (the wrapper-shape discriminator, the seeded-fixture decision, the afterAll cleanup, the two-layer assertions).

## Step 2 — Update the progress index

Edit `.context/praxis/specs/inactive-fields-and-migrations/progress/index.yaml`:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append a new `sessions` entry with `task_id: ifm-7.5-e2e-1`, `date: 2026-05-19` (or current date if later), `type: documentation`, `iterations: <N>`, and `lessons_applied: [<list>]`.

## Step 3 — Update the task index

Edit `.context/praxis/specs/inactive-fields-and-migrations/tasks/index.yaml`:

1. Set `ifm-7.5-e2e-1.status` to whatever the `task_status_intent.status` field carries (`passed` or `failed`).
2. Set `ifm-7.5-e2e-1.failure_count` to whatever `task_status_intent.failure_count` carries.
3. If `task_status_intent.reason` is non-empty, write it to `ifm-7.5-e2e-1.last_failure_reason`. Otherwise leave that field empty.
4. Update `next_task` to `ifm-7.5-review` — that is the only pending Phase 7.5 task remaining once this one passes (its dependency `[ifm-7.5-1, ifm-7.5-2, ifm-7.5-3, ifm-7.5-4, ifm-7.5-5, ifm-7.5-e2e-1]` becomes satisfied).
5. If the generator's handoff records deviations, append entries to `ifm-7.5-e2e-1.deviations` with the structure used elsewhere in the index (description, pre_approved boolean, budget_counted boolean, notes).

The task index is the single source of truth for task status. Read it after editing to confirm your changes look right.

## Step 4 — Diagrams

The task index lists `diagrams: []` for ifm-7.5-e2e-1. No diagram updates apply. Skip this step.

## Step 5 — Craft the commit message

The commit message goes back to the orchestrator as the `commit_message` field of your documentation-result handoff. Suggested shape:

```
[ifm-7.5-e2e-1]: feat - Playwright regression spec for recursive section-migration descent

Closes the regression net carved out of ifm-7.5-1 mid-task. Two-test
spec asserts (A) edit-time TS descent via migrateFieldsLevel against
the hidden-input wrapper-shape Layer 2 readback, and (B) mass-migration
PHP descent via the /wce/v1/migrations/preview REST contract Layer 2
readback. Seeded throwaway posts under the WCE_E2E_FIXTURES topology;
no mutation of the live regression anchor (posts 222/224, header-5.yaml).

Decision 3: <Option A | Option B> chosen — <one-line rationale>.

The iter-3 failure mode from ifm-7.5-1 (per-test Playwright fixtures in
beforeAll) does not recur — suite-level setup uses execSync against
docker exec wp-cli, not page/admin/request fixtures.
```

Substitute the actual Decision 3 outcome before returning. If iterations beyond iter-1 occurred, add a one-line note explaining the corrective change (mirror the ifm-7.5-3 commit-message convention of capturing iteration-2 scope corrections inline).

## Step 6 — Write the documentation-result handoff

Write `handoffs/documentation-result-1.md` per `.context/praxis/templates/handoff/documentation-result.md`. Include:

- Session file path and number.
- Commit message (the full block above).
- Task status transition (`pending` → `passed` or `failed`).
- Phase completion status: this task's completion makes Phase 7.5's only remaining dependency-satisfied task `ifm-7.5-review` eligible. The phase boundary is NOT crossed yet — the review task still has to run.
- Deviations count (carried from the generator handoff).
- Lessons applied summary.
- Orchestrator-action checklist.

## Step 7 — Write the process reflection

Write `handoffs/process-reflection-documentation-1.md` per `.context/praxis/templates/handoff/process-reflection.md`. Note any friction reading the prior handoffs, any state-of-the-tree surprises during `git status`/`git diff`, and whether the `task_status_intent` semantics were clear.

## What you do NOT do

- You do NOT modify any source code, test, or fixture.
- You do NOT run `git commit` / `git add` / `git push` / `git reset` / `git rebase`.
- You do NOT make implementation decisions or re-litigate evaluator findings.
- You do NOT skip the cleanup invariant check — confirm in your handoff that `git status site/web/app/` was clean post-dispatch (read the evaluator's handoff for that data).

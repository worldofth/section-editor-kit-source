# Documentation — mwpr-3-1: Add worktree Makefile targets

You are the documentation step for `mwpr-3-1`. The generator added four Makefile targets and the evaluator has produced its verdict. Your job is to (1) write a progress session, (2) update the task index, (3) update top-level index fields, (4) craft a commit message, and (5) write a process reflection.

You do NOT run `git add`, `git commit`, or any state-changing git command. Read-only `git status` / `git diff` / `git log` are fine. The orchestrator runs the commit after you return.

## Working directory

`/data/projects/wp-component-editor/`. Prefix every Bash call with `cd /data/projects/wp-component-editor/ &&`.

## Context received from orchestrator

- `spec_path`: `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/`
- `task_id`: `mwpr-3-1`
- `task_title`: "Add worktree Makefile targets (worktree, worktree-docker, worktree-merge, worktree-cleanup)"
- `task_complexity`: `30min`
- `generator_summary`, `evaluator_results`, `overall_status` — from the prior handoffs.
- `last_session`, `is_retry`, `lessons_applied`, `prescribed_lessons`, `diagrams` — standard documentation-step context.

## Step 1 — Write the progress session

Determine the next session number: `last_session + 1`. Write the file to `<spec_path>/progress/session-{NNN}.md` (zero-padded to 3 digits).

CRITICAL: The file MUST be written to the spec's `progress/` directory. Never write to `/tmp/` or any other temporary location.

Use the session template from `.context/praxis/templates/session.md` as a structural starting point. Variant:

- **Standard session** if `is_retry` is false and `overall_status` is `passed`.
- **Retry session** if `is_retry` is true.

Ground the entry in reality: run `git status` and `git diff --stat` to see the actual file changes (you should see exactly one file modified: `Makefile`). The generator's report tells you what it intended; the filesystem tells you what actually happened.

Write the entry as clear flowing prose. The substance to capture:

- The four Makefile targets added and where they were inserted (line range, e.g., `Makefile:117-128`).
- That the addition strictly followed the positional-arg idiom established by the existing `composer` / `php` / `wp` / `npm` targets, and the trailing `%: @:` no-op was preserved verbatim.
- The mechanical-gate outcomes (type-check + lint, both should pass cleanly for a Makefile-only diff).
- The scope-containment confirmation (only `Makefile` modified).
- Any deviation the generator recorded — if none, state "no deviations" explicitly.
- Phase 2 carry-forward context: the help string for `worktree-docker from=free` is deliberately understated; the D2/D3/D4 follow-up work (docker-compose volume mount, nginx default.conf include, free-site Traefik router) remains a human responsibility outside this spec's scope.

If the generator's handoff reported lessons applied, include a `### Lessons Applied` section. The task's `lessons` array is empty, so the expected case is "no lessons prescribed; none applied" — record that explicitly rather than omitting the section.

## Step 2 — Update the progress index

Read `<spec_path>/progress/index.yaml`, then Edit it to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append a new entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp, current UTC time}
    task_id: mwpr-3-1
    task_title: "Add worktree Makefile targets (worktree, worktree-docker, worktree-merge, worktree-cleanup)"
    status: passed | failed
    type: standard | retry
    file: session-{NNN}.md
    lessons_applied: []
```

`lessons_applied: []` because no lessons were prescribed. The two-step order matters: Write the `.md` file first, then Edit the index. Never let the index reference a file that does not yet exist.

## Step 3 — Update task status and top-level index fields

Read `<spec_path>/tasks/index.yaml`. Locate the `mwpr-3-1` entry. Update:

1. **status** — set to `passed` or `failed` based on `overall_status` (honour `task_status_intent` if the orchestrator passed one).
2. **failure_count** — if status is `failed`, increment by 1. If `passed`, leave unchanged.
3. **last_failure_reason** — if `failed`, write a one-line description. If `passed`, clear to empty value.

Top-level fields at the root of the index:

4. **current_phase** — if `mwpr-3-1.phase` (which is `3`) is higher than the existing `current_phase`, update. (Existing value is `3` — already at phase 3 from Phase 2's review; no change expected unless the orchestrator set it back somehow.)
5. **next_task** — recompute using the priority order:
   - **(a) Retry candidates**: any task with `status: failed` and `failure_count < 3`, ordered by phase then position.
   - **(b) Next pending task**: the first task with `status: pending` whose dependencies are all `passed` or `superseded`, ordered by phase then position.
   - **If no tasks remain**: set to `null`.

   For this task's expected `passed` outcome, the next task is `mwpr-3-review` (its only dependency is `mwpr-3-1`, which just passed).

## Step 3a — Assumption Validation Log audit

The spec's `spec.md` contains an Assumption Validation Log. Walk it as a checklist for this task's evidence. The row most likely affected:

- **A5** — "Positional Make argument idiom (`make worktree discovery`) works reliably." Initial status: Assumed (medium confidence). Phase 3 implementation produces the structural evidence (recipe shape matches the canonical positional-arg idiom and the trailing `%: @:` no-op is preserved). Update `Current Status` to `Confirmed` if the evaluator's Phase 4 structural verification passed; set `Validated When` to `Phase 3 (mwpr-3-1)`; set `Validation Method` to a concrete description naming the structural checks; set `Outcome` to a one-sentence confirmation. The runtime-smoke-test side of the assumption (does `make worktree foo` actually work end-to-end against the live Docker stack?) is still pending and is the human's responsibility post-merge — surface this caveat in the Outcome cell explicitly so the audit trail records what was structurally vs runtime-validated.

If the row's evidence does not support a change (e.g., the evaluator's Phase 4 surfaced a structural finding that means the idiom was NOT correctly applied), leave A5 as Pending and note in the documentation-result handoff under "Assumption Log audit" notes why.

Other rows (A1–A4 already Confirmed, A6–A9 either scoped to later phases or already settled) are not in scope for this task. Note this in the handoff's Assumption Log audit block.

## Step 3b — Deviation Meta-Counter Update

Read `meta.deviation_tracking` in `tasks/index.yaml`. The expected case for `mwpr-3-1` is `deviations: []` — no entries, no meta-counter update needed. If the generator's handoff recorded one or more `budget_counted: true` deviations:

1. Append each deviation to this task's `deviations` array in the index entry.
2. Increment `meta.deviation_tracking.current_count` by the number of `budget_counted: true` entries.
3. Append `mwpr-3-1` to `meta.deviation_tracking.tasks_with_deviations` if not already present.

Skip the meta-counter update if all entries are `budget_counted: false` (pre-approved planner divergences or out-of-task-scope notes).

## Step 4 — Diagrams

The task's `diagrams` array is empty. Skip the diagram evaluation step. Confirm in the doc handoff that diagrams were considered but not affected.

## Step 5 — Craft the commit message

You do NOT run `git commit`. Craft the message string and return it in the documentation-result handoff's `commit_message` field; the orchestrator executes the commit after you return.

Use the format `[task-id]: type - summary` where type is `feat` (a Makefile feature addition is `feat`-flavoured, not `chore`):

```
[mwpr-3-1]: feat - Add worktree Makefile targets wrapping ./scripts/worktrees/ composites

Append four wrapper targets — worktree, worktree-docker,
worktree-merge, worktree-cleanup — to Makefile before the trailing
%: no-op. Each target is a one-liner using the established
$(filter-out $@,$(MAKECMDGOALS)) positional-arg idiom; worktree-docker
also accepts an optional from=premium|free via $(if $(from),--from $(from)).

Closes Phase 3 of manual-worktrees-and-parallel-mode-removal.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Leave the `Co-Authored-By` line as the literal placeholder `{orchestrator will substitute}` — do NOT fill in your own model identity. The orchestrator's commit step substitutes the committing model's name at commit time; if you fill in your documentation-step model name, the commit-time substitution overwrites your value and the handoff's recorded co-author no longer matches the committed audit trail.

Keep the first line under 72 characters. If the task failed, note the failure reason in the body and use `chore - Record mwpr-3-1 failure` instead.

## Step 6 — Write the process reflection

Write a brief process reflection to `<spec_path>/tasks/mwpr-3-1/handoffs/process-reflection-documentation.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns: failed Read/Edit/Bash calls, retries, files that were hard to locate, repeated search attempts. Do not describe what you documented — that belongs in the documentation-result handoff.

## Output

Return your results using the documentation-result handoff format defined in `.context/praxis/templates/handoff/documentation-result.md`. Include:

- The session file path.
- The final task status (`passed` or `failed`).
- Any top-level index fields updated (`current_phase`, `next_task`).
- The `commit_message` string with the literal `{orchestrator will substitute}` placeholder preserved.
- The Assumption Log audit notes block (which rows were considered, which were updated, which were left as-is, and why).
- The deviation meta-counter update result (no-op or count incremented + tasks_with_deviations appended).
- Whether any follow-on tasks are recommended (expected: none; the next task is `mwpr-3-review` per the pipeline).

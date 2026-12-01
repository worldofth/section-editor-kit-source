# Documentation — mwpr-2-1

You are the documentation step for `mwpr-2-1`. The generator and evaluator have completed. Your job is to record the progress session, update the task index, evaluate diagrams, craft the commit message, and write a process reflection.

You do not modify source code, run tests, or make implementation decisions. You do not commit (the orchestrator owns commits; you produce the commit message string).

## Context the orchestrator passes you

- `spec_path`: `/data/projects/wp-component-editor/.context/praxis/specs/manual-worktrees-and-parallel-mode-removal`
- `task_id`: `mwpr-2-1`
- `task_title`: `Move and reshape worktree scripts to ./scripts/worktrees/, delete three, add two composites`
- `task_complexity`: `4hr`
- `generator_summary`: from the latest generator handoff under `handoffs/`
- `deviation_details`: from the generator handoff's Deviations section (this task expects one or more deviations around docker-layout pin-points and/or the Traefik scope decision)
- `evaluator_results`: from the latest evaluator handoff
- `overall_status`: `passed` or `failed`
- `last_session`: current last session number from `progress/index.yaml`
- `is_retry`: whether this is a retry attempt
- `lessons_applied`: which prescribed lessons the generator reported applying
- `prescribed_lessons`: `[refactors-replace]` (plus the generator may have voluntarily applied `sweep-table-in-handoff`)
- `diagrams`: `[]` (empty for this task)

## Working directory

Prefix every Bash command with `cd /data/projects/wp-component-editor && ...`. Use the Read/Edit/Write tools for file operations.

## Step 1: Write the progress session file

Determine the next session number: `last_session + 1`. Write to `{spec_path}/progress/session-{NNN}.md` (zero-padded to three digits). Use the **deviation session variant** from `.context/praxis/templates/session.md` because this task is expected to have at least one deviation (docker-layout reality vs the plan's pin-points, and/or the Traefik-routing scope decision).

If the generator handoff's Deviations section is empty AND the evaluator's deviation audit confirms there is nothing to record (the plan's pin-points happened to be exactly accurate), use the standard session variant instead and note in your handoff that the deviation variant was not needed.

Required content sections:

- **Summary** — one or two sentences capturing what was done and the evaluator verdict.
- **What changed** — describe the script set replacement: three deletions, six reshapes, two new composites. Ground the description in the actual files in the diff, not in the plan. Run `git status` and `git diff --stat` first to see the actual changes.
- **Reshape pin-points applied** — reference the generator's reshape pin-point matrix from the handoff. Don't repeat the full matrix here; cite that it lives in `tasks/mwpr-2-1/handoffs/generator-result-{N}.md` and call out any pin-points that diverged from the plan.
- **Deviations from plan** (deviation variant only) — for each deviation: what the plan called for, what actually happened, why. Lift the wording verbatim from the generator handoff's Deviations section — deviations are load-bearing and lossy paraphrase weakens the audit trail. Likely deviations: docker-layout pin-points (container names, .env paths), and Traefik-routing scope decision.
- **Lessons applied** — for `refactors-replace`: how it influenced the work (old scripts deleted, no dual-path preservation, orphan sweep confirmed zero stragglers). If the generator voluntarily applied `sweep-table-in-handoff`, record that too.
- **Validation** — type-check / lint / test / build verdicts from the evaluator. Note that shell-script smoke-test verification is deferred to the human post-merge (per the spec's Testing Strategy section: "Manual smoke tests are the canonical verification" for Phase 2).

Write as flowing prose with complete sentences. Use bullet lists only where a list is genuinely clearer (e.g., the reshape pin-point summary).

## Step 2: Update the progress index

Read `{spec_path}/progress/index.yaml`. Edit it to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append a new entry:
   ```yaml
     - number: {N}
       timestamp: {ISO timestamp}
       task_id: mwpr-2-1
       task_title: "Move and reshape worktree scripts to ./scripts/worktrees/, delete three, add two composites"
       status: passed | failed
       type: deviation | standard | retry
       file: session-{NNN}.md
       lessons_applied: [refactors-replace]
   ```

Choose `type` based on what happened: `deviation` if the generator recorded deviations, `retry` if `is_retry` is true (and the deviation is also retry-related, prefer `retry`), `standard` if zero deviations.

Two-step order: Write the `.md` file first, then Edit the index. The index must never reference a file that does not exist.

## Step 3: Update task status and index fields

Read `{spec_path}/tasks/index.yaml`. Find the entry for `mwpr-2-1` and update:

1. **status** — `passed` or `failed` based on `overall_status`. If the orchestrator passed a `task_status_intent`, honour it.
2. **failure_count** — if `status: failed`, increment by 1. If `passed`, leave unchanged (do not reset).
3. **last_failure_reason** — if failed, brief description (e.g., "evaluator finding: orphan reference to deleted script in X"). If passed, clear to empty.

Top-level index fields:

4. **current_phase** — `mwpr-2-1`'s phase is 2. If `current_phase` at the top of the index is less than 2, update to 2. Otherwise leave.
5. **next_task** — compute the next task using priority order:
   - Retry candidates first (status=failed, failure_count<3, by phase then position).
   - Then next pending task with all dependencies passed/superseded (by phase then position).
   - If none, set `next_task` to `null`.

   After `mwpr-2-1` passes, `mwpr-2-review` becomes the next task (its only dependency is `mwpr-2-1`).

## Step 3a: Assumption Validation Log audit

The spec at `{spec_path}/spec.md` has an Assumption Validation Log section with rows A1 through A9. **Audit A1, A2, A3, A4 only — they are the rows scoped to Phase 2.** Do NOT audit A5–A8 (which are scoped to later phases) or A9 (already confirmed by Phase 1). Auditing out-of-scope rows wastes effort and risks introducing incorrect status updates against evidence the row was not designed to consume.

For each of A1–A4, check whether the generator's diff + evaluator's verdict supports a status change from "Pending" to one of: **Confirmed**, **Challenged**, **Invalidated**, **Refined**.

Phase 2 rows in detail:

- **A1**: "Three scripts can be deleted entirely without functional loss" — if `mwpr-2-1` passed evaluator and the deletion-completeness sweep is clean, set to **Confirmed**. Validation Method: "Phase 2 (mwpr-2-1): three scripts deleted via `git rm`, orphan-reference sweep returns zero matches outside audit-trail locations". Outcome: one sentence.
- **A2**: "Composite scripts are the right wrapper shape" — partial evidence. The composites exist and pass mechanical checks; the runtime smoke-test is deferred. Set to **Confirmed** if structural; or leave **Pending** if the runtime verification is genuinely the load-bearing evidence. Note the decision in your handoff.
- **A3**: "Filesystem-state-as-truth for cleanup is reliable" — the cleanup script's filesystem-state detection exists in the code. Set to **Confirmed (structural)** or leave **Pending (runtime smoke-test outstanding)**. Document the decision.
- **A4**: "Domain asymmetry is coherent" — confirmed by the generator's nginx-config write to `wt-<id>.${APP_URL}` while the directory/branch drops `wt-`. Set to **Confirmed**.

For each row, perform the Edit on `spec.md` if the evidence supports a change. Record the decisions in your documentation handoff's "Assumption Log audit" notes block: which rows were considered, which were updated, which were left as-is, and why.

## Step 3b: Deviation meta-counter update

The task index's `meta.deviation_tracking` block exists. If the generator's `deviations` array has entries with `budget_counted: true`:

1. Count those entries (call it `n`).
2. Increment `meta.deviation_tracking.current_count` by `n` (not 1 — the counter tracks individual deviations, not tasks).
3. Append `mwpr-2-1` to `meta.deviation_tracking.tasks_with_deviations` if not present and `n > 0`.

Deviations that are `pre_approved: true` and `budget_counted: false` (planner divergences settled at plan time) do NOT increment the counter. Deviations that are orchestrator-level (out-of-task-scope) with `budget_counted: false` also don't.

The Phase 2 plan's Deviation Budget anticipates ~1 budget-counted deviation here. Most reshape-pin-point discoveries should be `budget_counted: true` (runtime divergence from the plan); the Traefik scope decision may be `pre_approved: false, budget_counted: true` OR `pre_approved: false, budget_counted: false` with a notes field — the generator's classification governs.

## Step 4: Evaluate diagrams (skip)

The task's `diagrams` array is empty. Skip this step.

## Step 5: Craft the commit message

Reminder: you do NOT run `git commit`. You produce the message string; the orchestrator commits.

Format:

```
[mwpr-2-1]: refactor - Re-home and reshape worktree scripts to ./scripts/worktrees/

Move six worktree-management scripts from .frameworks/praxis/scripts/ to
./scripts/worktrees/, reshape each for human-driven manual-worktree use
(positional <id> args, drop praxis/task- branch prefix, drop wt- directory
prefix, error-on-collision, --from premium|free flag, safety-flipped cleanup,
filesystem-state detection). Delete three scripts whose functionality is
obsolete: worktree-hosts.sh, worktree-registry.sh, worktree-cleanup-all.sh.
Add two new composite scripts: create.sh (lightweight) and create-docker.sh
(setup + wp-setup + nginx + reload).

The old location .frameworks/praxis/scripts/ becomes empty; the directory
itself stays in place. Container names, .env paths, and nginx mount paths
realigned to the current per-site docker layout (premium-site/ and free-site/
subdirectories with wce_<site>_* container names).

Co-Authored-By: claude-haiku-4-5 <noreply@anthropic.com>
```

Adjust the first body paragraph based on what actually changed (cross-reference the generator handoff's Files Changed section). If deviations occurred, mention them briefly in a third paragraph. Keep the first line under 72 characters. Use your actual model name in `Co-Authored-By`.

For type, use `refactor` — this is a clear refactor (replace old approach with new), not a `feat` (no new user-facing capability beyond what existed) and not a `chore` (substantive code change, not bookkeeping).

If the task `failed`, change the type to `fix` and note the failure reason in the body.

## Step 6: Write process reflection

Write `{spec_path}/tasks/mwpr-2-1/handoffs/process-reflection-documentation.md` using the format in `.context/praxis/templates/handoff/process-reflection.md`. Focus on friction patterns encountered during documentation: failed Read/Edit/Bash calls, retries, files that were hard to locate, repeated search attempts. Do not describe what you documented.

## Output format

Return your results using the documentation result handoff format at `.context/praxis/templates/handoff/documentation-result.md`. Include:

- The session file path
- The session number
- Final task status
- Top-level index fields updated (`current_phase`, `next_task`)
- The commit message string
- Assumption Log audit notes
- Deviation meta-counter update (n, current_count before/after, tasks_with_deviations before/after)
- Any follow-on tasks carried forward (none expected for Phase 2 unless the evaluator surfaced something that the human flagged for next phase)

You are the documentation step for `mwpr-4-1` — the targeted excision of parallel-mode content from `.frameworks/praxis/routes/work-next/SKILL.md` and the matching rewrite of `.frameworks/praxis/diagrams/orchestrator-control-flow.md`.

This documentation step adapts `.context/praxis/templates/documentation/deviation.md`. The deviation variant is chosen even though the deliverable surface is well-defined, because the cut surface is large (nineteen cuts across two files; line-number drift across deletions is a known risk) and any line-shift adjustments the generator records as deviations need a dedicated section in the progress session. If the generator landed cleanly with no deviations, the deviation session's "Deviations from Plan" section reads "no deviations recorded — generator landed all 19 cuts byte-for-byte against the cut-list anchors" rather than being absent.

Your working directory is `/data/projects/wp-component-editor/`.

Read `.context/praxis/templates/documentation/deviation.md` for the full schema. Apply it with the following task-specific adaptations.

## Context from the orchestrator

- `spec_path`: `/data/projects/wp-component-editor/.context/praxis/specs/manual-worktrees-and-parallel-mode-removal`
- `task_id`: `mwpr-4-1`
- `task_title`: "Excise parallel mode from work-next/SKILL.md and rewrite orchestrator-control-flow.md"
- `task_complexity`: `1hr`
- `generator_summary`: passed via the orchestrator from the latest `handoffs/generator-result-N.md`
- `deviation_details`: passed via the orchestrator from the generator's handoff Deviations section (may be empty)
- `evaluator_results`: passed via the orchestrator from the latest `handoffs/evaluator-result-N.md`
- `overall_status`: `passed` (this prompt is only invoked on a passing run; orchestrator handles failed-status routing)
- `last_session`: passed by the orchestrator
- `is_retry`: passed by the orchestrator (true if iteration N > 1)
- `lessons_applied`: passed by the orchestrator from the generator's `### Lessons Applied` section
- `prescribed_lessons`: `[handoff-runtime-read, sweep-table-in-handoff]`
- `diagrams`: `[../../../../frameworks/praxis/diagrams/orchestrator-control-flow.md]` (the diagram is owned by this task)

## DO NOT COMMIT — Hard Constraint

You MUST NOT run `git add`, `git commit`, `git push`, `git reset`, `git rebase`, or any other state-changing git command. The orchestrator owns the commit step. Your only deliverable is the documentation handoff at `handoffs/documentation-result.md` containing the `commit_message` field for the orchestrator to execute.

Read-only git commands (`git status`, `git diff`, `git diff --stat`, `git log`, `git show`) ARE encouraged — use them to ground the progress entry in reality.

## Step 1: Write the Progress Session File

Determine the next session number: `last_session + 1`.

Write `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/progress/session-{NNN}.md` (zero-padded to 3 digits).

Use the **deviation session template** from `.context/praxis/templates/session.md`. Required sections:

- `## Summary` — 1-2 sentences. Cite the file line-count change (e.g., "SKILL.md: 644 → 332 lines (-312)") and the diagram delta. Cite the seven post-edit verification commands all passed (or which failed if any).
- `## What Changed` — narrate the cut surface: nine cuts to SKILL.md (six contiguous deletions, three surgical edits), ten cuts to the diagram (one subgraph deletion, six surgical edits including changelog/intro/rule renumbering, three orphan-node cleanups). Describe the diagram's connectivity preservation (the direct `CHECK_ALL_COMPLETE -->|No| CHECK_PHASE_DONE` edge replacing the WAS_PARALLEL branch). Cite specific anchor sentences for the most surgical edits.
- `## Deviations from Plan` — if the generator's deviation_details is empty, write "no deviations recorded — generator landed all 19 cuts byte-for-byte against the cut-list anchors with no line-shift compensation required". If deviations exist, narrate each: what the plan called for, what actually happened, why. The plan-versus-reality framing is canonical.
- `## Lessons Applied` — for each prescribed lesson:
  - `handoff-runtime-read`: state whether the generator applied reverse-order discipline OR top-down-with-fresh-Read, and confirm anchor sentences matched live files (no re-derivation needed).
  - `sweep-table-in-handoff`: confirm the Cut Sweep table is present in `generator-result-N.md`, enumerates 19 rows, and each disposition is concrete (no `skipped` rows without a cited reason).
- `## Validation` — cite the seven post-edit verification commands' results from the evaluator handoff. SKILL.md line count, SKILL.md parallel-grep count = 0, diagram parallel-grep count = 0, diagram orphan-identifier count = 0, Rule 5 H3 = 0 matches, Rule 4 H3 = 1 match, Mermaid parse result. No `npm run type-check` / `lint` / `test` / `build` were run (validations: `[]` for this task).

Write as flowing prose with complete sentences. Markdown tables where genuinely clearer (e.g., a cut-disposition summary table); bullets where genuinely list-shaped.

## Step 2: Update the Progress Index

Read `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/progress/index.yaml`. Edit to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append the new entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp at session-write time}
    task_id: mwpr-4-1
    task_title: "Excise parallel mode from work-next/SKILL.md and rewrite orchestrator-control-flow.md"
    status: passed
    type: deviation
    file: session-{NNN}.md
    lessons_applied: [handoff-runtime-read, sweep-table-in-handoff]
```

Two-step pattern: write the `.md` file first, then Edit the index. The index never references a missing session file.

## Step 3: Update Task Status

Read `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/tasks/index.yaml`. Edit:

**Task-level (the row matching `id: mwpr-4-1`):**

1. `status: passed`
2. `failure_count: 0` (unchanged on pass)
3. `last_failure_reason: ""` (cleared on pass)
4. `deviations:` — if the generator recorded deviations, append each as a budget-counted entry with `pre_approved: false`, `budget_counted: true`, and a `notes:` line summarising the scope. If no deviations recorded, leave as empty array `[]`.

**Top-level index fields:**

5. `current_phase`: leave at 4 (phase 4 advancement happens at `mwpr-4-review`, not here).
6. `next_task`: set to `mwpr-4-2` — the next pending task in phase 4 whose dependency (`mwpr-4-1`) is now passed.

**Meta-level deviation tracking:**

7. If deviations were recorded in step 4, increment `meta.deviation_tracking.current_count` by the number of new deviations and append `mwpr-4-1` to `meta.deviation_tracking.tasks_with_deviations` (if not already present).

## Step 4: Diagram Evaluation

The diagrams array for this task is `[../../../../frameworks/praxis/diagrams/orchestrator-control-flow.md]` — the diagram was rewritten as part of the generator's deliverable. The diagram is NOT pending an update; it has been edited inline. Confirm via `git diff --stat .frameworks/praxis/diagrams/orchestrator-control-flow.md` that the diagram was modified by this task. State this fact in the session under a `## Diagram Update` heading: "orchestrator-control-flow.md rewritten inline as part of this task's deliverable — no separate diagram-update follow-up required".

No other diagrams are affected. The other praxis diagrams (`task-execution-pipeline.md`, `feedback-loop.md`, `template-composition-flow.md`) are mode-agnostic and require no update.

## Step 5: Assumption Validation Log Audit

The spec's Assumption Validation Log row most directly relevant to this task is **A7** ("Excising parallel mode from `work-next/SKILL.md` is clean line-range deletion + 3 small surgical edits; zero dangling cross-references"). Read `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/spec.md` and Edit the A7 row:

- **Current Status**: `Confirmed` (assuming clean pass; if the generator surfaced unexpected dangling cross-references as deviations, downgrade to `Refined` and cite the deviation in the Outcome cell).
- **Validated When**: `Phase 4 (mwpr-4-1)`
- **Validation Method**: cite the seven post-edit verification commands' results plus the surgical-diff scope-containment audit's clean verdict.
- **Outcome**: cite the line-count delta (e.g., "SKILL.md 644 → 332 lines; rg -c 'parallel|worktree|wt-|praxis/task-' returns 0; rg -c 'parallel|worktree|wt-|WAS_PARALLEL' against the diagram returns 0; cold-read confirms parallel mode is undetectable in both files").

If the generator's deviations were substantive (e.g., revealed off-by-one line shifts not captured in the cut-list), update the row to `Refined` and cite the specific deviation. The "off-by-one shifts after surgical edits" failure mode mentioned in the Deviation Budget § Phase 4 prediction is exactly what `Refined` would capture if it surfaced.

## Step 6: Commit Message

Craft a commit message and place it in the `commit_message` field of your handoff. The orchestrator will use it verbatim with `git commit`.

Format:

```
[mwpr-4-1]: refactor - Excise parallel-mode content from work-next SKILL and orchestrator diagram

work-next/SKILL.md: 644 → {actual} lines. Removed entire Parallel Execution Mode and
Error Recovery -- Parallel Mode H2 sections plus three surgical edits (Task Status
Intent crash example, Continuation Logic Rule 3, What-You-Do-NOT-Do parallel-mode
git commands). Continuation Logic rules renumbered 4→3 and 5→4.

orchestrator-control-flow.md: parallel_exec subgraph removed (lines 146-221),
WAS_PARALLEL decision branch replaced with direct CHECK_ALL_COMPLETE → CHECK_PHASE_DONE
edge, parallel CSS class + class assignment removed, six parallel-rationale bullets
in Key Design Decisions removed, intro rewritten as sequential-only, changelog entry
added.

Lessons applied: handoff-runtime-read (reverse-order deletion discipline against
cut-list anchor sentences); sweep-table-in-handoff (19-row Cut Sweep table in
generator handoff).

Co-Authored-By: <model> <noreply@anthropic.com>
```

Use `refactor` as the type if the deliverable was a clean structural excision. Use `fix` if a deviation surfaced a bug-in-the-cut-list that the generator corrected. Use `chore` ONLY for trivial bookkeeping edits — for this task surface, `refactor` is the correct default.

The orchestrator substitutes the `<model>` placeholder with its committer identity at commit time.

## Step 7: Process Reflection

Write `handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on:

- Whether the deviation-template's deviation section was used productively or was dead overhead
- Whether the seven post-edit verification commands were sufficient acceptance evidence at documentation time, or whether additional spot-checks would have caught residual parallel-mode references that mwpr-4-2's downstream evaluation would surface
- Any patterns suggesting template improvements for `documentation/deviation.md` or for praxis-route-update task documentation generally

## Step 8: Documentation Handoff

Write `handoffs/documentation-result.md` per `.context/praxis/templates/handoff/documentation-result.md`. Include:

- `session_file`: `progress/session-{NNN}.md`
- `task_id_marked_passed`: `mwpr-4-1`
- `next_task_set_to`: `mwpr-4-2`
- `deviations_recorded`: 0 or N
- `assumption_log_updates`: `[A7]`
- `diagram_updates`: `inline (orchestrator-control-flow.md)`
- `commit_message`: the message from Step 6

## What You Do NOT Do

- Do NOT run any state-changing git command (no `git add`, `git commit`, `git push`, `git reset`, `git rebase`).
- Do NOT modify source files (`.frameworks/praxis/routes/work-next/SKILL.md`, `.frameworks/praxis/diagrams/orchestrator-control-flow.md`) — those are the generator's deliverable and have already landed.
- Do NOT re-run validations — the evaluator has already produced its verdict; trust its findings.
- Do NOT touch `lessons/index.yaml`, `parallel-mode-debt.md`, `worktree-test-sync.md`, or `lessons-compliance.md` — those are the surface of `mwpr-4-2`. If the generator's deliverable touched any of those by mistake, escalate via the documentation handoff's notes section; do not "fix it up" yourself.

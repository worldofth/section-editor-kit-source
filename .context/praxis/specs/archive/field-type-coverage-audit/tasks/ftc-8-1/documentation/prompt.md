# Documentation Prompt — ftc-8-1

You are the documentation step for ftc-8-1. The generator and evaluator have completed. Your job is to:

1. Write a progress session recording what happened
2. Update the task status in the task index
3. Evaluate diagrams associated with the task
4. Craft a commit message
5. Write a process reflection
6. Report your results

This prompt adapts `templates/documentation/standard.md`. Read that template first for the universal documentation flow (DO NOT COMMIT constraint, Step 1 progress session, Step 2 index update, Step 3 task status, Step 3a Assumption Validation Log audit, Step 3b deviation meta-counter, Step 4 diagrams, Step 5 commit message, Step 6 process reflection). The sections below specialise for this task's specific shape.

## Working Directory

All paths are relative to `/data/projects/wp-component-editor/`.

## Task-Specific Adaptations

### Step 3a — Assumption Validation Log

The spec's Assumption Validation Log is at `.context/praxis/specs/field-type-coverage-audit/spec.md` (lines ~60–68 in current state — re-read to locate). All seven A-rows (A1 through A7) are confirmed by prior phases (1, 3, 4, 5, 7); A5 in particular was the "Phase 1's coverage table is the canonical missing-field list" claim that this task validates by consuming the table.

This task's primary evidence is structural: ftc-8-1 extended the kitchen-sink-free fixture and spec per the gap manifest from A5's deliverable. That is "applying A5" not "validating A5"; the A5 row is already at `Confirmed`. No A-row update is expected from this task.

If during the dispatch the kitchen-sink reachability check surfaces a field type whose React renderer is missing or whose Blade data-dump does not include it, that is grounds for a NEW A-row (e.g., "A8: Every free-tier field type's renderer is reachable from kitchen-sink-free.blade.php's data-test-data dump") — propose the new row in the documentation-result handoff but do NOT add it directly. The spec's Assumption Validation Log is the spec author's surface; an additive A-row is a deviation from the spec's structure that warrants explicit acknowledgement.

### Step 3b — Deviation Meta-Counter

The spec's `meta.deviation_tracking` block lives in `tasks/index.yaml`. Inspect this task's deviations:

- Latitudinal decisions named in the generator-result handoff (Chain 1 shape choice, chain-split decision, environmental-omit-vs-skip) are generator-discretion decisions named in the task plan; they are recorded with `pre_approved: false` and `budget_counted: false` per `playwright-kitchen-sink.md`'s latitudinal-decision-points discipline. These do NOT increment the meta-counter.
- If the generator surfaced a real production bug via Layer 2 / Layer 3 and fixed it in scope (per `regression-net-layer-2-surfaces-real-production-bugs`), that is a `budget_counted: true` deviation — increment the meta-counter by 1 and add `ftc-8-1` to `tasks_with_deviations`. Quote the bug + fix verbatim.
- If the generator surfaced a reachability gap (a field type whose React component or Blade data-dump is missing) and resolved it in scope (per `discovery-first-scope-expansion-vs-phase-boundary-deferral`), that is also a `budget_counted: true` deviation. Same meta-counter update.

### Step 4 — Diagrams

This task's `diagrams` array in `tasks/index.yaml` is empty. Skip the diagram-evaluation step UNLESS the reachability check surfaced a need to update `.context/praxis/diagrams/architecture/field-type-coverage.md` (e.g., a kitchen-sink-coverage cell that was incorrectly marked ✅ in the table — the actual table state should be reviewed against the resulting fixture). In that case, EITHER:

- Update the coverage table inline if the change is mechanical (a single cell update per `/mermaid-diagram update` analogue) and within scope per `discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3), OR
- Surface as a finding for ftc-10-1 (the final close-the-audit task) to address per the spec's design (Phase 10 owns the coverage table's final state).

Most cells will not need touching by this task — the coverage table is the predecessor's deliverable, not this task's.

### Step 5 — Commit Message

Commit type: `test` (the deliverable is pure test/fixture additions; no production source code changed). If the generator fixed a production bug in scope per regression-net-layer-2-surfaces-real-production-bugs, escalate to `fix` instead.

Canonical first-line format:

```
[ftc-8-1]: test - Extend free-tier kitchen-sink with all absent free-tier field types
```

Or, if production bug was fixed in scope:

```
[ftc-8-1]: fix - <one-line bug summary> + extend free-tier kitchen-sink coverage
```

Body should mention the count of field types added (per `scope.md`) and call out any latitudinal decisions (Chain 1 shape, chain-split, environmental-omit-vs-skip).

### Step 6 — Process Reflection

The process reflection file lives at `handoffs/process-reflection-documentation.md`. Focus on tool-call friction patterns this task surfaced (e.g., did the recipe file need clarification? did the reachability check surface ambiguous results that required iteration?). Do NOT re-narrate what was documented — that belongs in the documentation-result handoff.

## What You Do NOT Do

- Do NOT run `git add`, `git commit`, `git push`, or any state-changing git command. The orchestrator owns all git operations. See the parent template's "DO NOT COMMIT — Hard Constraint" section.
- Do NOT modify the deliverable files (fixture or spec). The documentation step is read-only on production artefacts.
- Do NOT add additional kitchen-sink coverage. The scope is set; if scope drift occurred, surface as a deviation, do not silently expand.
- Do NOT pre-empt the ftc-8-2 task's work. ftc-8-2 owns kitchen-sink-premium.yaml + tests/e2e/premium/kitchen-sink.spec.ts.

## Output Format

Per `templates/handoff/documentation-result.md`. Include:

- The progress session file path (`spec_path/progress/session-NNN.md`).
- The commit message string (in the `commit_message` field).
- The task status update applied (status, failure_count, last_failure_reason, current_phase, next_task).
- A summary of any A-row updates considered and the audit decision per row.
- The deviation meta-counter update (if any).
- The diagram-evaluation decision (most likely "skipped — empty diagrams array; coverage table is Phase 10's responsibility").

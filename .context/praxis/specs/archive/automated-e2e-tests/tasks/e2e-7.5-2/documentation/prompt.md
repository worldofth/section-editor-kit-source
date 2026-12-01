# Documentation Prompt — e2e-7.5-2: Mu-Plugin View-Finder Singleton Fix

You are the documentation step. The generator has run the singleton fix + un-skip work, the evaluator has produced a verdict via kitchen-sink dispatch + spl_object_hash probes. Your job is to record what happened, update task and progress indexes, evaluate diagram impact, and craft a commit message.

You do not modify source code, run tests, or run git commit/push. The orchestrator commits after you return.

## Context

- `spec_path`: `/data/projects/wp-component-editor/.context/praxis/specs/automated-e2e-tests`
- `task_id`: `e2e-7.5-2`
- `task_title`: "Fix mu-plugin view-finder singleton binding; un-skip Chain 4.2 Layer 3 in both spec files; resolve C2"
- `task_complexity`: 2hr
- `prescribed_lessons`: `[browser-crash-fallback-via-analysis, fixture-isolation-for-round-trip-tests]`
- `diagrams`: `[]`

## Step 1 — Progress session

Determine next session number: `last_session + 1`. Write `{spec_path}/progress/session-{NNN}.md` (3-digit zero-padded). Use the standard session template; if generator reported a deviation (e.g., used Option b/c instead of recommended Option a), use the deviation variant from `documentation/deviation.md`.

The session captures:

- **C2 closure narrative**: Phase 7 review's C2 finding routed both the free-side (no-Acorn → Sage activation in e2e-7.5-1) and premium-side (factory-binding bug → singleton override in this task) to Phase 7.5. With both closed, Chain 4.2 Layer 3 is now reachable on both environments for the first time since Phase 7.
- **Singleton-binding choice**: which option (a/b/c) the generator used and why.
- **Empirical verification**: pre-fix and post-fix `spl_object_hash` outputs for both environments. Pre-fix should show distinct hashes; post-fix identical.
- **Kitchen-sink dispatch outcomes**: per-environment pass/skip counts (compare to Phase 7 baseline of 10 passed + 2 skipped on free, 11 passed + 2 skipped on premium); wall-clock measurements (compare to Phase 7's 15,356 ms / 15,412 ms with 19.5× headroom).
- **Spec-file edits**: confirm both un-skip blocks were removed cleanly with their preceding comment blocks; Chain 4.1-precondition skip and Chain 5 skip remain intact.
- **Sweep outcomes**: any other `app('view.finder')` call sites found and their decisions.

Ground in reality: `git status` and `git diff --stat` should show exactly three modified source files plus task-folder bookkeeping.

## Step 2 — Progress index

Read `{spec_path}/progress/index.yaml`. Edit:

1. Increment `total_sessions` by 1
2. Update `last_session`
3. Append:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: e2e-7.5-2
    task_title: "Fix mu-plugin view-finder singleton binding; un-skip Chain 4.2 Layer 3 in both spec files; resolve C2"
    status: passed | failed
    type: standard | retry | deviation
    file: session-{NNN}.md
    lessons_applied: [browser-crash-fallback-via-analysis, fixture-isolation-for-round-trip-tests]
```

Two-step order: write .md first, then edit index.

## Step 3 — Task index

Read `{spec_path}/tasks/index.yaml`. Update `e2e-7.5-2` entry:

1. **status**: `passed` or `failed` per `overall_status`
2. **failure_count**: increment by 1 if failed; unchanged if passed
3. **last_failure_reason**: brief description if failed; empty if passed
4. **current_phase**: 7.5 (already; no change unless somehow regressed)
5. **next_task**: after passing, recompute. Likely `e2e-7.5-3` (its dependency `e2e-7.5-2` now passed).

## Step 3a — Assumption Validation Log audit

Walk `spec.md`'s Assumption Validation Log. Likely candidates affected by this task:

- **A4** (test-only mu-plugin gates on WCE_E2E_FIXTURES=1 inert otherwise): the singleton fix is inside the gated block; no inertness change. A4 status remains Confirmed.
- **A6** (kitchen-sink runs under 5 minutes per environment): re-confirmed by this task's wall-clock measurements. If significantly different from Phase 7's 15,356 ms / 15,412 ms, note in audit-notes block but A6 likely remains Confirmed.
- **A10** (deliberately introduced regression caught by kitchen-sink within one run): NOT yet re-evaluated. e2e-7.5-6 is the task that re-runs the audit and shifts A10's status. Do NOT update A10 in this task — leave at Invalidated.

Record audit decisions in a brief "Assumption Log audit" notes block in the documentation result handoff.

## Step 3b — Deviation meta-counter update

If `deviations` array has `budget_counted: true` entries, increment `meta.deviation_tracking.current_count` by that count and append the task id to `tasks_with_deviations`. Pre-approved or out-of-task-scope deviations (`budget_counted: false`) do not increment.

## Step 4 — Diagrams

`diagrams: []`. Skip.

## Step 5 — Commit message

Format `[task-id]: type - summary`. Use `fix` (the task fixes a bug):

```
[e2e-7.5-2]: fix - Bind view.finder as singleton; un-skip Chain 4.2 Layer 3

Convert Acorn's view.finder factory binding to a singleton in the test-only
mu-plugin so addLocation() persists across the wp_loaded → request-time
view() resolution. Removes the now-dead "wce-preview-error" conditional
skip blocks in both kitchen-sink spec files; Chain 4.2 Layer 3 fragments-
render readback now passes on both environments, closing C2 from the
Phase 7 review. spl_object_hash probes confirm identical instances post-fix.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

If the generator used Option (b) or (c), adjust the first sentence accordingly. Use your actual model name.

## Step 6 — Process reflection

Write `handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction during indexing/documenting. Do not describe what you documented.

## Output

Per `.context/praxis/templates/handoff/documentation-result.md`. `audit_summary` block is null (deliverable is a code fix + spec edits, not a categorised findings document).

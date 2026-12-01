# Documentation Prompt — e2e-7.5-5: SectionEditor Warning Audit

You are the documentation step. The generator has audited the SectionEditor warning and produced a markdown findings document; the evaluator has confirmed verdict + cleanup invariant + scope-containment. Your job is to record what happened, update task and progress indexes, evaluate diagram impact, and craft a commit message.

You do not modify source code, run tests, or run git commit/push.

## Context

- `spec_path`: `/data/projects/wp-component-editor/.context/praxis/specs/automated-e2e-tests`
- `task_id`: `e2e-7.5-5`
- `task_title`: "Investigate [SectionEditor] Container 0: Missing required elements warning — diagnose source call site and either fix root cause or document workaround + Phase 8 follow-up; do NOT silently guard"
- `task_complexity`: 2hr
- `prescribed_lessons`: `[out-of-scope-validation, browser-crash-fallback-via-analysis]`
- `diagrams`: `[]`

## Step 1 — Progress session

Determine next session number: `last_session + 1`. Write `{spec_path}/progress/session-{NNN}.md` (3-digit zero-padded). Use the standard session template; if the generator chose the small-fix path (a deviation from audit.md's pure-no-fix default), use the deviation variant.

The session captures:

- **M2 closure narrative**: Phase 7 review's M2 finding (Medium-severity console-warning recurrence) routed to Phase 7.5. The audit identified the warning's call site in `src/main.tsx` (line 38 or 46), classified the cause (product bug / test-environment artefact / framework warning per the runbook), and chose a resolution path (small-fix / Phase-8-route / spec-adapt / no-action).
- **Resolution path taken** (cite from generator handoff's Coordination notes):
  - If small-fix: enumerate files modified, summarise the fix.
  - If Phase-8-route: name the new task entry's ID and scope.
  - If "warning resolved by upstream Phase 7.5 work": cite which earlier task likely closed it (probably e2e-7.5-2 singleton fix).
  - If test-environment artefact: name the recommendation (spec adapt / fixture adapt / no action).
- **Forbidden-resolution discipline confirmed**: explicit confirmation that NO silent-guard pattern was applied — no eslint-disable additions, no runtime suppression, no log-level downgrade. Per `lessons/out-of-scope-validation` (weight 5).
- **Deliverable path**: `tests/e2e/shared/section-editor-warning-diagnosis.md` exists and conforms to audit.md's default structure.

Ground in reality: `git status` should show the deliverable + (if applicable) bounded fix or new task entry. `git diff --stat` confirms the file count is within scope.

## Step 2 — Progress index

Read `{spec_path}/progress/index.yaml`. Edit:

1. Increment `total_sessions` by 1
2. Update `last_session`
3. Append:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: e2e-7.5-5
    task_title: "Investigate [SectionEditor] Container 0: Missing required elements warning — diagnose source call site and either fix root cause or document workaround + Phase 8 follow-up; do NOT silently guard"
    status: passed | failed
    type: standard | deviation | retry
    file: session-{NNN}.md
    lessons_applied: [out-of-scope-validation, browser-crash-fallback-via-analysis]
```

Two-step order: write .md first, then edit index.

If the generator took the small-fix path, the type is `deviation` (audit.md's no-fix default was deviated from); otherwise `standard`.

## Step 3 — Task index

Update `e2e-7.5-5` entry:

1. **status**: `passed` or `failed`
2. **failure_count**: increment if failed
3. **last_failure_reason**: brief description if failed, empty if passed
4. **current_phase**: 7.5 (no change)
5. **next_task**: after passing, `e2e-7.5-6` (its dependency `e2e-7.5-5` now passed)

If the generator chose the Phase-8-route, the new task entry the generator added to `tests/index.yaml` should already be in place — do NOT add it again. Just confirm it exists in your handoff.

## Step 3a — Assumption Validation Log audit

Walk `spec.md`'s log. Likely candidates affected:

- **A8** (scope-change-vs-regression heuristic): NOT directly exercised by this task. Remains Pending.
- **A10** (deliberate regression caught): NOT yet re-evaluated. e2e-7.5-6 will shift A10. Leave at Invalidated.

Record audit decisions in a brief "Assumption Log audit" notes block.

## Step 3b — Deviation meta-counter update

If the generator took the small-fix path, this is a runtime-discovered deviation from audit.md's default no-fix discipline. Record in the task's `deviations` array:

```yaml
deviations:
  - description: "Generator chose small-fix path (deviation from audit.md no-fix default) — bounded fix applied within < 30min / < 5 file budget per the task's small-fix exception clause."
    pre_approved: true   # The small-fix exception was named in the task plan, gated on deliverable-first ordering
    budget_counted: false
    notes: "Pre-approved planner divergence — the small-fix exception is documented in the task's prompt and notes file. Does NOT count toward meta.deviation_tracking.current_count."
```

The small-fix exception is explicitly named in the task prompt and notes file as an opt-in path; using it is a pre-approved planner divergence per `current convention_note` ("Pre-approved planner divergences do NOT count toward the per-task deviation budget").

If Phase-8-route was taken, no deviation entry needed (the route IS the audit.md default; no divergence).

## Step 4 — Diagrams

`diagrams: []`. Skip.

## Step 5 — Commit message

Format `[task-id]: type - summary`. Type depends on resolution path:

- **Audit-only / Phase-8-route**: `chore` (the deliverable IS the work product; no behavior change)
- **Small-fix path**: `fix` (a bug was fixed)
- **No-action / "warning resolved by upstream"**: `chore` (deliverable records the diagnosis)

Templates:

```
[e2e-7.5-5]: chore - Audit SectionEditor missing-elements warning (M2)

Investigate the [SectionEditor] Container 0: Missing required elements
console-error recurring during kitchen-sink-premium dispatches. {one-line
summary of the diagnosis: classification + resolution path}. Per
out-of-scope-validation lesson, no silent-guard suppression was applied;
{either: fix landed at <file>:<line>; or: routed to Phase 8 task
e2e-8-{slug}; or: warning resolved by upstream e2e-7.5-2 work}.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

Adjust the type and summary per resolution path. Keep first line under 72 characters.

## Step 6 — Process reflection

Write `handoffs/process-reflection-documentation.md` per the standard template. Focus on tool-call friction during indexing/documenting.

## Output

Per `.context/praxis/templates/handoff/documentation-result.md`. Populate the `audit_summary` block (this IS an audit-style task with a categorised findings document):

- Headline counts: number of warn-sites investigated (likely 4); number of findings (likely 1 Medium per the deliverable).
- Standing high/medium findings: cite from the deliverable's "Findings" section.
- Named out-of-scope observations: cite from the deliverable's "Out-of-scope observations" section.
- Routes audited: `src/main.tsx` lines 30–95 (the SectionEditor mount block).

# Documentation Prompt — e2e-7.5-4: Chain 4.3 React Reconciliation Save Round-Trip

You are the documentation step. The generator has authored Chain 4.3 in both kitchen-sink spec files; the evaluator has produced a verdict via full-suite mechanical checks + kitchen-sink dispatch. Your job is to record what happened, update task and progress indexes, evaluate diagram impact, and craft a commit message.

You do not modify source code, run tests, or run git commit/push.

## Context

- `spec_path`: `/data/projects/wp-component-editor/.context/praxis/specs/automated-e2e-tests`
- `task_id`: `e2e-7.5-4`
- `task_title`: "Author Chain 4.3: React reconciliation path with existing data (regression-net for pa-8.5-2 silent-data-loss class)"
- `task_complexity`: 6hr (largest Phase 7.5 task; opus-modeled generator)
- `prescribed_lessons`: `[data-layer-context-flow, playwright-spec-multi-layer-assertion-shape, fixture-isolation-for-round-trip-tests, wp-apifetch-parse-false-rejects]`
- `diagrams`: `[]`

## Step 1 — Progress session

Determine next session number: `last_session + 1`. Write `{spec_path}/progress/session-{NNN}.md` (3-digit zero-padded). Use the standard session template; if generator reported a deviation (e.g., React save selector differed from `#publish`, or the post-update redirect URL pattern was different), use the deviation variant.

The session captures:

- **Chain 4.3 narrative**: how the chain exercises the React-mode reconciliation path (load-and-save-without-edits cycle) — the canonical pa-8.5-2 trigger — that no other chain in the kitchen-sink covers. With Chain 4.3 (TypeScript safety-net layer) and Chain 5.1 (PHP/CMS layer) both authored, the kitchen-sink now has surfaces for both layers of pa-8.5-2's regression class.
- **Per-environment chain bodies**: structural shape identical (test.describe + beforeAll + afterAll + single test); environment-specific differences (kitchen-sink-free with three text fields vs kitchen-sink-premium with cta_link compound).
- **Latitudinal decisions** (per kitchen-sink template):
  - POM extraction: inline (Phase 7 precedent + premature-abstraction discipline).
  - Chain split: no split (per-chain wall-clock measurement well under 60s).
  - Environmental omit-vs-skip: both authored (TypeScript safety-net layer is bundled into both builds).
- **Per-environment wall-clock measurements**: from evaluator dispatch, compared to Phase 7 baseline (~15.4s per environment). Total kitchen-sink runtime should remain well under 300s budget.
- **Test count shifts**: free goes "11 passed + 1 skipped" → "12 passed + 1 skipped"; premium goes "13 passed + 0 skipped" → "14 passed + 0 skipped" (or actual observed counts).
- **React save surface verified**: confirm `#publish` is the WP "Update" button selector, post-update redirect URL pattern, success notice selector — all per the generator's Coordination notes.

Ground in reality: `git status` and `git diff --stat` should show two source files plus task-folder bookkeeping.

## Step 2 — Progress index

Read `{spec_path}/progress/index.yaml`. Edit:

1. Increment `total_sessions` by 1
2. Update `last_session`
3. Append:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: e2e-7.5-4
    task_title: "Author Chain 4.3: React reconciliation path with existing data (regression-net for pa-8.5-2 silent-data-loss class)"
    status: passed | failed
    type: standard | retry | deviation
    file: session-{NNN}.md
    lessons_applied: [data-layer-context-flow, playwright-spec-multi-layer-assertion-shape, fixture-isolation-for-round-trip-tests, wp-apifetch-parse-false-rejects]
```

Two-step order: write .md first, then edit index.

## Step 3 — Task index

Update `e2e-7.5-4` entry:

1. **status**: `passed` or `failed`
2. **failure_count**: increment if failed, unchanged if passed
3. **last_failure_reason**: brief description if failed, empty if passed
4. **current_phase**: 7.5 (no change)
5. **next_task**: after passing, `e2e-7.5-5` (its dependency `e2e-7.5-4` now passed)

## Step 3a — Assumption Validation Log audit

Walk `spec.md`'s log. Likely candidates affected:

- **A6** (kitchen-sink runs under 5 minutes per environment): re-confirmed by per-environment wall-clock from this task's evaluator dispatch. With Chain 4.3 added, the total runtime is ~3-5s longer per environment but still well under 300s. A6 remains Confirmed.
- **A7** (chain split heuristic): re-confirmed — Chain 4.3 runs well under 60s; no split needed. A7 remains Confirmed.
- **A8** (scope-change-vs-regression heuristic): NOT directly exercised by this task (no failure surfaced for the heuristic to classify). Remains Pending — carry forward to Phase 9.
- **A10** (deliberate regression caught within one run): NOT yet re-evaluated. e2e-7.5-6 will re-run the audit and shift A10. Leave at Invalidated.

Record audit decisions in a brief "Assumption Log audit" notes block.

## Step 3b — Deviation meta-counter update

If `deviations` array has `budget_counted: true` entries, increment `meta.deviation_tracking.current_count` by that count and append the task id.

The kitchen-sink template's three latitudinal decisions are pre-approved (named in the task plan/template); they appear in the deviations array with `pre_approved: true` and `budget_counted: false`. Do NOT increment the counter for these.

## Step 4 — Diagrams

`diagrams: []`. Skip.

## Step 5 — Commit message

Format `[task-id]: type - summary`. Use `feat`:

```
[e2e-7.5-4]: feat - Author Chain 4.3 React reconciliation regression-net

Add Chain 4.3 to both kitchen-sink spec files. The chain exercises the
React load-and-save-without-edits cycle through wp-admin's post-edit
screen — the canonical pa-8.5-2 trigger that all other chains bypass
(Chain 4.1/4.2 use REST direct-write; Chain 5.1 uses CMS round-trip).
Layer 2 REST GET readback asserts sections array preserved, catching
silent data loss when reconcileSections empties currentValue with
empty resolvedSections. Inline POMs, no chain split, both environments
authored per kitchen-sink template's latitudinal decision discipline.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

Use your actual model name. Keep first line under 72 characters.

## Step 6 — Process reflection

Write `handoffs/process-reflection-documentation.md` per the standard template. Focus on tool-call friction during indexing/documenting (cross-spec-file diff comprehension, kitchen-sink test-count parsing for two environments).

## Output

Per `.context/praxis/templates/handoff/documentation-result.md`. `audit_summary` is null (deliverable is a chain-body addition, not a categorised findings document).

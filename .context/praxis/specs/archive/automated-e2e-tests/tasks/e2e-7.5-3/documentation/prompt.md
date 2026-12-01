# Documentation Prompt — e2e-7.5-3: Globals Fixture + Chain 5.1 Premium Body

You are the documentation step. The generator has run the fixture authoring + Chain 5.1 premium body + PHPUnit verification work; the evaluator has produced a verdict via php-test + kitchen-sink dispatch + cross-source-schema-parity probes. Your job is to record what happened, update task and progress indexes, evaluate diagram impact, and craft a commit message.

You do not modify source code, run tests, or run git commit/push.

## Context

- `spec_path`: `/data/projects/wp-component-editor/.context/praxis/specs/automated-e2e-tests`
- `task_id`: `e2e-7.5-3`
- `task_title`: "Author tests/e2e/fixtures/post-types/global.yaml + verify premium PHPUnit compatibility; un-skip Chain 5 globals (premium); resolve C1"
- `task_complexity`: 2hr
- `prescribed_lessons`: `[fixture-isolation-for-round-trip-tests, cross-source-schema-parity, data-layer-context-flow]`
- `diagrams`: `[]`

## Step 1 — Progress session

Determine next session number: `last_session + 1`. Write `{spec_path}/progress/session-{NNN}.md` (3-digit zero-padded). Use the standard session template; if generator reported a deviation (e.g., REST route slug differed from `/wp-json/wp/v2/wce_global` or different nonce-source page), use the deviation variant.

The session captures:

- **C1 closure narrative**: Phase 7 review's C1 finding routed Globals fixture authoring + premium-PHPUnit-compat verification + premium Chain 5 un-skip to Phase 7.5. With C1 closed (and C2 closed by e2e-7.5-2), both critical findings from Phase 7 review are now resolved. Free Chain 5 stays scope-skipped (architectural, not gap).
- **Fixture shape**: cite the cross-source-schema-parity audit table from the generator handoff. Note the deliberate intentional divergence: production handles vs kitchen-sink handles.
- **PHPUnit compatibility**: confirm both suites green with no test count drift. The mu-plugin's WCE_E2E_FIXTURES gate keeps PHPUnit reading production global.yaml; the fixture is invisible to PHPUnit by design.
- **Chain 5.1 body**: name the three layers (REST POST, REST GET readback, CMS-mode re-save round-trip) and explicitly identify Layer 2b as the pa-8.5-2 regression-net surface per `data-layer-context-flow` lesson.
- **REST route slug used**: cite from Coordination notes.
- **Test count shifts**: pre-task baseline (Phase 7 + e2e-7.5-2 changes) vs post-task counts. Premium should be at "13 passed" (or equivalent — zero skips).
- **Cleanup invariant**: confirmed via four post-run checks.

Ground in reality: `git status` and `git diff --stat` should show two source files plus task-folder bookkeeping.

## Step 2 — Progress index

Read `{spec_path}/progress/index.yaml`. Edit:

1. Increment `total_sessions` by 1
2. Update `last_session`
3. Append:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: e2e-7.5-3
    task_title: "Author tests/e2e/fixtures/post-types/global.yaml + verify premium PHPUnit compatibility; un-skip Chain 5 globals (premium); resolve C1"
    status: passed | failed
    type: standard | retry | deviation
    file: session-{NNN}.md
    lessons_applied: [fixture-isolation-for-round-trip-tests, cross-source-schema-parity, data-layer-context-flow]
```

Two-step order: write .md first, then edit index.

## Step 3 — Task index

Update `e2e-7.5-3` entry:

1. **status**: `passed` or `failed`
2. **failure_count**: increment if failed, unchanged if passed
3. **last_failure_reason**: brief description if failed, empty if passed
4. **current_phase**: 7.5 (no change)
5. **next_task**: after passing, `e2e-7.5-4` (its dependency `e2e-7.5-3` now passed)

## Step 3a — Assumption Validation Log audit

Walk `spec.md`'s log. Likely candidates affected:

- **A3** (filter default-preserves-behaviour): re-confirmed by PHPUnit suites green (premium suite reads production global.yaml, not fixture). A3 remains Confirmed; note the regression evidence in audit-notes.
- **A4** (mu-plugin inert when env var not set): re-confirmed by PHPUnit suites green (PHPUnit doesn't set WCE_E2E_FIXTURES; mu-plugin filter returns inert; production global.yaml is what the suites see). A4 remains Confirmed.
- **A6** (kitchen-sink runs under 5 minutes): re-confirmed by per-environment wall-clock measurements. Likely remains Confirmed unless significant drift.
- **A10** (deliberate-regression caught by kitchen-sink): NOT yet re-evaluated. e2e-7.5-6 will re-run the audit and shift A10. Leave at Invalidated for now.

Record audit decisions in a brief "Assumption Log audit" notes block in the documentation result handoff.

## Step 3b — Deviation meta-counter update

If `deviations` array has `budget_counted: true` entries, increment `meta.deviation_tracking.current_count` by that count and append the task id.

## Step 4 — Diagrams

`diagrams: []`. Skip.

## Step 5 — Commit message

Format `[task-id]: type - summary`. Use `feat` (the task adds new capability — fixture file + globals chain regression-net):

```
[e2e-7.5-3]: feat - Add globals fixture and Chain 5.1 CMS-mode regression-net

Author tests/e2e/fixtures/post-types/global.yaml mirroring the production
shape (single sections-type field, handle "content") with kitchen-sink
section handles, then replace the placeholder Chain 5 block in the premium
kitchen-sink spec with a real save round-trip body. Layer 2b's CMS-mode
re-save GET-then-POST cycle is the load-bearing regression-net for
pa-8.5-2's silent-data-loss class. Premium PHPUnit suites continue reading
production global.yaml unchanged because the mu-plugin's WCE_E2E_FIXTURES
gate keeps the fixture invisible to PHPUnit. Closes C1.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

Use your actual model name. Keep first line under 72 characters.

## Step 6 — Process reflection

Write `handoffs/process-reflection-documentation.md` per the standard template. Focus on tool-call friction during indexing/documenting.

## Output

Per `.context/praxis/templates/handoff/documentation-result.md`. `audit_summary` is null (deliverable is a fixture + spec edit, not a categorised findings document).

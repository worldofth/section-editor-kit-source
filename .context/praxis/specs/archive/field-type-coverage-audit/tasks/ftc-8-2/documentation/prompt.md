# Documentation Prompt — ftc-8-2

You are the documentation step for ftc-8-2. The generator and evaluator have completed.

This prompt adapts `templates/documentation/standard.md`. Read that template first. The sections below specialise for this task.

## Working Directory

`/data/projects/wp-component-editor/`

## Task-Specific Adaptations

### Step 3a — Assumption Validation Log

The spec's Assumption Validation Log already shows A1–A7 as `Confirmed`. This task does NOT update existing rows by default.

NEW A-row candidates (do NOT add inline; surface in the documentation-result handoff for the spec author's review):
- "A8: Every free-tier field type's renderer is reachable from kitchen-sink-free.blade.php's data-test-data dump" — if ftc-8-1's reachability check surfaced a partial gap that was annotated rather than fixed, this is an A8 candidate.
- "A9: Every premium relational field's fixture instance is reachable via the mu-plugin's env-gated registration" — if the mu-plugin extension introduced a contract worth pinning, this is an A9 candidate.

Surface these as proposed-not-added in the documentation-result handoff; the spec author edits `spec.md` themselves.

### Step 3b — Deviation Meta-Counter

Inspect this task's deviations:

- Latitudinal decisions (Chain 1 shape, chain-split, env-omit-vs-skip): `pre_approved: false`, `budget_counted: false`. No meta-counter increment.
- A divergence from ftc-8-1's pattern (per the Cross-Task Consistency audit): if recorded with explicit justification, treat as `budget_counted: false` (justified-divergence). If silent (no justification), the evaluator should have flagged it as a finding; the documentation step records the resolution.
- Production bug fixed in scope per `regression-net-layer-2-surfaces-real-production-bugs`: `budget_counted: true`. Increment meta-counter.
- Reachability gap resolved in scope per `discovery-first-scope-expansion-vs-phase-boundary-deferral`: `budget_counted: true`. Increment meta-counter.
- Mu-plugin extension itself: this is task-scope, not a deviation. Do NOT count.

### Step 4 — Diagrams

This task's `diagrams` array is empty. Skip the diagram step unless the reachability check surfaced a need to update the coverage table (same logic as ftc-8-1).

### Step 5 — Commit Message

Commit type: `test` by default (deliverable is test/fixture/mu-plugin additions). Escalate to `fix` if a production bug was fixed in scope.

```
[ftc-8-2]: test - Extend premium-tier kitchen-sink with all absent premium-tier field types
```

Or if production bug fixed:
```
[ftc-8-2]: fix - <one-line bug summary> + extend premium-tier kitchen-sink coverage
```

Body mentions: count of field types added (10 per `scope.md`), the mu-plugin fixture-instance registrations (5 — post / term / user / menu / shortcode), the global-section REST setup pattern, and latitudinal decisions (Chain 1 shape, chain-split, cross-task consistency or divergence).

### Step 6 — Process Reflection

`handoffs/process-reflection-documentation.md`. Focus on tool-call friction patterns.

## What You Do NOT Do

Same as ftc-8-1's documentation prompt. Add: do NOT pre-empt ftc-8-review's work. ftc-8-review (phase review) is responsible for cross-task structural consistency and lesson capture; the documentation step records and proposes, the phase review decides.

## Output Format

Per `templates/handoff/documentation-result.md`.

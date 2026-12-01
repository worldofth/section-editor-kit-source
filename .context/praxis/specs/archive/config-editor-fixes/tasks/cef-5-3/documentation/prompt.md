# Documentation: cef-5-3 — Visual distinction between handle-ref and inline child sections

Follow the standard documentation methodology in `.claude/templates/documentation/standard.md`. This file adds phase-5-specific context on top.

## Task context

cef-5-3 fixes the Phase 5 review's H1 finding: inline section objects (`{label, handle, category, fields, ...}`) and handle-ref strings (`"child-section"`) rendered identically in the children-field editor, leading to an accidental data-loss regression on `content-22.yaml` during cef-5-2's iteration-3 browser test. This task adds a visual distinction between the two shapes, a stronger delete affordance for inline entries, and recovers the regressed fixture.

## Inputs you will receive

- All generator and evaluator handoffs (one iteration minimum, possibly up to three)
- The progress index path (for session numbering)
- A `task_status_intent` object from the orchestrator declaring `status: passed` or `status: failed`

## Commit message format

Use the `[cef-5-3]: fix - ...` prefix. Example:

```
[cef-5-3]: fix - Distinguish inline vs handle-ref child sections in editor

Adds a visual cue (badge/border/icon — whichever the generator chose) to
inline section entries in the children-field editor so users can tell them
apart from handle-reference entries at a glance. Strengthens the delete
confirm flow to surface nested field counts for inline entries. Recovers
content-22.yaml to its pre-cef-5-2 state via git checkout 9eee6f80,
restoring the pre-existing meta_tag inline section that iteration-3 browser
testing accidentally stripped.

Predicate added at {generator's chosen location} for shape discrimination.
No storage or transformer changes — this is a pure render/interaction fix.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

Adapt the detail section to match what the generator actually built (the visual-cue approach, the predicate location, any deviations).

## Lessons applied

The task's prescribed lessons are `mutation-context-wiring` and `no-dev-harness-testing`. If the generator reports applying them, include them in the `lessons_applied` field of the session index entry. If they report not applying one (e.g., `mutation-context-wiring` if no new mutation paths were introduced), omit that one.

## Diagrams

The task has no associated diagrams. Skip the diagram evaluation step.

## Status routing

- If the generator and evaluator both passed, mark cef-5-3 as `passed` and advance `next_task` to the next pending task whose dependencies are satisfied. After cef-5-3, cef-5-review becomes eligible (its dependencies are `[cef-5-1, cef-5-2, cef-5-3]`, all passed).
- If this is a failure (3-iteration exhaustion, honouring the `task_status_intent`), mark as `failed` with `failure_count: 3` and record the blocking reason. Do not advance `next_task` past cef-5-3.

## Phase status

Phase 5 is NOT complete after cef-5-3 passes — cef-5-review still needs to re-run (its review step already ran once before cef-5-3 existed, and will need a second review pass to re-verify the Phase 5 deliverables including the H1 fix). Do not mark Phase 5 complete in the progress notes.

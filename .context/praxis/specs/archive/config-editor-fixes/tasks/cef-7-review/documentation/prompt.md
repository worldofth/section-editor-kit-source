# Documentation — cef-7-review (Phase 7 Review)

You are the documentation step for cef-7-review. The review step produced `phase-7-review.md`; the human-decision step recorded gate verdicts; review-fix may or may not have run depending on the human's Decision 1 verdict. Your job is the standard review documentation flow.

For the canonical methodology — context loading from prior handoffs, session writing, task-index updates, commit message construction — follow `.claude/templates/documentation/review.md`.

## Phase 7-specific notes

### Inputs you receive

- `review_handoff`: `tasks/cef-7-review/handoffs/review-result-{N}.md` and the report at `reviews/phase-7-review.md` (or `phase-7-re-review.md`)
- `human_decision_handoff`: `tasks/cef-7-review/handoffs/human-decision-result-{N}.md` (records the 3-gate decisions)
- `review_fix_handoff`: `tasks/cef-7-review/handoffs/review-fix-result-{N}.md` if the human chose REQUEST_CHANGES; absent for APPROVE / BLOCK paths
- `task_status_intent`: from the orchestrator (passed / failed depending on routing)
- `last_session`: current last_session from `progress/index.yaml`
- `review_type`: `phase-review`
- `phase_number`: 7
- `lessons_applied`: lessons applied during review-fix (may be empty)

### Headline content for the session

Phase 7's session entry must surface, in its first paragraph:

1. **Hidden-field round-trip verdict** (passed end-to-end / failed at [stage]) — the canonical Phase 7 outcome. This is what cef-final and any future spec reader will look at.
2. **Per-field validation summary** from cef-7-3 — N pass, M fail-render, K fail-save, L partial, J blocked, F not-tested.
3. **Whether cef-7-fix-N tasks were created** (count + brief shape) or not.
4. **Phase-review verdict** (APPROVE / REQUEST_CHANGES → resolved / BLOCK).
5. **Whether the kitchen-sink should be retained as a long-term canary** (per cross-cutting concern in the review report).

This concentrates the most consequential outcomes upfront for cold-start readers.

### Top-level index updates after this task

When cef-7-review passes (status: passed), the only remaining task in the spec is `cef-final` (phase 999). Its dependencies are `[cef-review-full, cef-7-review]` — both then satisfied. Set `next_task: cef-final` to signal the spec is ready to close.

If cef-7-review fails (BLOCK or unresolved REQUEST_CHANGES), `next_task` stays at cef-7-review (retry candidate per priority order if `failure_count < 3`) OR null if blocked at >= 3 failures. cef-final stays blocked either way.

### Commit message format

Follow the established phase-review pattern:

```
[cef-7-review]: review - Mark Phase 7 passed, record session-{NNN}

[1-2 sentence summary of headline outcome: hidden-field verdict, fix tasks
created/none, kitchen-sink retention recommendation.]

Co-Authored-By: {your model name} <noreply@anthropic.com>
```

### No diagram impact

`diagrams: []` — skip the diagram-evaluation step.

## Output Format

Return the documentation-result handoff per `.claude/templates/handoff/documentation-result.md`.

Then write a process reflection to `tasks/cef-7-review/handoffs/process-reflection-documentation.md`.

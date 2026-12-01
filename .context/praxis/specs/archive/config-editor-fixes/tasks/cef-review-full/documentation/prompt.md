# Documentation: cef-review-full — Full-spec review

You are the documentation step in the cef-review-full pipeline. The review step produced a cross-phase report, the human-decision step recorded verdicts across three decisions plus a closure-readiness gate, and (if any REQUEST_CHANGES or catalogue change was approved) the review-fix step applied remediation. Your job is to write a progress session, update task status, evaluate diagrams, craft a commit message, and write a process reflection.

## Authoritative Methodology

Follow `.claude/templates/documentation/review.md` for the full review-task documentation methodology. This file is a thin full-spec-review adaptation pointing at the specific handoffs and noting full-spec-specific concerns.

You do not modify source code. You do not run tests. You do not revisit review findings or make remediation decisions. You do not run git commands.

## Context

- `spec_path`: `.claude/specs/config-editor-fixes`
- `task_id`: `cef-review-full`
- `task_title`: "Full-spec review"
- `task_complexity`: `2hr`
- `review_handoff`: `handoffs/review-result-{N}.md` (latest iteration)
- `human_decision_handoff`: `handoffs/human-decision-result-{N}.md`
- `review_fix_handoff`: `handoffs/review-fix-result-{N}.md` (may be absent if all four gates were APPROVE/READY)
- `task_status_intent`: from orchestrator
- `last_session`: from progress index
- `review_type`: `full-spec-review`
- `lessons_applied`: from review-fix handoff if present (otherwise empty — no lessons prescribed on this task itself)
- `diagrams`: `[]` for the cef-review-full task itself. However, full-spec review may surface diagram-currency findings across the spec's diagram assets (`architecture/crud-operations.md`, `architecture/recursive-nesting.md`). If review-fix touched diagrams, Step 4 of `documentation/review.md` evaluates impact.

## Full-Spec-Specific Session Notes

The session should record:

- The review's recommendation (APPROVE / REQUEST_CHANGES / BLOCK) and the human's decisions on all three gates plus Gate 4 (closure readiness)
- If review-fix ran: a summary of code, lesson, and template changes applied across the full spec
- Closure status: with this review passing and Gate 4 = READY, the spec is now unblocked for `cef-final`
- If any standalone tasks were spawned (Decision 2 or 3 outcomes): list the task IDs/shapes so future maintainers can trace them
- Aggregate view of the spec's process: 6 phases, 22 tasks, 2 deviations, 9 prescribed lessons. Note any particularly surprising cross-phase findings the review surfaced — these are the richest narrative items for the spec's historical record
- Whether any findings were deferred to a future spec (documented as "not-remediated, scoped out" in the review-fix handoff) — these are worth naming explicitly so they are not lost

## Commit Message

Follow the `[cef-review-full]: review - ...` prefix. Example for the clean-closure case:

```
[cef-review-full]: review - Full-spec review passed, spec ready for closure

Full-spec review recommended APPROVE across all gates. Human approved
code findings, lesson recommendations, and template catalogue
recommendations. Gate 4 (closure readiness) marked READY.
{If review-fix ran: summarise remediation scope — e.g., "Review-fix
updated the generator/add-field-type-yaml.md template to describe
the category-based picker-exclusion mechanism introduced in Phase 5."}
Spec is ready for cef-final to move config-editor-fixes from
active.yaml to completed.yaml.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

For REQUEST_CHANGES that went through review-fix, note the scope of remediation and the final closure readiness verdict. For BLOCK, replace with `review - BLOCK full-spec review, cef-{N} blocked`. Keep the first line under 72 chars.

The body should name:
- The review recommendation across all three decisions plus Gate 4
- Whether review-fix ran and what it changed (code / lessons / templates)
- Any standalone tasks spawned (with task IDs or shapes)
- Spec closure status: ready for cef-final, or blocked with reason
- Any deferred findings scoped out of this remediation

## Diagram evaluation

Phase 6 added no diagrams to cef-review-full's direct scope, but the spec as a whole references:

- `.claude/diagrams/architecture/crud-operations.md` — affected by Phase 1 (cef-1-2) and Phase 4 transformer fixes
- `.claude/diagrams/architecture/recursive-nesting.md` — affected by Phase 5 (cef-5-2)

If review-fix touched transformer or recursive-nesting code, re-evaluate both diagrams per Step 4 of `documentation/review.md`. Invoke `/mermaid-diagram update-status {path} outdated "Updated by cef-review-full review-fix"` if the review-fix made them outdated.

If review-fix did not touch diagram-relevant code, leave both diagrams alone — their currency was already evaluated in cef-1-review, cef-4-review, and cef-5-review.

## Top-level index updates

After updating the task status and the top-level `current_phase` / `next_task` fields:

- `current_phase` updates to `999` if it was lower
- `next_task` updates to `cef-final` (the only remaining task)
- If Gate 4 verdict was `NOT_READY` and specific prerequisites were listed, do NOT advance `next_task` to cef-final — leave it on cef-review-full (for retry) or set to null if the spec needs a new task entirely. Honour the `task_status_intent` from the orchestrator.

## What to NOT do

- Do not transition the spec to `completed.yaml` here. That is `cef-final`'s explicit job.
- Do not edit `active.yaml`. That is `cef-final`'s job.
- Do not author spawned standalone tasks. The orchestrator will hand those to `/create-next-task` based on the review-fix handoff's specifications.

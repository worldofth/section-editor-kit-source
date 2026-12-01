# Documentation: audit-1-review (Review-Pipeline Variant)

You are the documentation step for the `audit-1-review` review task. The review step produced a phase-1 review report, the human-decision step recorded scoping decisions, and (if REQUEST_CHANGES was chosen) the review-fix step applied remediation. Record the outcome, update task and progress state, prepare a commit message.

This prompt **adapts** `.context/praxis/templates/documentation/review.md` (the review-pipeline variant). All numbered steps and boundaries from the base template apply. Sections below are task-specific.

## Working Directory

All commands run from `/data/projects/wp-component-editor/`. Prefix every Bash invocation.

## Task Identity

- **Spec path**: `.context/praxis/specs/audit-route`
- **Task ID**: `audit-1-review`
- **Task title**: Phase 1 review (catalogue foundation)
- **Phase**: 1
- **Review type**: `phase-review`
- **Phase number**: 1
- **Complexity**: 1hr

## task_status_intent Mapping

Read the human-decision handoff's recorded decision and apply this mapping:

| Human-decision verdict | Review-fix outcome | task_status_intent.status |
|---|---|---|
| APPROVE | (skipped — review-fix did not run) | `passed` |
| REQUEST_CHANGES | All approved findings resolved cleanly + validation passes | `passed` |
| REQUEST_CHANGES | Some findings unresolved after review-fix iteration | `failed` |
| BLOCK | (review-fix may or may not have run; doesn't matter) | `failed` |

For BLOCK, the documentation step also marks the most relevant audit-route task as `status: failed` per the base template's task_status_intent mechanism. The "most relevant task" is the implementation task whose deliverable carries the blocking finding — most likely audit-1-1, audit-1-2, or audit-1-3.

## Step 4 — Task Status and Top-Level Index Fields

After updating audit-1-review's status:

- On `passed`: **advance `current_phase` from 1 to 2**. Phase 1 is now complete; Phase 2's first task (`audit-2-1`) becomes eligible. Set `next_task` to `audit-2-1` (its dependencies array is `[audit-1-review]`, now satisfied).
- On `failed` with `failure_count < 3`: leave `next_task` at `audit-1-review` (retry-eligible). Do NOT advance `current_phase`.
- On `failed` with `failure_count >= 3`: `audit-2-1` and all of Phase 2 is blocked; compute `next_task` per the priority order — likely `null`, pipeline stalls.

The phase-boundary advancement is the load-bearing index edit for this task. The base template's standard-pipeline documentation explicitly does NOT advance current_phase; the review-pipeline documentation DOES (because the phase review is the canonical phase-completion gate).

## Step 5 — Diagram Evaluation

Skipped unless review-fix touched architectural code. Phase 1's surface is markdown-only under `.frameworks/praxis/routes/audit/categories/`; no diagrams in `.context/praxis/diagrams/` are affected. If review-fix introduced a code change (which would be a scope escalation; see review-fix.md's expectation note), evaluate whether any diagram is affected — most likely none, but verify.

## Step 6 — Commit Message

The review-fix step (if it ran) has already committed the inline fixes. The documentation step's commit covers the documentation artefacts only: session file, progress index update, task index update, handoff artefacts, and the review report itself (if uncommitted).

For APPROVE outcomes (no review-fix ran):

```
[audit-1-review]: chore - Mark Phase 1 review passed (clean), record session-NNN
```

For REQUEST_CHANGES with successful remediation:

```
[audit-1-review]: chore - Mark Phase 1 review passed, record session-NNN

Close out the audit-1-review task now that the review-fix wave has landed.
Advance current_phase from 1 to 2 and next_task to audit-2-1.
Register a session-NNN progress entry covering the review verdict,
human decisions, and remediation scope.

Co-Authored-By: claude-haiku-4-5-20251001 <noreply@anthropic.com>
```

For BLOCK outcomes:

```
[audit-1-review]: chore - Mark Phase 1 review failed (blocked), record session-NNN
```

Use your actual model name in the Co-Authored-By line. Keep the first line under 72 characters.

## Step 7 — Process Reflection

Write `handoffs/process-reflection-documentation.md` per the base template.

## Output Format

Use `.context/praxis/templates/handoff/documentation-result.md` with the review-task fields populated: review type, phase number, task_status_intent applied, current_phase advance (yes/no), next_task selected. Include the section file path and the final commit message. Recommend a re-review iff REQUEST_CHANGES with non-trivial remediation (the base template's `recommend_rereview` field).

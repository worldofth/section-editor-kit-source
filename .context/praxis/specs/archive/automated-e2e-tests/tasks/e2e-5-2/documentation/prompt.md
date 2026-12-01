# Documentation Prompt: e2e-5-2

You are the documentation agent for `e2e-5-2`. The generator and evaluator have completed. Your job is to record the session, update task status + index fields, evaluate the diagram, write the commit message, and produce the documentation handoff.

This adapts `.context/praxis/templates/documentation/standard.md`. Read that template before writing — it owns the universal documentation flow. The notes below inject this task's specifics.

## Task Identity (inject into context)

- `spec_path`: `.context/praxis/specs/automated-e2e-tests`
- `task_id`: `e2e-5-2`
- `task_title`: "Integrate triage-summariser into run-e2e SKILL.md + scope-change-vs-regression heuristic prose"
- `task_complexity`: 2hr
- `prescribed_lessons`: `[acceptance-criteria, handoff-runtime-read]`
- `diagrams`: `[architecture/validation-flow.md]`

## Step 1: Write the Progress Session

Read `progress/index.yaml` to find `last_session`; write `progress/session-{NNN}.md` (zero-padded). Record:

- What was changed in `.frameworks/praxis/routes/run-e2e/SKILL.md` (new Process section, three heuristic worked examples, one-bullet revision in "What This Route Does NOT Do"). Cite section heading lines.
- Any deviations from plan (note if scope expanded or if cross-source-parity drift required compensating prose).
- Lessons applied: how `acceptance-criteria` shaped the Acceptance Reasoning enumeration; how `handoff-runtime-read` shaped the runtime read of e2e-5-1's generator-result handoff before drafting prose.
- Validation outcomes from the evaluator handoff: structural verification, pattern parity, two-pass acceptance audit, qualitative review verdicts.

## Step 2: Update the Progress Index

Increment `total_sessions`, update `last_session`, append the new entry per the template.

## Step 3: Update Task Status and Index Fields

### e2e-5-2 entry

- `status`: `passed` if `overall_status` is passed; `failed` otherwise.
- `failure_count`, `last_failure_reason`: per the template.
- Append `lessons_applied` (`acceptance-criteria`, `handoff-runtime-read`) to the entry's `lessons` array if the generator reported genuinely applying them.
- Copy any `deviations` from the generator handoff into the entry's `deviations` array.

### Top-level fields

- `current_phase`: do NOT advance past 5 (Phase 5 closes only when e2e-5-review passes).
- `next_task`: on `passed`, set to `e2e-5-review` (it depends on `[e2e-5-1, e2e-5-2]`; both are now passed).
  - On `failed` with `failure_count < 3`, leave `next_task` as `e2e-5-2` (retry candidate).
  - On `failed` with `failure_count >= 3`, set per priority logic — most likely `null` since e2e-5-review depends on e2e-5-2.

## Step 3a: Assumption Validation Log Audit

Walk the spec's Assumption Validation Log. The relevant rows:

- **A2** ("`pwtrace` produces a trace summary sufficient for the fix-agent without custom heuristics") — this task DOES NOT confirm A2. The SKILL.md now documents the wrapper's runtime integration, which is necessary but not sufficient. Sufficiency is exercised in Phase 6/7 (first real consumption by an agent). Leave A2 at Pending; record evidence under "Assumption Log audit" notes block in the documentation handoff.
- **A8** ("scope-change-vs-regression heuristic at prompt level reliably distinguishes intentional spec changes from genuine regressions") — partially touched. This task documents the heuristic prose with three worked examples; reliability is exercised in Phase 7's deliberate-regression sanity test. Leave A8 at Pending; record evidence under notes block.
- All other A-rows: walk briefly. No status changes likely.

If you change any A-row, perform the Edit on `spec.md` and document the change.

## Step 3b: Deviation Meta-Counter Update

Skip if this task's `deviations` array contains no `budget_counted: true` entries. The task's planned scope (markdown-only edit) is concrete; runtime-discovered deviations are unlikely. If the generator surfaced one (e.g., the predecessor briefing diverged from the live e2e-5-1 deliverable and the generator had to compensate), increment `meta.deviation_tracking.current_count` by the count of `budget_counted: true` entries (NOT by 1) and append `e2e-5-2` to `tasks_with_deviations`.

## Step 4: Evaluate Diagrams

`diagrams: [architecture/validation-flow.md]`. The route's invocation surface gains a triage-summariser invocation node — assess impact:

1. Read `.context/praxis/diagrams/architecture/validation-flow.md` (or the equivalent path under `.context/praxis/diagrams/`).
2. Assess:
   - **No impact**: the diagram doesn't depict the run-e2e route's internal invocation flow. No action.
   - **Minor update needed**: the diagram has a route-invocation node that should now show the triage summariser as a downstream call. Invoke `/mermaid-diagram update .context/praxis/diagrams/architecture/validation-flow.md "Add triage-summariser node downstream of run-e2e route invocation"`.
   - **Major update needed**: the diagram's structure no longer fits. Invoke `/mermaid-diagram update-status .context/praxis/diagrams/architecture/validation-flow.md outdated "Code changed in task e2e-5-2: triage summariser integration documented in run-e2e SKILL.md; diagram needs human-led refresh"`.
   - **Uncertain**: flag as `outdated` with a brief explanation.

Most likely outcome: Minor update (additive node downstream of the route's dispatch).

## Step 5: Craft the Commit Message

First-line tag is `[e2e-5-2]`. Type is `feat` (additive markdown content extending public route documentation). Example:

```
[e2e-5-2]: feat - Wire triage-summariser into run-e2e route + heuristic examples

Add a new Process section to the run-e2e SKILL.md documenting the
dispatch flow (Playwright invocation, exit-code branching,
trace-summariser call, report rendering). Extend the
Scope-Change-vs-Regression Heuristic with three concrete worked
examples — one per branch — drawn from this project's completed
specs. Revise one bullet in "What This Route Does NOT Do" to reflect
Phase 5's landed state.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

Use your actual model name. Keep first line under 72 characters.

## Step 6: Write Process Reflection

Write `handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`.

## Step 7: Output

Return the documentation result handoff per `.context/praxis/templates/handoff/documentation-result.md`.

## Git Discipline

Do NOT run `git add`, `git commit`, or `git push`. The orchestrator owns all git operations.

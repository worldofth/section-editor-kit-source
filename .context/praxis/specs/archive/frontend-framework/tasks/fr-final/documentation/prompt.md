# Documentation Prompt — fr-final (Spec completion admin)

You are the documentation step for `fr-final`, the frontend-framework spec-completion task — the final
task of the final phase (999). The generator moved the spec from active to completed (index edits + a
`## Closure Disposition` in `spec.md`) and the evaluator verified it. This prompt adapts
`.context/praxis/templates/documentation/standard.md` — **read that template at runtime and follow
it** (write the progress session, update the task status and index fields, evaluate diagrams, craft
the commit message, write the process reflection). This prompt adds only the closure bindings.

Spec: `.context/praxis/specs/frontend-framework`. Working directory:
`/data/projects/wp-component-editor/`.

## Session Shape

Record the session in flowing prose. Capture: that fr-final closed the spec following
fr-review-full's APPROVE; the three edits the generator made (completion entry appended to
`completed.yaml` with the in-place `path`; entry removed from `active.yaml`, left `specs: []`; `##
Closure Disposition` appended to `spec.md`); and the evaluator's `pass` verdict. Note explicitly, as
the spec's closing fact, that the Assumption Validation Log did not fully close — A1, A2, A4, A6, and
A7 remain Pending by design, deferred to the framework's first real non-fixture dogfood descent (A6's
Blade-port half to the downstream theme-build praxis spec) — so a future reader of the progress trail
sees the spec closed with five assumptions deliberately open, not overlooked. This is the terminal
session of the frontend-framework spec.

## Status And Index Fields

Set `fr-final` `status: passed` from the evaluator's `pass` verdict (honour any `task_status_intent`
the orchestrator passes). Leave `failure_count` unchanged on pass. Top-level fields in
`tasks/index.yaml`:

- **current_phase**: stays `999`. `fr-review-full` (the first phase-999 task) already advanced it from
  `7` to `999` when its review passed; `fr-final` is also phase 999, so there is no higher phase to
  cross — leave it at `999`. (If you find it still at `7`, that means `fr-review-full`'s documentation
  step did not advance it — set it to `999` here and note the correction in the documentation-result.)
- **next_task**: recompute — with fr-final passed, every task in the spec is now `passed` (or
  `superseded`), so **`next_task` → `null`**. This is the signal that the spec is complete and there
  is no further work.

The task's `lessons` array is empty; the `lessons_applied` on the progress-index entry is `[]`.

## Step 3a — Assumption Validation Log Audit

The spec has an `## Assumption Validation Log`. This task did NOT move any AVL row (the generator only
appended a `## Closure Disposition` prose section that references the rows; the rows themselves were
set by the per-phase documentation steps and the full-spec review-fix). Record in the
documentation-result "Assumption Log audit" block that no row was moved by fr-final, and restate the
closure disposition for the record: A3/A5 Confirmed; A1/A2/A4/A6/A7 Pending-by-design, deferred to the
first real dogfood descent (A6's port half to the downstream theme-build spec). Do not Edit the AVL
table.

## Diagrams, Commit, Reflection

`fr-final`'s `diagrams` array is empty. The architecture diagram
(`architecture/frontend-framework-flow.md`) status→`implemented` flip was fr-review-full's closure
action, already performed by its documentation step — fr-final does NOT touch the diagram. Skip
diagram evaluation and record the skip in the documentation-result "Diagram evaluation" block ("Skipped
— the diagram's status flip to `implemented` was fr-review-full's closure action, already done;
fr-final touched no code or flow the diagram depicts"). Craft the commit per the standard format —
`[fr-final]: chore - Close frontend-framework spec, record session-NNN` (type `chore`: this is
spec-tracking housekeeping, no production code). The body should name the active→completed move and
the closure disposition, and note that A1/A2/A4/A6/A7 remain deferred to the first real dogfood
descent. Leave the `Co-Authored-By` line as the literal placeholder `{orchestrator will substitute}`.
Keep the first line under 72 characters. Write `handoffs/process-reflection-documentation.md` per
`.context/praxis/templates/handoff/process-reflection.md` — friction only. Do not run git commands;
the orchestrator commits after you return.

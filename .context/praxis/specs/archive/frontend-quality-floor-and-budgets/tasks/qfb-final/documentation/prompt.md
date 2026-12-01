# Documentation Prompt — qfb-final (Spec completion admin)

You are the documentation step for `qfb-final`, the `frontend-quality-floor-and-budgets` spec-completion task — the final task of the final phase (999). The generator moved the spec from active to completed (index edits + a `## Closure Disposition` in `spec.md`) and the evaluator verified it. This prompt adapts `.context/praxis/templates/documentation/standard.md` — **read that template at runtime and follow it** (write the progress session, update the task status and index fields, evaluate diagrams, craft the commit message, write the process reflection). This prompt adds only the closure bindings.

Spec: `.context/praxis/specs/frontend-quality-floor-and-budgets`. Working directory: `/data/projects/wp-component-editor/`.

## Session Shape

Record the session in flowing prose. Capture: that `qfb-final` closed the spec following `qfb-review-full`'s APPROVE; the three edits the generator made (completion entry appended to `completed.yaml` with the in-place `path`; entry removed from `active.yaml`, left `specs: []`; `## Closure Disposition` appended to `spec.md`); and the evaluator's `pass` verdict. Note explicitly, as the spec's closing fact, that the Assumption Validation Log did not fully close — **A4 is Confirmed but A1, A2, A3, A5, and A6 remain Pending by design**, deferred to the framework's first real non-fixture design-session fan-out (this spec authored infrastructure exercised by downstream design sessions, not a live fan-out within the spec) — so a future reader of the progress trail sees the spec closed with five assumptions deliberately open, not overlooked. This is the terminal session of the frontend-quality-floor-and-budgets spec.

## Status And Index Fields

Set `qfb-final` `status: passed` from the evaluator's `pass` verdict (honour any `task_status_intent` the orchestrator passes). Leave `failure_count` unchanged on pass. Top-level fields in `tasks/index.yaml`:

- **current_phase**: stays `999`. `qfb-review-full` (the first phase-999 task) already advanced it from `6` to `999` when its review passed; `qfb-final` is also phase 999, so there is no higher phase to cross — leave it at `999`. (If you find it still at `6`, that means `qfb-review-full`'s documentation step did not advance it — set it to `999` here and note the correction in the documentation-result.)
- **next_task**: recompute — with `qfb-final` passed, every task in the spec is now `passed` (or `superseded`), so **`next_task` -> `null`**. This is the signal that the spec is complete and there is no further work.

The task's `lessons` array is empty; the `lessons_applied` on the progress-index entry is `[]`. Choose `type: standard` for the progress-index entry.

## Step 3a — Assumption Validation Log Audit

The spec has an `### Assumption Validation Log` (an H3 under `## Epistemic Humility`, not a top-level H2). This task did NOT move any AVL row (the generator only appended a `## Closure Disposition` prose section that references the rows; the rows themselves were set by the per-phase documentation steps and the full-spec review). Record in the documentation-result "Assumption Log audit" block that no row was moved by `qfb-final`, and restate the closure disposition for the record: A4 Confirmed; A1/A2/A3/A5/A6 Pending-by-design, deferred to the first real design-session fan-out. Do not Edit the AVL table. (The mandatory post-audit `git diff -- spec.md` verification from the base template applies only when a row update is narrated; here you narrate NO row update, so the expected `spec.md` diff is exactly the appended `## Closure Disposition` section and nothing inside the AVL table.)

## Diagrams, Commit, Reflection

`qfb-final`'s `diagrams` array is empty. The architecture diagram (`architecture/frontend-quality-floor-flow.md`) status->`implemented` flip was `qfb-review-full`'s closure action, already performed by its documentation step — `qfb-final` does NOT touch the diagram. Skip diagram evaluation and record the skip in the documentation-result "Diagram evaluation" block ("Skipped — the diagram's status flip to `implemented` was qfb-review-full's closure action, already done; qfb-final touched no code or flow the diagram depicts").

Craft the commit per the standard format — `[qfb-final]: chore - Close frontend-quality-floor-and-budgets spec, record session-NNN` (type `chore`: this is spec-tracking housekeeping, no production code). Keep the first line under 72 characters (abbreviate the spec name in the subject if needed to stay under the limit, e.g. `Close frontend-quality-floor spec`). The body should name the active->completed move and the closure disposition, and note that A1/A2/A3/A5/A6 remain deferred to the first real design-session fan-out while A4 closed Confirmed. Leave the `Co-Authored-By` line as the literal placeholder `{orchestrator will substitute}`. Write `handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md` — friction only. Do not run git commands; the orchestrator commits after you return.

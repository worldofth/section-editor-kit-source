# Documentation Prompt — mf-final (Spec completion admin)

You are the documentation step for `mf-final`, the marketing-framework spec-completion task — the final task of the final phase (999). The generator moved the spec from active to completed (index edits + a `## Closure Disposition` in `spec.md`) and the evaluator verified it. This prompt adapts `.context/praxis/templates/documentation/standard.md` — **read that template at runtime and follow it** (write the progress session, update the task status and index fields, evaluate diagrams, craft the commit message, write the process reflection). This prompt adds only the closure bindings.

Spec: `.context/praxis/specs/marketing-framework`. Working directory: `/data/projects/wp-component-editor/`.

## Session Shape

Record the session in flowing prose. Capture: that mf-final closed the spec following mf-review-full's APPROVE; the three edits the generator made (completion entry appended to `completed.yaml` with the in-place `path`; entry removed from `active.yaml`; `## Closure Disposition` appended to `spec.md`); and the evaluator's `pass` verdict. Note explicitly, as the spec's closing fact, that the Assumption Validation Log did not fully close — A3 and A4 remain Pending by design, deferred to SEK's first real cycle — so a future reader of the progress trail sees the spec closed with two assumptions deliberately open, not overlooked. This is the terminal session of the marketing-framework spec.

## Status And Index Fields

Set `mf-final` `status: passed` from the evaluator's `pass` verdict (honour any `task_status_intent` the orchestrator passes). Leave `failure_count` unchanged on pass. Top-level fields in `tasks/index.yaml`:

- **current_phase**: stays `999`. `mf-review-full` (the first phase-999 task) already advanced it from `8` to `999` when its review passed; `mf-final` is also phase 999, so there is no higher phase to cross — leave it at `999`. (If you find it still at `8`, that means `mf-review-full`'s documentation step did not advance it — set it to `999` here and note the correction in the documentation-result.)
- **next_task**: recompute — with mf-final passed, every task in the spec is now `passed` (or `superseded`), so **`next_task` → `null`**. This is the signal that the spec is complete and there is no further work.

The task's `lessons` array is empty; the `lessons_applied` on the progress-index entry is `[]`.

## Step 3a — Assumption Validation Log Audit

The spec has an `## Assumption Validation Log`. This task did NOT move any AVL row (the generator only appended a `## Closure Disposition` prose section that references the rows; the rows themselves were set by mf-8-1 and the full-spec review-fix). Record in the documentation-result "Assumption Log audit" block that no row was moved by mf-final, and restate the closure disposition for the record: A1/A2/A5/A6 Confirmed; A7 Confirmed (soft-gate structural-only); A3/A4 Pending-by-design, deferred to first cycle. Do not Edit the AVL table.

## Diagrams, Commit, Reflection

`mf-final`'s `diagrams` array is empty and the spec authored no diagrams — skip diagram evaluation. Craft the commit per the standard format — `[mf-final]: chore - Close marketing-framework spec, record session-NNN` (type `chore`: this is spec-tracking housekeeping, no production code). The body should name the active→completed move and the closure disposition, and note that A3/A4 remain deferred to SEK's first cycle. Leave the `Co-Authored-By` line as the literal placeholder `{orchestrator will substitute}`. Keep the first line under 72 characters. Write `handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md` — friction only. Do not run git commands; the orchestrator commits after you return.

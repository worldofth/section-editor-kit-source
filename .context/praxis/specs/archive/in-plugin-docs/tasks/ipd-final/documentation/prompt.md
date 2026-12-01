# Documentation Prompt — ipd-final (Spec completion admin)

You are the documentation step for `ipd-final`, the in-plugin-docs spec-completion task — the final task of the final phase (999). The generator moved the spec from active to completed (index edits + a `## Closure Disposition` in `spec.md`) and the evaluator verified it. This prompt adapts `.context/praxis/templates/documentation/standard.md` — **read that template at runtime and follow it** (write the progress session, update the task status and index fields, evaluate diagrams, craft the commit message, write the process reflection). This prompt adds only the closure bindings.

Spec: `.context/praxis/specs/in-plugin-docs`. Working directory: `/data/projects/wp-component-editor/`.

## Session Shape

Record the session in flowing prose. Capture: that `ipd-final` closed the spec following `ipd-review-full`'s APPROVE; the three edits the generator made (completion entry appended to `completed.yaml` with the in-place `path`; the in-plugin-docs entry removed from `active.yaml` while `rest-security-hardening` remains active; `## Closure Disposition` appended to `spec.md`); and the evaluator's `pass` verdict. Note explicitly, as the spec's closing facts, that the Assumption Validation Log did not fully close — A1-A5 all remain Pending-by-design, each awaiting a lived event — and that one review trigger remains open at closure: the pre-publish swap of `SEK_DOCS_BASE_URL` from the `http://localhost:4321/` placeholder to the real domain. A future reader of the progress trail should see the spec closed with those items deliberately open, not overlooked. This is the terminal session of the in-plugin-docs spec.

## Status And Index Fields

Set `ipd-final` `status: passed` from the evaluator's `pass` verdict (honour any `task_status_intent` the orchestrator passes). Leave `failure_count` unchanged on pass. Top-level fields in `tasks/index.yaml`:

- **current_phase**: stays `999`. `ipd-review-full` (the first phase-999 task) already advanced it from `5` to `999` when its review passed; `ipd-final` is also phase 999, so there is no higher phase to cross — leave it at `999`. (If you find it still at `5`, that means `ipd-review-full`'s documentation step did not advance it — set it to `999` here and note the correction in the documentation-result.)
- **next_task**: recompute — with `ipd-final` passed, every task in the spec is now `passed` (or `superseded`), so **`next_task` → `null`**. This is the signal that the spec is complete and there is no further work.

The task prescribes one lesson, `spec-trajectory-decisions-in-spec-durable-records`. If the generator reported applying it (the closure disposition written durably into `spec.md`), record it in the session's `### Lessons Applied` section and set the progress-index entry's `lessons_applied` to `[spec-trajectory-decisions-in-spec-durable-records]`; otherwise `[]`. Append it to the task entry's `lessons` field only if it is not already present (it was prescribed at task-creation time, so it should already be there).

## Step 3a — Assumption Validation Log Audit

The spec has an `## Assumption Validation Log`. This task did NOT move any AVL row (the generator only appended a `## Closure Disposition` prose section that references the rows; the rows themselves were set by the phase documentation steps and any review-fix). Record in the documentation-result "Assumption Log audit" block that no row was moved by `ipd-final`, and restate the closure disposition for the record: A1-A5 all Pending-by-design, each awaiting its lived event, plus the open pre-publish base-URL review trigger. Do NOT Edit the AVL table. (The mandatory post-audit `git diff -- spec.md` in the template will show the appended `## Closure Disposition` section from the generator, not an AVL-row edit — confirm there is no hunk inside the AVL table.)

## Diagrams, Commit, Reflection

`ipd-final`'s `diagrams` array is empty and the spec authored no diagrams — skip diagram evaluation. Craft the commit per the standard format — `[ipd-final]: chore - Close in-plugin-docs spec, record session-NNN` (type `chore`: this is spec-tracking housekeeping, no production code). The body should name the active→completed move (and that `rest-security-hardening` remains active), the closure disposition, and note that A1-A5 remain Pending-by-design and the pre-publish base-URL swap remains an open trigger. Leave the `Co-Authored-By` line as the literal placeholder `{orchestrator will substitute}`. Keep the first line under 72 characters. Write `handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md` — friction only. Do not run git commands; the orchestrator commits after you return.

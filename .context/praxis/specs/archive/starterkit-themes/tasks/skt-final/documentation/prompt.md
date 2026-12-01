# Documentation Prompt — skt-final (Spec completion admin)

You are the documentation step for `skt-final`, the `starterkit-themes` spec-completion task — the final task of the final phase (999). The generator moved the spec from active to completed (index edits + a `## Closure Disposition` in `spec.md`) and the evaluator verified it. This prompt adapts `.context/praxis/templates/documentation/standard.md` — **read that template at runtime and follow it** (write the progress session, update the task status and index fields, evaluate diagrams, craft the commit message, write the process reflection). This prompt adds only the closure bindings.

Spec: `.context/praxis/specs/starterkit-themes`. Working directory: `/data/projects/wp-component-editor/`.

## Session Shape

Record the session in flowing prose. Capture: that `skt-final` closed the spec following `skt-review-full`'s APPROVE; the three edits the generator made (completion entry appended to `completed.yaml` with the in-place `path`; entry removed from `active.yaml`, left `specs: []`; `## Closure Disposition` appended to `spec.md`); and the evaluator's `pass` verdict. Note explicitly, as the spec's closing fact, that the Assumption Validation Log closed FULLY — **all nine rows A1-A9 Confirmed** on live evidence (validated across Phases 2/3/5/6/8) — so a future reader of the progress trail sees the spec closed clean, with every assumption resolved, and with two standing live deployments (free `starterkit-classic` + premium `starterkit` Sage) as the capstone deliverable. This is the terminal session of the starterkit-themes spec.

## Status And Index Fields

Set `skt-final` `status: passed` from the evaluator's `pass` verdict (honour any `task_status_intent` the orchestrator passes). Leave `failure_count` unchanged on pass. Top-level fields in `tasks/index.yaml`:

- **current_phase**: stays `999`. `skt-review-full` (the first phase-999 task) already advanced it from `8` to `999` when its review passed; `skt-final` is also phase 999, so there is no higher phase to cross — leave it at `999`. (If you find it still at `8`, that means `skt-review-full`'s documentation step did not advance it — set it to `999` here and note the correction in the documentation-result.)
- **next_task**: recompute — with `skt-final` passed, every task in the spec is now `passed` (or `superseded`), so **`next_task` -> `null`**. This is the signal that the spec is complete and there is no further work.

The task's `lessons` array is empty; the `lessons_applied` on the progress-index entry is `[]`. Choose `type: standard` for the progress-index entry.

## Step 3a — Assumption Validation Log Audit

The spec has an `### Assumption Validation Log` (an H3 under `## Epistemic Humility`, not a top-level H2). This task did NOT move any AVL row (the generator only appended a `## Closure Disposition` prose section that references the rows; the rows themselves were all set to Confirmed by the per-phase documentation steps). Record in the documentation-result "Assumption Log audit" block that no row was moved by `skt-final`, and restate the closure disposition for the record: all nine rows A1-A9 Confirmed on live evidence. Do not Edit the AVL table. (The mandatory post-audit `git diff -- spec.md` verification from the base template applies only when a row update is narrated; here you narrate NO row update, so the expected `spec.md` diff is exactly the appended `## Closure Disposition` section and nothing inside the AVL table.)

## Diagrams, Commit, Reflection

`skt-final`'s `diagrams` array is empty, and this spec authored NO prescriptive diagram — there is no status flip at any step of the closure (this differs from specs whose closure flips a spec-authored prescriptive diagram; here none exists). Skip diagram evaluation and record the skip in the documentation-result "Diagram evaluation" block ("Skipped — the spec authored no prescriptive diagram; skt-final touched no code or flow any diagram depicts").

Craft the commit per the standard format — `[skt-final]: chore - Close starterkit-themes spec, record session-NNN` (type `chore`: this is spec-tracking housekeeping, no production code). Keep the first line under 72 characters (abbreviate if needed to stay under the limit). The body should name the active->completed move and the closure disposition, and note that all nine AVL rows A1-A9 closed Confirmed on live evidence and Phase 8 left two standing live deployments. Leave the `Co-Authored-By` line as the literal placeholder `{orchestrator will substitute}` (this follows `documentation/standard.md`'s convention for implementation tasks — it intentionally differs from the sibling review-task documentation step (`skt-review-full`), which uses the actual model name per `documentation/review.md`; the divergence is template-correct, not an inconsistency to reconcile). Write `handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md` — friction only. Do not run git commands; the orchestrator commits after you return.

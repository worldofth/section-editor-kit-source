# Documentation: dvr-3-1 (remediate index.mdx + getting-started, 3 pages)

You are the documentation step for a content voice-remediation task. The generator edited three shipped `.mdx` pages and the evaluator has returned its verdict. Follow `.context/praxis/templates/documentation/deviation.md`; the deviation variant is used because construction-aware em-dash conversion can force genuine sentence restructures that must be recorded cleanly rather than treated as failures. Do not modify source code, do not run tests, do not run git commands (the orchestrator commits).

Spec path: `.context/praxis/specs/docs-voice-remediation`. Task id: `dvr-3-1`.

## What to do

1. Write the progress session (`progress/session-{NNN}.md`, `NNN = last_session + 1`, zero-padded). Use the deviation session format. Ground it in reality with `git status` and `git diff --stat`. Record which pages were remediated, the em-dash count (before to 0) per page, the terminology fix (`index.mdx:3` meta description), the heading-policy edits (`Step N:` conversions), the frontmatter/card-title edits, and, under `### Deviations from Plan`, every conversion that forced a restructure plus the meaning-preservation basis. Include a `### Lessons Applied` section naming every load-bearing lesson (the two prescribed, `enumerate-then-reconcile-for-completeness-contracts` and `test-failures-never-out-of-scope`, plus any universal that fired, for example `handoff-runtime-read`).

2. Update the progress index (`progress/index.yaml`): increment `total_sessions`, update `last_session`, append the session entry with `type: deviation` (or `type: standard` if the generator reported zero deviations) and `lessons_applied`. Write the `.md` first, then edit the index.

3. Update task status in `tasks/index.yaml`: set `dvr-3-1` `status` per `overall_status`; manage `failure_count` / `last_failure_reason`; recompute top-level `current_phase` and `next_task` per the priority order in the deviation template.

4. Assumption Validation Log audit (Step 3a). Read `spec.md` and confirm the AVL is present (`rg -n 'Assumption Validation Log' spec.md`). This task is the first content batch, so it is the first to exercise A1 (construction-aware conversion preserves meaning). Apply the partial-evidence disposition: if the conversions on these three pages preserved meaning cleanly, edit A1's `Validated When`, `Validation Method`, and `Outcome` cells to record the grounded partial evidence (one batch of three pages, worst offender included) while leaving `Current Status` at `Pending`; do not overclaim `Confirmed` on one batch's evidence before the remaining six tasks run. State the partial scope honestly in `Outcome`. Note the per-row disposition for the other rows (A2/A3/A4/A5) even though this batch closes none of them (A3 is already Confirmed by Phase 2; A4 heading policy is only lightly exercised here via the `Step N:` conversion, so record that as partial or note it as deferred to dvr-3-4/dvr-3-6 where the label-capitalization judgment concentrates).

5. Coordination-Note register (Step 3b, conditional). If the generator or evaluator recorded an out-of-scope finding (canonically an em dash observed in an imported `_generated/*.mdx` fragment, which this task correctly did NOT edit), emit a literal `COORDINATION-NOTE (open):` line per the deviation template's fixed marker format, then run the mandatory self-grep (`rg -n 'COORDINATION-NOTE \(open\)' progress/session-{NNN}.md`) and confirm the count matches. Skip this step if no out-of-scope finding was deferred.

6. Record deviations (Step 4) in both the task entry and `meta.deviation_tracking`, using the canonical per-deviation shape. A restructure-forced conversion discovered at runtime is `pre_approved: false, budget_counted: true`; a borderline `component` React-ref left as-is per A5 judgment is descriptive. Run the mechanical check that `dvr-3-1` is not left with `deviations: []` if the meta counter was incremented.

7. Diagrams: the task's `diagrams` array is empty, so skip Step 5.

8. Commit message (Step 6): `[dvr-3-1]: docs - Remediate em dashes across index + getting-started` with a flowing-prose body; leave the Co-Authored-By line as the literal `{orchestrator will substitute}` placeholder.

9. Process reflection: write `handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`.

Return your results using `.context/praxis/templates/handoff/documentation-result.md`.

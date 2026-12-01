# Documentation: dvr-3-2 (remediate core-concepts, 6 pages)

You are the documentation step for a content voice-remediation task. The generator edited six shipped `.mdx` pages and the evaluator has returned its verdict. Follow `.context/praxis/templates/documentation/deviation.md` (deviation variant: construction-aware conversion can force meaning-preserving restructures recorded cleanly). Do not modify source code, do not run tests, do not run git commands.

Spec path: `.context/praxis/specs/docs-voice-remediation`. Task id: `dvr-3-2`.

## What to do

1. Write the progress session (`progress/session-{NNN}.md`). Use the deviation session format; ground it with `git status` and `git diff --stat`. Record the pages remediated, em-dash count (before to 0) per page, the `handles-and-blade` heading-policy edit, and under `### Deviations from Plan` every restructure-forced conversion with its meaning-preservation basis. Include `### Lessons Applied` naming the two prescribed lessons plus any universal that fired.

2. Update the progress index: increment `total_sessions`, update `last_session`, append the entry (`type: deviation` or `standard`) with `lessons_applied`. Write the `.md` first, then the index.

3. Update task status in `tasks/index.yaml`: set `dvr-3-2` status per `overall_status`; manage `failure_count` / `last_failure_reason`; recompute `current_phase` and `next_task`.

4. AVL audit (Step 3a). Read `spec.md`, confirm the AVL is present. This batch adds partial evidence to A1 (construction-aware conversion preserves meaning). If A1 was already advanced to partial by dvr-3-1, append this batch's evidence to the `Validation Method` and `Outcome` cells while keeping `Current Status` at `Pending` (do not overclaim to Confirmed before all content tasks run). State the per-row disposition for the others (A3 already Confirmed; A4/A5 concentrate in dvr-3-4/dvr-3-6, so note as reviewed, no change this batch).

5. Coordination-Note register (Step 3b, conditional). If an out-of-scope finding was deferred (for example, an em dash in an imported `_generated` fragment), emit a literal `COORDINATION-NOTE (open):` line per the fixed marker format and run the mandatory self-grep. Skip if none.

6. Record deviations (Step 4) in the task entry and `meta.deviation_tracking` using the canonical shape. Run the mechanical check that `dvr-3-2` is not left with `deviations: []` if the meta counter was incremented.

7. Diagrams: empty array, so skip Step 5.

8. Commit message (Step 6): `[dvr-3-2]: docs - Remediate em dashes across core-concepts` with a flowing-prose body; leave Co-Authored-By as the literal `{orchestrator will substitute}` placeholder.

9. Process reflection: `handoffs/process-reflection-documentation.md`.

Return your results using `.context/praxis/templates/handoff/documentation-result.md`.

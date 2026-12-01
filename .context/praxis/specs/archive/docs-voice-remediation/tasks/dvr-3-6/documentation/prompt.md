# Documentation: dvr-3-6 (remediate schema-evolution, 4 pages)

You are the documentation step for a content voice-remediation task. The generator edited four shipped `.mdx` pages and the evaluator has returned its verdict. Follow `.context/praxis/templates/documentation/deviation.md`. Do not modify source code, do not run tests, do not run git commands.

Spec path: `.context/praxis/specs/docs-voice-remediation`. Task id: `dvr-3-6`.

## What to do

1. Write the progress session (`progress/session-{NNN}.md`). Deviation session format; ground with `git status` and `git diff --stat`. Record the pages remediated, em-dash count (before to 0) per page, the `content type` to `post type` heading fix, the `Mass Migration` / `Apply All` / `Rebuild Index` heading-label decisions, and under `### Deviations from Plan` every restructure-forced conversion with its meaning-preservation basis. Include `### Lessons Applied`.

2. Update the progress index: increment `total_sessions`, update `last_session`, append the entry with `lessons_applied`. Write the `.md` first, then the index.

3. Update task status in `tasks/index.yaml`: set `dvr-3-6` status; manage `failure_count` / `last_failure_reason`; recompute `current_phase` and `next_task`.

4. AVL audit (Step 3a). Read `spec.md`, confirm the AVL. Append this batch's partial evidence to A1 (stays `Pending`). This batch also exercises A4 (feature/button-label heading policy); record grounded evidence on A4's cells (stays `Pending` unless the reviewer confirms the policy across the whole phase). Note the per-row disposition for A3 (Confirmed) and A5.

5. Coordination-Note register (Step 3b, conditional). If an out-of-scope finding was deferred (for example, an em dash in an imported `_generated` fragment), emit a literal `COORDINATION-NOTE (open):` line and run the mandatory self-grep. Skip if none.

6. Record deviations (Step 4) in the task entry and `meta.deviation_tracking`. Run the mechanical check that `dvr-3-6` is not left with `deviations: []` if the meta counter was incremented.

7. Diagrams: empty array, so skip Step 5.

8. Commit message (Step 6): `[dvr-3-6]: docs - Remediate em dashes across schema-evolution` with a flowing-prose body; leave Co-Authored-By as the literal `{orchestrator will substitute}` placeholder.

9. Process reflection: `handoffs/process-reflection-documentation.md`.

Return your results using `.context/praxis/templates/handoff/documentation-result.md`.

# Documentation: dvr-3-3 (remediate defining-sections batch A, 4 densest pages)

You are the documentation step for a content voice-remediation task. The generator edited four shipped `.mdx` pages and the evaluator has returned its verdict. Follow `.context/praxis/templates/documentation/deviation.md`. Do not modify source code, do not run tests, do not run git commands.

Spec path: `.context/praxis/specs/docs-voice-remediation`. Task id: `dvr-3-3`.

## What to do

1. Write the progress session (`progress/session-{NNN}.md`). Deviation session format; ground with `git status` and `git diff --stat`. Record the pages remediated, em-dash count (before to 0) per page, the `field-types.mdx` frontmatter edit, the `config-and-yaml.mdx:140` `component` A5 disposition, and under `### Deviations from Plan` every restructure-forced conversion with its meaning-preservation basis. Note the conversion conventions the generator settled on (dvr-3-4 mirrors them). Include `### Lessons Applied`.

2. Update the progress index: increment `total_sessions`, update `last_session`, append the entry with `lessons_applied`. Write the `.md` first, then the index.

3. Update task status in `tasks/index.yaml`: set `dvr-3-3` status; manage `failure_count` / `last_failure_reason`; recompute `current_phase` and `next_task` (note dvr-3-4 depends on dvr-3-3, so on pass it becomes eligible).

4. AVL audit (Step 3a). Read `spec.md`, confirm the AVL. Append this batch's partial evidence to A1 (stays `Pending`). If the `config-and-yaml.mdx:140` disposition exercised A5 (the borderline `component` React-ref judgment), record grounded partial evidence on A5's cells while keeping `Current Status` at `Pending` unless the human/reviewer confirms; state the disposition honestly. Note the per-row disposition for A3 (already Confirmed) and A4.

5. Coordination-Note register (Step 3b, conditional). If the generator recorded an em dash in `field-types.mdx`'s imported `_generated` fragment (or any out-of-scope drift), emit a literal `COORDINATION-NOTE (open):` line per the fixed marker format and run the mandatory self-grep. Skip if none.

6. Record deviations (Step 4) in the task entry and `meta.deviation_tracking`. The A5 `component` reword (if made at runtime) is `pre_approved: false, budget_counted: true`; keeping it is descriptive. Run the mechanical check that `dvr-3-3` is not left with `deviations: []` if the meta counter was incremented.

7. Diagrams: empty array, so skip Step 5.

8. Commit message (Step 6): `[dvr-3-3]: docs - Remediate em dashes across defining-sections batch A` with a flowing-prose body; leave Co-Authored-By as the literal `{orchestrator will substitute}` placeholder.

9. Process reflection: `handoffs/process-reflection-documentation.md`.

Return your results using `.context/praxis/templates/handoff/documentation-result.md`.

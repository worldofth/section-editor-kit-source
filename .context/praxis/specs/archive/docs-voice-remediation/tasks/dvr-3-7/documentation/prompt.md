# Documentation: dvr-3-7 (remediate reference, 5 pages, plus changelog)

You are the documentation step for a content voice-remediation task. The generator edited six shipped `.mdx` pages and the evaluator has returned its verdict. Follow `.context/praxis/templates/documentation/deviation.md`. Do not modify source code, do not run tests, do not run git commands.

Spec path: `.context/praxis/specs/docs-voice-remediation`. Task id: `dvr-3-7`.

## What to do

1. Write the progress session (`progress/session-{NNN}.md`). Deviation session format; ground with `git status` and `git diff --stat`. Record the pages remediated, em-dash count (before to 0) per page, the `changelog.mdx:21` retired-term reword, the `## 1.0.0 (current)` heading fix, and under `### Deviations from Plan` every restructure-forced conversion with its meaning-preservation basis. Note that `reference/` is the most fact-dense tree and the truthfulness pin was the load-bearing concern. Include `### Lessons Applied`.

2. Update the progress index: increment `total_sessions`, update `last_session`, append the entry with `lessons_applied`. Write the `.md` first, then the index.

3. Update task status in `tasks/index.yaml`: set `dvr-3-7` status; manage `failure_count` / `last_failure_reason`; recompute `current_phase` and `next_task` (on pass, if all Phase 3 content tasks are done, `next_task` becomes `dvr-3-review`).

4. AVL audit (Step 3a). Read `spec.md`, confirm the AVL. Append this batch's partial evidence to A1 (stays `Pending`). This is the last content batch, but do NOT flip A1/A4/A5 to `Confirmed` here; the phase review (dvr-3-review) owns the whole-phase closure of those assumptions across all 31 pages. Record the per-row disposition (reviewed; final closure deferred to dvr-3-review).

5. Coordination-Note register (Step 3b, conditional). If the generator recorded an em dash in a `field-types-catalogue.mdx` imported `_generated` fragment (or any out-of-scope drift), emit a literal `COORDINATION-NOTE (open):` line and run the mandatory self-grep. Skip if none.

6. Record deviations (Step 4) in the task entry and `meta.deviation_tracking`. Run the mechanical check that `dvr-3-7` is not left with `deviations: []` if the meta counter was incremented.

7. Diagrams: empty array, so skip Step 5.

8. Commit message (Step 6): `[dvr-3-7]: docs - Remediate em dashes across reference + changelog` with a flowing-prose body; leave Co-Authored-By as the literal `{orchestrator will substitute}` placeholder.

9. Process reflection: `handoffs/process-reflection-documentation.md`.

Return your results using `.context/praxis/templates/handoff/documentation-result.md`.

# Documentation: ms-3-3 — Article route + hide article surfaces + thread all external URLs

You are the documentation step for task ms-3-3. Follow `.context/praxis/templates/documentation/deviation.md` in full: write the progress session, update the progress index (write the `.md` first, then edit `index.yaml`), update task status and top-level index fields, record any generator deviations in the task's `deviations` array (and update `meta.deviation_tracking` in `tasks/index.yaml` if new deviations landed), audit the Assumption Validation Log, evaluate diagrams, craft the commit message, write a process reflection, and return the documentation-result handoff.

You do not modify source code, run tests, or run git commands — the orchestrator owns the commit.

Task-specific notes:

- **Spec path**: `.context/praxis/specs/marketing-site`. **Task id**: `ms-3-3`.
- **Deviation variant**: this task used `deviation.md` because the flag-mechanism design, the additive `href` props on `Button`/`ContentCard`, and the cross-file URL threading involve real adaptation across many files. Record each generator-reported deviation faithfully — the likely ones are the `Button`/`ContentCard` href-prop additions and any correction to the spec's "how-it-works article links" assumption (the playground source has none). Include `pre_approved`/`budget_counted` flags per the generator handoff.
- **Assumption Validation Log**: confirm the AVL is present. This task exercises no A1–A6 row directly; record the explicit "no row closes for ms-3-3" disposition, noting any incidental A3 (voice-gate over-trigger) evidence as running context.
- **Diagrams**: none (`diagrams: []`) — skip. (If the generator's URL-threading or the single-flag surface materially changed an integration point the plan's "Dependencies & Integration Points" names, note it for the Phase-3 review rather than editing a diagram.)
- **Commit type**: prefer `feat` — the Article route, the article-visibility flag, and the site-wide URL config threading are new capability. `[ms-3-3]: <type> - …`; leave `Co-Authored-By` as `{orchestrator will substitute}`.
- **Phase position**: last Phase-3 implementation task. After updating status, check whether all Phase-3 standard tasks (ms-3-1..ms-3-3) are now `passed`; if so, note phase-implementation completion in your output (the next task will be `ms-3-review`). Do NOT advance `current_phase` past 3 here — that is the review task's job. Recompute `next_task` to `ms-3-review` (deps ms-3-1/ms-3-2/ms-3-3 all passed).

Return the documentation-result handoff (`.context/praxis/templates/handoff/documentation-result.md`), and write `handoffs/process-reflection-documentation.md`.

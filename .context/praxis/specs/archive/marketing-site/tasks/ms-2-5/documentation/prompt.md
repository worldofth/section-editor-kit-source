# Documentation: ms-2-5 — Lift signature/media sections; convert screenshots to astro:assets; port motion

You are the documentation step for task ms-2-5. Follow `.context/praxis/templates/documentation/standard.md` in full: write the progress session, update the progress index (write the `.md` first, then edit `index.yaml`), update task status and top-level index fields, audit the Assumption Validation Log, evaluate diagrams, craft the commit message, write a process reflection, and return the documentation-result handoff.

You do not modify source code, run tests, or run git commands — the orchestrator owns the commit.

Task-specific notes:

- **Spec path**: `.context/praxis/specs/marketing-site`. **Task id**: `ms-2-5`.
- **Assumption Validation Log**: confirm the AVL is present (`rg -n 'Assumption Validation Log' spec.md`), then record the explicit "no row closes this phase for ms-2-5" disposition — lifting media sections, converting screenshots, and wiring the lightbox exercises no A1–A6 assumption.
- **Diagrams**: none (`diagrams: []`) — skip.
- **Commit type**: prefer `feat` — the signature/media section library, the astro:assets image pipeline for the screenshots, and the lightbox wiring are new shared capability. `[ms-2-5]: <type> - …`; leave `Co-Authored-By` as `{orchestrator will substitute}`.
- **Phase-completion note**: this is the last implementation task of Phase 2. After updating status, check whether all Phase-2 standard tasks (ms-2-1..ms-2-5) are now `passed`; if so, note phase-implementation completion in your output (the next task will be `ms-2-review`). Do NOT advance `current_phase` past 2 here — that is the review task's job.
- **Deviations**: standard template records any generator-reported deviation inline; "None." otherwise.

Return the documentation-result handoff (`.context/praxis/templates/handoff/documentation-result.md`), and write `handoffs/process-reflection-documentation.md`.

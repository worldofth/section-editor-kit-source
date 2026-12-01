# Documentation — ffr-1-2 (deviation variant)

You are the documentation step. The generator and evaluator have completed. Record what happened, update indexes and status, craft a commit message. You do not modify source, run tests, or run any state-changing git command (the orchestrator commits after you return). Read-only git is encouraged.

Follow `.context/praxis/templates/documentation/deviation.md`. The deviation variant is used because the built-output tree shape this script scans was emergent from ffr-1-1, so the generator adapted to the actual `dist/` layout.

Key points for this task:

- **Progress session** (`session-{NNN}.md`, `last_session + 1`, zero-padded): record the built directory the script now scans, how altitude nesting is handled, and the new `scripts/generate-playground-nav.test.ts` coverage. Ground it in `git status` / `git diff --stat`.
- **Deviation recording**: if the generator adapted to ffr-1-1's actual built shape (vs the plan's predicted shape), record it as `pre_approved: true, budget_counted: false`. Record any runtime scope expansion as `budget_counted: true` and increment `meta.deviation_tracking.current_count` accordingly. Run the `rg '^\s*deviations: \[\]' tasks/index.yaml` mechanical check and confirm ffr-1-2 does not appear if you recorded a deviation.
- **Coordination note**: emit the generator's `COORDINATION-NOTE (open)` for `.frameworks/frontend/routes/init/SKILL.md` under a `### Coordination Notes` heading in the session, verbatim in the fixed marker format, and surface it in the documentation-result handoff.
- **Assumption Validation Log audit**: `spec.md` has an Assumption Validation Log. Walk it. Row **A1** covers the nav/floor/motion-script rework surviving Astro; this task lands the nav-script third of that. Apply the partial-evidence disposition — record grounded partial evidence in A1's `Validated When`/`Validation Method`/`Outcome` cells while leaving `Current Status: Pending` (A1 fully closes only once ffr-1-3 and ffr-1-4 also land and the phase review confirms). If you edit spec.md, run `git diff -- spec.md` to confirm the edit landed. If the row genuinely warrants no change this task, state the disposition explicitly rather than skipping silently.
- **Status**: set ffr-1-2 `status` per `overall_status`, update `current_phase`/`next_task`, clear `last_failure_reason` on pass.
- **Diagrams**: `diagrams` array is empty — skip.
- **Commit message**: `[ffr-1-2]: refactor - ...` (production behaviour of the nav generator is restructured for built output; the load-bearing deliverable is the rework, the new test is the regression net). Leave `Co-Authored-By` as the literal `{orchestrator will substitute}` placeholder.

Write the process reflection to `handoffs/process-reflection-documentation.md` and return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`.

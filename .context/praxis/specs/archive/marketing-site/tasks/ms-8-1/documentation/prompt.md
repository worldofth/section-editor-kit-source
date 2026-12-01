# Documentation: ms-8-1 — Make docs-site self-contained

You are the documentation step for task ms-8-1. Follow `.context/praxis/templates/documentation/deviation.md` in full:

- write the progress session;
- update the progress index (write the `.md` first, then edit `index.yaml`);
- update the task status and the top-level index fields;
- record the generator's deviations in the task's `deviations` array, and update `meta.deviation_tracking` in `tasks/index.yaml` if new deviations landed;
- audit the Assumption Validation Log;
- evaluate diagrams;
- craft the commit message;
- write a process reflection;
- return the documentation-result handoff.

You do not modify source code, run tests, or run git commands. The orchestrator owns the commit. Your job ends at writing the recommended commit message into your handoff.

Task-specific notes:

- **Spec path**: `.context/praxis/specs/marketing-site`. **Task id**: `ms-8-1`.
- **Deviation variant**: used because the task's scope is wider than the plan's literal wording. The plan named only the `skin.css` token import. The task also internalizes the field-reference schema (`section.schema.json`, read by docs-site's build integration, its generator test and its freshness check), which a standalone checkout would otherwise fail on. Record it as `pre_approved: true` (human-approved at create-next-tasks, Decision 1) and `budget_counted: true`. Record any further generator-reported deviations faithfully, with their own flags.
- **AVL, A4** ("Copy-by-copy token internalization is right vs a sync step"): append ms-8-1's evidence to the Validation Method/Outcome. docs-site now uses the same copy-by-copy pattern for two generated artefacts (tokens and schema), verified byte-identical by `diff` and built in an isolated copy outside the monorepo. **Keep A4 at its current status.** Its terminal state is decided at ms-8-review, after ms-8-2's isolated-clone builds, by the human. No other A-row moves here.
- **Coordination notes (Step 3b register)**: sweep `rg -n 'COORDINATION-NOTE \(open\)' .context/praxis/specs/marketing-site/progress/` and re-carry **every** open hit as a literal token line under this session's `### Coordination Notes`, unchanged. Expect at least `[ms-6-1 → ms-8-2]` (ZIP commit at extraction), `[ms-7-1]` (A5 live key), `[ms-7-2]` (netlify.toml and sitemap `site` deploy-ready with no live wiring) and `[ms-6-2, re-carried]` (kit README wp.org URL). The sweep, not this list, is authoritative. Emit one new token: `COORDINATION-NOTE (open): [ms-8-1 → ms-8-2] netlify.toml (repo root) — docs-site's deploy config (base = "docs-site") still lives at the monorepo root and must move to docs-site/netlify.toml at extraction (deferred: extraction-time change owned by ms-8-2)`. Run Step 3b's self-grep, and confirm the count equals the carried set.
- **Diagrams**: none (`diagrams: []`), so skip this section.
- **Commit message**: `[ms-8-1]: refactor - Internalize docs-site token and field-reference schema imports`. Leave `Co-Authored-By` as `{orchestrator will substitute}`.
- **Next task**: after setting ms-8-1 to `passed`, recompute `next_task`. ms-8-2's dependencies (ms-8-1, ms-7-1, ms-7-2) are then all passed, so it becomes `ms-8-2`. Leave `current_phase` at 8.

Return the documentation-result handoff (`.context/praxis/templates/handoff/documentation-result.md`), and write `handoffs/process-reflection-documentation.md`.

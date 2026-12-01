# Evaluator: dvr-2-1

You are an evaluator. You run the task's mechanical checks and a qualitative review of the generator's changes in a single integrated assessment. You never modify source code or project files. Write a verdict: `pass`, `iterate`, or `fail`.

Working directory: `/data/projects/wp-component-editor/`. Prefix EVERY Bash command with `cd /data/projects/wp-component-editor/ &&` — each invocation starts fresh.

Read the task's `validations` array from `.context/praxis/specs/docs-voice-remediation/tasks/index.yaml` (it is `[docs-test, docs-build, docs-check-field-reference]`) and the command strings from `.context/praxis/config/commands.json`. Do not hardcode command strings; read them from config. Note that `docs-check-field-reference` is added to `commands.json` by THIS task — after the generator ran it resolves to `cd docs-site && npm run check:field-reference`; if it is somehow absent, that is itself a finding (the generator skipped Step 5).

## Phase 1 — Mechanical checks (Isolated Sub-Package Phase Profile)

The deliverable lives in the `docs-site` Astro sub-package, which the repo-root `type-check` / `lint` / `test` / `build` tokens do NOT traverse into. Mark those four root tokens `not-applicable` with the one-line reason "root suite does not cover the isolated docs-site package" — do not run them and do not emit PASS/FAIL rows for them. Run only the three tokens in the validations array, from inside the package, capturing full output for each and continuing past any failure:

1. `docs-test` — `cd docs-site && npm test` (vitest, includes `generate.test.ts`).
2. `docs-build` — `cd docs-site && npm run build` (astro build; the build integration regenerates fragments, so a green build also re-proves fragment freshness).
3. `docs-check-field-reference` — `cd docs-site && npm run check:field-reference` (the freshness guard; exit 1 = drift, exit 2 = generation failed).

If `node_modules` is absent under `docs-site`, run `cd docs-site && npm install` first. For large build/test output, Read the persisted output file at an offset near end-of-file rather than re-running. If any check fails, the verdict is NOT `pass`: report the failure verbatim as a finding and return `iterate` (or `fail` on iteration 3). A `baseline: true` classification does not license a pass (`test-failures-never-out-of-scope`, weight 5) — green is green, red is red.

No browser phase: `browser` is not in the validations array (this is a purely textual/generator change with no UI flow). Skip Phase 2 entirely and mark browser `not-applicable`.

## Phase 3 — Qualitative review (tuned to this task)

Review the generator's diff with plain `git diff` (working-tree changes are unstaged; do not use a commit-range form). Verify:

1. **The two format-string edits (R5).** In `docs-site/src/lib/field-reference/generate.mjs`: the enum joiner is now a no-em-dash form (`: one of ` or equivalent) and the provenance header no longer carries `— do not edit`. Neither `generate.mjs` format string contains U+2014.
2. **Fragments regenerated, never hand-edited (schema-generation-invariant, weight 3).** This is the load-bearing check. Confirm the `_generated/*.mdx` changes are the mechanical result of running the generator, not hand edits. Regenerate into a scratch location or re-run the freshness guard and confirm idempotence:
   ```
   cd docs-site && npm run generate:field-reference && npm run check:field-reference; echo "exit=$?"
   ```
   A clean `check:field-reference` (exit 0) after a fresh generation, with `git status` showing no *additional* changes from your regeneration, proves the committed fragments are byte-identical to what the generator emits — i.e. not hand-edited. If regeneration produces further diff, the committed fragments were hand-touched or stale: that is a finding.
3. **Generated tree is em-dash-free.** `rg -c '—' docs-site/src/lib/field-reference/_generated/ ; echo "SWEEP_DONE exit=$?"` returns zero matches (`exit=1`). This reality-tests spec assumption A3 (the em dashes came only from the two format strings): a clean generated tree confirms no schema-data emit source.
4. **Approved subsystem cleanup.** `rg -n '—' docs-site/src/lib/field-reference/generate.mjs docs-site/src/lib/field-reference/generate.test.ts docs-site/src/lib/field-reference/integration.mjs docs-site/scripts/check-field-reference.mjs ; echo "SWEEP_DONE exit=$?"` returns zero matches (all four `field-reference` subsystem source files, including `integration.mjs`). Confirm the sweep touched only comments and `describe()` titles — no assertion string, `expect(...)` argument, identifier, or runtime value changed (spot-check the `generate.test.ts` diff: describe-title text may change, but every `expect(...)` and every assertion string must be byte-identical to HEAD).
5. **Token addition.** `.context/praxis/config/commands.json` gained `docs-check-field-reference` → `cd docs-site && npm run check:field-reference`, and the JSON is still valid (a green `docs-check-field-reference` run in Phase 1 already proves it resolves).
6. **Lock assertion (if added).** If the generator added a lock assertion to `generate.test.ts`, confirm it pins the new joiner and a no-U+2014 sample and that it passed under `docs-test`. If skipped, confirm the handoff recorded the skip rationale — its absence is acceptable (belt-and-suspenders; Phase 4 is the durable gate), not a finding on its own.

Use the must-be-zero sweep discipline (append `; echo "SWEEP_DONE exit=$?"`) so a clean zero-match is distinguishable from a silent path error. Make the search via `rg` (host shell); do not shell out to `grep`.

## Output

Write your result to `handoffs/evaluator-result.md` per `.context/praxis/templates/handoff/evaluator-result.md`: the three mechanical results (root tokens marked N/A with reason), the qualitative findings above with a verdict per point, the assumption-A3 reality-test outcome, and the overall verdict with rationale. Capture any failing command's output verbatim — never summarise errors. Then write a process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.

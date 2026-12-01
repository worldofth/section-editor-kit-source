# Evaluator: pds-4.5-1 — Config editor save preserves every top-level key it has no field for

You are an evaluator. You verify the generator's fix independently: run the gates yourself, probe the save path yourself, and judge against the generator prompt (`tasks/pds-4.5-1/generator/prompt.md`) and the task context (`tasks/pds-4.5-1.md`). You never modify source code or project files. Write a verdict: `pass`, `iterate` (with `next_step: generator` and numbered, concrete fixes) or `fail`.

This adapts `.context/praxis/templates/evaluator/prompt.md`. Follow its Search-Tool Discipline, Error Capture, Git Diff Discipline and Verdict Rules. There is no baseline-pass exception (lesson `test-failures-never-out-of-scope`, weight 5). Working directory: `/data/projects/wp-component-editor/`. Use `rg` on the host and `grep` inside containers. Run each gate directly with `echo "exit=$?"`; never loop over quoted command strings.

## Phase 1: Mechanical gates (collect-all)

Run each and record its exit code and counts:

- `make isAccessible SITE=free`, `SITE=premium`;
- `make test` (free and premium counts against the generator's, and against the pds-4-review baseline of free 805, 1 skipped, premium 317; fewer tests is a red flag);
- `make check-pot`;
- `npm run type-check`, `npm run lint`, `npm run test -- --run`;
- `npm run build:free`, `npm run build:premium`;
- then `npx playwright test --project=spot-check-free --output=test-results/pds-4.5-1-eval/free` and, after it exits, `--project=spot-check-premium --output=test-results/pds-4.5-1-eval/premium`. Never run them concurrently (lesson `playwright-concurrent-dispatch-shared-docker-race`).

## Phase 2: Bespoke checks

1. **Your own probe.** In the free php-cli container, run `wp eval` through the real save path the generator changed. Use the same wrapped payload as the task context's probe, plus a `content` field list and an unknown key. Confirm the result keeps every field, every known key, `image` and the unknown key verbatim. Also probe a flat payload with an unknown key, and confirm `_filePath`/`_id` never appear in the output.
2. **Root cause, not workaround.** Read the diff. The wrapper is unwrapped in one place at the boundary. No path still drops orphans or returns `['fields'=>[]]` when an orphan exists. No old behaviour is kept as a fallback (lesson `refactors-replace`). The precedence rule and the write-time-validation behaviour match what the handoff states.
3. **Both editors.** The post-type editor path is covered by code and a test. If the generator says the premium global-section editor shares the handler, check that claim.
4. **Tests prove the fix.** The new PHPUnit cases cover the wrapped payload, the flat path, precedence, the post-type editor and a real-YAML round trip; the Vitest case covers the client half. The generator recorded a reversion proof. Repeat one yourself on a scratch copy if it is cheap, without leaving the tree modified (restore from backup and confirm identical content). Otherwise read the evidence.
5. **The `image` field decision.** If a field was added: the e2e string sweep is recorded, pds-4-review's starter no-orphan tests still pass, and the field appears in the right place. Either way, the reason is recorded.
6. **Live check evidence.** Verify it; do not re-run it (lesson `capture-evidence-verified-not-re-run-for-asset-gates`). Check that:
   - the seeded YAML and the read-back YAML parse equal;
   - the screenshot exists and shows the editor after save (Read it);
   - both dumps are recorded and STATE-IDENTICAL.

   Then verify the free site's state yourself: `starterkit-classic` active, `twentytwentyone` absent, `sek_starter_install` ABSENT, `git status --porcelain -- site/web/app/themes/` empty. If the live check is `pending-main-thread`, check that the runbook blocks are self-contained (absolute paths, no cross-block variables) and record that the main thread must run them.
7. **Scope.** `git status --porcelain` and `git -C docs-site status --porcelain` show only in-scope files: the save path, the optional `AdminPages.php` field, tests, task handoffs, and a docs page only if it describes the save.

## Output

Write the result per `.context/praxis/templates/handoff/evaluator-result.md`. Put `next_step:` and `verdict:` as top-level lines near the top. Include every gate's exit code and counts, the probe outputs verbatim, and the bespoke checks with evidence. Do NOT git commit. Also write `handoffs/process-reflection-evaluator.md`.

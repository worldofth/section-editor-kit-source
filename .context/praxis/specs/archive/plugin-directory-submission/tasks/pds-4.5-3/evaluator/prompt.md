# Evaluator: pds-4.5-3 — Config editor save keeps form-less field types and handle-reference children

You are an evaluator. You verify the generator's fix independently: run the gates yourself, probe the save path yourself, and judge against the generator prompt (`tasks/pds-4.5-3/generator/prompt.md`) and the task context (`tasks/pds-4.5-3.md`). You never modify source code or project files. Write a verdict: `pass`, `iterate` (with `next_step: generator` and numbered, concrete fixes) or `fail`.

This adapts `.context/praxis/templates/evaluator/prompt.md`. Follow its Search-Tool Discipline, Error Capture, Git Diff Discipline and Verdict Rules, and its "Name the class fully qualified, and mind `eval-file` scope" note. There is no baseline-pass exception (lesson `test-failures-never-out-of-scope`, weight 5). Working directory: `/data/projects/wp-component-editor/`. Use `rg` on the host and `grep` inside containers. Run each gate directly with `echo "exit=$?"`; never loop over quoted command strings.

## Phase 1: Mechanical gates (collect-all)

Run each and record its exit code and counts:

- `make isAccessible SITE=free`, `SITE=premium`;
- `make test` (free and premium counts against the generator's and against the baseline of free 835 with 1 skipped, premium 317; fewer tests is a red flag);
- `make check-pot`;
- `npm run type-check`, `npm run lint`, `npm run test -- --run` (baseline 2250);
- `npm run build:free`, `npm run build:premium`;
- `npx playwright test --project=spot-check-free --output=test-results/pds-4.5-3-eval/free`, then after it exits `--project=spot-check-premium --output=test-results/pds-4.5-3-eval/premium`. Never concurrently (lesson `playwright-concurrent-dispatch-shared-docker-race`);
- if `docs-site/` changed: from `docs-site/`, `npm test`, `npm run type-check`, `npm run check:field-reference`, `npm run build`.

## Phase 2: Bespoke checks

1. **Your own real-client probe.** Write your own harness rather than reusing the generator's: render with `\SEK\AdminPages::renderEditPage()` in the free php-cli container, run the real client pre-mount path (`reconcileValues()`, `migrateAfterReconcile()`, `migrateFieldsLevel()`) in node via `jiti` from your session scratchpad (`alias: {'@': '/data/projects/wp-component-editor/src'}`), serialise with HiddenInput's rule, and save through the real `\SEK\ConfigFormHandler::handleSubmission()` on a throwaway `/tmp` theme dir you remove afterwards. At minimum confirm, mounted (flat and wrapped) and unmounted:
   - each form-less type (`auto-uuid`, `migration-path`, `section-picker` with `sections`) at top level, and `auto-uuid` nested in a repeater and in a children inline section, comes back parse-equal;
   - a children field's handle-reference `sections: [sek-hero]` and a mixed handle-reference plus inline list, at top level and nested, come back parse-equal in order;
   - a form-matched field's `x_s`/`x_m` orphans still survive (pds-4.5-2 no-regression);
   - **no leak:** no `_id`, `id`, `lostValues`, `__kind`, `_inline`, `$sekWrapper`, editor form handle or dotted key anywhere in the saved YAML.
   Record the outputs verbatim.
2. **Root cause, not workaround.** Read the diff. The PHP stub rule lives in `transformFieldEntryToConfig()` and nested entries reach it through the existing recursion. The old flat fallback was replaced or narrowed with its caller named. The client children branch shares `reconcileSections()`'s stub code rather than copying it, and keeps handle-reference items in order. No fallback keeps the corrupting or dropping behaviour (lesson `refactors-replace`).
3. **Guards no longer skip a class.** The schema guard runs the reconciled round trip for form-less types too, and samples children `sections` with a handle reference and a mixed list. The PHP mirror (`EmulatesFieldEntryReconcile`) produces stubs and keeps handle-reference items, and the generator recorded how it was proven equal to the real client.
4. **Content editing does not regress.** The `preserveLostValues === false` behaviour of the children branch is stated and tested, and the existing content-editing Vitest suites pass.
5. **Corpus no-regression.** Re-run the 45-file corpus round trip (`reviews/phase-4.5-re-review.md` Appendix A.4) through `configToEditor()` → `editorToConfig()`. Expect `equal=45 differ=0`.
6. **Tests prove the fix.** The generator recorded a reversion proof for each half (PHP and TypeScript). Repeat the PHP one yourself on a scratch copy if cheap (a copy of the plugin under `/tmp` in the premium php-cli container, as the pds-4.5-re-review did), never touching the working tree. Otherwise read the evidence.
7. **UI.** The generator recorded what the author sees for each class, and the editor loads with no error. Check the claim against the after-save screenshot.
8. **Live check evidence.** Verify it; do not re-run it (lesson `capture-evidence-verified-not-re-run-for-asset-gates`): seeded and read-back YAML parse equal; Read both screenshots and compare their sha256 (identical files must be explained); both dumps recorded and STATE-IDENTICAL. Then verify the free site's state yourself: `starterkit-classic` active, `twentytwentyone` absent, `sek_starter_install` ABSENT, `git status --porcelain -- site/web/app/themes/` empty. If the live check is `pending-main-thread`, check the runbook blocks are self-contained and record that the main thread must run them.
9. **Docs truth.** Every claim in `docs-site/src/content/docs/defining-sections/config-editor.mdx` about what Save Config keeps matches what you probed, including the field-level exception list.
10. **Scope.** `git status --porcelain` and `git -C docs-site status --porcelain` show only in-scope files: the transformer (and handler if needed), `sectionsDataLayer.ts` (and migration files or a minimal UI guard if the generator justified them), tests and test support files, task handoffs, and the docs page if edited.

## Output

Write the result per `.context/praxis/templates/handoff/evaluator-result.md`. Put `next_step:` and `verdict:` as top-level lines near the top. Include every gate's exit code and counts, the probe outputs verbatim and the bespoke checks with evidence. Do NOT git commit. Also write `handoffs/process-reflection-evaluator.md`.

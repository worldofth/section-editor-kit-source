# Evaluator: pds-4.5-2 — Config editor save preserves unknown keys inside a field's config

You are an evaluator. You verify the generator's fix independently: run the gates yourself, probe the save path yourself, and judge against the generator prompt (`tasks/pds-4.5-2/generator/prompt.md`) and the task context (`tasks/pds-4.5-2.md`). You never modify source code or project files. Write a verdict: `pass`, `iterate` (with `next_step: generator` and numbered, concrete fixes) or `fail`.

This adapts `.context/praxis/templates/evaluator/prompt.md`. Follow its Search-Tool Discipline, Error Capture, Git Diff Discipline and Verdict Rules, and its "Name the class fully qualified, and mind `eval-file` scope" note. There is no baseline-pass exception (lesson `test-failures-never-out-of-scope`, weight 5). Working directory: `/data/projects/wp-component-editor/`. Use `rg` on the host and `grep` inside containers. Run each gate directly with `echo "exit=$?"`; never loop over quoted command strings.

## Phase 1: Mechanical gates (collect-all)

Run each and record its exit code and counts:

- `make isAccessible SITE=free`, `SITE=premium`;
- `make test` (free and premium counts against the generator's and against the baseline of free 817 with 1 skipped, premium 317; fewer tests is a red flag);
- `make check-pot`;
- `npm run type-check`, `npm run lint`, `npm run test -- --run` (baseline 2247);
- `npm run build:free`, `npm run build:premium`;
- `npx playwright test --project=spot-check-free --output=test-results/pds-4.5-2-eval/free`, then after it exits `--project=spot-check-premium --output=test-results/pds-4.5-2-eval/premium`. Never concurrently (lesson `playwright-concurrent-dispatch-shared-docker-race`);
- from `docs-site/`: `npm test`, `npm run type-check`, `npm run check:field-reference`, `npm run build`.

## Phase 2: Bespoke checks

1. **Your own probes.** In the free php-cli container, `docker cp` a script and run it with `wp eval-file`. Use the fully qualified classes `\SEK\ConfigTransformer` and `\SEK\ConfigFormHandler` (the plugin's classes are in `namespace SEK;`); top-level variables in the script are not globals, so pass them as parameters or use `$GLOBALS`. Through the real save path (`handleSubmission()` → `writeFile()` → `readFile()` on a throwaway `/tmp` theme dir you remove afterwards), confirm:
   - a field-level unknown key survives in the wrapped and the flat payload, at top-level field depth and in a nested repeater field;
   - the unmounted flat payload (`configToEditor()` output posted as-is) keeps field-level unknown keys at every depth;
   - **no leak:** an entry whose `values` carry `showWhenField: ''`, `showWhenValue: ''`, an adornment tabs value, a validation row with `minLengthValue` and option handles writes none of them, and no `_id`, `id`, `__kind`, `lostValues` or dotted key appears anywhere in the written YAML.
   Record the outputs verbatim.
2. **Root cause, not workaround.** Read the diff. The field-level write-back lives in one place that the nested recursion reuses, not in copies per field type. Only entry `lostValues` are written back, never unconsumed `values`. No fallback keeps the dropping behaviour (lesson `refactors-replace`). pds-4.5-1's top-level behaviour is unchanged and its tests pass.
3. **The L2 form-handle rule.** The generator's rule for telling a YAML-origin orphan from an orphaned editor form handle is stated, tested and safe for a key a later schema adds. Check it against `configs/field-types/*.yaml`.
4. **Sub-objects.** Each sub-object probe (options map, validation rule, showWhen, adornment, children inline-section keys) is either preserved and tested, or listed as a limitation in the handoff **and** stated in `config-editor.mdx`, with a `[pds-4.5-2 → pds-review-full]` note requested. None is silently undocumented.
5. **Corpus no-regression.** Re-run the 45-file corpus round trip (`themes/{sage,starterkit}/resources/views/blocks`, `themes/starterkit-classic/blocks`, `themes/*/config/post-types`, the plugin's `starter/`) through `configToEditor()` → `editorToConfig()`, or read the generator's recorded run if it is a committed test. Expect `equal=45 differ=0`.
6. **Tests prove the fix.** The new PHPUnit cases cover wrapped, flat, unmounted, nested depths, no leak, precedence, post-type and the real-YAML round trip. The generator recorded a reversion proof. Repeat one yourself on a scratch copy if cheap (a copy of the plugin under `/tmp` in the premium php-cli container, as the pds-4.5-review did), never touching the working tree. Otherwise read the evidence.
7. **Docs truth.** The field-level sentence(s) in `docs-site/src/content/docs/defining-sections/config-editor.mdx` match the behaviour you probed, including any limitation, and keep the review-fix's top-level limitation sentence intact.
8. **Live check evidence.** Verify it; do not re-run it (lesson `capture-evidence-verified-not-re-run-for-asset-gates`): the seeded and read-back YAML parse equal; the screenshot exists and you Read it; both dumps are recorded and STATE-IDENTICAL. Then verify the free site's state yourself: `starterkit-classic` active, `twentytwentyone` absent, `sek_starter_install` ABSENT, `git status --porcelain -- site/web/app/themes/` empty. If the live check is `pending-main-thread`, check the runbook blocks are self-contained and record that the main thread must run them.
9. **Scope.** `git status --porcelain` and `git -C docs-site status --porcelain` show only in-scope files: the transformer (and handler if needed), tests, `src/test/testUtils.ts` and Vitest files, task handoffs, and `config-editor.mdx`.

## Output

Write the result per `.context/praxis/templates/handoff/evaluator-result.md`. Put `next_step:` and `verdict:` as top-level lines near the top. Include every gate's exit code and counts, the probe outputs verbatim and the bespoke checks with evidence. Do NOT git commit. Also write `handoffs/process-reflection-evaluator.md`.

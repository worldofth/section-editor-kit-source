# Task Creation Result: cev2-6-1

## Task overview

Task cev2-6-1 is the first implementation task in Phase 6 (Content-Type Edit Experience). It replaces the current meta-config-driven content-type editor with a multi-select section picker that uses the ComponentSelectorModal in multi-select mode. This is the highest-complexity task in the phase (4hr) because it crosses the React/PHP boundary: it modifies AdminPages to pass discovered sections to the React editor, updates the ConfigTransformer content-type path for the new flat-handle data shape, creates a new React component for the content-type editor with top-level settings and section picker, and adds tests on both sides.

This task builds on three completed predecessor chains: cev2-3-1 delivered the multi-select modal, cev2-5-1/5-2 updated the ConfigTransformer for direct handles, and cev2-4-1 confirmed the section editing pipeline works end-to-end. The Phase 5 review specifically flagged thin content-type test coverage as a gap — this task is expected to close it.

## Template catalogue patterns referenced

The generator prompt adapts `templates/generator/react-component.md` as the structural backbone, since the primary deliverable is a React component (the content-type editor). The template's guidance on hook patterns, props interface design, test writing, and import conventions all apply directly. The adaptation adds three PHP-specific sections not present in the React template: AdminPages changes (passing section configs to React), ConfigTransformer content-type path update (new data shape), and PHP test additions (round-trip tests).

The evaluator uses `templates/evaluator/prompt.md` without modification — the unified evaluator handles both TypeScript and PHP checks through the validations array, and browser testing is included since `browser` is in the validations. The browser test scenarios were crafted specifically for the content-type editing flow: editor load with section picker, multi-select modal interaction, and the mandatory save round-trip.

The documentation prompt uses `templates/documentation/standard.md` with task-specific context (task ID, title, complexity, empty lessons and diagrams arrays).

## Validations rationale

The validations array `[type-check, lint, test, build, php-test, browser]` covers both stacks touched by this task. `type-check` and `lint` catch TypeScript errors in the new React component. `test` runs Vitest for the new component tests. `build` verifies the bundled output. `php-test` runs PHPUnit for the ConfigTransformer round-trip tests. `browser` exercises the end-to-end flow through the WordPress admin (content-type editor load, modal interaction, save round-trip). All commands confirmed present in `config/commands.json`.

## Prompt design choices

The generator prompt is optimised for cross-boundary integration correctness. The most likely failure mode is a data shape mismatch between what PHP passes to React and what React expects, or between what the React editor sends on save and what the transformer expects. The prompt addresses this by documenting the exact data shapes at each boundary: the editor JSON format (preview, previewDebounce, sections array), the expected YAML output (matching main.yaml), and the transformer's editorToConfig/configToEditor expectations.

The predecessor output section is detailed because three independent predecessor chains feed into this task. The multi-select modal API surface (mode, onDone, initialSelection) is documented precisely so the generator wires it correctly on first attempt. The ConfigTransformer's current content-type branch (lines 52-57 for editorToConfig, lines 97-99 for configToEditor) is called out so the generator knows exactly what methods to modify. The instruction to read the actual section editing path in AdminPages (how field-type configs are already passed to React) gives the generator a concrete pattern to follow for the content-type variant.

No static context files were created. The prompt instructs the agent to read nine source files directly, which provides fresher context than static snapshots would. The files are listed explicitly with what to look for in each.

The boundary that cev2-6-2 will handle the fancy card list is explicit to prevent scope creep — the generator should use a simple list display for now.

## Concerns and risks

The broadest risk is scope. This task touches AdminPages.php, ConfigTransformer.php, ConfigTransformerTest.php, creates at least one new React component, and adds React tests. That is a lot of surface area for a single generator session. The 4hr complexity estimate reflects this. If the generator struggles, the most likely failure point is the ConfigTransformer content-type path — the section transformer was well-exercised through Phases 4 and 5, but the content-type path has been largely untouched.

The browser test scenario assumes the content-type list page (`wce-config-content-types`) and edit page work for content types. If the PHP changes break the admin page rendering, the browser tests will fail at a fundamental level rather than catching the specific issue. The evaluator should be able to diagnose this from the screenshot output.

The prompt does not prescribe any lessons (the task's `lessons` array is empty). Given the cross-boundary nature of the work, the `acceptance-criteria` lesson would be relevant, but it was not prescribed during task creation. The generator should still produce round-trip tests by following the explicit instructions in the prompt.

Post-review changes: added an explicit stale-line-number warning to the "Key Files to Read" section, and added the expected content-type YAML structure inline in the evaluator's qualitative review section so it can verify transformer output against a concrete reference rather than accepting "looks reasonable."

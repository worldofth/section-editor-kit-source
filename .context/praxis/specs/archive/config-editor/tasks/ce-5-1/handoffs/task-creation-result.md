# Task Creation Result: ce-5-1

## Task overview

Task ce-5-1 is the sole implementation task in Phase 5 (JSON↔YAML transformation). It builds the PHP transformation layer that sits between the React editor's JSON output (shaped by the meta-config field handles) and the YAML config file format that `ConfigFileManager` reads and writes. The task also includes comprehensive round-trip tests proving that a config can survive the full cycle — YAML → editor JSON → YAML — without data loss for every field type, nested structure, and edge case.

This task depends on ce-3-1 (section meta-config) because the transformation logic maps between the meta-config's field handle structure and the YAML config shape. The meta-config defines what the editor produces; the transformer must understand that structure to flatten/unflatten correctly.

The task has three deliverables: transformation methods (either on `ConfigFormHandler` or a dedicated `ConfigTransformer` class), wiring those methods into the existing submission and rendering flows, and PHPUnit round-trip tests.

## Template catalogue patterns referenced

The generator prompt adapts `generator/general.md`. The structural skeleton is preserved (role statement, context loading, boundaries, output format, process reflection), but the implementation body is entirely task-specific. The prompt is organized around four concerns: architecture decision (class placement), `editorToConfig` transformation, `configToEditor` reverse transformation, and `Yaml::dump()` parameter tuning. The general template provided the agent interaction conventions; the transformation-specific guidance (type coercion rules, `_id` stripping mechanics, optional property omission, integration wiring points) is authored from scratch.

The evaluator adapts `evaluator/prompt.md` with a single validation: `php-test`. Type-check, lint, build, and browser are all stripped because no TypeScript files are modified and there's no UI to verify. The qualitative review section is tuned to transformation-specific concerns: round-trip fidelity, type coercion correctness, recursive `_id` stripping depth, `Yaml::dump()` parameter choice, optional property omission, test assertion quality, and architecture fit. This is the most heavily adapted evaluator prompt in the spec — the review section has seven specific review targets rather than the template's generic four.

Documentation uses `documentation/standard.md` as the default. The task has low deviation risk: the transformation requirements are well-specified, the meta-config structure (from ce-3-1) constrains the solution space, and the round-trip tests provide objective pass/fail criteria.

## Validations rationale

The validations array is `[php-test]`, matching the plan.

`php-test` (`make test` from `.claude/config/commands.json`) is the only validation because this task creates PHP classes and PHPUnit tests exclusively. No TypeScript, no browser UI. The round-trip tests themselves are the primary quality gate — they verify the core deliverable (data fidelity) directly.

Type-check, lint, and build are excluded: no `.ts` or `.tsx` files are modified. Browser is excluded: there's no user-facing flow to test (the transformation operates entirely server-side; the end-to-end flow through the editor will be covered by the Phase 5 review and the final full-spec review).

## Prompt design choices

The generator prompt is optimised for two things: producing correct bidirectional transformations and writing tests that actually verify data identity.

The prompt gives the generator an explicit architecture decision gate (methods on `ConfigFormHandler` vs dedicated `ConfigTransformer` class) with criteria for each option. This avoids prescribing the answer while ensuring the agent considers the tradeoff. Prior phases established that the plan supports this flexibility.

The `editorToConfig` section is specific about five transformation responsibilities: direct field mapping, repeater array transformation, type-specific option flattening, type coercion (string→int/float, string→bool), `_id` stripping, and optional property omission. Each is called out separately rather than described generically, because the generator needs to handle each case explicitly — a generic "transform the data" instruction would likely produce an incomplete implementation.

The `configToEditor` section mirrors the five responsibilities in reverse, emphasising the `_id` generation requirement (the editor's repeater needs `_id` on each entry even when loading from YAML).

The `Yaml::dump()` tuning section instructs the generator to test multiple `inline` depth values against actual config files. This prevents the generator from guessing a parameter and moving on — the prompt frames it as an empirical comparison, which produces better results than a prescribed value.

The test section embeds the `acceptance-criteria` lesson directly: "Your tests must verify actual data identity... Do not write tests that merely assert 'no exception thrown.'" This is reinforced with a specific assertion pattern (`$this->assertEquals($input, $output)`) and an explicit statement that any type difference, missing key, or extra key is a failure. This lesson was prescribed because round-trip fidelity is exactly the scenario where "tests pass but the goal wasn't achieved" has occurred before.

No static context files are provided. The prompt references seven source files directly, consistent with the pattern established in Phases 1-4 where the generator reads referenced files at runtime. This avoids stale context and keeps the task folder lightweight.

## Concerns and risks

The primary risk is the flattening/unflattening logic for type-specific options. The meta-config (ce-3-1) groups type-specific fields under `showWhen` conditions — the transformation must know exactly how these are structured to flatten them correctly for YAML output and unflatten them correctly for editor input. If the meta-config organizes type-specific options differently than expected (e.g., nested containers vs flat siblings), the transformation logic will be wrong. The round-trip tests catch this immediately, but the generator may need multiple iterations to get the mapping right.

A secondary risk is type coercion completeness. The prompt lists specific numeric fields (`min`, `max`, `step`, `previewDebounce`, `maxEntries`, etc.) but the meta-config may contain additional numeric fields the prompt doesn't enumerate. The generator should discover these by reading the meta-config rather than relying solely on the prompt's list — but if it doesn't, the evaluator's qualitative review should catch any gaps.

The `Yaml::dump()` parameter tuning is lower risk but could require iteration. If the default parameters produce unreadable output (everything inlined or everything expanded), the generator will need to adjust and retest. The prompt instructs empirical comparison against existing configs, which should guide the agent to a reasonable choice.

The validation suite is thin by design (only `php-test`) — there's no TypeScript or browser testing for this pure PHP task. The risk is that the wiring changes (`ConfigFormHandler::handleSubmission()` calling the transformation, `AdminPages::renderEditPage()` calling the reverse) are only tested implicitly through the round-trip tests, not through end-to-end integration. The Phase 5 review and full-spec review will assess this gap.

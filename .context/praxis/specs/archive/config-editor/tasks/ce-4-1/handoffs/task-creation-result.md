# Task Creation Result: ce-4-1

## Task overview

Task ce-4-1 is the sole implementation task in Phase 4 (content-type meta-config). It authors a `PageTypeConfig` YAML that describes how to edit content-type configs and wires PHP glue so the transfer-list field for sections gets populated with discovered section handles at render time. This is substantially simpler than ce-3-1 (the section meta-config) because content-type configs have a small field footprint: preview toggle, debounce, and a fields repeater supporting a limited subset of types (sections, tabs, tab, select, text, switch, number, textarea).

The task has two deliverables: the meta-config YAML file at `configs/meta/content-type.yaml` and PHP modifications to `AdminPages::renderEditPage()` for config type detection and dynamic option injection. The PHP glue reads discovered section handles and injects them as transfer-list options before encoding the meta-config as JSON.

## Template catalogue patterns referenced

The generator prompt adapts `generator/general.md` — the skeleton (role statement, context loading, boundaries, output format) is preserved, but the implementation body is task-specific. The prompt is structured around three parts: YAML authoring, PHP glue, and integration verification. The general template provided structural conventions; the content-type-specific guidance (field subset, option injection mechanics, config type routing) is authored from scratch.

The evaluator adapts `evaluator/prompt.md` with two validations: `php-test` (for option injection logic) and `browser` (for end-to-end verification of meta-config rendering, showWhen behaviour, transfer-list population, and save flow). Type-check, lint, and build are stripped because no TypeScript files are modified. The qualitative review section is tuned to content-type meta-config concerns: YAML correctness, PHP injection logic, config type routing, showWhen string matching, and consistency with the section meta-config conventions.

Browser scenarios use four checkpoints: editor loads with fields visible, preview toggle gates previewDebounce, transfer-list populated with section handles, and save completes successfully. This covers the critical integration points without exhaustive field-by-field testing.

Documentation uses `documentation/standard.md` as the default. This task has lower deviation risk than ce-3-1 — the content-type meta-config is a smaller, more predictable artifact and the PHP glue follows established patterns from prior phases.

## Validations rationale

The validations array is `[php-test, browser]`, matching the plan.

`php-test` is included because the task adds PHP logic for dynamic option injection — transforming section handles into transfer-list options and injecting them into the parsed meta-config array. The existing PHP test infrastructure (`make test` running PHPUnit in Docker) validates this logic. Confirmed in `.claude/config/commands.json`.

`browser` is included because the task's value is in the WordPress admin integration: the meta-config rendering in the editor, showWhen behaviour for the preview toggle, and transfer-list population with real section data. These can only be verified in the actual WordPress environment.

Type-check, lint, and build are excluded because the task modifies no TypeScript files.

## Prompt design choices

The generator prompt is optimised for two things: producing a correct but minimal meta-config YAML, and implementing robust PHP option injection.

The prompt explicitly scopes the field type subset to what content-type configs actually use (sections, tabs, tab, select, text, switch, number, textarea) rather than requiring all 32+ types. This keeps the meta-config focused and avoids the combinatorial complexity that made ce-3-1 an 8hr task. The prompt references the real content-type configs (`main.yaml` and `post.yaml`) as the source of truth for what types appear in practice.

The prompt calls out the switch-to-string showWhen gotcha explicitly: `showWhen: { field: preview, value: "true" }` must use the string `"true"`, not boolean. This was a documented gotcha in the plan and is reinforced in the prompt.

The PHP option injection instructions are specific about the mechanism: walk the parsed meta-config array after `Yaml::parseFile()`, find the transfer-list field, set `options.options`, then `json_encode()` for the script tag. This prevents the generator from choosing a less robust approach (like string manipulation on the YAML or JSON).

No static context files are provided — the prompt uses file references to specific source files, consistent with the pattern established in Phases 1-3.

No lessons are prescribed for this task in the tasks index, so no lesson-specific guidance is embedded.

## Concerns and risks

The primary risk is the PHP option injection targeting the correct field in the meta-config tree. The meta-config has a `fields` repeater, and within repeater entries there may be a sections-type field with a transfer-list. The injection logic needs to walk the meta-config structure and find the right field — this is straightforward but could go wrong if the meta-config nests the sections field differently than expected. The browser test (Scenario 3) catches this immediately.

Config type detection routing is a moderate concern. The prompt instructs the generator to use page slugs or query parameters to distinguish section vs content-type editing. If the detection is fragile (e.g., relying on URL string matching), it could break on WordPress URL structure changes. The review should verify the detection mechanism is robust.

The task has no prescribed lessons, which means the generator has no explicit guardrails beyond the prompt instructions. This is appropriate given the task's moderate complexity and well-understood patterns.

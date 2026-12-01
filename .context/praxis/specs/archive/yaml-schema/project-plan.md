# Implementation Plan: YAML Schema & Config Tooling

**Spec**: `.claude/specs/yaml-schema/spec.md`
**Created**: 2026-03-02
**Total Complexity**: ~16hr

## Approach

We're generating JSON Schema from the existing TypeScript types in `src/types/index.ts` using `ts-json-schema-generator`, then consuming those schemas in two ways: the Red Hat YAML extension for VS Code (IDE autocomplete and inline validation) and a Node.js CLI linter using Ajv with `better-ajv-errors` for command-line config validation.

This approach was chosen because the TypeScript types are already the single source of truth for config structure (33 field type variants in a discriminated union at `src/types/index.ts:307-343`). Generating the schema from types avoids a parallel maintenance burden. The `ts-json-schema-generator` tool reads JSDoc annotations in "extended" mode, so enriching the TypeScript JSDoc serves triple duty: better code documentation, richer schema descriptions, and IDE hover content.

The project has no `.vscode/` directory yet and no root-level scripts outside `.claude/scripts/`, so VS Code settings and the linter script are created fresh without conflicts. The existing `js-yaml` dependency (`^4.1.1` in devDependencies at `package.json:60`) is reused by the linter.

### Alternatives Considered

Hand-authored JSON Schema was rejected because the 33-variant discriminated union and 21 option interfaces would require maintaining ~800+ lines of JSON Schema in parallel with TypeScript types. Every new field type (and the project added 18 across the last four specs) would require a two-place change.

Zod-based validation was rejected because JSON Schema is the native format consumed by the YAML extension. Zod would add a Zod-to-JSON-Schema conversion step without benefit.

A custom VS Code extension with a full LSP was rejected as over-engineering. The YAML extension with JSON Schema covers autocomplete, hover docs, and validation. A custom extension would only add value for advanced features like cross-field `showWhen` handle completions.

## Codebase Patterns Identified

**Type definitions**: All config types live in `src/types/index.ts` (581 lines). The discriminated union `SectionConfigField` at lines 307-343 uses intersection types (`BaseFieldConfig & { type: 'text' }`) with `type` as the discriminator property. Per-type option interfaces span lines 105-258. Of 21 option interfaces, none have `@example` tags and 14 lack any JSDoc at all.

**Config file structure**: Component YAML configs follow `SectionConfig` shape with required `label`, `handle`, `category`, `fields` and optional `templatePath`, `icon`. Post-type configs at `site/web/app/plugins/wp-component-editor/configs/post-types/main.yaml` use a simple `{ sections: string[] }` structure with no corresponding TypeScript type — one needs to be created.

**Config locations**: Plugin configs at `site/web/app/plugins/wp-component-editor/configs/` (components/ and post-types/ subdirectories). Dev harness configs at `src/dev/configs/`. Both directories contain identical `showcase.yaml` (622 lines, exercises all 33 field types).

**Config loading**: Dev harness uses `js-yaml` in `src/dev/loadConfigs.ts:19` with a direct cast `yaml.load(raw) as SectionConfig`. PHP uses Symfony YAML in `site/web/app/plugins/wp-component-editor/includes/ConfigLoader.php` catching only `ParseException`. Neither path validates structure.

**npm scripts**: Current scripts in `package.json:6-15` follow the pattern `"script-name": "tool command"`. New scripts (`generate:schema`, `lint:config`, `lint:config:dev`) follow the same convention.

**Project references**: `tsconfig.json` uses project references (`tsconfig.app.json`, `tsconfig.node.json`). The schema generator needs `--tsconfig tsconfig.app.json` to get the right compiler options and path alias (`@/*` → `./src/*` defined at `tsconfig.app.json`).

## Diagram Impact

Existing diagrams in `.claude/diagrams/architecture/` document runtime data flow (CRUD operations, reconciliation, validation). This spec is entirely developer tooling with no runtime impact, so no existing diagrams are affected. A simple pipeline diagram is already documented in the spec's Architecture Overview section.

## Implementation Phases

### Phase 1: JSDoc Enrichment

**Goal**: Add comprehensive JSDoc documentation to all config-facing types so the schema generator can produce rich descriptions and examples.

**Complexity**: 2hr
**Dependencies**: None

**Tasks**:

1. **ys-1-1**: Add JSDoc to basic option interfaces (NumberFieldOptions through IconFieldOptions)

   The 12 option interfaces at `src/types/index.ts:105-180` lack JSDoc. Each needs an interface-level description explaining what field type it serves, property-level `@description` tags, and at least one `@example` tag per interface showing the field as it appears in YAML config. Use the showcase config at `src/dev/configs/showcase.yaml` as the reference for realistic examples. The interfaces to document: `NumberFieldOptions` (lines 105-109), `TextareaFieldOptions` (111-114), `RangeFieldOptions` (116-127, has partial property docs — add interface description and example), `SelectFieldOptions` (129-134), `RadioFieldOptions` (136-138), `CheckboxFieldOptions` (140-142), `ButtonGroupFieldOptions` (144-150, has partial docs — add interface description and example), `ColorFieldOptions` (152-158, has partial docs — add interface description and example), `CalendarFieldOptions` (160-162), `TimeFieldOptions` (164-166), `DatetimeFieldOptions` (168-170), `DateRangeFieldOptions` (172-174), and `IconFieldOptions` (176-180).

   Note the implicit constraints that should be documented in JSDoc: `ButtonGroupFieldOptions.svgPath` is required when `display` is `'icon'` or `'icon-text'`; `ColorFieldOptions.svgPath` is required when swatches use icons; `RangeFieldOptions.defaultMin`/`defaultMax` are meaningful only when `dual` is true.

   Validations: `npm run type-check`, `npm run test --`

2. **ys-1-2**: Add JSDoc to compound field and layout option interfaces

   Document the 5 compound/layout option interfaces at `src/types/index.ts:182-207`: `TabsFieldOptions` (182-184), `RepeaterFieldOptions` (186-190), `BlockPaddingEntry` (192-196), `BlockPaddingFieldOptions` (198-202), and `LinkFieldOptions` (204-207). Each needs interface-level description and `@example` tag. `BlockPaddingFieldOptions` has the most complex structure — its example should show the breakpoints and presets arrays with FieldOption entries, plus the defaults array using BlockPaddingEntry shape. Reference showcase.yaml lines for realistic examples.

   Validations: `npm run type-check`, `npm run test --`

3. **ys-1-3**: Add JSDoc to Google Maps and WordPress option interfaces

   Document the remaining 10 option interfaces at `src/types/index.ts:209-258`: `AddressFieldOptions` (209-212), `MapFieldOptions` (214-219), `LocationFieldOptions` (221-227), `GalleryFieldOptions` (229-231), `PostObjectFieldOptions` (233-236), `TaxonomyFieldOptions` (238-242), `UserFieldOptions` (244-246), `MenuFieldOptions` (248-250), `WysiwygFieldOptions` (252-254), `OEmbedFieldOptions` (256-258). These are WordPress-specific fields that render in disabled read-only mode in the dev harness. Document this CMS-dependency context in the interface JSDoc. For `PostObjectFieldOptions.post_type`, note that it accepts either a single string or array of strings.

   Validations: `npm run type-check`, `npm run test --`

4. **ys-1-4**: Add PostTypeConfig type and enrich SectionConfig/BaseFieldConfig JSDoc with examples

   Create a new `PostTypeConfig` interface in `src/types/index.ts` representing the post-type YAML structure (currently just `{ sections: string[] }`). Place it near the existing `PageTypeConfig` interface (lines 401-404). Add `@example` tags to `SectionConfig` (lines 376-392, already has JSDoc but lacks a YAML-format example), `BaseFieldConfig` (lines 270-291, has property docs but no interface-level example), and the `SectionConfigField` union type (lines 296-343, has description but could use a YAML example showing field type discrimination). The `PostTypeConfig` should include a JSDoc description explaining that it lists component handles referenced from the `configs/components/` directory.

   Validations: `npm run type-check`, `npm run test --`

**Gotchas**:

JSDoc `@example` tags containing YAML with colons need care — the colon is valid in JSDoc but some formatters may trip on it. Use multi-line `@example` blocks with proper indentation. Verify `npm run type-check` still passes after each enrichment task since JSDoc is parsed by TypeScript in strict mode.

The `ts-json-schema-generator` reads `@example` as a JSON Schema `examples` array. If the tool expects JSON values rather than YAML strings in `@example`, we may need to adjust the example format in Phase 2. This is captured as a potential deviation.

---

### Phase 2: Schema Generation

**Goal**: Set up `ts-json-schema-generator`, generate JSON Schema files, and verify the output handles discriminated unions, recursive types, and JSDoc annotations correctly.

**Complexity**: 4hr
**Dependencies**: Phase 1

**Tasks**:

5. **ys-2-1**: Install ts-json-schema-generator and generate initial component schema

   Install `ts-json-schema-generator` as a devDependency. Add an npm script `"generate:schema"` to `package.json` that runs the generator against `src/types/index.ts` targeting the `SectionConfig` type, using `--tsconfig tsconfig.app.json` and `--jsDoc extended`. Output to `site/web/app/plugins/wp-component-editor/schemas/component.schema.json`. Create the `schemas/` directory. Run the generator and inspect the output for correctness: verify the `SectionConfigField` discriminated union produces a `oneOf` array with `const` values on the `type` property, verify `$ref` is used for shared definitions, verify recursive `SectionConfig[]` in children fields resolves correctly, and verify JSDoc descriptions appear in the schema `description` fields.

   Note: `ts-json-schema-generator` may have issues with the `@discriminator` JSDoc tag (see [GitHub issue #2010](https://github.com/vega/ts-json-schema-generator/issues/2010)). The intersection-union pattern (`BaseFieldConfig & { type: 'text' }`) is supported since [issue #36](https://github.com/vega/ts-json-schema-generator/issues/36) was resolved. If the `@discriminator` tag causes issues, fall back to generating without it — the `oneOf` with `const` type values will still work for the YAML extension.

   The npm script should be a single command: `ts-json-schema-generator --path src/types/index.ts --type SectionConfig --tsconfig tsconfig.app.json --jsDoc extended --out site/web/app/plugins/wp-component-editor/schemas/component.schema.json`.

   Validations: `npm run generate:schema` completes without errors, output file is valid JSON, inspect generated schema structure manually

6. **ys-2-2**: Generate post-type schema and verify both schemas against existing configs

   Add a second generation target to the npm script for the `PostTypeConfig` type created in ys-1-4. The script should generate both schemas — either as two sequential commands in one npm script or as a wrapper script. Output to `site/web/app/plugins/wp-component-editor/schemas/post-type.schema.json`.

   After generation, manually validate the existing config files against the schemas to verify correctness. Use a quick Node.js one-liner or temporary script: load `js-yaml` to parse each YAML file, then use Ajv to validate against the schema. Test against `hero.yaml` (simple), `showcase.yaml` (comprehensive), and `main.yaml` (post-type). If any valid configs fail validation, the schema needs adjustment.

   Common issues to watch for: optional properties that the generator marks as required, `additionalProperties: false` rejecting valid properties, recursive `$ref` not resolving, `string | string[]` union in `PostObjectFieldOptions.post_type` not generating correctly.

   Validations: both schema files generated, all existing configs pass validation against schemas

7. **ys-2-3**: Schema post-processing and freshness check script

   Based on findings from ys-2-1 and ys-2-2, apply any necessary post-processing to the generated schemas. This might include: adjusting `additionalProperties` settings if the generator sets them too strictly, adding `$schema` and `$id` properties to the root, fixing any discriminator structure issues, or adding human-readable `title` properties to definitions.

   Create a schema freshness check script at `scripts/check-schema-freshness.js` (or similar) that regenerates both schemas to a temp directory and diffs them against the committed files. If they differ, print a message indicating schemas are stale and exit non-zero. Add as npm script `"check:schema"`. This script ensures that developers remember to regenerate schemas when types change.

   Commit the generated schema files to git.

   Validations: `npm run check:schema` passes (schemas are fresh), `npm run generate:schema` is idempotent (running twice produces identical output)

**Gotchas**:

The `ts-json-schema-generator` uses the TypeScript compiler internally and is sensitive to `tsconfig` settings. Using `--tsconfig tsconfig.app.json` (not the root `tsconfig.json` which uses project references) avoids issues with the multi-config setup. The path alias `@/*` defined in `tsconfig.app.json` shouldn't affect schema generation since the types file doesn't use path aliases in its own definitions.

The `SectionConfigField` union includes `TabFieldConfig` as a standalone member (line 328). This means `tab` appears both as a standalone field type and inside `tabs.fields`. The schema needs to allow `tab` at any nesting level, which is correct since the TypeScript type allows it.

The intersection type pattern (`BaseFieldConfig & { ... }`) should generate as `allOf` references that get merged into flat objects in the schema. If the generator produces deeply nested `allOf` chains instead of flat objects, the YAML extension's autocomplete may show `BaseFieldConfig` properties and type-specific properties separately rather than merged. This would be a poor experience. If this happens, post-processing to flatten the schema definitions is needed.

---

### Phase 3: IDE Integration

**Goal**: Wire the generated schemas to VS Code via the YAML extension so config authors get autocomplete, hover documentation, and inline validation.

**Complexity**: 1hr
**Dependencies**: Phase 2

**Tasks**:

8. **ys-3-1**: Create VS Code workspace settings and extension recommendations

   Create `.vscode/settings.json` with `yaml.schemas` configuration mapping the component schema to `site/web/app/plugins/wp-component-editor/configs/components/*.yaml` and `src/dev/configs/*.yaml`, and the post-type schema to `site/web/app/plugins/wp-component-editor/configs/post-types/*.yaml`. Schema paths should be relative to the workspace root. Create `.vscode/extensions.json` recommending `redhat.vscode-yaml`.

   The settings should also configure `yaml.customTags` if needed for any YAML features used in configs (unlikely given current config simplicity) and `yaml.validate` set to `true`.

   Verify by opening a config file in VS Code and checking: field type autocomplete appears when typing `type:`, option properties autocomplete after selecting a field type with options, hover on any property shows JSDoc description, inline errors appear for missing required properties.

   Note: VS Code IDE verification cannot be automated by the validation agent. The coding agent should set up the files correctly and the human reviewer verifies IDE behavior during the Phase 3 review.

   Validations: `.vscode/settings.json` and `.vscode/extensions.json` are valid JSON, schema paths resolve to existing files

9. **ys-3-2**: Verify and adjust schema for YAML extension autocomplete quality

   With the YAML extension configured, manually test the editing experience. Open `src/dev/configs/hero.yaml` and test adding a new field. Key verification points: does typing `type:` show all 33 field types? After setting `type: select`, does `options` autocomplete include `options`, `multiple`, `display`, `searchable`? Do hover docs show the JSDoc descriptions and examples?

   If the autocomplete doesn't narrow properly by field type (showing all option properties regardless of type), the `oneOf` structure may need adjustment. Possible fixes: ensure each `oneOf` variant has `type` as a `const` (not `enum`), verify `additionalProperties: false` on each variant so the YAML extension knows which properties are valid for each type. Document any schema adjustments made.

   If hover documentation is missing or shows raw type names instead of descriptions, check whether `@example` tags in JSDoc produce `examples` in the schema or are dropped. Adjust JSDoc format if needed.

   This task is exploratory — the outcome depends on Phase 2 schema quality. Budget time for iteration.

   Validations: manual verification by human reviewer during Phase 3 review

**Gotchas**:

The Red Hat YAML extension caches schemas. After modifying a schema file, you may need to reload the VS Code window (`Developer: Reload Window`) for changes to take effect. This is a known behavior.

The YAML extension may struggle with deeply recursive schemas. The `children` → `SectionConfig` → `SectionConfigField` → `children` recursion creates unbounded depth. If autocomplete becomes slow or unresponsive in deeply nested configs, we may need to cap recursion depth in the schema (e.g., allow only 3 levels of nesting).

---

### Phase 4: Config Linter

**Goal**: Build a Node.js CLI tool that validates YAML config files against the generated schemas, with clear error messages.

**Complexity**: 4hr
**Dependencies**: Phase 2

**Tasks**:

10. **ys-4-1**: Install dependencies and create linter script structure

    Install `ajv` and `better-ajv-errors` as devDependencies. Create the linter script at `scripts/lint-config.js`. The script should: accept a directory path and optional `--schema` flag (`component` or `post-type`) as CLI arguments, default to component schema if no flag provided, resolve schema files relative to the project root at `site/web/app/plugins/wp-component-editor/schemas/`. Parse arguments using `process.argv` (no framework needed for simple arg parsing).

    The main flow: read all `.yaml` files from the directory, parse each with `js-yaml`, validate each parsed object against the schema using Ajv, format errors with `better-ajv-errors`, output results per file, exit 0 on all pass or 1 on any failure.

    Structure the script as a standalone Node.js file (not a module) using ESM imports (the project has `"type": "module"` in `package.json:4`). Use `import { readFileSync, readdirSync } from 'node:fs'` and `import { resolve, join } from 'node:path'` for file operations.

    Validations: `node scripts/lint-config.js site/web/app/plugins/wp-component-editor/configs/components` runs without crashing

11. **ys-4-2**: Implement Ajv validation with better-ajv-errors formatting

    Wire up Ajv to validate parsed YAML against the JSON Schema. Configure Ajv with `{ allErrors: true, strict: false }` — `allErrors` is required by `better-ajv-errors`, and `strict: false` avoids warnings about JSON Schema keywords that Ajv considers non-standard.

    For error formatting, use `better-ajv-errors` with `format: 'cli'` for console output. Pass the original YAML string (not parsed object) as the `json` parameter if possible, so error output shows the original file content with codeframe pointers. Note: `better-ajv-errors` expects JSON input, but YAML input may work for line/column positioning since YAML is a superset of JSON for simple structures. If YAML input doesn't produce good codeframes, fall back to showing errors without codeframes (just file name, error path, and message).

    Handle edge cases: YAML files that fail syntax parsing (catch `js-yaml` `YAMLException`, report syntax error with file name and line number, continue to next file), empty YAML files (skip with warning), directories with no `.yaml` files (report "no config files found", exit 0).

    Output format per file: `✓ hero.yaml` for valid files, `✗ hero.yaml` followed by error details for invalid files. At the end, print summary: `N files checked, M passed, K failed`.

    Validations: `node scripts/lint-config.js site/web/app/plugins/wp-component-editor/configs/components` validates all component configs, `node scripts/lint-config.js --schema post-type site/web/app/plugins/wp-component-editor/configs/post-types` validates post-type configs

12. **ys-4-3**: Add npm scripts and validate all existing configs

    Add npm scripts to `package.json`: `"lint:config"` that runs the linter against both plugin config directories (components with component schema, post-types with post-type schema), and `"lint:config:dev"` that runs against `src/dev/configs/` with the component schema.

    The `lint:config` script should run both validations in sequence: `node scripts/lint-config.js site/web/app/plugins/wp-component-editor/configs/components && node scripts/lint-config.js --schema post-type site/web/app/plugins/wp-component-editor/configs/post-types`.

    Run all three commands and verify every existing config file passes. If any valid config fails, the issue is in the schema (not the config) — fix the schema and re-run `npm run generate:schema` to keep it in sync, or apply targeted post-processing.

    Also add `lint:config` and `lint:config:dev` to the validation commands in `.claude/config/commands.json` so Praxis agents use the canonical commands.

    Validations: `npm run lint:config` passes (all plugin configs valid), `npm run lint:config:dev` passes (all dev configs valid)

**Gotchas**:

The `better-ajv-errors` library may produce verbose output for `oneOf` validation failures in discriminated unions. When a field has the wrong `type` value, Ajv tries all 33 `oneOf` branches and each one fails differently. `better-ajv-errors` may show all 33 failures. If this happens, consider adding a pre-processing step: if the `type` value is not in the valid enum, report "unknown field type 'X'" and skip the full oneOf validation. If the `type` is valid but other properties are wrong, filter errors to only show the matching branch.

The `ajv` package version matters. Ajv v8 is the current major version and uses JSON Schema draft 2020-12 by default. If the generated schema uses an older draft (likely draft-07 based on `ts-json-schema-generator`'s output), configure Ajv accordingly or install `ajv-draft-04` for compatibility. Check the `$schema` URI in the generated schema to determine which draft is used.

ESM import of `better-ajv-errors` requires the default export pattern: `import betterAjvErrors from 'better-ajv-errors'` (it uses a default export). The `ajv` package uses named exports: `import Ajv from 'ajv'` (also default export).

---

### Phase 5: Testing & Validation

**Goal**: Write tests for the linter, create fixture configs for edge cases, verify schema freshness in CI, and confirm the full pipeline works end-to-end.

**Complexity**: 4hr
**Dependencies**: Phase 3, Phase 4

**Tasks**:

13. **ys-5-1**: Create test fixture configs (valid and invalid)

    Create a `scripts/test-fixtures/` directory with YAML fixtures for linter testing. Valid fixtures: a minimal component config (just required fields), a component config with every optional property, a component config using each field type at least once (can be simplified from showcase.yaml), a valid post-type config. Invalid fixtures: component config with unknown `type` value, component config with `type: select` missing required `options`, component config missing required `label`, component config with wrong value type for `options.min` (string instead of number), post-type config with `sections` as string instead of array, YAML file with syntax errors, empty YAML file, component config with unknown top-level property.

    These fixtures are test data only, not loaded by the app. They should cover the error cases listed in the spec's Testing Strategy section.

    Validations: `npm run lint:config:dev` still passes (fixtures are not in dev config directory)

14. **ys-5-2**: Write linter unit tests

    Create `scripts/lint-config.test.js` (or `.ts` if the test runner supports it — check if vitest can run tests outside `src/`). Test the linter's validation logic against the fixture configs from ys-5-1. Tests should verify: valid fixtures produce no errors, each invalid fixture produces at least one error, the error output includes the file name, the error output mentions the specific problem (wrong type, missing property, etc.), YAML syntax errors are caught and reported without crashing, the exit code is 0 for all-valid and 1 for any-invalid.

    If vitest can't easily test a standalone script, structure the linter as an importable module (export the core validation function) with the CLI entry point calling the module. This way vitest can import and test the validation logic directly. Follow the project's existing test patterns: test files live next to their source or in a test directory, use `describe`/`it`/`expect` from vitest.

    Vitest configuration is at the project root (`vitest` in `package.json` devDependencies). Check if the vitest config includes or excludes files outside `src/` — it may need a config adjustment to pick up `scripts/*.test.js`.

    Validations: `npm run test -- scripts/lint-config.test`

15. **ys-5-3**: Schema freshness test and final pipeline verification

    Add a test (in the linter test file or standalone) that verifies schema freshness: run `npm run generate:schema`, then compare the output to the committed schema files. If they differ, the test fails with a message indicating schemas need regeneration. This can use `npm run check:schema` from ys-2-3 if that script already exists, or call the schema generation directly and diff.

    Run the full validation pipeline end-to-end: `npm run type-check && npm run test -- && npm run lint:config && npm run lint:config:dev && npm run check:schema`. All must pass. Verify no regressions in existing tests (1051 tests should still pass).

    Validations: `npm run type-check`, `npm run test --`, `npm run lint:config`, `npm run lint:config:dev`, `npm run check:schema`

**Gotchas**:

Vitest's default config may only include files matching `src/**/*.test.{ts,tsx}`. If the linter script is in `scripts/`, the test file may need explicit inclusion via vitest config or a separate test command. Check the vitest config (may be in `vite.config.ts` or `vitest.config.ts`) to understand the current include/exclude patterns.

The freshness check depends on the schema generator producing deterministic output. If the generator randomizes property order or includes timestamps, the diff will always fail. Verify that running `npm run generate:schema` twice produces identical output before relying on the freshness check.

## NO_PRIOR_KNOWLEDGE_TEST Checklist

- [x] All patterns have file:line references from actual codebase
  - Type definitions: `src/types/index.ts:105-258` (option interfaces), `src/types/index.ts:270-343` (base config, union)
  - Config files: `src/dev/configs/showcase.yaml` (622 lines, all field types), `site/web/app/plugins/wp-component-editor/configs/post-types/main.yaml`
  - Config loading: `src/dev/loadConfigs.ts:19` (js-yaml cast), `site/web/app/plugins/wp-component-editor/includes/ConfigLoader.php`
  - Package config: `package.json:4` (ESM), `package.json:60` (js-yaml dep)

- [x] No placeholders or TODOs in implementation steps
  - Each task specifies exact files, exact interfaces, and exact commands

- [x] Every task has executable validation command
  - Type checking: `npm run type-check`
  - Tests: `npm run test --`
  - Schema generation: `npm run generate:schema`
  - Config linting: `npm run lint:config`, `npm run lint:config:dev`
  - Schema freshness: `npm run check:schema`

- [x] Integration points mapped to specific files
  - npm scripts: `package.json` scripts section (lines 6-15)
  - VS Code settings: `.vscode/settings.json` (new file)
  - Schema output: `site/web/app/plugins/wp-component-editor/schemas/` (new directory)
  - Linter script: `scripts/lint-config.js` (new file)
  - Commands config: `.claude/config/commands.json`

- [x] Gotchas documented with mitigation strategies
  - ts-json-schema-generator discriminator bug (#2010): fall back to oneOf without @discriminator
  - Intersection types generating nested allOf: post-process to flatten
  - better-ajv-errors verbose oneOf output: pre-filter by matching discriminator branch
  - YAML extension schema caching: reload window after changes
  - Vitest include patterns: may need config adjustment for scripts/ directory

- [x] External dependencies have versions specified
  - `ts-json-schema-generator@^2.5.0` (schema generation)
  - `ajv@^8` (JSON Schema validation)
  - `better-ajv-errors@^2` (error formatting, requires ajv as peer)
  - `js-yaml@^4.1.1` (already in devDependencies)
  - `redhat.vscode-yaml` (VS Code extension, recommended not required)

- [x] Edge cases listed with test approaches
  - Unknown field type: fixture + linter test
  - Missing required options: fixture + linter test
  - YAML syntax errors: fixture + linter test (catch YAMLException)
  - Empty files: fixture + linter test (skip with warning)
  - Recursive configs (children nesting): validate showcase.yaml which exercises this
  - `string | string[]` union (PostObjectFieldOptions.post_type): verify schema handles both forms

## Deviation Budget

**Expected deviations**: 2-3 per 10 tasks (standard rate)

This spec has medium uncertainty concentrated in Phase 2 (schema generation). The `ts-json-schema-generator` may produce output that needs unexpected post-processing — the intersection type pattern, recursive types, and JSDoc format expectations are all areas where the tool's behavior needs to be verified against our specific types. Phases 1, 3, and 5 are low-risk. Phase 4 has moderate risk around `better-ajv-errors` output quality for discriminated union failures.

The Phase 2 review checkpoint is the key decision point. If the generated schema needs major restructuring, Phase 4's linter may need to compensate with smarter error filtering, adding 1-2 deviation tasks.

## Dependencies & Integration Points

**External dependencies**:
- `ts-json-schema-generator@^2.5.0`: Generates JSON Schema from TypeScript types. Used only as a dev tool, not a runtime dependency.
- `ajv@^8`: JSON Schema validator used by the linter script. Dev dependency only.
- `better-ajv-errors@^2`: Formats Ajv errors for human readability. Dev dependency only.
- `redhat.vscode-yaml`: VS Code extension (recommended, not installed via npm).

**Integration points**:
- `package.json` scripts section: add `generate:schema`, `lint:config`, `lint:config:dev`, `check:schema`
- `.vscode/settings.json`: new file with `yaml.schemas` mapping
- `.vscode/extensions.json`: new file with extension recommendation
- `.claude/config/commands.json`: add `lint:config` entries to validation commands
- `src/types/index.ts`: JSDoc enrichment (non-breaking, additive only)

## Risk Assessment

**High risk areas**:
- Schema generation output quality (Phase 2). Mitigation: early generation and manual inspection, post-processing if needed, Phase 2 review checkpoint before building linter on top.

**Medium risk areas**:
- `better-ajv-errors` output quality for oneOf failures. Mitigation: pre-filter errors to show only the matching discriminator branch, add custom error messages if needed.
- YAML extension autocomplete behavior with recursive schemas. Mitigation: test with real config editing, cap recursion depth in schema if performance issues arise.

**Low risk areas**:
- JSDoc enrichment (Phase 1). Pure additive documentation with no runtime impact.
- VS Code settings (Phase 3). Standard configuration, well-documented by the extension.

## Success Criteria

- [ ] Every config-facing type and property in `src/types/index.ts` has JSDoc documentation with descriptions and examples
- [ ] `npm run generate:schema` produces valid JSON Schema files that accurately reflect the TypeScript type structure
- [ ] The YAML extension provides field type autocomplete, per-type option completions, and hover documentation when editing component config YAML files in VS Code
- [ ] `npm run lint:config` validates plugin configs and reports clear, actionable error messages for invalid files
- [ ] `npm run lint:config:dev` validates dev harness configs
- [ ] All existing YAML configs (plugin and dev harness) pass linting without errors
- [ ] A schema freshness mechanism confirms committed schemas match current types
- [ ] TypeScript type-checking and all existing tests (1051) continue to pass
- [ ] No regression in existing functionality

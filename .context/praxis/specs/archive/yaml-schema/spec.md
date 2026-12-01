# Feature: YAML Schema & Config Tooling

**Status**: Pending

## Problem Statement

The component editor's YAML configuration system has no formal schema, validation, or documentation. Config authors must read TypeScript source code or study example files to understand what properties each field type accepts. Errors in YAML configs — wrong field types, missing required options, invalid property names — are silently accepted by both the JavaScript parser (`js-yaml` with a direct cast to `SectionConfig`) and the PHP parser (Symfony YAML catching only syntax errors). Invalid configs produce broken UI at runtime rather than clear errors at authoring time.

The TypeScript types in `src/types/index.ts` are already the definitive source of truth for config structure, with 33 field type variants in a well-structured discriminated union. This spec turns that type system into a multi-output tooling pipeline: enriched JSDoc annotations feed a JSON Schema generator, and the generated schemas power both IDE autocomplete (via the Red Hat YAML extension for VS Code) and a command-line config linter (via Ajv). The result is a single source of truth that serves three audiences — TypeScript consumers, IDE users, and CI pipelines — without any parallel documentation to maintain.

This tooling also lays the groundwork for a future AI skill that can generate and validate configs without reading source code, using the schema as its contract.

## Epistemic Humility

### What We Know (HIGH confidence)

The TypeScript types in `src/types/index.ts` define the complete config structure: `SectionConfig` for component configs, `SectionConfigField` as a 33-variant discriminated union with per-type option interfaces, `ValidationRule`, `FieldOption`, and the recursive nesting via children/tabs/repeater fields. These types are battle-tested across 7 completed specs and 1051 passing tests.

`ts-json-schema-generator` (v2.5.0, actively maintained) supports JSDoc annotation extraction in "extended" mode, pulling `@description`, `@example`, `@minimum`, `@maximum` and other tags into generated JSON Schema `description` and `examples` fields. It supports a `@discriminator` tag for discriminated unions and handles `$ref` for recursive types.

The Red Hat YAML extension for VS Code consumes JSON Schema via the `yaml.schemas` setting in `.vscode/settings.json`, providing autocomplete, hover documentation, and inline validation. No custom VS Code extension is needed.

Ajv is the standard JSON Schema validator for JavaScript. The `better-ajv-errors` package transforms its raw output into human-readable error messages with code-frame-style pointers. The `ajv-errors` package allows custom error messages to be embedded in the schema itself via an `errorMessage` keyword.

### What We're Assuming (MEDIUM confidence)

That `ts-json-schema-generator` will handle the specific type patterns in our codebase cleanly. The intersection types (`BaseFieldConfig & { type: 'select'; options: SelectFieldOptions }`), the recursive `SectionConfig[]` within children fields, and the `string | string[]` union in `PostObjectFieldOptions` are all patterns the tool claims to support, but we haven't verified against our exact types yet.

That the generated `oneOf` schema will produce a good autocomplete experience in the YAML extension without needing manual restructuring to `if/then/else` chains. The YAML extension handles `oneOf` with `const` discriminators, but the quality of completions and error messages depends on the specific schema structure.

That JSDoc enrichment of existing types won't introduce any TypeScript compilation issues or affect runtime behavior. JSDoc is purely declarative and should be inert, but complex `@example` tags with YAML snippets might need escaping care.

### What We Don't Know (Questions to resolve)

Whether the generated schema needs post-processing for a good developer experience. The raw `oneOf` output might produce verbose or confusing validation errors when a config has the wrong field type. We may need to add `errorMessage` annotations or restructure parts of the schema.

How the YAML extension handles deeply nested recursive schemas. A children field containing sections containing fields containing more children creates deep `$ref` chains. Autocomplete might slow down or lose context at depth.

Whether we need a separate "strict" vs "lenient" schema mode. The current TypeScript types use optional properties liberally (most `options` are optional). A stricter schema that warns about unusual combinations (e.g., `dual: true` on a range without `defaultMin`/`defaultMax`) might be valuable but goes beyond what the types express.

### How We'll Learn

Phase 2 (schema generation) is deliberately early in the implementation order so we can assess the raw generated output quality before building the linter on top of it. After generating the initial schema, we will test it manually in VS Code with the YAML extension to evaluate autocomplete quality, error message clarity, and recursive type handling.

If the generated schema needs significant manual adjustment, we'll pivot to a hybrid approach — generate the structural skeleton, then maintain documentation annotations and error messages in the schema file itself. The Phase 2 review checkpoint is the decision point for this.

### Assumption Validation Log

| ID | Assumption | Initial Status | Current Status | Validated When | Validation Method | Outcome |
|---|---|---|---|---|---|---|
| A1 | ts-json-schema-generator handles our intersection type pattern for discriminated unions | Assumed (medium confidence) | Pending | - | Phase 2: generate schema and inspect output | - |
| A2 | Generated oneOf schema produces good YAML extension autocomplete | Assumed (medium confidence) | Pending | - | Phase 3: test in VS Code with real config editing | - |
| A3 | Recursive SectionConfig references resolve correctly in generated schema | Assumed (medium confidence) | Pending | - | Phase 2: inspect $ref chains in generated output | - |
| A4 | better-ajv-errors produces clear messages for discriminated union validation failures | Assumed (medium confidence) | Pending | - | Phase 4: test linter against intentionally invalid configs | - |
| A5 | JSDoc enrichment has no side effects on TypeScript compilation or runtime | Assumed (high confidence) | Pending | - | Phase 1: run type-check and tests after enrichment | - |

## Implementation Phases

| # | Phase | Description | Status | Depends | Plan |
|---|-------|-------------|--------|---------|------|
| 1 | JSDoc Enrichment | Add descriptions, examples, and discriminator annotations to all config-facing types and properties in src/types/index.ts | pending | - | 4 tasks |
| 2 | Schema Generation | Set up ts-json-schema-generator, configure npm script, generate and verify JSON Schema files for component and post-type configs | pending | 1 | 3 tasks |
| 3 | IDE Integration | VS Code settings for YAML schema association, recommended extensions, verify autocomplete and hover docs work in real editing | pending | 2 | 2 tasks |
| 4 | Config Linter | Node.js CLI script with Ajv + better-ajv-errors, npm scripts for plugin and dev harness config validation, human-readable error output | pending | 2 | 3 tasks |
| 5 | Testing & Validation | Linter unit tests with fixture configs, existing config validation, schema freshness check, full pipeline verification | pending | 3, 4 | 3 tasks |

## Requirements

### JSDoc Enrichment

Every config-facing interface and property in `src/types/index.ts` must have a JSDoc description. This includes `BaseFieldConfig`, all per-type option interfaces (`NumberFieldOptions`, `SelectFieldOptions`, etc.), `SectionConfig`, `ValidationRule`, `FieldOption`, and the `SectionConfigField` union type itself.

Every options interface must include at least one `@example` tag showing a representative YAML snippet for that field type's configuration. Examples should show the field as it appears in a component config, not isolated TypeScript objects.

The `type` property on `SectionConfigField` variants must use a `@discriminator` annotation (or equivalent mechanism supported by `ts-json-schema-generator`) so the generated schema includes discriminator metadata.

Properties that have implicit constraints not captured by the TypeScript type system should document them in JSDoc. For example, `ButtonGroupFieldOptions.svgPath` is required when `display` includes icons but optional otherwise — this constraint should be described even though TypeScript can't enforce it.

### Schema Generation

An npm script `npm run generate:schema` that runs `ts-json-schema-generator` against the config types in `src/types/index.ts` and outputs two JSON Schema files:

- `component.schema.json` — schema for `SectionConfig` (component YAML files)
- `post-type.schema.json` — schema for post-type config structure

Output location: `site/web/app/plugins/wp-component-editor/schemas/`.

The generated schemas must be committed to git so that IDE integration and the linter work without requiring a build step. A freshness check mechanism (script or test) must exist to verify that committed schemas match the current TypeScript types — regenerate and diff, failing if schemas are stale.

The generator configuration should use "extended" JSDoc mode to capture all annotations, and should be configured to handle the project's `tsconfig.json` paths and aliases correctly.

### IDE Integration

A `.vscode/settings.json` entry (or update to existing) that configures the Red Hat YAML extension's `yaml.schemas` setting to associate:

- The component schema with `site/web/app/plugins/wp-component-editor/configs/components/*.yaml`
- The post-type schema with `site/web/app/plugins/wp-component-editor/configs/post-types/*.yaml`
- The component schema with `src/dev/configs/*.yaml` (dev harness configs)

A `.vscode/extensions.json` entry recommending the Red Hat YAML extension (`redhat.vscode-yaml`) if not already present.

The schema should provide: field type autocomplete when typing `type:`, per-type option property completions after selecting a field type, hover documentation on any property showing its description and examples, and inline validation errors for missing required properties or invalid values.

### Config Linter

A Node.js CLI script that:

- Accepts a directory path as an argument (with sensible defaults for the plugin config directories)
- Accepts a `--schema` flag to specify which schema to validate against (component or post-type), or infers it from the directory path
- Loads all `.yaml` files in the specified directory
- Parses each file with `js-yaml`
- Validates each parsed config against the appropriate JSON Schema using Ajv
- Reports errors using `better-ajv-errors` for human-readable output with file names and locations
- Exits with code 0 on success, non-zero on any validation failure
- Skips files that fail YAML syntax parsing (reports syntax error and continues)

Exposed as npm scripts:

- `npm run lint:config` — validates plugin component and post-type configs
- `npm run lint:config:dev` — validates dev harness configs

## Architecture Overview

The pipeline is unidirectional and has no runtime impact:

```
src/types/index.ts (TypeScript types + JSDoc)
    │
    ▼  ts-json-schema-generator (npm run generate:schema)
    │
schemas/component.schema.json
schemas/post-type.schema.json
    │
    ├──▶ VS Code YAML Extension (autocomplete, hover, inline validation)
    │     via .vscode/settings.json yaml.schemas mapping
    │
    └──▶ Config Linter (npm run lint:config)
          js-yaml → Ajv → better-ajv-errors → stdout
```

No changes to the existing config loading code in either JavaScript (`loadConfigs.ts`) or PHP (`ConfigLoader.php`). The schema is a parallel validation channel, not a runtime dependency.

The generated schemas use `$ref` for shared definitions (`BaseFieldConfig`, `FieldOption`, `ValidationRule`) and `oneOf` with `const` discriminators for the `SectionConfigField` union. Recursive types (`children` → `SectionConfig[]` → `SectionConfigField[]` → `children`) resolve via `$ref` cycles, which JSON Schema and Ajv both handle natively.

### Alternatives Considered

Hand-authored JSON Schema: rejected because it creates a parallel source of truth that drifts from the TypeScript types. With 33 field type variants and active development adding new types, maintenance burden would be significant.

Custom VS Code extension with a full LSP: rejected as over-engineering. The Red Hat YAML extension with JSON Schema provides autocomplete, hover docs, and validation without any custom code. A custom extension would only add value for features like `showWhen` field handle completions (referencing sibling field handles), which is a future enhancement.

Runtime schema validation in `ConfigLoader.php` or `loadConfigs.ts`: not in scope for this spec but could be a future addition. The schema files generated here could be consumed by a PHP JSON Schema validator or by the JavaScript loader, but that's a separate decision about error handling strategy.

Zod or other runtime validation library instead of JSON Schema: rejected because JSON Schema is the format consumed by the YAML extension. Using Zod would require a Zod-to-JSON-Schema conversion step, adding indirection without benefit since we already have the TypeScript types.

## Data Models

No new runtime data models. This spec produces artifacts (JSON Schema files, linter script, VS Code settings) that validate existing data models without changing them.

The two schema files describe:

**component.schema.json**: validates objects matching `SectionConfig` — `label` (string, required), `handle` (string, required), `templatePath` (string, optional), `category` (string, required), `icon` (string, optional), `fields` (array of `SectionConfigField`, required). The `SectionConfigField` definition is a `oneOf` discriminated on `type` with 33 variants, each specifying which `options` properties are available and whether they're required.

**post-type.schema.json**: validates the post-type config structure — currently `sections` (array of strings representing component handles). This schema is intentionally set up for future growth as the post-type config gains additional properties.

## Testing Strategy

Unit tests for the config linter script using fixture YAML files:

- Valid component configs pass validation
- Valid post-type configs pass validation
- Invalid configs produce expected errors: unknown field type, missing required `options` on `select`/`radio`/`checkbox`/`button-group`/`icon`/`block-padding`, unknown properties, wrong value types, missing required top-level properties (`label`, `handle`, `fields`, `category`)
- YAML syntax errors are reported and don't crash the linter
- Multiple files are validated in a single run with per-file error reporting

Integration verification: all existing config files pass linting:

- `site/web/app/plugins/wp-component-editor/configs/components/*.yaml`
- `site/web/app/plugins/wp-component-editor/configs/post-types/*.yaml`
- `src/dev/configs/*.yaml`

Schema freshness check: a script or test that regenerates schemas from current types and verifies they match the committed files, failing if they've drifted.

Type-checking and existing test suite must continue to pass after JSDoc enrichment (validating assumption A5).

No browser testing needed — this is purely developer tooling with no UI component.

## Acceptance Criteria

- Every config-facing type and property in `src/types/index.ts` has JSDoc documentation with descriptions and examples
- `npm run generate:schema` produces valid JSON Schema files that accurately reflect the TypeScript type structure
- The YAML extension provides field type autocomplete, per-type option completions, and hover documentation when editing component config YAML files in VS Code
- `npm run lint:config` validates plugin configs and reports clear, actionable error messages for invalid files
- `npm run lint:config:dev` validates dev harness configs
- All existing YAML configs (plugin and dev harness) pass linting without errors
- A schema freshness mechanism confirms committed schemas match current types
- TypeScript type-checking and all existing tests continue to pass

## Review Triggers

- After Phase 2 (schema generation) — assess generated output quality, discriminated union handling, recursive type resolution, and decide whether post-processing is needed (assumption A1, A2, A3 validation)
- After Phase 4 (config linter) — verify error message quality before writing tests against specific message formats (assumption A4 validation)
- When 3+ tasks deviate from plan
- User request

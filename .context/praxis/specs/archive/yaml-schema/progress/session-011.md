## Session 11 - 2026-03-02T16:00:00Z

### Task: ys-4-1 - Install Ajv dependencies and create linter script structure
**Status**: passed
**Complexity**: 1hr

### What was done

Installed `better-ajv-errors@^2.0.3` as a devDependency to complement the existing `ajv@^8.18.0` that was already present from the schema generation work in ys-2-2. Created `scripts/lint-config.js`, a CLI script that accepts a directory path and an optional `--schema=component|post-type` flag, reads all YAML files from the target directory, parses each with `js-yaml`, validates the parsed data against the appropriate JSON Schema using Ajv with `allErrors: true`, and formats any validation failures through `better-ajv-errors` in CLI format for human-readable output. The script exits 0 when all files pass and 1 when any file fails validation or has YAML parse errors.

An `npm run lint:config` script was added to `package.json` that runs the linter in sequence against both config directories: first `configs/components` (defaulting to the component schema), then `configs/post-types` with `--schema=post-type`. All 5 existing configs (4 component configs and 1 post-type config) pass validation cleanly.

The script follows the `import.meta.dirname` convention established by `generate-schema.js` and `check-schema-freshness.js` in the same directory, keeping a consistent style across the schema tooling scripts.

### Decisions Made

The linter uses the generated JSON Schema files from `schemas/` rather than re-deriving validation rules, which keeps the linter as a straightforward consumer of the schema generation pipeline established in phase 2. This means any schema improvements (like the oneOf refactoring in ys-3-2) automatically flow through to lint output.

The `lint:config` npm script validates both directories in a single command by chaining two invocations with `&&`, which means a component config failure will short-circuit before post-type validation runs. This is the right behavior for CI usage where you want fast failure.

### Validations

- Type-check: PASS

### Learnings

This task opens phase 4 (Config Linter) and establishes the CLI structure that remaining phase 4 tasks will build on. The `betterAjvErrors` formatter provides contextual error messages with JSON path pointers, which is a significant improvement over raw Ajv error objects for developer experience.

### Next action

Remaining phase 4 tasks should add test coverage for the linter, potentially including error snapshot tests for known-bad configs, and any CI integration for running `lint:config` as part of the validation pipeline.

---

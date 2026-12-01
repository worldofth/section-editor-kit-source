# Code Review: yaml-schema - Phase 4: Config Linter

## Summary

Phase 4 delivers a CLI config linter at `scripts/lint-config.js` that validates YAML configuration files against the JSON Schemas generated in Phase 2. The implementation spans three tasks: installing dependencies and creating the script structure (ys-4-1), implementing Ajv validation with intelligent error filtering (ys-4-2), and wiring npm scripts plus registering commands in the Praxis agent configuration (ys-4-3). The linter validates all 11 existing config files (4 plugin components, 1 post-type, 6 dev harness) without errors.

The most notable engineering decision is the two-layer error handling for `oneOf` discriminated unions: a pre-validation step catches completely unknown field types with a clean message, and a post-validation filter narrows Ajv's verbose per-branch errors to only the matching branch. This addresses a well-known usability problem with JSON Schema `oneOf` validation where a single typo can produce dozens of confusing errors.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `scripts/lint-config.js` | +288 (new) | WARN |
| `package.json` | +4/-1 (new scripts, dependency) | PASS |
| `package-lock.json` | +51 (better-ajv-errors tree) | PASS |
| `.claude/config/commands.json` | +3/-1 (register lint commands) | PASS |
| `.claude/specs/yaml-schema/progress/session-011.md` | +33 (progress) | PASS |
| `.claude/specs/yaml-schema/progress/session-012.md` | +32 (progress) | PASS |
| `.claude/specs/yaml-schema/progress/session-013.md` | +30 (progress) | PASS |
| `.claude/specs/yaml-schema/progress/index.json` | +31 (index update) | PASS |
| `.claude/specs/yaml-schema/tasks/index.json` | +12 (status updates) | PASS |
| `.claude/specs/yaml-schema/tasks/ys-4-1.md` | +4 (status) | PASS |
| `.claude/specs/yaml-schema/tasks/ys-4-2.md` | +4 (status) | PASS |
| `.claude/specs/yaml-schema/tasks/ys-4-3.md` | +4 (status) | PASS |

## Issues by Severity

### Critical

None.

### High

None.

### Medium

**M1: Non-existent directory produces an unhandled stack trace**

Running the linter with a directory that does not exist produces a raw Node.js `ENOENT` error with a full stack trace, rather than a human-readable error message. For example, `node scripts/lint-config.js /nonexistent` outputs a `readdirSync` crash at line 218.

The script already validates the missing directory argument (line 18-21) and invalid schema type (line 23-26), so the pattern for clean error handling is established. The `readdirSync` call at line 218 should be wrapped in a try/catch that produces a message like `Directory not found: /nonexistent` and exits with code 1. This matters for CI usage where a misconfigured path in a build script would produce confusing output, and for Phase 5 where tests will exercise error paths.

**M2: `findUnknownFieldTypes` only checks top-level fields, not nested structures**

The `findUnknownFieldTypes` function (lines 61-71) iterates only over `data.fields` at the top level. It does not recurse into nested structures like `children` sections (where fields appear under `sections[].fields[]`), `tabs` (where fields appear under `options.tabs[].fields[]`), or `repeater` (where fields appear under `options.fields[]`). This means an unknown field type nested inside a children, tabs, or repeater field would not receive the clean "unknown field type" pre-check message. Instead, it would fall through to Ajv validation, which would produce the verbose `oneOf` mismatch output that the pre-check was designed to avoid.

The existing configs include nested structures (e.g., `tabs.yaml` has a children field with `sections[].fields[]`, and `showcase.yaml` has repeater and tabs fields), so this is a real scenario. Currently all nested fields use valid types, so no user has encountered the issue, but Phase 5 tests with intentionally invalid nested configs would expose this gap. The fix would be a recursive traversal function that walks `fields`, `sections[].fields[]`, `options.tabs[].fields[]`, and `options.fields[]`.

### Low

**L1: `findRefBranchIndex` returns only the first `$ref` branch found globally**

The `findRefBranchIndex` function (lines 171-179) iterates over all definitions and returns the index of the first `$ref` branch it encounters in any `oneOf` array. Currently the schema has exactly one definition with `oneOf` (`SectionConfigField`) and exactly one `$ref` branch within it, so the function works correctly. However, if future schema changes introduce additional `oneOf` definitions with `$ref` branches, the function could return the wrong index because it does not scope its search to a specific definition.

The same concern applies to `findMatchingBranchIndex` (lines 198-213) and `extractValidFieldTypes` (lines 39-55), which all iterate all definitions globally. Since the code is used in a context where there is exactly one relevant `oneOf` (the field type union), this works correctly today but is fragile against schema evolution.

**L2: Empty files increment neither `passed` nor `failed` counter**

When a YAML file parses to `null` (empty file), the script logs a skip message at line 247 but does not increment either `passed` or `failed`. This means empty files are excluded from the summary count. For example, if a directory has 3 files and 1 is empty, the summary would say "2 files checked" rather than "3 files checked (1 skipped)". This is a minor display concern and the skip behavior itself is correct, but a more informative summary could help diagnose unexpected results.

**L3: `better-ajv-errors` receives YAML-parsed data, not JSON source**

The `betterAjvErrors` function (line 276) receives the YAML-parsed JavaScript object as the `data` parameter. The `better-ajv-errors` library was designed for JSON input and uses the data parameter to produce code-frame-style error output with line/column annotations. Since YAML-parsed objects lack source position information, the library falls back to showing error paths without source positions. The session-012 notes acknowledge this trade-off. The error output is still useful (it shows the JSON path and error message), but the code-frame feature is effectively unused. This is acceptable for the current use case.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `npm run type-check` clean |
| Lint | PASS | `npm run lint` clean |
| Tests | PASS | 1051/1051 passing across 72 test files |
| lint:config | PASS | 5 files (4 component + 1 post-type), all passing |
| lint:config:dev | PASS | 6 dev harness configs, all passing |
| Build | N/A | No build step affected by these changes |

## What's Good

The two-layer error handling strategy for `oneOf` validation is the standout engineering decision in this phase. The problem is well-known in JSON Schema tooling: when a `oneOf` discriminated union fails to match, validators report errors for every branch, creating noise that drowns the actual issue. The linter solves this elegantly with two complementary approaches. The pre-check at lines 251-261 catches completely unknown types before Ajv runs, producing a clean "unknown field type" message instead of 33 branch failures. The post-filter at lines 83-168 narrows errors from valid-but-misconfigured fields to only the matching branch, handling both explicit `oneOf` branches and the `$ref`-resolved `TabFieldConfig` branch. This layered approach means the linter will always produce focused, actionable output regardless of the error type.

The code is well-documented with clear JSDoc comments explaining the "why" behind each function, particularly the `$ref` branch handling in `filterOneOfErrors` (lines 73-82) and the JSON pointer resolution (lines 182-192). The comments reference specific implementation details like the `TabFieldConfig` `$ref` branch and the Ajv error structure, which will help future maintainers understand the non-obvious filtering logic.

The script follows established conventions from the other scripts in the same directory. It uses `import.meta.dirname` (matching `generate-schema.js` and `check-schema-freshness.js`), ESM imports with `node:` prefixes, and `readFileSync`/`readdirSync` for synchronous file operations. The CLI argument parsing is minimal and appropriate for the tool's scope.

The npm script configuration in `package.json` uses `&&` chaining for `lint:config` so that a failure in component config validation short-circuits before post-type validation runs, which is the correct behavior for CI. The dev harness configs get a separate script because they use the default component schema, keeping the invocations clean.

Registering both commands in `.claude/config/commands.json` ensures Praxis agents use the canonical lint invocations rather than constructing their own, which is consistent with how other validation commands are registered.

## Recommendations

M1 (non-existent directory handling) should be addressed before Phase 5, since the test suite will likely exercise error paths and this one produces an unhandled exception. The fix is a `try/catch` around `readdirSync` at line 218 with a clean error message and `process.exit(1)`.

M2 (nested field type pre-check) is a usability improvement that would be beneficial but not blocking. The current behavior degrades gracefully to verbose Ajv output for nested unknown types, which is noisy but not incorrect. If Phase 5 includes test fixtures with invalid nested configs, this will matter more. A recursive traversal function would be the clean fix, walking all field-bearing structures in the config tree.

L1 (global `$ref` branch search) does not need immediate action since the schema structure is stable and has exactly one relevant `oneOf` definition. If the schema evolves to include additional discriminated unions, these functions should be refactored to accept a definition name parameter.

L2 and L3 are documentation-level observations that do not require changes.

## Recommendation: APPROVE

The phase achieves its stated goal: a functional CLI config linter with clear error output, npm script integration, and Praxis agent registration. The two medium issues are real but non-blocking. M1 is a polish issue for an uncommon error path (misconfigured directory), and M2 is a limitation of the pre-check optimization that degrades to standard Ajv output rather than breaking. Neither affects the correctness of validation for existing or typical configs. The intelligent `oneOf` error filtering is well-implemented and addresses a genuine usability concern with JSON Schema validation of discriminated unions.

Phase 5 (Testing and Validation) is the natural place to address M1 and M2 as part of writing tests that exercise error paths. The linter error message quality, which was the human review trigger for ys-4-3, is good for the happy path and the common error cases (unknown field types, wrong properties on valid types). The recommendations above would improve edge case handling.

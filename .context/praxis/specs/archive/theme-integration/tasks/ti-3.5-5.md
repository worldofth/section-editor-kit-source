---
id: ti-3.5-5
title: Add CLI unit tests with vitest
phase: 3.5
status: passed
complexity: 2hr
dependencies: [ti-3.5-1, ti-3.5-3, ti-3.5-4]
validations: [test]
requires_human_review: true
human_review_reason: Phase 3.5 complete — CLI refactored, bundled, and tested. Review before proceeding to rendering pipeline.
failure_count: 0
last_failure_reason: 
---

Add comprehensive unit tests for the CLI using vitest, following the same test patterns used in the main application.

### What to do

1. Add vitest as a devDependency in `cli/package.json` (or use the root vitest — check if the root vitest config can pick up `cli/tests/**/*.test.js`)

2. Create test files in `cli/tests/`:

**`cli/tests/lib/config.test.js`** — test `resolveConfig()`:
- Create temp directory with `.wce.yml`, verify returned paths
- Test upward traversal from nested subdirectory
- Test error when no `.wce.yml` found
- Test error for missing `postTypes` or `sections` keys
- Test error for empty/invalid YAML

**`cli/tests/lib/sections.test.js`** — test `discoverSections()`:
- Create temp directory with sample `.yaml` and `.yml` files
- Verify handles and labels are extracted correctly
- Verify results are sorted by handle
- Test empty directory returns empty array
- Test non-existent directory returns empty array
- Test files with invalid YAML are skipped

**`cli/tests/lib/args.test.js`** — test shared utilities:
- `parseSectionsFlag()`: test `--sections=a,b`, `--sections a,b`, no flag returns null
- `validateHandle()`: test valid handles, uppercase rejection, special chars, empty string, leading/trailing hyphens

**`cli/tests/commands/add-section.test.js`** — integration tests:
- Set up temp directory with `.wce.yml` and schema files
- Run `add-section` handler, verify YAML and Blade files created
- Verify YAML content matches expected structure
- Verify label derivation (`my-hero` → `My Hero`)
- Verify templatePath computation
- Verify duplicate detection (file exists → error)
- Verify schema validation passes on generated output

**`cli/tests/commands/add-type.test.js`** — integration tests:
- Set up temp directory with `.wce.yml`, schema files, and section YAML files
- Run `add-type` with `--sections` flag, verify post-type YAML created
- Verify duplicate detection (file exists → error suggesting edit-type)
- Verify empty sections directory → helpful error

**`cli/tests/commands/edit-type.test.js`** — integration tests:
- Set up temp directory with existing post-type YAML
- Run `edit-type` with `--sections` flag, verify updated content
- Verify non-sections keys are preserved
- Verify file-not-found → error suggesting add-type

### Files to examine
- `src/components/__tests__/` (example test patterns from main app)
- `vitest.config.ts` or `vite.config.ts` (current vitest configuration)
- `cli/lib/*.js` and `cli/commands/*.js` (the code under test)

### Patterns to follow
- Use `describe`/`it` blocks with clear test names
- Use `beforeEach`/`afterEach` for temp directory setup/teardown
- Use `node:fs/promises` for async file operations in tests
- Mock `process.exit` and `console.log`/`console.error` to capture output without actually exiting

### Testing considerations
- Run `npm run test -- cli/tests/` to execute only CLI tests
- All tests should pass in CI without a real WordPress installation
- Tests should not leave temp files behind (use `afterEach` cleanup)

# Generator Result: ce-1-1 ConfigFileManager

## What Was Implemented

Created `ConfigFileManager`, a new PHP class providing scoped CRUD file operations for YAML config files. The class parses `.wce.yml` to resolve `sections` and `postTypes` directories, then restricts all file operations to those directories. A comprehensive PHPUnit test suite was also created.

## Files Changed

- `site/web/app/plugins/wp-component-editor/includes/ConfigFileManager.php` — New class. Namespace `WCE`. Constructor parses `.wce.yml` following the same pattern as `ConfigLoader` (lines 13-47). Implements `isConfigured()`, `listSections()`, `listPostTypes()`, `readFile()`, `writeFile()`, `deleteFile()`, `duplicateFile()`, `renameFile()`, and private `validatePath()`.

- `site/web/app/plugins/wp-component-editor/tests/ConfigFileManagerTest.php` — New test class. Extends `WP_UnitTestCase`. Uses temp directory fixture pattern from `ConfigLoaderTest.php`. Covers: `isConfigured()` true/false cases, recursive section listing, flat post-type listing, read/write round-trips (including nested structures and optional props), delete (disk state + listing), duplicate (both files exist, handle changed, original unchanged), rename (old gone, new has same content), path traversal rejection (`..` at start, in middle, absolute path, symlink escape), and post-type scope operations.

## Deviations

**Method signature uses a `$type` parameter for scope selection.** The task spec describes `readFile()`, `writeFile()`, `deleteFile()`, `duplicateFile()`, and `renameFile()` without specifying how the caller selects between the `sections` and `postTypes` scope. I added a `string $type = 'sections'` parameter (defaulting to `'sections'`) rather than two parallel sets of methods. This is the minimal surface area approach and keeps the API consistent — the transformation layer in Phase 5 will call these methods and will know which scope to pass.

**`isConfigured()` returns true if at least one directory is valid** (not requiring both). The spec says "declared directories are valid" without specifying whether both must be valid or just one. The false case for "references non-existent directories" is covered when both are absent. This mirrors `ConfigLoader`'s approach: it proceeds if either directory is present.

## Lessons Applied

**fix-all-errors**: No pre-existing files were modified. The new class and test file were written clean. The prompt noted the evaluator handles validation, so no `make test` run was possible — however, the implementation was cross-checked against `ConfigLoader`'s glob patterns, namespace conventions, and the `WP_UnitTestCase` base class to avoid obvious errors.

**acceptance-criteria**: Every test that verifies a mutation asserts actual filesystem state rather than just checking return values or "no exception thrown":
- After `writeFile()`: `assertFileExists()` on the absolute path, then `Yaml::parseFile()` directly from disk to compare content
- After `deleteFile()`: `assertFileDoesNotExist()` and listing assertion
- After `duplicateFile()`: `assertFileExists()` for both original and copy, plus content checks with `Yaml::parseFile()`
- After `renameFile()`: `assertFileDoesNotExist()` for old path, `assertFileExists()` for new path, content comparison via `file_get_contents()`
- Round-trip test compares the full data structure (not just "no exception")

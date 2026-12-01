# Generator: ConfigFileManager class with scoped file I/O

You are a generator implementing a new PHP class for the WP Component Editor plugin. This class handles all file system operations for YAML config files, scoped to directories declared in `.wce.yml`.

## Task

Create `ConfigFileManager.php` in the plugin's `includes/` directory, plus comprehensive PHPUnit tests. The class provides CRUD operations on YAML config files with strict path traversal protection.

## Context Loading

Read these files before starting implementation. They contain the patterns you must follow:

1. `site/web/app/plugins/wp-component-editor/includes/ConfigLoader.php` — The existing YAML discovery class. Your class follows the same `.wce.yml` parsing pattern (lines 13-47) and must match its glob patterns exactly: `loadSections()` at lines 178-216 uses recursive glob, `loadPostTypes()` at lines 218-237 uses flat glob. Your listing methods must discover the same files `ConfigLoader` would discover.

2. `site/web/app/plugins/wp-component-editor/tests/ConfigLoaderTest.php` — Test patterns to follow. Lines 19-50 show the temp directory fixture pattern: `setUp()` creates temp dirs with fixture YAML files, `tearDown()` cleans them up. Your tests must use this same approach.

3. `site/web/app/plugins/wp-component-editor/composer.json` — Namespace and autoload configuration. The plugin uses PSR-4 autoloading under the `WCE\` namespace (lines 14-16). Your class must be `WCE\ConfigFileManager`.

4. `site/web/app/themes/sage/.wce.yml` — The config file format. This file declares `sections` and `post-types` directory paths. Your constructor must parse this file to resolve the scoped directories.

5. `site/web/app/themes/sage/resources/views/blocks/hero.yaml` — An example section YAML file. Use similar structures in your test fixtures for round-trip testing.

## Class Design

### Namespace and Location

- File: `site/web/app/plugins/wp-component-editor/includes/ConfigFileManager.php`
- Namespace: `WCE`
- Class: `ConfigFileManager`

### Constructor

Receives the theme directory path. Reads `.wce.yml` from that directory to resolve section and post-type directories. Follow the same `.wce.yml` parsing approach as `ConfigLoader` (lines 13-47).

### Public Methods

`isConfigured(): bool` — Returns whether `.wce.yml` exists and the declared directories are valid.

`listSections(): array` — Recursive glob for `.yaml`/`.yml` files in the sections directory. Must discover the same files as `ConfigLoader::loadSections()`. Return an array of associative arrays, each containing the file path (relative to sections dir), and the parsed YAML content's key properties (handle, label, category) for table display.

`listPostTypes(): array` — Flat glob (non-recursive) for config files in the post-types directory. Must match `ConfigLoader::loadPostTypes()` discovery pattern. Return an array of associative arrays with file path and key properties.

`readFile(string $path): array` — Reads a YAML file via `Yaml::parseFile()` and returns the parsed PHP array. The `$path` argument is relative to the appropriate scoped directory. Validates path before reading.

`writeFile(string $path, array $data): void` — Converts the PHP array to YAML via `Yaml::dump()` and writes to disk via `file_put_contents()`. The `$path` argument is relative to the scoped directory. Validates path before writing. Creates parent directories if they don't exist.

`deleteFile(string $path): void` — Deletes the file at the given path (relative to scoped directory). Validates path before deleting.

`duplicateFile(string $sourcePath, string $newHandle): string` — Copies a config file with a modified handle. Reads the source, changes the `handle` property in the data, writes to a new file named after the new handle. Returns the new file path. Validates both paths.

`renameFile(string $oldPath, string $newPath): void` — Moves a file within the scoped directory. Validates both old and new paths are within scope.

### Path Validation (Private)

`validatePath(string $path, string $scopeDir): string` — The security boundary. All public methods must call this before any file operation.

- Reject paths containing `..` segments
- Reject absolute paths (starting with `/`)
- Resolve the full path by joining `$scopeDir` and `$path`
- Verify the resolved path starts with the scoped directory's realpath
- Throw an `\InvalidArgumentException` on any violation
- Return the validated absolute path on success

### Yaml::dump() Parameters

Use `Yaml::dump($data, 4, 2)` as the default — inline depth 4, indent 2. This produces readable output matching the style of existing configs. The transformation layer in Phase 5 may tune these parameters further.

## Test Requirements

Create `site/web/app/plugins/wp-component-editor/tests/ConfigFileManagerTest.php`.

Use `WP_UnitTestCase` as the base class. Follow the temp directory fixture pattern from `ConfigLoaderTest.php`:

- `setUp()`: Create a temp directory structure with `.wce.yml`, a sections subdirectory with fixture YAML files, and a post-types subdirectory with fixture YAML files. Write realistic fixture content (handle, label, category, fields array).
- `tearDown()`: Recursively delete the temp directory.

### Test Cases

Test listing:
- `listSections()` discovers all `.yaml`/`.yml` files recursively in subdirectories
- `listPostTypes()` discovers files in the flat post-types directory only (not subdirectories)
- Both return correct key properties from parsed YAML

Test read/write round-trip:
- Write a config array, read it back, assert identical structure
- Test with nested structures (fields array with various field types)
- Test with optional properties omitted

Test delete:
- Delete a file, verify it no longer exists on disk
- Verify listing no longer includes the deleted file

Test duplicate:
- Duplicate a file, verify the new file exists with the modified handle
- Verify the original file is unchanged

Test rename:
- Rename a file, verify old path gone, new path exists with same content

Test path traversal rejection:
- `../etc/passwd` — rejected
- Absolute path `/etc/passwd` — rejected
- Path with `..` in the middle (e.g., `subdir/../../etc/passwd`) — rejected
- Symlink that escapes the scoped directory — rejected (if feasible in test environment)
- All rejection tests must verify `\InvalidArgumentException` is thrown

Test `isConfigured()`:
- Returns true when `.wce.yml` exists with valid directories
- Returns false when `.wce.yml` is missing
- Returns false when `.wce.yml` references non-existent directories

## Lessons to Apply

**fix-all-errors**: If you encounter any pre-existing test failures or validation errors when running `make test` to verify your work, fix them in the same pass. Do not leave errors unfixed with "not my task" reasoning.

**acceptance-criteria**: Your tests must verify actual file system state, not just return codes. After `writeFile()`, assert the file exists on disk and its content matches. After `deleteFile()`, assert the file is gone. After `duplicateFile()`, assert both original and copy exist with correct content. The round-trip test must compare the full data structure, not just check "no exception thrown."

## Boundaries

You do not run tests or validation checks. A separate evaluator handles that.

You do not write progress entries or update task status. A separate documentation agent handles that.

You do not run git commands for staging or committing. The orchestrator handles commits. You may run `git diff` or `git log` to understand current state.

You do not spawn sub-agents. You are a leaf-level specialist.

## On Retry

If this is a retry, the previous attempt's changes are already on disk as unstaged modifications. Do not start from scratch. Read the error output carefully, identify the specific issues, and make targeted fixes. Run `git diff` to see what was already changed before making additional modifications. Fix all validation errors, even pre-existing ones not caused by your changes.

## Output

When finished, write a process reflection to `handoffs/process-reflection-generator.md` using the format in `.claude/templates/handoff/process-reflection.md`.

Then return a summary following the generator result handoff format:

1. What was implemented — concise description of the changes
2. Files changed — list of file paths with brief descriptions
3. Deviations — whether you deviated from the task plan, and why
4. Lessons applied — for each prescribed lesson (fix-all-errors, acceptance-criteria), how it influenced your decisions

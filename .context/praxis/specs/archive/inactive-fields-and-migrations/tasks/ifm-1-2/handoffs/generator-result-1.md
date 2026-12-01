# Generator Result — ifm-1-2: Path ↔ dotted-string utility (TS + PHP)

## What was implemented

A focused pure-function utility module with full test coverage in both TypeScript and PHP. The two implementations agree byte-for-byte on every canonical fixture case; this is the first cross-source-parity surface in the inactive-fields-and-migrations spec.

**TypeScript module (`src/lib/migrations/path.ts`)**

Two exported functions: `pathToDotted(path: Path): string` and `dottedToPath(s: string): Path`. The `Path` type was confirmed at line 1455 in `src/types/index.ts` as `export type Path = (string | number)[]` — unchanged from task-prompt assumptions (ifm-1-1 inserted `MigrationRule` earlier in the file, pushing `Path` from the prompt's stated line 1418 to line 1455; the type's shape was not altered). An empty path stringifies to `""` and an empty string parses to `[]`. Segments matching `/^(0|[1-9]\d*)$/` are coerced to `number`; all others remain `string`. Leading or trailing dots throw `new Error("invalid dotted path: <input>")`. A one-line comment at the file top documents the handle-pattern `'.'` reservation as the non-obvious assumption enabling the dot-free segment guarantee.

**TypeScript tests (`src/lib/migrations/path.test.ts`)**

A `describe`/`it.each` parameterised block covering all 7 canonical fixture cases in both directions. Two separate `it` blocks cover empty-string / empty-array round-trips. Two `it` blocks cover the leading-dot and trailing-dot throw cases. Total: 11 Vitest tests, all passing.

**PHP class (`site/web/app/plugins/wp-component-editor/includes/Migrations/Path.php`)**

`declare(strict_types=1)` at file top; `namespace WCE\Migrations;`. A `final class Path` with two public static methods mirroring the TypeScript signatures exactly: `pathToDotted(array $path): string` and `dottedToPath(string $s): array`. Integer-coercion uses the identical regex `/^(0|[1-9]\d*)$/` via `preg_match`. The throw is `\InvalidArgumentException`. The file-top comment mirrors the TS module's dot-reservation note. PSR-4 autoloading via `WCE\` → `includes/` already covers the `WCE\Migrations` sub-namespace — no extra composer.json changes required.

**PHP tests (`site/web/app/plugins/wp-component-editor/tests/Migrations/PathTest.php`)**

`namespace WCE\Tests\Migrations;`. Extends `\WP_UnitTestCase` to match the existing convention. A `canonicalFixtures()` `@dataProvider` method returns the same 7 canonical fixture cases as the TypeScript `it.each` block, with keys as human-readable dataset names so PHPUnit test output is readable. Two separate `@dataProvider`-driven test methods cover `pathToDotted` and `dottedToPath` in isolation. Four additional test methods cover empty-string, empty-array, leading-dot, and trailing-dot edge cases. Total: 18 PHPUnit tests, all passing.

## Files changed

- `/data/projects/wp-component-editor/src/lib/migrations/path.ts` — New TS module: `pathToDotted` and `dottedToPath` with handle-pattern dot-reservation comment
- `/data/projects/wp-component-editor/src/lib/migrations/path.test.ts` — New Vitest test file: 11 tests covering 7 canonical fixtures (both directions), 2 empty round-trips, 2 throw cases
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/includes/Migrations/Path.php` — New PHP class: `WCE\Migrations\Path` with `pathToDotted` and `dottedToPath`
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/tests/Migrations/PathTest.php` — New PHPUnit test class: `WCE\Tests\Migrations\Path` with 18 tests in subdirectory-first-for-spec layout

No wiring edits required: `phpunit.xml.dist` uses `<directory suffix="Test.php">./tests</directory>` which recurses into subdirectories without further configuration.

## Subdirectory test discovery verification

The prompt required explicit verification that `PathTest.php` in `tests/Migrations/` would not be silently skipped.

**Bootstrap check:** `tests/bootstrap.php` has no manual `require_once` file list — it uses WordPress test harness autoloading via `tests_add_filter('muplugins_loaded', '_manually_load_plugin')` and Composer PSR-4 autoloading. No per-file include list to update.

**phpunit.xml.dist check:** The `<testsuite>` entry is `<directory suffix="Test.php">./tests</directory>`. The `suffix` form implicitly recurses — no explicit `<file>` enumeration. No edit needed.

**Live confirmation:** After writing `PathTest.php`, ran PHPUnit with `--testdox` output and confirmed `Path (WCE\Tests\Migrations\Path)` appears in the class list with all 18 test methods marked `✔`. The full `make test` result shows 395 free-suite tests and 166 premium-suite tests, both `OK` — the count increase of 18 tests in the free suite (from the pre-task 377 to 395) matches the PathTest method count exactly.

## Deviations

**`handoff-runtime-read` applied:** The prompt stated `Path` at line 1418 of `src/types/index.ts`. After reading the ifm-1-1 handoff (which noted that `MigrationRule` was inserted before the `SectionConfig` JSDoc), `Path` was re-located by name and found at line 1455. The type shape `(string | number)[]` was unchanged — no coordination issue.

**No other deviations.** The implementation followed the plan exactly: four new files, no autoloader or phpunit config changes, no schema changes, no existing-file edits.

## Coordination notes

The canonical fixture table is the parity surface that Phase 5 (`parity-cases.json` in ifm-5-1 and ifm-5-2) will codify. The 7 fixture cases plus the 3 edge-case inputs (empty string, leading dot, trailing dot) are authored identically in `path.test.ts` and `PathTest.php`. When ifm-5-1 creates `tests/fixtures/migrations/parity-cases.json`, the content should be a mechanical extraction of these 7 rows — no new decisions required.

The `WCE\Migrations` PHP sub-namespace introduced here is the first in the spec. ifm-3-1 (TS migration runner) and ifm-5-2 (PHP migration runner) will extend into this namespace. No further PSR-4 registration is needed.

## Lessons applied

**`handoff-runtime-read` (weight 5):** Applied. Read `tasks/ifm-1-1/handoffs/generator-result-1.md` before touching `src/types/index.ts`. Confirmed `Path` type shifted from prompt's line 1418 to actual line 1455 due to `MigrationRule` insertion by ifm-1-1. Found by name, not by line number.

**`test-failures-never-out-of-scope` (weight 5):** Applied. Both `npm run test` (Vitest, 11 tests) and `make test` (PHPUnit free 395 + premium 166) ran green before producing this handoff. Neither was skipped or deferred.

**`out-of-scope-validation` (weight 5):** Applied. Explicitly verified subdirectory test discovery before writing `PathTest.php` to rule out silent skipping. The `<directory suffix="Test.php">./tests</directory>` entry in `phpunit.xml.dist` recurses; no wiring edit was needed, confirmed by live PHPUnit `--testdox` run showing `WCE\Tests\Migrations\Path`.

**`agent-git-discipline` (weight 3):** No `git commit` was run. All changes remain unstaged for the orchestrator.

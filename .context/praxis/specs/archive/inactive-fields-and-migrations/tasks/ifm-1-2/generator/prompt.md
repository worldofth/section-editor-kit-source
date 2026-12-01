# Generator — ifm-1-2: Path ↔ dotted-string utility (TS + PHP)

You are a generator implementing the path/dotted-string utility pair that ifm-3-1's migration runner (TS) and ifm-5-2's `WCEPro\Migrations\Runner` (PHP) will consume. Working directory: `/data/projects/wp-component-editor/`.

## What you are building

A focused pure-function utility module with full test coverage in **both** TypeScript and PHP. The two implementations must agree byte-for-byte on every input; this task is the first cross-source-parity surface in the spec, and the Phase 5 `parity-cases.json` fixture-driven test layer (ifm-5-1, ifm-5-2) will depend on this utility's TS↔PHP equivalence.

### Files to create

- **TS**: `src/lib/migrations/path.ts` (the module) + `src/lib/migrations/path.test.ts` (Vitest).
- **PHP**: `site/web/app/plugins/wp-component-editor/includes/Migrations/Path.php` (the class) + `site/web/app/plugins/wp-component-editor/tests/Migrations/PathTest.php` (PHPUnit). Note: the existing PHPUnit tests at `site/web/app/plugins/wp-component-editor/tests/` are flat (no subdirectories) — adding `Migrations/` as a test subdirectory is a deliberate first-of-its-kind organisation choice for this spec's migrations cluster.

  **Verify subdirectory test discovery BEFORE writing the new test file**, so you don't ship a silently-skipped test. Concretely:
  
  1. Read `site/web/app/plugins/wp-component-editor/tests/bootstrap.php` end-to-end. Note anything that looks like a manual test-file include list (i.e., `require_once` of each test file by name); if present, you must add `Migrations/PathTest.php` to that list.
  2. Read `site/web/app/plugins/wp-component-editor/phpunit.xml.dist` (or `phpunit.xml`). Inside the `<testsuite>` element, check the `<directory>` entries:
     - If the existing entry is `<directory>tests/</directory>` (or `<directory>./tests/</directory>`), PHPUnit DOES recurse — subdirectory tests are auto-discovered, no edit needed.
     - If the entry is `<directory suffix="Test.php">tests</directory>` (with explicit suffix), recursion is implicit — no edit needed.
     - If the entries enumerate specific files (`<file>tests/ConfigTransformerTest.php</file>` etc.), recursion is OFF — add `<file>tests/Migrations/PathTest.php</file>` to the list, or change the entry to `<directory>tests/</directory>` if the rest of the file-list pattern would be tedious to maintain going forward (Phase 5 will add more `tests/Migrations/` files).
  3. After authoring `PathTest.php` and any wiring edit, run `cd /data/projects/wp-component-editor/ && make test 2>&1 | rg -i 'PathTest|Migrations\\\\Path'`. The output must show your test class being executed (e.g., `WCE\Tests\Migrations\PathTest`) OR the count of executed tests must visibly increase versus HEAD. If neither is true, your test is silently skipped and the cross-source-parity gate is one-sided — STOP and fix the wiring before handing off.
  
  Surface the verification outcome in your handoff under either "Files changed" (if a wiring edit was needed) or "Deviations" (if subdirectory autoloading turned out broken in a way that required workaround). A silent green pass from `make test` without confirming the new test ran is NOT acceptable.

### Function signatures

**TypeScript** (`src/lib/migrations/path.ts`):

```typescript
import { Path } from '../../types'

export function pathToDotted(path: Path): string
export function dottedToPath(s: string): Path
```

The `Path` type lives at `src/types/index.ts` line 1418 as `export type Path = (string | number)[]`. A path like `['tabs', 'seo', 'meta_title']` round-trips to `'tabs.seo.meta_title'`; a path like `['fields', 2, 'value']` round-trips to `'fields.2.value'` (numbers serialise as their string form, parse back as `number`).

**PHP** (`site/web/app/plugins/wp-component-editor/includes/Migrations/Path.php`):

```php
namespace WCE\Migrations;

final class Path
{
    public static function pathToDotted(array $path): string
    public static function dottedToPath(string $s): array
}
```

The PHP `array` corresponds to the TS `Path` array. Use strict typing (`declare(strict_types=1)` at file top). Numbers in PHP are coerced from string segments on parse (`'2'` → `2`).

### Round-trip contract (drives both implementations and tests)

For every value below, `pathToDotted(dottedToPath(s))` returns `s` exactly, and `dottedToPath(pathToDotted(p))` returns `p` exactly (element types preserved). Both directions must agree across the TS and PHP implementations byte-for-byte.

Canonical fixture cases (both implementations and both test suites must cover all of these):

| Description | Dotted string | Path array |
|-------------|---------------|------------|
| Single segment (string) | `"heading"` | `["heading"]` |
| Single segment (numeric) | `"0"` | `[0]` |
| Two segments | `"tabs.seo"` | `["tabs", "seo"]` |
| Three segments, all strings | `"tabs.seo.meta_title"` | `["tabs", "seo", "meta_title"]` |
| Mixed strings and numbers | `"fields.2.value"` | `["fields", 2, "value"]` |
| Underscore in segment | `"old_subhead"` | `["old_subhead"]` |
| Hyphen in segment | `"meta-desc"` | `["meta-desc"]` |
| Empty input → empty path | `""` | `[]` |

Edge-case handling:

- An empty string parses to an empty path `[]`. An empty path stringifies to `""`. (Test both directions.)
- Leading or trailing `.` is invalid input and must throw / raise. Use the TS native `throw new Error("invalid dotted path: <input>")` and PHP `throw new \InvalidArgumentException("invalid dotted path: <input>")`. Document one such test case in each suite.
- A segment that parses as a pure non-negative integer (no leading zeros except `"0"` itself) becomes a `number` on parse. All other segments stay as `string`. (Decision rule for parsing: if `/^(0|[1-9]\d*)$/` matches, it's a number; else it's a string. Encode this regex in both implementations identically.)
- The handle-pattern constraint from ifm-1-1 (`^[a-zA-Z_][a-zA-Z0-9_-]*$`) reserves `.` from handle names, so the parser never has to escape `.` inside a segment. State this assumption in a one-line comment at the top of each module — that's the *why* of the implementation, and it's non-obvious from the code alone.

## Predecessor output (ifm-1-1)

ifm-1-1 added `MigrationRule` and the `migrations?` field to `SectionConfig` and the post-type config interface, tightened the JSON `handle` field to `^[a-zA-Z_][a-zA-Z0-9_-]*$` in both schemas via the post-processor, and shipped `scripts/lint-handle-pattern.js` to validate the constraint against existing configs. Before making changes:

- Read `tasks/ifm-1-1/handoffs/generator-result-*.md` (latest iteration) — the line numbers in this prompt reflect task-creation-time state; if ifm-1-1 shifted lines (e.g., the new `MigrationRule` interface was added before line 1418, pushing the `Path` type lower), re-locate `Path` by name, not by line number. See lesson `handoff-runtime-read`.
- Confirm `src/types/index.ts` exports a `Path` type and that it is the array shape this task expects (`(string | number)[]`). If ifm-1-1 changed `Path` for some unrelated reason, surface that in your handoff as a coordination note.

The PHP-side `MigrationRule` is NOT a TypeScript type; PHP uses associative arrays for migration rules. No PHP changes are required from ifm-1-1's deliverable for this task — `Path.php` is the first PHP module of the spec. Make sure the autoloader picks it up by following the existing pattern at `site/web/app/plugins/wp-component-editor/includes/`'s namespace setup (read one existing class — e.g., `ConfigTransformer.php` — for the file-top conventions: `<?php\n\ndeclare(strict_types=1);\n\nnamespace WCE;` etc.). The `WCE\Migrations` sub-namespace is new; verify the project's composer.json or PSR-4 setup maps `WCE\` to `includes/` and a sub-namespace works without extra registration.

## Test conventions

**Vitest** (`src/lib/migrations/path.test.ts`): describe / it / expect pattern. Use a parameterised `it.each(...)` block for the canonical fixture table so the cases drive both directions in one place. Add the leading-dot and trailing-dot throw cases as separate `it` blocks. The Phase 5 fixture file (`tests/fixtures/migrations/parity-cases.json`) doesn't exist yet — do NOT try to consume it from this test; the parity layer comes later.

**PHPUnit** (`site/web/app/plugins/wp-component-editor/tests/Migrations/PathTest.php`):

- Namespace: `namespace WCE\Tests\Migrations;` (mirror the new `WCE\Migrations` source namespace inside the existing `WCE\Tests` test root).
- Extend `\WP_UnitTestCase` to match the existing convention (see `tests/ConfigTransformerTest.php` line 20).
- Use a `@dataProvider` method that returns the same canonical fixture cases as the Vitest `it.each` so the two test files structurally mirror each other. The data shape is `[[dottedString, [pathArray]], ...]`.
- Use `$this->assertSame()` for round-trip assertions (strict equality matters — `'2'` is not `2`).
- Use `$this->expectException(\InvalidArgumentException::class)` for the throw cases.

## Lessons to apply

No lessons are prescribed for this task (the `lessons` array in `tasks/index.yaml` is empty). Universal lessons (`test-failures-never-out-of-scope`, `out-of-scope-validation`, `handoff-runtime-read`, `agent-git-discipline`) apply by default.

The `cross-source-schema-parity` lesson (weight 5) is NOT yet prescribed because Phase 5 owns the canonical parity discipline via the shared fixture file. This task is a *precursor* — the TS↔PHP parity surface starts here as a hand-written pair, formalised later. Keep the fixture table identical across both test suites so the eventual codification is mechanical (copy the table into `parity-cases.json` once Phase 5 lands).

## Order of operations

1. Read `tasks/ifm-1-1/handoffs/generator-result-*.md` (latest iteration) to ground line numbers and confirm `Path` type shape.
2. Read one existing PHP class (e.g., `site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php`) for the file-top conventions and namespace shape.
3. Read `site/web/app/plugins/wp-component-editor/tests/ConfigTransformerTest.php` for the PHPUnit test class shape.
4. Read `site/web/app/plugins/wp-component-editor/tests/bootstrap.php` and `phpunit.xml.dist` (or equivalent) to confirm subdirectory autoloading works without extra config.
5. Implement `src/lib/migrations/path.ts` and `src/lib/migrations/path.test.ts` together.
6. Implement `Path.php` and `PathTest.php` together.
7. Run `npm run test -- src/lib/migrations/path.test.ts` and `make test` locally to confirm both suites green before handing off.

## Output format

Write your generator-result handoff at `handoffs/generator-result-1.md` following `.context/praxis/templates/handoff/generator-result.md`:

- **What was implemented** — describe the TS module, the PHP class, the test files, and the cross-source byte-identical contract enforced via mirrored fixture tables.
- **Files changed** — four new files plus any autoloader / phpunit config touches.
- **Deviations** — say "None" if you followed the plan exactly. Surface the `Path` type shape if ifm-1-1 changed it. Surface the autoloader / phpunit config touch if it was needed.
- **Lessons applied** — none prescribed, but mention `handoff-runtime-read` if it informed your line-number reconciliation against ifm-1-1's output.

Write a process reflection to `handoffs/process-reflection-generator.md` after the result handoff — tool-call friction patterns, not implementation summary.

## Boundaries

You do not run validation gates (the evaluator does). You do not commit (the orchestrator does). You may run `git diff` to confirm shape. Working directory for every command: `/data/projects/wp-component-editor/`.

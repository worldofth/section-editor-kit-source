# Review Fix Result — Wave 1: Save-path hardening

Wave 1 of the two-wave Phase 4 review-fix split. Covers save-path hardening
findings H2, H3, H5, and the H4 Phase 5 deferral note. Wave 2 will address
H1, M1, M2, M3, M4, L1–L4, lesson updates, and template updates.

## Fixes applied

### H3 + H5 — Dumper flags (merged)

Both findings resolved by a single change: adopt Symfony YAML 7.3's
`Yaml::DUMP_COMPACT_NESTED_MAPPING` flag and drop the inline-depth cap.

**File:** `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/includes/ConfigFileManager.php`

- Added `private const NO_INLINE = PHP_INT_MAX;` (lines 10–19) with a docblock
  documenting the "always block style" intent.
- Replaced `Yaml::dump($data, 4, 2)` in `writeFile()` at line 208 with
  `Yaml::dump($data, self::NO_INLINE, 2, Yaml::DUMP_COMPACT_NESTED_MAPPING)`.
- Replaced `Yaml::dump($data, 4, 2)` in `duplicateFile()` at line 268 with
  the same call.

**File:** `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/composer.json`

- Bumped the `symfony/yaml` constraint from `^7.0` to `^7.3` (line 8).

**File:** `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/composer.lock`

- Regenerated the lock's `content-hash` via
  `docker-compose exec -T -w /var/www/html/web/app/plugins/wp-component-editor php-cli composer update --lock`.
  No package versions changed — `symfony/yaml 7.4.1` was already installed.
  The flag is present at `vendor/symfony/yaml/Yaml.php:39`
  (`public const DUMP_COMPACT_NESTED_MAPPING = 16384;`).

### Round-trip test

**File:** `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/tests/ConfigFileManagerTest.php`

Added `test_writeFile_round_trip_preserves_block_style_for_deeply_nested_content_type_shape`
(after the existing `test_writeFile_disk_content_matches_written_data` test).
The new test:

1. Builds a 6-level-deep PHP array that mirrors the shape of
   `themes/sage/config/post-types/main.yaml` (tabs → tab → sections list;
   tabs → tab → select → options → options → option).
2. Writes it via `ConfigFileManager::writeFile()` to the `postTypes` scope.
3. Reads the raw file contents from disk and asserts:
   - No `{` character (no flow-style mapping open marker).
   - No `}` character (no flow-style mapping close marker).
   - No expanded sequence-item layout — regex `/^\s*-\s*\n/m` must not match,
     ruling out the `-\n  label: …` style Symfony emits without the compact
     flag.
4. Parses the file back via `Yaml::parseFile()` and asserts `assertSame()`
   equality against the original PHP array — full round-trip fidelity.

### H2 — Browser-test fixture isolation

Created fixture directory and scoped `.wce.yml`:

**Files created:**

- `/data/projects/wp-component-editor/.claude/specs/config-editor/tests/fixtures/post-types/main.yaml`
  — verbatim copy of `site/web/app/themes/sage/config/post-types/main.yaml`.
- `/data/projects/wp-component-editor/.claude/specs/config-editor/tests/fixtures/post-types/post.yaml`
  — verbatim copy of `site/web/app/themes/sage/config/post-types/post.yaml`.
- `/data/projects/wp-component-editor/.claude/specs/config-editor/tests/fixtures/sections/`
  — empty directory so `ConfigFileManager`'s constructor can resolve the
  `sections` scope without errors.
- `/data/projects/wp-component-editor/.claude/specs/config-editor/tests/fixtures/.wce.yml`
  — scoped config with:
  ```yaml
  postTypes: post-types
  sections: sections
  ```
- `/data/projects/wp-component-editor/.claude/specs/config-editor/tests/fixtures/README.md`
  — documentation covering layout, rationale, and two options for pointing
  browser tests at the fixture (filter hook vs. temporary rename).

**`.wce.yml` placement decision:** `ConfigFileManager::__construct()` reads
`$themeDir . '/.wce.yml'` where `$themeDir` is supplied by the plugin bootstrap
(currently `get_template_directory()`). To make the fixture a self-contained
mini-theme, `.wce.yml` sits at `tests/fixtures/` and uses relative paths
(`post-types` and `sections`) that resolve inside the fixture directory. A
browser test that needs fixture isolation points `ConfigFileManager` at
`tests/fixtures/` as its theme dir — the production discovery path stays
untouched because production uses `get_template_directory()`, which still
resolves to the Sage theme.

**Not included in Wave 1:** the actual mechanism for swapping the theme dir at
browser-test runtime (filter hook / mu-plugin override). The README
documents two viable approaches and notes that the filter-hook path is the
cleanest option when a follow-up task implements it. This matches the
`review-fix.md` scope note: "Wave 1 does not touch AdminPages.php". Wave 1
provides the fixture and the scoped `.wce.yml`; wiring it up in a test harness
is out of scope here.

### H4 — Phase 5 deferral note

**File:** `/data/projects/wp-component-editor/.claude/specs/config-editor/project-plan.md`

Added a `**Deferred from Phase 4 review (ce-4-review): switch-field bool↔string coercion.**`
paragraph inside the `### Phase 5: JSON↔YAML Transformation` section's
**Gotchas** block. Placed immediately after the existing string-coercion
gotcha so the two related concerns sit together. The text is verbatim from
the `review-fix.md` instructions.

## Validation results

| Check       | Status | Notes                                                                                      |
|-------------|--------|--------------------------------------------------------------------------------------------|
| Type-check  | N/A    | Wave 1 touches no TypeScript files.                                                        |
| Lint        | N/A    | Wave 1 touches no TypeScript files.                                                        |
| JS tests    | N/A    | Wave 1 touches no TypeScript files.                                                        |
| Build       | N/A    | Wave 1 touches no TypeScript files.                                                        |
| PHP tests   | PASS   | `make test` — **211 tests, 562 assertions, 0 failures**. Up from 210/557 because of the new round-trip test. |

Full phpunit output captured at the tail of `make test`:

```
............................................................. 63 / 211 ( 29%)
............................................................... 126 / 211 ( 59%)
............................................................... 189 / 211 ( 89%)
......................                                          211 / 211 (100%)

Time: 00:01.065, Memory: 12.00 MB

OK (211 tests, 562 assertions)
```

Pre-existing WordPress-core `strpos`/`str_replace` null-deprecation warnings
are unchanged — not introduced by Wave 1.

## Wave 2 items encountered but not touched

None. The scope boundary held cleanly — nothing in the files touched for Wave 1
required bleeding into H1, M1, M2, M3, M4, L1–L4, lesson updates, or template
updates. The one design question that came up (how the scoped `.wce.yml`
ultimately gets activated by a browser-test harness) is documented in the
fixture README and deferred to whatever task wires up an isolated browser-test
run — not a Wave 2 scope item per the split.

## Gotchas and deviations

1. **Composer runs inside Docker.** The host does not have `composer`
   installed; the PHP workflow uses `docker-compose exec`. I used
   `docker-compose exec -T -w /var/www/html/web/app/plugins/wp-component-editor php-cli composer update --lock`
   to refresh `composer.lock`'s `content-hash` after bumping the `symfony/yaml`
   constraint. Output confirmed "Nothing to modify in lock file" — the lock
   was already at `v7.4.1`, only the content-hash needed regenerating so
   `composer install --check` would not warn.
2. **Fixture sections directory is empty but must exist.**
   `ConfigFileManager::__construct()` sets `configured = true` only if at
   least one of `sectionsDir`/`postTypesDir` resolves to a real directory
   (`is_dir()`). An empty `sections/` dir satisfies this without adding any
   fixture section YAML noise. Documented in the README.
3. **`.wce.yml` placement moved up one level.** The review-fix instructions
   specified the fixture directory as `tests/fixtures/post-types/`. The
   scoped `.wce.yml` itself lives at `tests/fixtures/` (one level up) so the
   relative `postTypes: post-types` path resolves correctly without having
   `.wce.yml` itself inside `post-types/` (where `listPostTypes()`'s glob
   would discover it as a stray `.yml` file). The fixture directory name is
   unchanged from the spec.
4. **Round-trip test uses `postTypes` scope.** The existing tests all use the
   `sections` scope; the new round-trip test uses `postTypes` because the
   fixture shape being verified is a content-type config, and writing it as
   a `postTypes` file makes the test's intent match its reference (main.yaml).
5. **No changes to the following files.** ConfigFormHandler.php, AdminPages.php,
   AdminPagesTest.php, content-type.yaml, lessons/*, templates/* — all were
   explicitly out of scope for Wave 1.

## Suggested commit message

```
[ce-4-review]: fix - Phase 4 review wave 1 - save-path hardening

Addresses Phase 4 review findings H3, H5 (merged), H2, and H4 (as Phase 5
deferral note). Second wave handling H1, M1-M4, L1-L4, lessons, and templates
will follow.

H3+H5: ConfigFileManager now uses Yaml::DUMP_COMPACT_NESTED_MAPPING with
no inline-depth cap (NO_INLINE = PHP_INT_MAX constant), preserving block
style at every nesting level and emitting compact `- key: val` sequence
items. symfony/yaml constraint bumped to ^7.3 (lock already at 7.4.1).
Round-trip test covers 6-level-deep content-type shapes.

H2: Browser-test fixtures extracted to
.claude/specs/config-editor/tests/fixtures/ with a scoped .wce.yml and a
README documenting how future browser tests should opt into the isolated
fixture. Production discovery path is untouched.

H4: Deferral paragraph added to project-plan.md Phase 5 section requiring
the JSON-YAML transformer to cast switch values at both boundaries.

PHP tests: 211/211, 562 assertions (added one test vs. Wave 0 baseline).
```

## Files touched

Created:
- `/data/projects/wp-component-editor/.claude/specs/config-editor/tests/fixtures/.wce.yml`
- `/data/projects/wp-component-editor/.claude/specs/config-editor/tests/fixtures/README.md`
- `/data/projects/wp-component-editor/.claude/specs/config-editor/tests/fixtures/post-types/main.yaml`
- `/data/projects/wp-component-editor/.claude/specs/config-editor/tests/fixtures/post-types/post.yaml`
- `/data/projects/wp-component-editor/.claude/specs/config-editor/tests/fixtures/sections/` (empty directory)
- `/data/projects/wp-component-editor/.claude/specs/config-editor/tasks/ce-4-review/handoffs/review-fix-result-1.md` (this file)

Modified:
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/includes/ConfigFileManager.php`
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/composer.json`
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/composer.lock`
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/tests/ConfigFileManagerTest.php`
- `/data/projects/wp-component-editor/.claude/specs/config-editor/project-plan.md`

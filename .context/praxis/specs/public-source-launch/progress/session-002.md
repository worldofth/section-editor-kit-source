## Session 2 - 2026-11-24T17:06:32Z

### Task: psl-1-2 - Fix Pro's sek/register_extensions registration timing (listener before priority 5) and move Pro's field-type directory behind the PHP extension registry
**Status**: passed
**Complexity**: 4hr

### What was done

Pro's `sek/register_extensions` listener registered at priority 10 through `Bootstrap::register()`, which runs after free fires the action at priority 5, rendering Pro's field types unreachable at the action's moment. The generator implemented a priority-4 listener (a static public method `Bootstrap::registerExtensionListener()`) in Pro's main file that delegates to `onRegister()`, decoupling listener attachment from service wiring. The existing priority-10 and priority-20 guards remain structurally untouched, and hierarchy comments were rewritten across three locations (Pro main file, Pro `Bootstrap` docblock, free `sek_bootstrap()` comment) to reflect the corrected 4/5/10/20 hierarchy with rationale for each step.

The registry gained two new methods for field-type directory management: `register_field_types_directory(string $absolute_path): void` (contract in `packages/sek-core/src/Contracts/ExtensionRegistry.php`) and `get_field_types_directories(): array` (implemented in `ExtensionRegistryImpl`). Directories are stored in registration order, normalized to exactly one trailing slash, and duplicates are silently ignored. Pro registers `SEK_PRO_PLUGIN_DIR . 'configs/field-types/'` during `onRegister()` at priority 10.

Free's field-type loader (`AdminPages::loadFieldTypes()`) now reads the registry's directory list via a new protected seam `getExtensionFieldTypesDirectories()` and iterates them after free's own types, overlaying by handle. Only a handle defined in both free and an extension produces the collision warning and envelope (file = extension, otherFile = free); extension-over-extension overrides are silent. The cache key incorporates the directory list. The deleted `isPremiumPluginActive()` and `getPremiumFieldTypesDirectory()` methods and their two allowlist rows were removed from `check-package.mjs`.

Five new tests were added to `BootstrapTest` (priority-4 listener attachment, register() without listener, production load order populating the registry), four new tests to `ExtensionRegistryImplTest` (empty start, registration order, duplicate with trailing-slash variants, normalization), and several new tests to `AdminPagesFieldTypeLoaderTest` (two-directory merge, missing extension directory, silent override, registry-driven seam reading with and without published registry).

### Validations

**Docker and accessibility**: Both free and premium sites started cleanly and remained reachable (exit 0, HTTP 200).

**PHP tests** (make test): Free suite 882 tests passing (the skip is pre-existing, PHPUnit exit 0); Premium suite 321 tests passing.

**Named Pro test**: Fourteen tests for BootstrapTest, testdox output confirms priority-4 listener attachment, register isolation, and production load order population.

**Named free registry test**: Nine tests for ExtensionRegistryImplTest, all four new directory tests ticked.

**Named free loader test**: Nine tests for AdminPagesFieldTypeLoaderTest covering two-directory merge, missing directory, and seam reading.

**Named AdminPagesTest**: All listed tests ticked.

**JavaScript tests** (npm run test): 1 file (scripts/check-package.test.ts, 126 tests) passed; full suite 142 files, 2457 tests.

**Release-free gate** (npm run release:free): Exit 0, every rule passed. `premium-denylist` allowlist now lists exactly three rows (admin-chrome.css:11, AdminPages.php:576, MetaBox.php:75).

**Browser verification**: Premium site correctly loads 39 field types with global-section present and searchable; free site loads 38 without global-section. Neither shows field-type load errors.

### Mutation testing

One mutant per asserted attribute (five attributes across two field types, two tables, and directory registration) plus the priority mutation:

| Mutant | Line | Failing assertion | Status |
|---|---|---|---|
| Priority 4 to 10 | section-editor-kit-pro.php:129 | First expect (global-section) | FAIL |
| auto-uuid removed | Bootstrap.php:215 | Second expect | FAIL |
| section_usage removed | Bootstrap.php:209 | Third expect | FAIL |
| global_sections removed | Bootstrap.php:210 | Fourth expect | FAIL |
| directory removed | Bootstrap.php:220 | Fifth expect | FAIL |
| global-section removed | Bootstrap.php:216 | First expect | FAIL |

Each mutant line was quoted before the run; each was restored from a pre-mutation backup and verified with `cmp`. Final state matches intended changes only.

### Lessons Applied

`wp-cross-plugin-hook-contract` — The 4/5/10/20 hierarchy deliberately replaces the old 5/10/20 assumption. All hierarchy comments were rewritten to reflect the new order, the priority-4 closure carries the same autoload-safety return as the priority-20 guard (duplication comment updated to name all three copies), and the production-order test validates the cross-plugin sequence without hand-fired actions.

`premium-suite-default-test` — Both suites (free 882 tests, premium 321 tests) ran through `make test` before and after mutants. The new BootstrapTest is confirmed by named testdox invocation with `WP_TESTS_LOAD_SEK_PRO=1` from the free plugin directory.

`one-mutant-per-asserted-attribute` — The new test asserts five attributes (global-section, auto-uuid, section_usage, global_sections, directory). Six mutants were created: one priority mutation proving only the first assertion, then one removal per attribute. Each mutant was quoted, run, and restored.

`test-failures-never-out-of-scope` — All gates (make test, vitest, release:free, plugin list, browser) finished green. The pre-existing skipped test (PHPUnit skip, not code I touched) exited 0 and was noted.

### Coordination Notes

COORDINATION-NOTE (closed: psl-1-3): [psl-1-2 → psl-1-3] AdminPages.php loader seam and remaining Premium references — The `getExtensionFieldTypesDirectories()` seam replaces two deleted methods; psl-1-3 edits `AdminPages.php` next (the `$isPremiumActive` line and its `require_once`) and must remove its two allowlist rows, updating both length assertions in `check-package.test.ts` from 3 to 1 (closed: AdminPages.php Pro-aware logic replaced with extensions filter, check-package.test.ts lengths updated from 3 to 1, two allowlist rows removed).

### Assumption Validation Log

Ran `rg -n 'Assumption Validation Log' .context/praxis/specs/public-source-launch/spec.md` → line 88. The AVL table holds eight rows (A1–A8). No row is in this task's scope; A1 (Option A keeps one React instance) is psl-1-6's validating task. All rows remain at Pending.

### Implementation audit

**Git-tracked files modified:**
- `packages/sek-core/src/Contracts/ExtensionRegistry.php` (+13 lines, new contract method)
- `site/web/app/plugins/section-editor-kit-pro/section-editor-kit-pro.php` (+61/−61 lines, priority-4 listener, hierarchy comments)
- `site/web/app/plugins/section-editor-kit-pro/includes/Bootstrap.php` (+61/−61 lines, `registerExtensionListener()`, listener removal from `register()`, directory registration, docblocks)
- `site/web/app/plugins/section-editor-kit/includes/ExtensionRegistryImpl.php` (+25 lines, `get_field_types_directories()`, directory registration and normalization)
- `site/web/app/plugins/section-editor-kit/includes/AdminPages.php` (+119/−119 lines, registry-driven loop, seam replacement, method deletions, wording updates)
- `site/web/app/plugins/section-editor-kit/section-editor-kit.php` (+19/−19 lines, hierarchy comment)
- `site/web/app/plugins/section-editor-kit-pro/tests/BootstrapTest.php` (+76/−76 lines, three new tests, five cases calling `onRegister()` directly)
- `site/web/app/plugins/section-editor-kit/tests/AdminPagesFieldTypeLoaderTest.php` (+138/−138 lines, seam override, collision test refinement, four new tests)
- `site/web/app/plugins/section-editor-kit/tests/AdminPagesTest.php` (+49/−49 lines, `setExtensionFieldTypesDirectories()`, `setPremiumActive` calls removed)
- `site/web/app/plugins/section-editor-kit/tests/ExtensionRegistryImplTest.php` (+47 lines, four new directory tests)
- `scripts/check-package.mjs` (−14 lines, two allowlist rows deleted)
- `scripts/check-package.test.ts` (+4/−4 lines, both length assertions changed to 3)

**Task handoff files:**
- Task folder handoff index updated with generator-result-1.md, evaluator-result-1.md, process reflections

**Progress registration:**
- This session file (session-002.md)
- Progress index updated with session 2 entry

**Total:** 12 source files, 1 contract file, 442 insertions, 196 deletions (net +246 lines).

### Next step

Task psl-1-3 (`Replace free's Pro detection with the editor-extensions filter and a CMS-context extensions record`) is now ready. It depends on this task's new seam and registry methods, inherits the allow-list rows for the remaining Premium references in free, and owns the deletion of those rows in `check-package.{mjs,test.ts}`.

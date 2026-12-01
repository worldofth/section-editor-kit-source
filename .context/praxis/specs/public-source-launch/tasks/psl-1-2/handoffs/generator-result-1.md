# psl-1-2 generator result (iteration 1)

## What was implemented

Pro's `sek/register_extensions` listener never ran in production: free fires the action at `plugins_loaded` priority 5, and Pro attached its listener inside `Bootstrap::register()`, which runs at priority 10. `BootstrapTest` hid this by firing the action by hand. The fix and the directory move:

1. **Priority-4 listener.** A new `plugins_loaded` closure at priority 4 in Pro's main file calls `\SEKPro\Bootstrap::registerExtensionListener()`. `Bootstrap::register()` no longer adds the listener and keeps everything else at priority 10. The two existing guards are structurally untouched. The new closure carries a third copy of the autoload-safety early return, and the "duplicate-by-design" comment now says "THREE times" and names the priority-4 closure as an autoload-safety copy.
2. **Hierarchy comments rewritten** in three places (Pro main file top block, beside the priority-20 guard, and free's `sek_bootstrap()` comment, plus the `Bootstrap` class docblock): 4 consumer registers its listener; 5 owner instantiates and fires; 10 consumer wires its services; 20 version-compat guard.
3. **Registry method for field-type directories.** `ExtensionRegistry::register_field_types_directory(string $absolute_path): void` (contract), implemented in `ExtensionRegistryImpl` with `get_field_types_directories(): array`. Registration order is kept, a duplicate path is ignored, and the path is normalised to exactly one trailing slash (so `.../field-types`, `.../field-types/` and `.../field-types///` are the same entry). Pro's `onRegister()` registers `SEK_PRO_PLUGIN_DIR . 'configs/field-types/'` (constant confirmed in Pro's main file, `plugin_dir_path(__FILE__)`, trailing slash).
4. **Free's loader reads the registry.** `AdminPages::loadFieldTypes()` scans free first, then each extension directory in registration order, overlaying by handle. A handle that free also defines keeps the `emitCollisionWarning($handle)` call and the `collision` envelope (`file` = extension file, `otherFile` = free file); scan errors still accumulate in `fieldTypeLoadErrors`. The cache key is `$freeDir . '|' . implode('|', $extensionDirs)`. `isPremiumPluginActive()`, `getPremiumFieldTypesDirectory()` and the `is_plugin_active` require inside `loadFieldTypes()` are deleted (the `require_once` at the `data-cms` block, line ~575, is a different site that psl-1-3 owns and is untouched).
5. **Release checker.** The two `TIER_B_ALLOWLIST` rows for the deleted lines are removed; both length assertions in `scripts/check-package.test.ts` are now 3. `const [first] = TIER_B_ALLOWLIST` now names the `MetaBox.php` row, still a usable entry (the "different line of an allowlisted file" test passes).

### Decisions recorded

- **Priority-4 entry-point shape:** a public static method `Bootstrap::registerExtensionListener()` that does `add_action('sek/register_extensions', [new self(), 'onRegister'], 10, 1)`. `Bootstrap` has no constructor, so `new self()` has no side effects; `register()` stays the instance method that builds `AssetLoader`, repositories and so on at priority 10.
- **Extension-over-extension override:** silent, last registered directory wins (mirrors the registry's own "last writer wins" handle maps). Only a handle that free defines produces the warning and the envelope; the check compares against the free results, not against earlier extension results. Pinned by a test.
- **Missing registry:** the seam returns `[]` when `$GLOBALS['sek_extension_registry']` is unset, so a request before `plugins_loaded:5` scans free only. It checks the global rather than calling `sek_extension_registry()` unconditionally, because that accessor returns a fresh empty registry (the same result, but this keeps the intent explicit).
- **Rewording:** `loadFieldTypes()` docblock, the `emitCollisionWarning()` docblock and its message ("[SEK] Premium field-type ..." became "[SEK] Extension field-type ..."; no test pinned the old text, checked with `rg 'Premium field-type'` over the tests). The two test subclasses' docblocks were reworded too.

## Final seam names (for psl-1-3, which edits `AdminPages.php` next)

- `AdminPages` seam: `protected function getExtensionFieldTypesDirectories(): array` (list of absolute directory strings with trailing slash; reads `sek_extension_registry()->get_field_types_directories()` when the registry is published, else `[]`).
- Registry public methods: `register_field_type`, `register_table`, `register_field_types_directory` (contract + impl); `get_field_types`, `get_tables`, `get_field_types_directories` (impl only).
- Pro: `Bootstrap::registerExtensionListener()` (static, priority 4), `Bootstrap::register()` (priority 10), `Bootstrap::onRegister(ExtensionRegistry)`.
- Remaining Pro references in free `AdminPages.php`: only the `$isPremiumActive = is_plugin_active(...)` line (~576) with its `require_once ... plugin.php` just above it. The allowlist row for that line stays for psl-1-3.

## Files changed

- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/section-editor-kit-pro.php` — priority-4 closure, rewritten hierarchy and duplicate-guard comments.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/includes/Bootstrap.php` — `registerExtensionListener()`, listener line removed from `register()`, directory registration in `onRegister()`, docblocks.
- `/data/projects/wp-component-editor/packages/sek-core/src/Contracts/ExtensionRegistry.php` — `register_field_types_directory()`.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/ExtensionRegistryImpl.php` — implementation plus `get_field_types_directories()`.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/AdminPages.php` — registry-driven loop, new seam, two methods deleted, wording.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/section-editor-kit.php` — hierarchy comment in `sek_bootstrap()`.
- `/data/projects/wp-component-editor/scripts/check-package.mjs` and `scripts/check-package.test.ts` — two rows removed, two assertions to 3.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/tests/BootstrapTest.php` — three new tests (`test_registerExtensionListener_attaches_onRegister`, `test_register_does_not_attach_the_registration_listener`, `test_production_load_order_populates_the_published_registry`); the five `register(); do_action(...)` cases now call `onRegister($registry)` directly; one comment updated.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/ExtensionRegistryImplTest.php` — four tests (empty start, order, duplicate ignored incl. slash variants, trailing-slash normalisation).
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/AdminPagesFieldTypeLoaderTest.php` — subclass now overrides the new seam (`setExtensionDirsForTest(array)`); collision test pins both file paths; new tests for two extension directories (order, silent extension-over-extension), a missing extension directory, and the default seam reading `$GLOBALS['sek_extension_registry']` (with and without a published registry).
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/AdminPagesTest.php` — `CrossPluginTestableAdminPages` now has `setExtensionFieldTypesDirectories(array)`; the `setPremiumActive` calls removed.

## Gates

1. `make up SITE=free` exit 0; `make up SITE=premium` exit 0; `make isAccessible SITE=free` exit 0 (HTTP 200); `make isAccessible SITE=premium` exit 0 (HTTP 200).
2. `make test` exit 0. Free suite: `OK, but incomplete, skipped, or risky tests! Tests: 882, Assertions: 8312, Skipped: 1` (the skip is pre-existing and not in code I touched; PHPUnit exit 0). Premium suite: `OK (321 tests, 1690 assertions)`.
3. Named-test confirmation, `docker exec -e WP_TESTS_LOAD_SEK_PRO=1 sek_premium_php_cli bash -c "cd .../section-editor-kit && vendor/bin/phpunit --bootstrap tests/bootstrap.php --testdox ../section-editor-kit-pro/tests/BootstrapTest.php"`: exit 0, `OK (15 tests, 40 assertions)`; testdox lists "Production load order populates the published registry", "RegisterExtensionListener attaches onRegister" and "Register does not attach the registration listener" with a tick each. (Re-run after the mutants: same result.)
4. `npm run test -- scripts/check-package.test.ts` exit 0: 1 file, 126 tests passed.
5. `npm run release:free` exit 0: every rule PASS (`premium-denylist`, `source-parity`, `freshness`, ...); `php -l` 32/32 clean; classmap check 32 symbols; `release-input git status unchanged by packaging`. The allowlist printout lists exactly three `premium-denylist` rows (admin-chrome.css comment, AdminPages `$isPremiumActive`, MetaBox `$isPremiumActive`), which proves the two removed rows were dead against the real source.
6. `wp plugin list` (premium site, via `docker compose -f docker/premium-site/docker-compose.yml exec -T -w /var/www/html php-cli`) before: `section-editor-kit active 1.0.0`, `section-editor-kit-pro active 1.0.0`. Requests (`curl -sk`): front page 200, `/wp-admin/` 302, `/wp/wp-login.php` 200 (a first run without `-k` returned 000 from this sandbox; `/wp-login.php` is 404 on Bedrock and is not the login path). After: both plugins `active 1.0.0`.

## Mutant record

Test under mutation: `BootstrapTest::test_production_load_order_populates_the_published_registry`, run with the `--filter` form of the gate-3 invocation. Each mutated line was quoted before the run; each restore was proved with `cmp` against a pre-mutation backup (`/tmp/claude-1000/psl/*.bak`), and the final file state was re-verified green.

| Mutant | Mutated line | Failing assertion | Result |
|---|---|---|---|
| Priority back to 10 (Edit tool; reverted with Edit tool, `cmp` identical) | `}, 10);` closing the closure that calls `\SEKPro\Bootstrap::registerExtensionListener();` (line 129) | `Pro field type global-section must be registered by the production load order` (first assertion; the registry is empty, so this mutant proves only the first expect) | 1 failure, 1 assertion |
| auto-uuid removed | line 215 `// MUTATED` replacing the `register_field_type(... 'auto-uuid' ...)` call | `Pro field type auto-uuid must be registered ...` | failure at assertion 2 |
| section_usage removed | line 209 `// MUTATED` replacing `register_table(new UsageTableContract())` | `Pro table section_usage must be registered ...` | failure at assertion 3 |
| global_sections removed | line 210 `// MUTATED` replacing `register_table(new GlobalSectionsTableContract())` | `Pro table global_sections must be registered ...` | failure at assertion 4 |
| directory removed | line 220 `// MUTATED` replacing `register_field_types_directory(SEK_PRO_PLUGIN_DIR . 'configs/field-types/')` | `Pro's field-types directory must be registered ...` | failure at assertion 5 |
| global-section removed | line 216 `// MUTATED` replacing `register_field_type(... 'global-section' ...)` | `Pro field type global-section must be registered ...` | failure at assertion 1 |

The first perl attempt used inline-quoted patterns and edited nothing (perl syntax errors; the test stayed green), so those results were discarded; the rerun passes the old and new text through environment variables and quotes the mutated line first. Restored diff: `Bootstrap.php` and the Pro main file are byte-identical to their pre-mutation backups; `git diff --stat` shows only the intended 12 files.

## Deviations

None.

## Coordination notes

- psl-1-3 edits `AdminPages.php` next (the `$isPremiumActive` line and its `require_once`) and `MetaBox.php`. The shared surface with this task is the loader area: it can rely on the seam `getExtensionFieldTypesDirectories()` above. Two allowlist rows for those lines remain in `scripts/check-package.mjs` (line values `$isPremiumActive = is_plugin_active(...)`), as this task's prompt prescribes; psl-1-3 removes them with the code and must update the two length assertions in `check-package.test.ts` from 3 to 1.
- The Phase 1 review amends lesson `wp-cross-plugin-hook-contract` (its 5/10/20 hierarchy and "consumer hooks the action at default priority 10" text are now wrong; the code and comments say 4/5/10/20 and the listener at 4). I did not edit the lesson, per the prompt.
- Out-of-scope observation (not changed): lesson text says the guard's duplicated predicate appears twice; the code now has three copies by design.

## Lessons applied

- `wp-cross-plugin-hook-contract`: changed the hierarchy deliberately (4/5/10/20) and rewrote every comment that carried the old hierarchy (Pro main file, priority-20 guard comment, free `sek_bootstrap()`, `Bootstrap` docblock); kept both existing version guards untouched and added the third autoload-safety copy with the duplication comment updated to name it; the proving test is the lesson's recommended "cross-plugin integration test" in its production-order form (no hand-fired action).
- `premium-suite-default-test`: ran `make test` (both suites, premium 321 tests) and confirmed the new Pro test by `--testdox` from the free plugin dir with `WP_TESTS_LOAD_SEK_PRO=1`, one file per invocation.
- `one-mutant-per-asserted-attribute`: the new test asserts five attributes (field types x2, tables x2, directory); the mutant table has one mutant per attribute plus the priority mutant, each quoted before the run, each naming its failing assertion; the priority mutant's single failing expect is recorded as proving only the first expect (facet b), which is why the removal mutants exist.
- `test-failures-never-out-of-scope`: every gate ran and finished green (make test, vitest, release:free, plugin list); the one skipped test is a PHPUnit "skipped" in untouched code with exit 0, noted not hidden.
- `refactors-replace` (named in the prompt): deleted `isPremiumPluginActive()`, `getPremiumFieldTypesDirectory()` and the two dead allowlist rows instead of keeping delegates; updated both test subclasses to the new seam.

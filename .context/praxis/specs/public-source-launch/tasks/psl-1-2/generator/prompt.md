# Generator: psl-1-2 — Fix Pro's registration timing and move Pro's field-type directory behind the PHP registry

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are a generator implementing a cross-plugin PHP contract change. This adapts `.context/praxis/templates/generator/general.md` (PHP across two plugins and the shared `packages/sek-core` contract, plus one release-checker list edit; no React).

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Spec path: `.context/praxis/specs/public-source-launch`. Shorthands: `FREE` = `site/web/app/plugins/section-editor-kit`, `PRO` = `site/web/app/plugins/section-editor-kit-pro`.

## Why this task exists

Spec requirement (Source split): "Free PHP learns about extensions only through the PHP registry and the editor-data filter; it reads no Pro constant or Pro path." Today free's `AdminPages` hard-codes Pro's field-types path and detects Pro with `is_plugin_active`. The registry that should carry this already exists, but Pro's listener never runs in production:

- Free creates the registry and fires `sek/register_extensions` in a `plugins_loaded` closure at **priority 5**, inside `sek_bootstrap()` in `FREE/section-editor-kit.php` (`do_action('sek/register_extensions', $registry)`, then `$GLOBALS['sek_extension_registry'] = $registry`).
- Pro adds its listener inside `Bootstrap::register()` (`add_action('sek/register_extensions', [$this, 'onRegister'], 10, 1)`), and `register()` is called from Pro's main file in a `plugins_loaded` closure at **priority 10**, after the action has already fired.
- `PRO/tests/BootstrapTest.php` passes only because it calls `register()` and then fires `do_action('sek/register_extensions', …)` by hand. Because `get_field_types()` and `get_tables()` have no production caller, nothing visibly broke.

The priority comment beside Pro's priority-20 guard ("Priority 10 — premium hooks sek/register_extensions") documents the bug as the contract. Lesson `wp-cross-plugin-hook-contract` repeats the same hierarchy; the Phase 1 review amends the lesson, you fix the code and the comments.

There are no completed predecessors that touched these files (psl-1-1 changes only React components). Read the current state of every file below before changing it; line numbers in this prompt are advisory, locate by identifier.

## Read first (runtime-read list)

- `PRO/section-editor-kit-pro.php`: the "duplicate-by-design" comment block, the priority-10 closure (`new \SEKPro\Bootstrap(); $bootstrap->register();`) and its autoload-safety early return (`!defined('SEK_VERSION') || version_compare(SEK_VERSION, SEK_PRO_REQUIRES_SEK_VERSION, '<')`), and the priority-20 guard with its "Priority hierarchy on plugins_loaded" comment.
- `PRO/includes/Bootstrap.php`: `register()` (first line adds the listener) and `onRegister(ExtensionRegistry $registry)` (registers two tables and the `auto-uuid` and `global-section` field types). Check whether `Bootstrap` has a constructor with side effects before choosing how the early listener gets an instance.
- `PRO/tests/BootstrapTest.php`: every case that calls `register()` then fires the action by hand.
- `packages/sek-core/src/Contracts/ExtensionRegistry.php`: `register_field_type`, `register_table`. Free's `vendor/section-editor-kit/sek-core` is a symlink to this package, so an interface edit is live in free at once; `ExtensionRegistryImpl` is the only implementer (`rg -ln 'implements ExtensionRegistry' site packages -g '!**/vendor/**'`).
- `FREE/includes/ExtensionRegistryImpl.php` and `FREE/tests/ExtensionRegistryImplTest.php`.
- `FREE/includes/AdminPages.php`: `loadFieldTypes()` (the cache key `$freeDir . '|' . ($premiumActive ? $premiumDir : '')`, the free scan, the premium scan, the merge with `emitCollisionWarning` and the `collision` error envelope), `isPremiumPluginActive()`, `emitCollisionWarning()`, `getFieldTypesDirectory()`, `getPremiumFieldTypesDirectory()`.
- `FREE/tests/AdminPagesTest.php` (`CrossPluginTestableAdminPages`, which overrides `isPremiumPluginActive()` and `getPremiumFieldTypesDirectory()`) and `FREE/tests/AdminPagesFieldTypeLoaderTest.php` (its own subclass overriding the same two).
- `scripts/check-package.mjs` `TIER_B_ALLOWLIST` and `scripts/check-package.test.ts` (`describe('allowlist')`: `expect(TIER_B_ALLOWLIST).toHaveLength(5)` around `:424` and `expect(allowlisted).toHaveLength(5)` around `:442`; `const [first] = TIER_B_ALLOWLIST` around `:421`). The test checks each entry's `count` and `reason` and builds a synthetic tree from the entries; it never reads the real plugin. `npm run release:free` is what proves the shortened list against the real source.
- `.context/praxis/lessons/wp-cross-plugin-hook-contract.md`.

## What to build

### 1. Pro registers its listener before priority 5

- In `PRO/section-editor-kit-pro.php`, add a `plugins_loaded` closure at **priority 4** with the same autoload-safety early return as the priority-10 closure, which adds `sek/register_extensions` → Pro's `onRegister`. Choose the shape that needs no side-effecting construction at priority 4 (a static entry point on `Bootstrap`, or a small dedicated method); record the choice.
- Remove the `add_action('sek/register_extensions', …)` line from `Bootstrap::register()`. `register()` keeps everything else at priority 10.
- Keep both version guards structurally untouched: the priority-10 early return and the priority-20 user-visible deactivation stay duplicated by design (lesson `wp-cross-plugin-hook-contract`). The new priority-4 closure carries a third copy of the same early return for the same autoload-safety reason; say so in its comment.
- Rewrite the priority-hierarchy comment (beside the priority-20 guard, and the free-side comment in `sek_bootstrap()` that says premium hooks "at the default priority 10") to: 4, consumer registers its listener; 5, owner instantiates and fires; 10, consumer wires its services; 20, version-compat guard.

### 2. A field-types-directory registry method

- `packages/sek-core/src/Contracts/ExtensionRegistry.php`: add `register_field_types_directory(string $absolute_path): void` beside the two existing methods, with a docblock in the same style.
- `FREE/includes/ExtensionRegistryImpl.php`: implement it, plus `get_field_types_directories(): array` (registration order kept; a duplicate path is ignored; normalise the trailing slash so the loader can append `<handle>.yaml`).
- `PRO/includes/Bootstrap.php` `onRegister()`: also register `SEK_PRO_PLUGIN_DIR . 'configs/field-types/'` (confirm the constant's name and trailing slash in Pro's main file).

### 3. Free's loader reads the registry

- `FREE/includes/AdminPages.php` `loadFieldTypes()`: replace the `isPremiumPluginActive()` / `getPremiumFieldTypesDirectory()` path with a loop over the registered extension directories. Keep the current semantics exactly: the free scan first; each extension directory's results overlay free results by handle, with `emitCollisionWarning($handle)` and the `collision` error envelope (`file` = the extension file, `otherFile` = the free file) on a handle that free also defines; scan errors accumulated into `fieldTypeLoadErrors`. A later extension directory overriding an earlier one is not a free/extension collision; decide whether it warns, and record the decision. The cache key becomes the free directory plus the joined extension directory list.
- The registry is reached through `sek_extension_registry()` (published after priority 5). Give `AdminPages` **one** protected seam for it (for example `getExtensionRegistry()` returning `sek_extension_registry()`, or the directory list itself), so tests can inject an `ExtensionRegistryImpl` with test directories. Handle a missing registry (a request before `plugins_loaded` priority 5) by scanning free only.
- Delete `isPremiumPluginActive()` and `getPremiumFieldTypesDirectory()`, and the now-unused `is_plugin_active` require in `loadFieldTypes()` if nothing else in the method needs it. The refactor template's "retain an overridden method as a delegate" advisory does not apply here: the plan authorises deleting both and updating the two test subclasses (lesson `refactors-replace`).
- Make the touched wording extension-neutral where it now describes a generic loop (docblocks of the methods you change; the `emitCollisionWarning` message may say "Extension field-type" instead of "Premium field-type" if no test pins the old text, otherwise update the test with it). Record what you reworded.

### 4. Tests

- **Pro, production order without a hand-fired action** (new test in `PRO/tests/`, or a rewritten `BootstrapTest` case): after the PHPUnit bootstrap has loaded both plugins (`muplugins_loaded` in `FREE/tests/bootstrap.php`, Pro gated by `WP_TESTS_LOAD_SEK_PRO=1`) and WordPress has run `plugins_loaded`, `sek_extension_registry()->get_field_types()` contains `global-section` and `auto-uuid`, `get_tables()` contains `section_usage` and `global_sections`, and `get_field_types_directories()` contains Pro's directory. Do not call `do_action('sek/register_extensions', …)` in this test.
- **The mutant** (lesson `one-mutant-per-asserted-attribute`): move the listener back to priority 10 in a scratch way (edit, run the new test, see it fail, revert with the Edit tool, re-run green) and record the failing assertion and the restored diff in the handoff. One mutant per asserted attribute you consider load-bearing (field types, tables, directory); at minimum the priority mutant.
- **Rewrite** the `BootstrapTest` cases that relied on `register()` adding the listener, so they exercise `onRegister` directly or the new early entry point.
- **Free**: `ExtensionRegistryImplTest` covers the new method (order, duplicate ignored, trailing slash). The loader tests cover two extension directories, a free/extension collision (warning plus envelope), and a missing directory. Replace both test subclasses' Pro overrides with the new seam.

### 5. The release checker's allowlist

Remove the two `TIER_B_ALLOWLIST` entries in `scripts/check-package.mjs` whose `line` is `return is_plugin_active('section-editor-kit-pro/section-editor-kit-pro.php');` and `return WP_PLUGIN_DIR . '/section-editor-kit-pro/configs/field-types/';`. They would be dead rows (each entry matches path, token and the full trimmed line). The two `$isPremiumActive = is_plugin_active(...)` rows (MetaBox and AdminPages) stay until psl-1-3; the `assets/admin-chrome.css` comment row stays. Update both length assertions in `scripts/check-package.test.ts` (`:424` and `:442`) to 3, and check `const [first] = TIER_B_ALLOWLIST` still names a usable entry.

## Gates you run yourself

This task edits a release gate's list and a cross-plugin version-guarded file, so `generator/general.md`'s "self-run gates" exception applies. Run, sequentially, recording each command with its exit code and counts in a `## Gates` section of the handoff:

1. `make up SITE=free && make up SITE=premium`, then `make isAccessible SITE=free` and `make isAccessible SITE=premium`.
2. `make test` (both suites; the premium suite runs because `PRO/tests` exists). Read the summary near the end of the log.
3. The named-test confirmation for the new Pro test, using the premium invocation shape from `.context/praxis/templates/evaluator/prompt.md` § "PHPUnit Dot-Progress vs Named-Test Verification" (run from the free plugin dir in the premium php-cli container with `--bootstrap tests/bootstrap.php --testdox ../section-editor-kit-pro/tests/<File>.php` and `WP_TESTS_LOAD_SEK_PRO=1`; one file per invocation).
4. `npm run test -- scripts/check-package.test.ts`.
5. `npm run release:free` (it rebuilds the free `dist/`; never run it alongside another packaging command).
6. `docker compose -f docker/premium-site/docker-compose.yml exec -T -w /var/www/html php-cli wp plugin list --fields=name,status,version`, one admin request to the premium site, then the list again: both plugins stay active (the priority-20 guard persists a deactivation in the dev database).

## Boundaries

- No change to the version guards' predicates, to `SEK_PRO_REQUIRES_SEK_VERSION`, or to free's `MetaBox` / `renderEditorPage` data-cms (psl-1-3 owns those).
- No TypeScript change. No `git add`, no commit, no sub-agents.

## Lessons to apply

The task's `lessons` array is `[wp-cross-plugin-hook-contract, premium-suite-default-test, one-mutant-per-asserted-attribute, test-failures-never-out-of-scope]`. Read each detail file. In short: the hierarchy and the duplicated guards are a contract you change deliberately and comment; the premium suite runs by default in `make test` and new premium tests are confirmed by `--testdox`; the production-order test is proved by a mutant that fails it; every gate is green before you hand off.

## Output

Write `handoffs/generator-result-<n>.md` per `.context/praxis/templates/handoff/generator-result.md`: what changed and why; files changed; the priority-4 entry-point shape you chose; the `## Gates` section; the mutant record (mutated line quoted, failing assertion, restored); a Deviations section per `handoff/generator-result.md` § Deviations (each entry with `pre_approved` and `budget_counted`); Lessons applied with each lesson id verbatim and the concrete edit or check that applied it. State the final `AdminPages` seam's name and the registry's public method names: psl-1-3 edits the same `AdminPages.php` next and reads your handoff.

Write a process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`.

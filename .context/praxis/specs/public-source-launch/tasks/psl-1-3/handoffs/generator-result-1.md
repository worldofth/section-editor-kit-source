# psl-1-3 generator result (iteration 1)

## What was implemented

Free no longer detects Pro. Both free producers (`MetaBox::render()` and `AdminPages::renderEditorPage()`) call `apply_filters('sek/editor_extensions', [], $context)` and write `'extensions' => (object) (is_array($extensions) ? $extensions : [])` into `data-cms`. `isPremiumActive`, `globalSectionsEnabled`, `featureFlagsUrl`, both `is_plugin_active` calls, their `plugin.php` requires and both `SEK_PRO_PLUGIN_URL` ternaries are gone. The `postId: 0` comment in `renderEditorPage` no longer says `postId` hides a tab.

Pro answers the filter in its priority-10 wiring (`Bootstrap::register()`), through a new `SEKPro\EditorExtensions::filter()`, returning `['globalSections' => ['enabled' => <global.yaml present and valid>, 'editContext' => <screen === 'config-editor'>]]` merged into earlier callbacks' values. Pro's own global-section edit page (not a free producer) writes `EditorExtensions::record($this->globalConfig !== null, true)` directly into its `$cmsData` and drops the three old keys.

`getGlobalContentTypeConfig()` and the private `validateNoGlobalSectionTypes()` are deleted from free's `ConfigLoader`. The behaviour lives in a new Pro class `SEKPro\GlobalConfig::load(ConfigLoader): ?array` (null when `global.yaml` is absent, `RuntimeException` when invalid) built only on free's public API (`getPostTypeConfig('global')`, then `getConfigForPostType('global')`), with its own copy of the globals-of-globals walk and message. `Bootstrap::register()` calls it.

TypeScript: `CmsData` and `CmsContextValue` lose the old fields and gain `extensions: Record<string, unknown>`. `WordPressProvider` passes `cmsData.extensions ?? EMPTY_EXTENSIONS` (a module-level constant, memoised, and the `useMemo` dependency list now lists `extensions` instead of the two old fields). `TestCmsProvider` takes an `extensions` prop defaulting to `{}`. A typed narrow helper reads `extensions.globalSections`. `ComponentSelectorModal` reads the helper: the tab trigger shows when the compile flag is on, `!editContext` and mode is not multi-select (psl-1-1's multi-select condition kept); the content renders `GlobalSectionsTab` when `enabled`, else the existing `GreyedOutTab`. `GlobalSectionsTab` itself needs no behaviour change (the modal gates it), so only its docblock was updated. Per P1, `FeatureFlagsProvider`, `FeatureFlagsContext.tsx`, its test, `src/lib/featureFlags.ts` (the context was its only consumer) and the `featureFlagsUrl` prop chain in `App.tsx` are deleted. `vite-plugins/feature-flags.ts` and `scripts/package-free.mjs` are untouched (psl-1-5).

Release checker: the two `$isPremiumActive = is_plugin_active(...)` rows are removed from `TIER_B_ALLOWLIST`; both length assertions in `check-package.test.ts` are 1. The `const [first] = TIER_B_ALLOWLIST` tests still make sense with `first` as the `assets/admin-chrome.css` row: they write `<?php`-prefixed text to that path and the denylist scan is text-based, so all 126 tests pass unchanged apart from the two lengths.

### Helper

- Path: `/data/projects/wp-component-editor/src/lib/globalSectionsExtension.ts`
- Export: `readGlobalSectionsExtension(extensions): GlobalSectionsExtension` (type `GlobalSectionsExtension = { enabled: boolean; editContext: boolean }`), defaulting to `{ enabled: false, editContext: false }` for absent or malformed input, with strict `=== true` checks (no truthy coercion). psl-1-5 moves it to Pro. Its test is `src/lib/globalSectionsExtension.test.ts`.

### Decisions

- `editContext` is computed from the filter context `screen === 'config-editor'`; `post_id` is passed to callbacks but Pro does not use it.
- Pro helper class names: `SEKPro\GlobalConfig` (load) and `SEKPro\EditorExtensions` (record, filter). PSR-4, no classmap change needed.
- `WordPressProvider`: the plan said `cmsData.extensions ?? {}`; I used a module-level `EMPTY_EXTENSIONS` constant instead of an inline `{}` so the fallback has a stable identity and the memo is not defeated when the key is absent. Same behaviour, so not a deviation.
- Local variable in `ComponentSelectorModal` renamed `globalSectionsLive` (and Pro's PHP locals to `$enabled`) so the completeness sweep for the removed key name stays clean.
- `ClipboardTab.tsx` docblock named `FeatureFlagsContext` as the pattern origin; reworded to cite `pa-3-5` since the file is deleted.

## Global-handling disposition table

Enumerated with the prompt's `rg` (hits in free `includes/`, Pro `includes/`, `packages/`, plus test files by count: Pro `RestControllerTest` 13, `SanitizationWiringTest` 1, `AdminPagesTest` 11, `BootstrapTest` 21, `DocsHelpTabsTest` 2; free `ConfigLoaderTest` 61).

| Site | Disposition | Reason |
|---|---|---|
| free `ConfigLoader::getGlobalContentTypeConfig()` | move: Pro (`GlobalConfig::load`) | Pro-only behaviour; deleted from free |
| free `ConfigLoader::validateNoGlobalSectionTypes()` (private) | move: Pro (copy in `GlobalConfig`, same message) | Only caller was the moved method; deleted from free |
| free `ConfigLoader::getPostTypeConfig()` | keep: generic | Public raw accessor Pro's helper uses; docblock no longer names the deleted getter |
| free `ConfigLoader::getConfigForPostType()` | keep: generic | Assembles `global` since its raw config exists (no `main` fallback); pinned by the kept free test |
| free `ConfigLoader::getPostTypeHandles()` `'global'` exclusion | keep: generic reserved-handle | `global.yaml` is a virtual content type stem that names no real WP post type; the exclusion is generic config-catalogue behaviour, its free tests stay, and moving it would force Pro to re-filter a list free already owns. Comments reworded to not name the feature. |
| free `MetaBox`, free `AdminPages::renderEditorPage` global computations | delete | Replaced by the filter |
| free `DocsLinks.php` `globalSections` / `globalSectionsAuthoring` keys | keep (out of scope) | Docs-link data Pro's `DocsHelpTabs` reads; listed per the prompt |
| Pro `Bootstrap`, `RestController`, `AdminPages`, `DocsHelpTabs`, `Strings` (`'global.yaml'` text, `'global'` SQL kind, allowed-list validation) | keep: Pro | Pro-owned; `getGlobalContentTypeConfig` mentions in docblocks/comments reworded to `GlobalConfig::load()` |
| Pro tests naming `getGlobalContentTypeConfig` (`BootstrapTest`, `AdminPagesTest`, `SanitizationWiringTest`) | keep: Pro, reworded | Calls now `GlobalConfig::load($configLoader)` |
| free `ConfigLoaderTest` 12 tests for the moved method | move: Pro (`GlobalConfigTest`) | Moved verbatim against the Pro helper |
| free `ConfigLoaderTest::test_default_loader_resolves_svg_path_in_every_getter` global assertion | move: Pro (`GlobalConfigTest::test_load_resolves_svg_path_in_the_assembled_tree`) | In free the assertion now reads `getConfigForPostType('global')` (generic, resolves svgPath) so the free test still covers the global fixture |
| free tests `test_regular_post_type_with_global_section_field_does_not_throw`, `test_get_config_for_post_type_global_does_not_invoke_global_validator` | keep: free, comments reworded | The second pins why Pro's helper carries its own validator |
| free `ConfigLoaderTest::writeGlobalYaml` helper | delete | Was unused (no caller) once the moved tests were removed; found dead, not introduced |

## Files changed

Absolute paths under `/data/projects/wp-component-editor/`.

Free PHP:
- `site/web/app/plugins/section-editor-kit/includes/MetaBox.php` (tracked) — filter call, `extensions` key, old block removed.
- `site/web/app/plugins/section-editor-kit/includes/AdminPages.php` (tracked) — same for the config editor; comment rewritten.
- `site/web/app/plugins/section-editor-kit/includes/ConfigLoader.php` (tracked) — two methods deleted, comments reworded.

Pro PHP:
- `site/web/app/plugins/section-editor-kit-pro/includes/GlobalConfig.php` (new)
- `site/web/app/plugins/section-editor-kit-pro/includes/EditorExtensions.php` (new)
- `site/web/app/plugins/section-editor-kit-pro/includes/Bootstrap.php` (tracked) — `GlobalConfig::load`, filter registration, docblock.
- `site/web/app/plugins/section-editor-kit-pro/includes/AdminPages.php` (tracked) — own `extensions`, three keys and `plugin.php` require dropped, docblock.
- `site/web/app/plugins/section-editor-kit-pro/includes/DocsHelpTabs.php`, `RestController.php` (tracked) — comment rewording only.

PHP tests:
- `.../section-editor-kit/tests/MetaBoxTest.php` — the two old-key tests replaced by three (empty `{}` and no old keys; callback value and context arrive; non-array degrades to `{}`).
- `.../section-editor-kit/tests/AdminPagesTest.php` — key list now `extensions`; old keys asserted absent; `{}` serialisation; new callback-arrives test with context `['screen' => 'config-editor', 'post_id' => 0]`.
- `.../section-editor-kit/tests/ConfigLoaderTest.php` — 12 tests and the dead helper removed; comments reworded; svg assertion re-pointed.
- `.../section-editor-kit-pro/tests/GlobalConfigTest.php` (new, 13 tests), `EditorExtensionsTest.php` (new, 8 tests)
- `.../section-editor-kit-pro/tests/BootstrapTest.php`, `AdminPagesTest.php`, `SanitizationWiringTest.php` — calls and comments moved to `GlobalConfig::load`.

TypeScript:
- `src/contexts/CmsContext.tsx`, `src/contexts/WordPressProvider.tsx`, `src/test/TestCmsProvider.tsx`, `src/components/ComponentSelectorModal.tsx`, `src/components/GlobalSectionsTab.tsx` (docblock), `src/components/GreyedOutTab.tsx` (docblock), `src/components/ClipboardTab.tsx` (docblock), `src/App.tsx` (provider removed)
- `src/lib/globalSectionsExtension.ts` (new), `src/lib/globalSectionsExtension.test.ts` (new)
- Tests updated: `src/contexts/CmsContext.test.tsx`, `src/contexts/WordPressProvider.test.tsx`, `src/components/ComponentSelectorModal.test.tsx`, `src/components/GlobalSectionsTab.test.tsx`, `src/components/fields/GlobalSectionField.test.tsx`, `src/hooks/useGlobalSectionOrphanReconciliation.test.tsx`
- Deleted with `git rm` (tracked, staged by it): `src/contexts/FeatureFlagsContext.tsx`, `src/contexts/FeatureFlagsContext.test.tsx`, `src/lib/featureFlags.ts`

Release checker:
- `scripts/check-package.mjs` — two rows removed (one left).
- `scripts/check-package.test.ts` — two length assertions 3 to 1.

No other `git add`, no commit. `dist/` output is gitignored and was rebuilt, not committed.

## Key table (cross-source schema parity)

Producer sources: free MetaBox (MB), free AdminPages config editor (AP), Pro global edit page (PE), Pro filter callback (PF). Consumer sources: `CmsData` (CD), TS helper (TS), `TestCmsProvider` (TP).

| Key | MB | AP | PE | PF | CD | TS | TP |
|---|---|---|---|---|---|---|---|
| `extensions` | `(object)` of filter answer; `{}` when empty or non-array | same | `(object) EditorExtensions::record(...)` | n/a (is the filter value being built) | `Record<string, unknown>` (required) | param `Record<string, unknown> \| null \| undefined` | prop `extensions?: Record<string, unknown>`, default `{}` |
| `extensions.globalSections` | absent (free names no extension) | absent | object | object, merged over earlier values | opaque (`unknown`) | read, must be a non-array object else defaults | caller-supplied |
| `globalSections.enabled` | absent | absent | bool `globalConfig !== null` | bool `globalConfig !== null` | opaque | bool, only `=== true` counts | caller-supplied |
| `globalSections.editContext` | absent | absent | `true` | `true` iff `screen === 'config-editor'`, else `false` | opaque | bool, only `=== true` counts | caller-supplied |
| `isPremiumActive` | absent | absent | absent | absent | absent | absent | absent (CmsContextValue also absent) |
| `globalSectionsEnabled` | absent | absent | absent | absent | absent | absent | absent |
| `featureFlagsUrl` | absent | absent | absent | absent | absent | absent | absent |

Behaviour parity with the old `postId === 0` sentinel: config editor, `editContext` true (old: postId 0); Pro edit page, true (old: postId 0); post screen, false (old: postId non-zero). The modal test `does not treat postId === 0 as the edit context` pins that the sentinel is gone. Confirmed by tests on both sides: Pro `EditorExtensionsTest` (post false, config-editor true, edit page true), free `AdminPagesTest`/`MetaBoxTest` (context values), modal test (editContext hides, enabled shows, upsell otherwise).

Known behaviour change to flag: on a post screen where Pro is installed but the free plugin is the only one active, nothing answers the filter, so `extensions` is `{}` and the tab shows the upsell (same as before, when `isPremiumActive` was false).

## Gates

All run sequentially from `/data/projects/wp-component-editor/`. The post-edit rerun block (after renaming locals and one docblock) is the final state; the first full run was identical in counts.

1. `make up SITE=free` exit 0; `make up SITE=premium` exit 0; `make isAccessible SITE=free` exit 0 (HTTP 200); `make isAccessible SITE=premium` exit 0 (HTTP 200).
2. `make test` exit 0. Free: `OK, but incomplete, skipped, or risky tests! Tests: 872, Assertions: 8295, Skipped: 1` (the one skip is pre-existing; was 882 before: -12 moved, +1 MetaBox net, +1 AdminPages). Pro: `OK (342 tests, 1736 assertions)` (was 321: +13 `GlobalConfigTest`, +8 `EditorExtensionsTest`).
3. Named-test confirmation (`docker exec -e WP_TESTS_LOAD_SEK_PRO=1 sek_premium_php_cli bash -c "cd .../section-editor-kit; vendor/bin/phpunit --bootstrap tests/bootstrap.php --testdox ../section-editor-kit-pro/tests/<File>"`): `EditorExtensionsTest` exit 0, `OK (8 tests, 15 assertions)`, all 8 ticked; `GlobalConfigTest` exit 0, `OK (13 tests, 31 assertions)`, all 13 ticked.
4. Mutant on the new Pro test: `$screen === self::CONFIG_EDITOR_SCREEN` changed to `!==` in `EditorExtensions.php` gave `Tests: 8, Assertions: 14, Failures: 4` (post screen, config-editor, absent, and the non-array tolerance tests); restored from a `cp -p` backup, `cmp` identical, rerun `OK (8 tests, 15 assertions)`.
5. `npm run type-check` exit 0. `npm run lint` exit 0. `npm run test -- --run` exit 0: `Test Files 142 passed (142)`, `Tests 2461 passed (2461)` (file count: -1 deleted FeatureFlags test, +1 helper test).
6. `npm run build:free` exit 0 (`main-CawtVrEz.js`); `npm run build:premium` exit 0 (`main-5cEyJ3Er.js`).
7. `npm run release:free` exit 0: every rule PASS (`premium-denylist`, `source-parity`, `freshness`, ...). The allowlist printout lists exactly one `premium-denylist` row (`assets/admin-chrome.css:11`), proving the two removed rows were dead against the real source.
8. `npm run test -- --run scripts/check-package.test.ts` exit 0: 126 tests passed (after the two length changes).

Not run by me: a browser pass (the task's gate list has none for the generator). The browser surface needs a live check: Global Sections tab live on a post screen with Pro, hidden in the config editor and on Pro's global-section edit page, upsell without Pro, and the global-section save round trip ending in a `_sek_data` readback (lessons `data-layer-context-flow`, `bundle-rebuild-precondition-for-typescript-regressions`). Both bundles are already rebuilt against the final source for that pass.

## Completeness sweeps

Sweep 1:

```
site/web/app/plugins/section-editor-kit-pro/tests/EditorExtensionsTest.php:154:        foreach (['isPremiumActive', 'globalSectionsEnabled', 'featureFlagsUrl'] as $removed) {
site/web/app/plugins/section-editor-kit/tests/MetaBoxTest.php:331:        foreach (['isPremiumActive', 'globalSectionsEnabled', 'featureFlagsUrl'] as $removed) {
site/web/app/plugins/section-editor-kit/tests/AdminPagesTest.php:2828:        foreach (['isPremiumActive', 'globalSectionsEnabled', 'featureFlagsUrl'] as $removed) {
src/admin/sections-list/SectionsListUsageButton.tsx:17: * `isPremiumActive` gate needed at the component level because the bundle is only
SWEEP_DONE exit=0
```

Dispositions: the three PHP hits are `assertArrayNotHasKey` loops that assert the removed keys are absent (they must name them). `SectionsListUsageButton.tsx:17` is a `src/admin/**` docblock mentioning `isPremiumActive` historically; left (permitted by the prompt).

Sweep 2:

```
SWEEP_DONE exit=1
```

Exit 1 = no hits: no `is_plugin_active`, `SEK_PRO_` or `getGlobalContentTypeConfig` remains in free `includes/`.

Extra, non-prescribed: `rg -n "globalSections|getGlobalContentTypeConfig"` over free `includes/` and free main file returns only `DocsLinks.php:45` (`globalSectionsAuthoring`) and `:72` (`globalSections`): docs-link data keys, out of scope, listed here per the prompt.

## Deviations

None.

## Coordination notes

- psl-1-5 moves `src/lib/globalSectionsExtension.ts` (and its test) to Pro with the other global-sections modules, and owns removing `vite-plugins/feature-flags.ts`'s `writeBundle` emission, `scripts/package-free.mjs`'s required `dist/feature-flags.json`, and the upsell (`GreyedOutTab` branch in `ComponentSelectorModal`). Nothing in free reads `feature-flags.json` at runtime any more.
- Phase 2 renames the filter `sek/editor_extensions`; the string appears in `MetaBox.php`, `AdminPages.php`, Pro `Bootstrap.php`, and the tests above.
- Free `DocsLinks.php` keys `globalSections` and `globalSectionsAuthoring` remain (docs-link data read by Pro's `DocsHelpTabs`); out of scope here.
- `GlobalSectionsTab.tsx` was not changed behaviourally: the prompt says it "reads the helper", but it has no gate of its own (the modal gates it), so only its docblock changed. psl-1-5 can treat the modal as the single reader.
- Pro's global edit page still builds its `ConfigLoader` with `get_template_directory()` (no `sek/theme_directory` filter), as before; untouched.

## Lessons applied

- `refactors-replace`: deleted `getGlobalContentTypeConfig()`, `validateNoGlobalSectionTypes()`, the three CMS keys on all three producers, `FeatureFlagsProvider`/context/test/`featureFlags.ts`, the `featureFlagsUrl` prop chain, the two allowlist rows and the dead `writeGlobalYaml` test helper; reworded every comment naming a deleted symbol (free `ConfigLoaderTest`, Pro tests/docblocks, `ClipboardTab`, `GreyedOutTab`). No compatibility shim, no fallback to the old keys.
- `cross-source-schema-parity`: wrote the key table above across the three producers, the Pro callback, `CmsData`, the helper and `TestCmsProvider`; tests pin it on both sides (PHP `assertSame` on the exact record shape, TS helper tests on malformed shapes) and the sweeps confirm no old key remains.
- `premium-suite-default-test`: ran `make test` (Pro suite 342 tests) and confirmed both new Pro test files by `--testdox` from the free plugin directory with `WP_TESTS_LOAD_SEK_PRO=1`; one mutant on `EditorExtensions` shows the new test fails when the screen check flips.
- `bundle-rebuild-precondition-for-typescript-regressions`: rebuilt both bundles (`build:free`, `build:premium`) after the final source edit, so any browser check runs against current code; hashes recorded above (`main-CawtVrEz.js`, `main-5cEyJ3Er.js`).
- `data-layer-context-flow`: the context flows through the data layer at every entry point: `extensions` is carried by `WordPressProvider`'s memoised value, the modal reads the context rather than props, and `postId` stays untouched. The global-section save round trip with `_sek_data` readback is a browser step I did not run (no browser gate was assigned); it is named above for the evaluator.

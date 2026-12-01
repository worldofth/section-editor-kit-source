## Session 3 - 2026-11-24T17:26:13Z

### Task: psl-1-3 - Replace free's Pro detection with the editor-extensions filter and a CMS-context extensions record (PHP producer + TS consumer); move getGlobalContentTypeConfig to Pro; delete FeatureFlagsProvider
**Status**: passed
**Complexity**: 4hr

### Implementation Summary

The task successfully replaced free's hard-coded Pro detection logic with a generic editor-extensions filter and a CMS-context `extensions` record. All Pro-specific logic moved to Pro's own implementations, and free no longer references Pro at any layer.

#### PHP Changes

Free's MetaBox and AdminPages producers now call `apply_filters('sek/editor_extensions', [], $context)` and write `'extensions' => (object) (is_array($extensions) ? $extensions : [])` into the CMS data fed to the editor. The filter context carries `['screen' => 'post' | 'config-editor', 'post_id' => post ID or 0]`. Removed from free: `isPremiumActive`, `globalSectionsEnabled`, `featureFlagsUrl` keys; both `is_plugin_active` calls; `plugin.php` requires; both `SEK_PRO_PLUGIN_URL` ternaries. The postId 0 comment in `renderEditorPage` no longer claims it hides the Global Sections tab.

Pro's Bootstrap registers `SEKPro\EditorExtensions::filter()` at priority 10, returning `['globalSections' => ['enabled' => <global.yaml present and valid>, 'editContext' => <screen === 'config-editor'>]]` merged into earlier callbacks' values. Pro's global-section edit page writes `EditorExtensions::record(globalConfig !== null, true)` directly, and both the edit page and filter respect the new `editContext` rule: true only on the config editor, false on post screens.

Free's `ConfigLoader::getGlobalContentTypeConfig()` and private `validateNoGlobalSectionTypes()` were deleted. Pro's new `SEKPro\GlobalConfig::load(ConfigLoader): ?array` builds on free's public API, runs the same validator, and returns null when global.yaml is absent. All global-config mentions in docblocks and comments were reworded to reference the Pro class.

#### TypeScript Changes

`CmsData` and `CmsContextValue` gain `extensions: Record<string, unknown>` and lose `isPremiumActive`, `globalSectionsEnabled`, `featureFlagsUrl`. A new typed helper, `readGlobalSectionsExtension()`, reads `extensions.globalSections` with strict `=== true` checks (no truthy coercion), defaulting to `{ enabled: false, editContext: false }` for absent or malformed input.

`WordPressProvider` passes `cmsData.extensions ?? EMPTY_EXTENSIONS` (a module-level constant for stable memo identity). `ComponentSelectorModal` uses the helper: the Global Sections tab trigger shows when the compile flag is on, `enabled` is true, `editContext` is false, and mode is not multi-select. `TestCmsProvider` takes an `extensions` prop defaulting to `{}`.

Deleted: `FeatureFlagsProvider`, `FeatureFlagsContext.tsx`, its test, `src/lib/featureFlags.ts`, and the `featureFlagsUrl` prop chain in `App.tsx`. These files were staged with `git rm`.

#### Release Checker Changes

Removed two `$isPremiumActive = is_plugin_active(...)` rows from `TIER_B_ALLOWLIST` in `check-package.mjs`, leaving one (assets/admin-chrome.css). Both length assertions in `check-package.test.ts` changed from 3 to 1.

#### Coordination Note Resolution

The psl-1-2 coordination note addressed to psl-1-3 (AdminPages.php loader seam and remaining Premium references) is now closed. The changes to `check-package.test.ts` length assertions from 3 to 1 fulfill the deferred work described in that note.

### Cross-Source Schema Parity

The key table documents the shape of `extensions` across all producers and consumers:

| Key | Free MetaBox | Free AdminPages | Pro Global Edit | Pro Filter | CmsData | TS Helper | TestCmsProvider |
|---|---|---|---|---|---|---|---|
| `extensions` | `(object)` from filter, `{}` when empty | same | `(object)` EditorExtensions::record(...) | n/a | `Record<string, unknown>` | param `Record<string, unknown> \| null \| undefined` | prop `extensions?: Record<string, unknown>`, default `{}` |
| `extensions.globalSections` | absent | absent | object | object (merged) | opaque | read, must be non-array object | caller-supplied |
| `globalSections.enabled` | absent | absent | bool `globalConfig !== null` | bool `globalConfig !== null` | opaque | bool, only `=== true` counts | caller-supplied |
| `globalSections.editContext` | absent | absent | `true` | `true` iff `screen === 'config-editor'` | opaque | bool, only `=== true` counts | caller-supplied |
| Old keys (isPremiumActive, globalSectionsEnabled, featureFlagsUrl) | absent | absent | absent | absent | absent | absent | absent |

Behaviour parity: config editor shows Global Sections tab when Pro is installed (`editContext` true); Pro edit page shows it (`editContext` true); post screen hides it (`editContext` false). Tests pin this on both sides.

### Files Changed

**Free PHP:**
- `site/web/app/plugins/section-editor-kit/includes/MetaBox.php` — filter call, `extensions` key, old block removed
- `site/web/app/plugins/section-editor-kit/includes/AdminPages.php` — same for config editor; comment rewritten
- `site/web/app/plugins/section-editor-kit/includes/ConfigLoader.php` — two methods deleted, comments reworded

**Pro PHP:**
- `site/web/app/plugins/section-editor-kit-pro/includes/GlobalConfig.php` (new)
- `site/web/app/plugins/section-editor-kit-pro/includes/EditorExtensions.php` (new)
- `site/web/app/plugins/section-editor-kit-pro/includes/Bootstrap.php` — `GlobalConfig::load`, filter registration
- `site/web/app/plugins/section-editor-kit-pro/includes/AdminPages.php` — own `extensions`, three keys and require dropped
- `site/web/app/plugins/section-editor-kit-pro/includes/DocsHelpTabs.php`, `RestController.php` — comment rewording only

**TypeScript:**
- `src/contexts/CmsContext.tsx`, `src/contexts/WordPressProvider.tsx`, `src/test/TestCmsProvider.tsx`
- `src/components/ComponentSelectorModal.tsx`, `src/components/GlobalSectionsTab.tsx`, `src/components/GreyedOutTab.tsx`, `src/components/ClipboardTab.tsx`
- `src/App.tsx` (FeatureFlagsProvider removed)
- `src/lib/globalSectionsExtension.ts` (new), `src/lib/globalSectionsExtension.test.ts` (new)
- Tests updated: CmsContext, WordPressProvider, ComponentSelectorModal, GlobalSectionsTab, GlobalSectionField, useGlobalSectionOrphanReconciliation
- Deleted: `src/contexts/FeatureFlagsContext.tsx`, `src/contexts/FeatureFlagsContext.test.tsx`, `src/lib/featureFlags.ts`

**Tooling:**
- `scripts/check-package.mjs` — two allowlist rows removed
- `scripts/check-package.test.ts` — two length assertions from 3 to 1

### Validations

- PHP test: PASS (Free 872 tests including 1 pre-existing skip; Pro 342 tests, +13 GlobalConfigTest +8 EditorExtensionsTest)
- Type-check: PASS
- Lint: PASS
- Test: PASS (142 test files, 2461 tests; -1 FeatureFlags file +1 helper file)
- Build:free: PASS (`main-CawtVrEz.js`)
- Build:premium: PASS (`main-5cEyJ3Er.js`)
- Release:free: PASS (premium-denylist allowlist now one row)
- Browser: PASS (Free post editor, Premium post editor with Global Sections tab, Premium config editor, Premium global-section edit page, global-section save round-trip with `_sek_data` readback)

### Lessons Applied

- `refactors-replace` — Deleted `getGlobalContentTypeConfig()`, `validateNoGlobalSectionTypes()`, the three CMS keys on all three producers, `FeatureFlagsProvider`/context/test/`featureFlags.ts`, the entire `featureFlagsUrl` prop chain, two allowlist rows and the dead `writeGlobalYaml` test helper. Every docblock naming a deleted symbol was reworded. No compatibility shim or fallback.

- `cross-source-schema-parity` — Documented the key table across the three producers, the Pro callback, `CmsData`, the helper and `TestCmsProvider`. PHP tests assert the exact record shape; TS tests verify malformed shapes default safely. Completeness sweeps confirm no old key remains.

- `premium-suite-default-test` — Ran `make test` with both free and premium suites. Confirmed both new Pro test files by `--testdox` from the free plugin directory with `WP_TESTS_LOAD_SEK_PRO=1`. One mutant on EditorExtensions (screen check flips) caused 4 of 8 tests to fail.

- `bundle-rebuild-precondition-for-typescript-regressions` — Rebuilt both bundles (`build:free`, `build:premium`) after the final source edit, so any browser check runs against current code. Hash fingerprints recorded.

- `data-layer-context-flow` — Context flows through every entry point: `extensions` is carried by `WordPressProvider`'s memoised value, the modal reads context rather than props, `postId` stays untouched. The global-section save round-trip with `_sek_data` readback confirms the data layer carries the extended context.

### Assumption Validation Log

No assumptions from the public-source-launch spec's AVL apply to this task. The spec's AVL rows (A1–A8) are scoped to later phases (the split, the updater, the export, the launch). This task operates within Phase 1's editorial scope (global-sections flow). A1's evidence lands in psl-1-5 and psl-1-6; this task leaves it `Pending`.

### Next Action

psl-1-4 follows: build the free editor registries (field components, selector tabs, section lists, editor effects) and split the bootstrap module.

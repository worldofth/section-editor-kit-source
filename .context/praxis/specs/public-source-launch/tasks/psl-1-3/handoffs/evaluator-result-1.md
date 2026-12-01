# Evaluator Result: psl-1-3

```yaml
status:
  typecheck: passed
  lint: passed
  test: passed
  build: passed
  browser: passed
  overall: passed

verdict: pass
iteration: 1
```

No errors section (all checks green) and no qualitative issues requiring iteration. Informational notes are listed at the end.

## Phase 1: mechanical checks

Docker preflight: `make up SITE=free` exit 0, `make up SITE=premium` exit 0, `make isAccessible SITE=free` exit 0 (HTTP 200), `make isAccessible SITE=premium` exit 0 (HTTP 200).

| Check | Command | Exit | Result |
|---|---|---|---|
| php-test | `make test` | 0 | Free `OK, but incomplete, skipped, or risky tests! Tests: 872, Assertions: 8295, Skipped: 1`; Pro `OK (342 tests, 1736 assertions)`. Premium suite ran (no skip line in output). |
| type-check | `npm run type-check` | 0 | clean |
| lint | `npm run lint` | 0 | clean |
| test | `npm run test -- --run` | 0 | 142 files, 2461 tests passed |
| build:free | `npm run build:free` | 0 | `main-CawtVrEz.js` |
| build:premium | `npm run build:premium` | 0 | `main-5cEyJ3Er.js` |
| release-free | `npm run release:free` | 0 | `OK: every rule passed`, no BYPASSED; `premium-denylist` PASS with exactly one allowlist row (`assets/admin-chrome.css:11`) |

Named tests (one `--testdox` invocation per file, `WP_TESTS_LOAD_SEK_PRO=1`, from the free plugin dir):
- `EditorExtensionsTest`: exit 0, `OK (8 tests, 15 assertions)`, all 8 ticked (post screen, config-editor, absent yaml, invalid yaml, merge into earlier values, non-array tolerance, edit-page record, edit-page null gate).
- `GlobalConfigTest`: exit 0, `OK (13 tests, 31 assertions)`, all 13 ticked (null when absent, assembled config, missing sections, empty fields, no fields key, top-level/children/tabs/allowed-sections nested global-section throws, valid nested no throw, no main fallback, malformed yaml null, svg path).

## Phase 2: contract and parity

Producers re-derived from source (not from the generator's table):
- Free `MetaBox::render()`: `'extensions' => (object) (is_array($extensions) ? $extensions : [])` from `apply_filters('sek/editor_extensions', [], ['screen' => 'post', 'post_id' => $post->ID])`. No old key.
- Free `AdminPages::renderEditorPage()`: same, context `['screen' => 'config-editor', 'post_id' => 0]`. No old key.
- Pro global-section edit page `$cmsData`: `'extensions' => (object) EditorExtensions::record($this->globalConfig !== null, true)`. No old key. (Keys there are `postId, restUrl, adminUrl, nonce, capabilities, extensions`; no googleMaps keys, as at HEAD.)
- Pro filter (`Bootstrap::register()`, priority 10, 2 args): `EditorExtensions::filter()` does `array_merge($earlier, record(enabled, screen === 'config-editor'))`; non-array earlier value resets to `[]`.
- Consumers: `CmsData.extensions` and `CmsContextValue.extensions` are `Record<string, unknown>`; `readGlobalSectionsExtension` uses strict `=== true` and defaults for absent/array/non-object; `TestCmsProvider` takes `extensions`, default `{}`.
- The generator's key table is correct on every row. No producer emits `isPremiumActive`, `globalSectionsEnabled` or `featureFlagsUrl`.

Old approach gone:
- Sweep 1 (`isPremiumActive|globalSectionsEnabled|featureFlagsUrl` over PHP includes/tests and `src`): 4 hits, identical to the generator's: three `assertArrayNotHasKey` loops in tests (must name the keys) and the historical docblock at `src/admin/sections-list/SectionsListUsageButton.tsx:17` (permitted).
- Sweep 2 (`is_plugin_active|SEK_PRO_` in free includes and main file): exit 1, no hits.
- `getGlobalContentTypeConfig|validateNoGlobalSectionTypes` in free includes: `SWEEP_DONE exit=1`.
- Deleted files (`FeatureFlagsContext.tsx`, its test, `featureFlags.ts`): `git ls-files` prints nothing, `test -e` fails for each; no remaining import of `FeatureFlagsContext`, `FeatureFlagsProvider` or `lib/featureFlags` in `src`, `scripts` or `vite-plugins`.

Disposition table: every row has a disposition and reason; the enumeration rows (free `ConfigLoader` methods, `getPostTypeHandles` `'global'` exclusion, `DocsLinks` keys, Pro-owned sites, moved tests) match what the source shows. No missing row found.

Behaviour parity of the moved helper (vs `git show HEAD:.../ConfigLoader.php`): `GlobalConfig::load` returns null when `getPostTypeConfig('global')` is null; throws the identical `sections`-field message; the nested `global-section` walk and message are copied unchanged. `getConfigForPostType('global')` equals the old `assemblePostType($config)` because the raw config exists (no `main` fallback; its body calls the same `assemblePostType`). The 13 moved tests cover each case.

## Phase 3: browser

Bundle freshness: both bundles were rebuilt by me in Phase 1 after the last source edit (hashes unchanged from the generator's), so they are current.
Theme gate: premium active theme was `starterkit` (no `global.yaml`); switched to `sage` for the checks and restored `starterkit` afterwards, `make isAccessible SITE=premium` HTTP 200. Launch with `--ignore-https-errors`, logged in with `admin`/`admin` on each origin.

Screenshots dir: `/data/projects/wp-component-editor/.context/praxis/specs/public-source-launch/tasks/psl-1-3/handoffs/screenshots/`

1. Free, post 17 editor: passed. data-cms `{"postId":17,...,"extensions":{},"googleMapsKey":"","googleMapsMapId":""}` (no old key). Modal tabs: `Sections`, `Clipboard` (no Global Sections). `performance` resource entries containing `feature-flags`: 0. Console: no error (one sandbox warning, info and JQMIGRATE logs). Screenshot `eval-free-modal.png`.
2. Premium, post 17 editor: passed. data-cms keys `postId,restUrl,adminUrl,nonce,capabilities,extensions,googleMapsKey,googleMapsMapId`; `extensions` = `{"globalSections":{"enabled":true,"editContext":false}}`. Modal tabs `Sections`, `Global Sections`, `Clipboard`; the Global Sections tab lists live content ("PSL diagnostic global"). `feature-flags` resource entries: 0. Screenshot `eval-premium-post-global-tab.png`.
3. Premium config editor (`sek-config-edit&type=section&action=create`): passed. `extensions` = `{"globalSections":{"enabled":true,"editContext":true}}`, `postId` 0. This page offers no section-picker modal (only "Add a field"), so per the prompt only the data-cms value is recorded. Screenshot `eval-premium-config-editor.png`.
4. Premium global-section edit page (`sek-global-sections-edit&action=create`): passed. `extensions` = `{"globalSections":{"enabled":true,"editContext":true}}`, no old key. Modal tabs `Sections`, `Clipboard` (no Global Sections). Screenshot `eval-premium-global-edit-modal.png`.
5. Round trip on post 17: passed. Added the global section via the tab, saved, `wp post meta get 17 _sek_data` returned `{"content":[{"id":"3a9ffa4a-...","handle":"__global_wrapper__","values":{"reference":{"unique_id":"bdec56db-676c-4b78-9a98-8ef73728d7a3"}},"order":0}]}`. After reload the `sek_data` hidden field carried the same `unique_id` `bdec56db-676c-4b78-9a98-8ef73728d7a3`. Screenshot `eval-premium-roundtrip-reload.png`. (The Update button was disabled by WP's "Connection lost" heartbeat notice, caused by the dev TLS certificate; saving was done by submitting `#post` directly, which exercises the same server path.) I deleted the `_sek_data` meta from post 17 afterwards to restore the site's original state (it had none).

## Phase 4: qualitative review

- Filter is generic: free PHP names no extension, context carries `screen` and `post_id`, result cast to object, non-array degrades to `{}` (tested in `MetaBoxTest` and free `AdminPagesTest`). Pass.
- Pro callback merges rather than replaces and is registered in `Bootstrap::register()` at priority 10 (also when global.yaml is invalid: then `enabled` false). Pass.
- `readGlobalSectionsExtension` defaults safely and is read only in `ComponentSelectorModal` (the single free reader). Pass.
- `WordPressProvider` memo dependencies list `extensions` (stable `EMPTY_EXTENSIONS` fallback, a sensible refinement). Pass.
- Deleted files removed via `git rm` (staged `D`), no importers remain. Pass.
- Scope: no change in `vite-plugins`, `vite.config`, `scripts/package-free.mjs` or profiles (diff stat empty); only `check-package.mjs` allowlist rows and test lengths changed in `scripts`. `GlobalSectionsTab.tsx` changed only in its docblock. Pass.

## Informational notes (not blocking)

- Known, disclosed behaviour change: with Pro installed but only the free plugin active, nothing answers the filter, so the upsell shows (same as the old `isPremiumActive` false).
- The new helper, its test (`src/lib/globalSectionsExtension*.ts`) and the generator handoff files are untracked, and the four new Pro files are intent-to-add; the committer must `git add` them.
- Environment side effects restored: premium theme back to `starterkit`; post 17 `_sek_data` removed (the post gained `_edit_last`, harmless).

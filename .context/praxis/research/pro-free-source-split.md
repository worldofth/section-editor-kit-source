---
title: pro-free-source-split
spec: public-source-launch
created: 2026-11-24
source: create-spec Phase 2 research agent (codebase, read-only)
---

> Inventory of Pro code in the shared src/, the touchpoints in shared files, and the extension seams needed to move Pro TS to pro/src/ (Option A: two source folders, one premium build).

# Inventory: separating Free and Pro editor source (SEK)

Everything below is read-only research. No files were changed.

## Short version
- **The Pro footprint in shared code is small and concentrated.** One compile-time flag does all the Pro gating: `__FEATURE_FIELD_GLOBAL_SECTION__`. It has 5 uses, all in `App.tsx`, `ComponentSelectorModal.tsx` and `FieldRenderer.tsx`.
- **The two build profiles differ by only one group.** The only difference between `free.yaml` and `premium.yaml` is `global-sections`. Mass migration and usage tracking are gated only by the Vite inputs, not by flags.
- **Pro replaces the free bundle today rather than extending it.** Pro's `AssetLoader.php:56-63` dequeues `sek-editor-script` / `sek-editor-style` and enqueues its own full premium `main.tsx` build. The free editor has **no runtime extension mechanism**: no JS registry, slot or event bus. The only window globals are `window.sekCurrentValues` (`App.tsx:26-33, 82`), which the Yoast bridge reads, and the `window.wp` typings.
- **Recommendation: "two src folders, one premium build" (Option A).** Add module-level registries to free and give Pro its own entry that imports free's bootstrap. Also make the Pro admin islands a separate self-contained Pro build. A runtime extension bundle (Option B) is possible but large. It is listed in section 6 with its hazards.

---

## 1. Pro-only files

### Global sections
| File | Notes |
|---|---|
| `src/components/GlobalSectionsTab.tsx` (+ `.test.tsx`) | `GET /sek/v1/global-sections` (line 47); imports `CmsContext`, `GLOBAL_SECTION_WRAPPER_CONFIG`, `editorStrings` |
| `src/components/fields/GlobalSectionField.tsx` (+ `.test.tsx`) | `GET /sek/v1/global-sections/{id}` (line 64) via `declare const wp` (lines 29-40); uses `useCms`, `Button`, `CompoundFieldProps`, `fieldsStrings` |
| `src/lib/globalSectionConfig.ts` | `GLOBAL_SECTION_WRAPPER_CONFIG` (`__global_wrapper__` synthetic section) |
| `src/lib/globalSectionsApi.ts` (+ `.test.ts`) | `create()` (POST) is **dead code**; only `resolve()` is used, by the orphan hook |
| `src/hooks/useGlobalSectionOrphanReconciliation.ts` (+ `.test.tsx`) | `POST /sek/v1/global-sections/resolve`; uses `useEditorState`, `useCms`, `useConfig` |
| `src/admin/global-sections-list/{index.tsx, RowActions.tsx, DeleteWithUsageDialogue.tsx, strings.ts}` (+ tests) | Admin island; `/sek/v1/global-sections/{id}[?confirm=true]` |
| `src/admin/global-sections-list/UsageListPopup.tsx` (+ test) | **It is really a usage-tracking component.** It is shared by three islands. Put it in Pro "usage", not "global sections". |

### Mass migration
- `src/admin/mass-migration/{main.tsx, MassMigrationPage.tsx, MassMigrationPendingChangeList.tsx, MassMigrationPreviewDialog.tsx, ScopeHandleSelect.tsx, strings.ts, mass-migration.css}`
- Tests: `MassMigrationPage`, `MassMigrationPendingChangeList`, `MassMigrationPreviewDialog`. The whole folder is 10 files, about 3,436 lines.
- REST calls: `/sek/v1/migrations/{preview,apply,apply-all}` and `/sek/v1/usage/{sections,content-types}-ranked`.
- **Not Pro:** `src/lib/migrations/*`, `MigrationPathField`, `useMigrationFailureDrain`, `InactiveFieldsPanel`. These are the free per-page migration runner, used in `main.tsx:9-10, 219-242`; free e2e `migrations-*.spec.ts` exercise it. They only mention Pro in comments (`failures.ts:7-10`, `useMigrationFailureDrain.ts:27-31`).

### Section usage tracking
- `src/admin/section-usage-list/{main.tsx, SectionUsageList.tsx, strings.ts}` (+ test) — 436 lines.
- `src/admin/sections-list/{main.tsx, SectionsListUsageButton.tsx, strings.ts}` (+ test) — 261 lines.
- The islands' only `@/` imports are `@/components/ui/{button,dialog,select}`, `@/contexts/PortalContainerContext` and `@/types` (`SectionDescentPath`). They mount their own `createRoot` and share no editor context.

### Upsell (Pro-only in practice)
- `src/strings/upsell.ts`, `src/components/GreyedOutTab.tsx` (+ test).
- **The free bundle never shows the upsell.** The whole Global Sections tab, upsell included, is compiled out of free (`ComponentSelectorModal.tsx:208, 289`). `check-package.mjs` Tier A/B even forbids `GreyedOutTab`, `upsellStrings` and `Install Section Editor Kit Pro` in the free ZIP.
- **The upsell only renders inside the premium bundle.** That happens when `isPremiumActive` is false (can't happen in production) or when `globalSectionsEnabled` is false (Pro is active but `global.yaml` is missing). In that second case a **Pro user sees "Install Section Editor Kit Pro"**, which is an existing UX bug.

### Ambiguous: `auto-uuid`
`AutoUuidField.tsx` is registered eagerly in `FieldRenderer.tsx:52`. It is generic, but its only real consumer is Pro (`section-editor-kit-pro/includes/AdminPages.php:376`, `Bootstrap.php:192` registers it). There is no free YAML for it, but it is in the free JSON schemas. **Recommend keeping it in free** as a generic field.

### Outside `src/`
- **Pro-only scripts:** `scripts/package-pro.mjs`, `check-package-pro.mjs`, `pro-test-build.mjs`, `pro-sandbox.sh`, `package-pro.test.ts`, `check-package-pro.test.ts`.
- **Pro-only e2e:** `tests/e2e/premium/*.spec.ts` (9 specs) and `tests/e2e/auth/setup-premium.setup.ts`.
- **`packages/sek-core`** is PHP contracts only, with no Pro code.
- **`vite-plugins/feature-flags.ts`** is shared but holds the `global-sections` group (line 20) and defaults to the premium profile (line 110).

---

## 2. Touchpoints in shared files

| File:line | What it does | Feature |
|---|---|---|
| `src/main.tsx:12` | Imports `GLOBAL_SECTION_WRAPPER_CONFIG` | GS |
| `src/main.tsx:186-194` | Adds `__globalWrapper: [GLOBAL_SECTION_WRAPPER_CONFIG]` to `sectionLists` **before mount**; this feeds `reconcileValues` (204-209) and `migrateFieldsLevel` (237-242) | GS (data layer) |
| `src/main.tsx:261` | `initSectionEditors()` runs at module load, so there is no window for an extension to register first | seam blocker |
| `src/App.tsx:6, 90-93` | Hook import, then `if (__FEATURE_FIELD_GLOBAL_SECTION__) useGlobalSectionOrphanReconciliation(config.fields)` | GS orphans |
| `src/App.tsx:23, 185-188` | `useMemo` again adds the wrapper to `sectionLists` for `FieldTypesProvider` / `ConfigProvider` (209-210) | GS |
| `src/App.tsx:11, 208, 220` | `FeatureFlagsProvider featureFlagsUrl` fetches `feature-flags.json`. **Nothing consumes it**: `useFeatureFlags` has zero callers, so the fetch is wasted | flag plumbing |
| `src/components/ComponentSelectorModal.tsx:19-20, 22` | Imports `GreyedOutTab`, the `GlobalSectionsTabProps` type and `upsellStrings` | GS / upsell |
| `ComponentSelectorModal.tsx:32-34` | Flag-gated `lazy(import('./GlobalSectionsTab'))` | GS |
| `ComponentSelectorModal.tsx:78-89` | Reads `isPremiumActive`, `globalSectionsEnabled`, and the `postId === 0` "global edit context" sentinel from `CmsContext` | GS context |
| `ComponentSelectorModal.tsx:208-210` | Conditionally renders the tab trigger | GS |
| `ComponentSelectorModal.tsx:289-304` | Shows the tab content, or `GreyedOutTab` with upsell strings | GS / upsell |
| `src/components/fields/FieldRenderer.tsx:125-129` | Flag-gated lazy `global-section` registration | GS field |
| `FieldRenderer.tsx:143` | `'global-section'` in `COMPOUND_FIELD_TYPES` | GS field |
| `FieldRenderer.tsx:159` | `'global-section'` in `ALL_KNOWN_FIELD_TYPES`, which drives "not available" vs "unknown type" | GS field |
| `src/types/index.ts:63, 1079` | `'global-section'` in the `FieldType` union and `SectionConfigField` | GS (type union) |
| `src/types/index.ts:1530-1543` | `SectionDescentPath`; only consumer is `MassMigrationPage.tsx:37, 92` | Mass migration (type) |
| `src/contexts/CmsContext.tsx:77-79, 104-107` | `isPremiumActive`, `globalSectionsEnabled` on `CmsData` and `CmsContextValue`; line 100 documents the `postId 0` sentinel | GS / premium detection |
| `src/contexts/WordPressProvider.tsx:232-233, 244-245` | Passes those fields into the context | same |
| `src/test/TestCmsProvider.tsx:32-33, 47-48, 62-63, 75-76` | Test helper defaults and props for the same fields | same |
| `src/strings/editor.ts:74, 99-104` | `globalSectionsTabLabel` and the GlobalSectionsTab strings (comments at 4, 24, 114, 176). These are object properties, so they **ship in free** | GS strings |
| `src/strings/fields.ts:89-96` | GlobalSectionField strings (also ship in free) | GS strings |
| `src/lib/sectionsDataLayer.ts:91-104` | Searches all `sectionLists` when a section handle isn't found (generic mechanism; the comment names `__globalWrapper`) | GS (generic seam) |
| `sectionsDataLayer.ts:878-899, 937-955` | `addSection(..., syntheticConfig)` bypasses the config lookup (generic; comments name `__global_wrapper__`) | GS (generic seam) |
| `sectionsDataLayer.ts:128-129` | Comment: "global-section without premium" | comment |
| `src/contexts/EditorStateContext.tsx:64-71, 172-175` | `syntheticConfig` param on `addSection` | GS (generic) |
| `src/components/AddComponentButton.tsx:52-57` | Detects a synthetic config and passes it to `addSection` | GS |
| `src/components/InsertionPoint.tsx:59-60` | **Does NOT pass `syntheticConfig`.** Picking a global section from an in-between insertion point probably throws `Section config not found for handle: __global_wrapper__` (`findSectionConfigByPath` → `resolveSections` has no fallback; `sectionsDataLayer.ts:665-676`). Likely latent bug — confirm in the browser | GS |
| `src/components/fields/SectionPickerField.tsx:198` | Third modal caller (multi-select); the GS tab is visible here too. Check behaviour | GS |
| `src/contexts/ConfigContext.tsx:11` | Comment only | comment |
| `src/components/fields/AutoUuidField.tsx:9`, `src/hooks/useRegisteredShortcodes.ts:4` | Comments only (the shortcode endpoint has since moved to free) | comment |
| `src/lib/migrations/failures.ts:7-10`, `src/hooks/useMigrationFailureDrain.ts:27-31` | Comments naming the Pro PHP `Runner.php` | comment |
| `tests/fixtures/migrations/parity-cases.json` `_meta.php_consumer` | Names the Pro PHP test path. It is a shared fixture read by `runner.test.ts:417` | data / comment |
| `src/index.css:25` | `@source "../src"` is Tailwind's only class source; Pro classes must live under it or get their own `@source` | build |
| `vite.config.ts:8-16` | `resolveOutDir` **defaults to the Pro dist** | build |
| `vite.config.ts:48, 69` | Dev/test defines for the GS group and field flags | flags |
| `vite.config.ts:101-122` | Four Pro island inputs, added unless free | build |
| `vite.config.ts:125-134` | `manualChunks`: `vendor-react` and `vendor-radix` | build |
| `vite-plugins/feature-flags.ts:20, 110` | `global-sections` group; default profile `premium.yaml` | flags |
| `vite-plugins/feature-flags.d.ts:36, 39-40` | GS constants | flags |
| `build-profiles/{free,premium}.yaml` | The only differing key is `global-sections` | flags |

**Residue in today's free bundle.** Built free dist (`site/web/app/plugins/section-editor-kit/dist/assets/main-*.js`) still contains `GLOBAL_SECTION_WRAPPER_CONFIG` / `__global_wrapper__`, the `isPremiumActive` / `globalSectionsEnabled` plumbing, `'global-section'` in the type sets, and every GS string in `editorStrings` / `fieldsStrings`.

---

## 3. How free learns about Pro today

**PHP, by checking the plugin folder.** `is_plugin_active('section-editor-kit-pro/section-editor-kit-pro.php')` appears in:
- `includes/MetaBox.php:75`, `AdminPages.php:576` and `AdminPages.php:854-856` (`isPremiumPluginActive`).
- `globalSectionsEnabled` is computed by free from `ConfigLoader::getGlobalContentTypeConfig()` (`MetaBox.php:80-86`, `AdminPages.php:578-585`). That method (`ConfigLoader.php:168-209, 390-424`) is Pro logic living in free.

**Free PHP uses the Pro constant `SEK_PRO_PLUGIN_URL`.** `featureFlagsUrl` points at Pro's `dist/feature-flags.json` when Pro is active (`MetaBox.php:108-110`, `AdminPages.php:606-608`). This JSON is fetched but never consumed.

**Field types are read from Pro's folder by path.** Pro's YAMLs are merged from the hard-coded `WP_PLUGIN_DIR . '/section-editor-kit-pro/configs/field-types/'` (`AdminPages.php:650-700, 896-898`). The `sek/register_extensions` registry exists but is not used for this.

**Data sent to the editor.** The `data-cms` JSON carries `isPremiumActive`, `globalSectionsEnabled` and `featureFlagsUrl`. Pro's global-sections editor page emits its own `data-cms` with `postId: 0`, `isPremiumActive: true` (Pro `AdminPages.php:397-416`).

**PHP seams that already exist:**
- `do_action('sek/register_extensions', $registry)` at priority 5 (`section-editor-kit.php:154-174`). Pro registers its tables and the `auto-uuid` / `global-section` field types (Pro `Bootstrap.php:183-193`). Pro's own comment says modal tabs are deliberately **not** contract-mediated.
- `do_action_ref_array('sek/render_global_section', ...)` (`SectionRenderService.php:665`).
- `data-sek-sections-list-row` cells emitted for the Pro island (`AdminPages.php:270-279`).

**How Pro loads its JS.**
- Pro `AssetLoader::enqueue` (priority 11) dequeues free's handles and enqueues Pro's full `main.tsx` build (`AssetLoader.php:52-105`).
- The islands enqueue their own manifest entries and **borrow the main editor CSS** from the Pro manifest (Pro `AdminPages.php:589-605`, and similarly near 690, 789, 898).
- The ESM tag filters are in `section-editor-kit-pro.php:180-215`.

**Free upsell.** There is no upsell anywhere in free PHP. In JS the upsell is compiled out of free (see section 1).

**Existing leak guard (for the ZIP only).** `scripts/check-package.mjs:112-236` checks the free ZIP against Tier A identifiers and Tier B tokens, with an allowlist of the integration-guard lines. A public-source check would need the same idea applied to `src/`.

**The public mirror today.** `scripts/assemble-release-mirror.mjs` publishes only the built free plugin artifact to `worldofth/section-editor-kit`, not `src/`.

---

## 4. Extension mechanisms that exist today
- **JS: none.** `FieldRenderer` uses fixed module-level maps: `EAGER_FIELD_COMPONENTS` (lines 38-54) and `LAZY_FIELD_COMPONENTS` (62-134, filled under `if (__FEATURE_FIELD_*__)`). Special cases are hard-coded `if` branches (tabs, children, sections, section-picker, multi-value at 218-321). The doc comment at 201-202 says to add types by editing the maps.
- **`iconRegistry.ts`** is a static map.
- **`FieldTypesContext`** only carries `sectionLists`.
- **Mechanisms that could be reused:**
  - The `syntheticConfig` path and the all-lists fallback in the data layer.
  - `sectionLists` as an injectable bag of extra section configs.
  - `window.sekCurrentValues`, a precedent for a separate bundle (Yoast entry) talking to the editor through a window global.
  - `preview.ts` `sek:init` / `sek:destroy` CustomEvents (iframe side only).

---

## 5. Tests and whether free alone would pass

**Pro-only Vitest files.**
- Global sections: `GlobalSectionsTab.test.tsx`, `GlobalSectionField.test.tsx`, `useGlobalSectionOrphanReconciliation.test.tsx`, `globalSectionsApi.test.ts`.
- Admin islands: all tests under `src/admin/**` (8 files).
- Upsell: `GreyedOutTab.test.tsx`.
- Scripts: `scripts/package-pro.test.ts`, `scripts/check-package-pro.test.ts`.

**Shared tests that exercise Pro paths.**
- `ComponentSelectorModal.test.tsx:5, 23, 930-1070` — the Global Sections tab describe block: upsell, enabled, `postId 0`, and `onSelect` with the wrapper.
- `ConfigContext.test.tsx:5, 415-481` — the `__globalWrapper` merge.
- `sectionsDataLayer.test.ts:10, 4426-4540, 4588+` — wrapper preservation and orphaning.
- `WordPressProvider.test.tsx:19, 56-65` and `CmsContext.test.tsx:33` — `isPremiumActive`.
- `vite-plugins/feature-flags.test.ts:53-54, 66-88` — the `global-sections` group.
- `src/lib/migrations/runner.test.ts` — the shared parity fixture.
- `scripts/check-package.test.ts` — denylist names only.
- `auto-uuid` appears in several tests (`SaveValidator`, `HiddenInput`, `ChildrenField`, `pathOptions`, `AutoUuidField`), but it is generic.

**E2E.**
- `playwright.config.ts` defines both a free and a premium project.
- **Blocker:** `tests/e2e/shared/global-setup.ts:58-92` hard-fails unless **both** the free and premium Docker sites are up.
- `free/kitchen-sink.spec.ts:1096` has a skipped Chain 5 that mentions Pro. `free/migrations-section-top-of-page.spec.ts:47` has a comment copied from a premium spec.

**Blockers for a free-only checkout (with Pro removed):**
1. `npm run build` with no env var writes to `section-editor-kit-pro/dist` (`vite.config.ts:8-16`) using the premium profile (`feature-flags.ts:110`). The island inputs (101-122) point at files that would no longer exist.
2. `tsc -b` / type-check would fail. Dev/test defines set `__FEATURE_FIELD_GLOBAL_SECTION__: 'true'` (`vite.config.ts:69`), and `FieldRenderer.tsx:127`, `ComponentSelectorModal.tsx:20, 33`, `App.tsx:6, 23` and `main.tsx:12` statically reference Pro modules. TS reports a missing module for `import()` with a literal string. Rollup probably also fails to resolve a dynamic import in a dead branch (I did not confirm this).
3. Vitest picks up every `**/*.test.*` file. The shared tests above import `@/lib/globalSectionConfig`.
4. `scripts/export-docs-links.test.ts` needs `docs-site/` (gitignored nested repo; `export-docs-links.mjs:80-81, 395-397`). It also scans `section-editor-kit-pro/includes` (`SCAN_ROOTS_REL`, line 79) and throws "scan root not found" (line 340).
5. `package.json` `lint:config:field-types` lints the Pro `configs/field-types` folder.
6. Packaging: `package-free.mjs` / `check-package.mjs` `SOURCE_STATUS_PATHS` assume the current layout and are shared with Pro scripts (`package-free.mjs:126-129`).

---

## 6. Proposed seams, with sizes

| # | Seam | Pro touchpoints it absorbs | Size |
|---|---|---|---|
| S1 | **Field component registry**: `registerFieldComponent(type, {load or component, compound, skeleton})` replacing the hard-coded maps in FieldRenderer | `FieldRenderer.tsx:125-129, 143, 159`; drop the GS flag. Decide whether free keeps `'global-section'` as a "known but unavailable" name (it is already in the free JSON schema and PHP), or PHP sends a list of unavailable types | S |
| S2 | **Field-type typing** that Pro can extend (declaration merging on a config map interface, or keep `'global-section'` as a name in free types) | `types/index.ts:63, 1079`; move `SectionDescentPath` (1530-1543) to Pro | S–M |
| S3 | **Section-selector tab registry**: `registerSelectorTab({id, label, isVisible(cms, ext), Component({onSelect})})`, plus optional free-owned locked-tab placeholder if an upsell is still wanted. The upsell copy is marketing, not Pro code | `ComponentSelectorModal.tsx:19-22, 32-34, 78-89, 208-210, 289-304`; `GreyedOutTab`, `upsell.ts`. Also make all 3 `onSelect` callers handle `syntheticConfig` the same way (`AddComponentButton:52-57`, `InsertionPoint:59-60`, `SectionPickerField`) | M |
| S4 | **Internal section-list registry**: `registerSectionList(name, configs)`, read by both the pre-mount reconcile and `App` | `main.tsx:12, 186-194`; `App.tsx:23, 185-188`. Must be filled **before** `initSectionEditors` reconciles. Without it, free turns `__global_wrapper__` into lostValues stubs (data kept; see `sectionsDataLayer.test.ts:4482`) | S |
| S5 | **Editor extension components** rendered inside the provider tree: `registerEditorComponent(C)`, where C returns null and runs effects. Safer for the rules of hooks than calling registered hooks | `App.tsx:6, 84-93` (orphan reconciliation) | S |
| S6 | **Extension data in `data-cms`**: a generic `extensions: {[ns]: unknown}` filled by a PHP filter (e.g. `sek/editor_cms_data`) and exposed as `useCms().extensions` | `CmsContext.tsx:77-79, 104-107`; `WordPressProvider.tsx:232-233, 244-245`; `TestCmsProvider.tsx`; PHP `MetaBox.php:75-110`, `AdminPages.php:576-608` (removes `SEK_PRO_PLUGIN_URL` and `getGlobalContentTypeConfig` from free's data path). The `postId === 0` sentinel becomes a Pro-owned flag | S–M |
| S7 | **Bootstrap split**: `src/editor/bootstrap.ts` exports `initSectionEditors()` and the registries; the free entry only calls init; the Pro entry registers, then calls init | `main.tsx:63-261` | M |
| S8 | **Build split**: free `vite.config.ts` (default outDir = free dist, no island inputs, no profile default to premium); separate Pro config | `vite.config.ts:8-20, 48, 69, 101-122`; `feature-flags.ts:20, 110`; `.d.ts:36-40`; profiles; `feature-flags.test.ts`. Remove the now-dead `FeatureFlagsProvider` fetch (`App.tsx:11, 208`) | M |
| S9 | **Strings**: move GS strings out of the shared objects | `editor.ts:74, 99-104`; `fields.ts:89-96` | S |
| S10 | **Move the admin islands to Pro**: four entries, own CSS, own React is fine (separate roots, pages without the editor) | `src/admin/**`; Pro `AdminPages.php` island enqueues + main-CSS borrowing (589-605 etc.) | S (move) + M (CSS) |
| S11 | **Comment cleanup + source denylist check for the public `src/`** (reuse check-package Tier A/B ideas) | comment-only lines listed in section 2 | S |
| S12 | **Test and infra split** | shared tests in section 5; `global-setup.ts` premium requirement; `export-docs-links` Pro/docs-site dependency; `lint:config:field-types` | M |

### Option A: two `src` folders, one premium build (recommended)
**Layout.** `src/` is free and public. `pro/src/` (or `section-editor-kit-pro/src`, private) contains `pro/src/main.tsx`, which imports free's `bootstrap`, registers into S1/S3/S4/S5, then calls `initSectionEditors()`. The Pro islands are extra inputs in Pro's Vite config, with `@` aliased to free `src` and `@pro` to `pro/src`.

**Benefits.**
- React, contexts, sonner, TanStack Query and Radix share one module graph, so there is no duplicate-instance hazard.
- This matches what happens today: lazy chunks already import contexts from the main chunk (Pro manifest: `GlobalSectionsTab-*.js` imports `CmsContext`, `editorStrings`, `GLOBAL_SECTION_WRAPPER_CONFIG` from `./main-*.js`).
- The Pro PHP replacement model stays unchanged.

**What it needs.**
- Pro's CSS entry must `@import` free's `index.css` and add `@source "../pro/src"`. Free's `@source "../src"` alone would miss Pro classes.
- A `tsconfig` for Pro that includes both trees.
- A Pro vitest config.

**Cost and risk.**
- Pro still ships a full copy of the editor, as it does today.
- The free version bundled inside Pro can drift from the installed free plugin. That is also true today; the PHP `SEK_PRO_REQUIRES_SEK_VERSION` guard covers it.
- Registration happens at module load, before init, so there is no ordering problem.

### Option B: Pro as a runtime extension bundle on top of the free bundle
**Requirements.**
- Free must stop calling init at import (`main.tsx:261`). It would await extension modules first, e.g. free reads `cmsData.extensions[].moduleUrl` and does `await import()` before reconciling, so S4 runs before reconcile.
- Pro must **not** bundle its own copies of React, `react/jsx-runtime`, react-dom, sonner, `@tanstack/react-query` or the free contexts.

**Why sharing is hard.**
- Free's chunks only export minified names (`import { W as CmsContext } from "./main-*.js"`).
- The vendor chunk is hashed (`vendor-react-Bx4iE92f.js`).
- Free's main entry exports nothing.

**Ways to share.**
1. **Window-global SDK.** `window.sek.sdk = {React, jsxRuntime, ReactDOM, useCms, useEditorState, useConfig, toast, ui…}`. Pro externalizes those packages and a plugin rewrites the imports to globals (rollup-plugin-external-globals style). JSX must point at a shim module for `jsxImportSource`.
2. **Import map via the WP Script Modules API.** Free requires WP 6.7. Free would emit stable-named entry modules for `@sek/editor-sdk`, `react` and `react/jsx-runtime` with `preserveEntrySignatures: 'strict'` and register them as script modules. Pro marks them external. **Unverified:** that WP 6.7's admin prints the import map. Free's main is currently a classic `wp_enqueue_script` patched to `type="module"`.

**Hazards.**
- sonner's module-level store: a Pro-bundled `toast` won't reach free's `<Toaster/>` (`App.tsx:193-201`).
- QueryClient context identity.
- `PortalContainerContext` must be the same instance for dialogs.
- Radix copies are OK only if self-contained.
- Tailwind: Pro needs its own scoped CSS, with a risk of a duplicate preflight/theme layer.
- The SDK becomes a public API: it needs versioning (`sdk.apiVersion`) and the PHP version guard.
- The global-sections edit page (`admin_page_sek-global-sections-edit`) would then need free's bundle enqueued there; today only Pro enqueues there.

**Size:** large. It would cut Pro's ZIP size and the version coupling, but needs a public SDK surface and much more e2e verification.

### Hybrid (practical)
Use Option A for the editor and S10 for the islands (a separate self-contained Pro build is safe there). Keep Option B as a later step: the registries in S1/S3/S4/S5 are the same API it would need, so they carry over.

---

## Risks and open points
- **The InsertionPoint / SectionPicker global-section path looks broken today** (section 2). The S3 refactor will touch it, so confirm in the browser first.
- **"Zero Pro code" needs a definition.** Many comments name Pro files and paths (`failures.ts`, `useMigrationFailureDrain.ts`, `sectionsDataLayer.ts`, the `parity-cases.json` `_meta`, `types/index.ts` docs). Decide whether names in comments count, and if so add a source-level denylist.
- **Free PHP is already public (mirror) and holds Pro-aware logic:** `getGlobalContentTypeConfig`, `global.yaml` validation, the `SEK_PRO_PLUGIN_URL` ternaries, and the Pro field-types path. The check-package allowlist accepts integration guards; the spec should say whether those lines stay.
- **`FeatureFlagsProvider` / `feature-flags.json` is dead at runtime.** Once global sections are registered at runtime the profiles become identical. Decide whether to drop the profile system or keep it for future field tiers.
- **Data safety:** without S4, a free-only install that loads a page saved with Pro global sections keeps them as lostValues stubs (preserved, not lost). Keep that behaviour and test it.
- **Ordering:** S4 and S1 must be filled before `reconcileValues` / `migrateFieldsLevel` in `main.tsx`. Registration after mount would orphan the wrappers.


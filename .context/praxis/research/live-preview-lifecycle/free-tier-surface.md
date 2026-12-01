# Enabling Live Preview in the SEK Free Tier — Enablement Surface

Research artefact for spec `live-preview-lifecycle`, Phase 2 (create-spec research). Produced 2026-07-15 by a codebase-exploration agent. Line references are as of commit c2febb3b.

## How the gate actually works (the key insight)

Live preview is gated by **exactly one mechanism**: the compile-time constant `__FEATURE_LIVE_PREVIEW__`, produced by `vite-plugins/feature-flags.ts` from `build-profiles/free.yaml`'s `features.live-preview: false`. There is **no PHP-side or license-side gating of preview anywhere** in the free plugin. Flipping the YAML flag is essentially the entire change.

The runtime `feature-flags.json` manifest (fetched by `FeatureFlagsContext`) contains a `features['live-preview']` boolean, but **nothing consumes it** — `useFeatureFlags()` has zero call sites reading `flags.features`. Only the compile-time constant matters; the manifest value is inert (a latent defense-in-depth wiring gap, noted but not in scope).

## (a) Exact change list

1. **`build-profiles/free.yaml`** — flip `features.live-preview: false` → `true`. Flows to the `__FEATURE_LIVE_PREVIEW__` constant (un-tree-shaking the `App.tsx` branches) and the emitted `dist/feature-flags.json`.
2. **`vite-plugins/feature-flags.test.ts:272`** — `expect(manifest.features['live-preview']).toBe(false)` in the free-profile manifest-shape test (block starts line 216) **will fail** after the flip; update to `true`. (Line 213 asserts premium `true` — unaffected.)

Nothing else. No PHP AssetLoader change, no route registration change, no ConfigLoader change.

## The `__FEATURE_LIVE_PREVIEW__` guards

`src/App.tsx`:
- L35–39: preview imports (`usePreview`, `PreviewStatus`, `PreviewScrollProvider`, `PreviewPanel`, `PreviewPanelHandle`) — tree-shaken only because referenced solely inside guarded branches.
- **L107** `if (__FEATURE_LIVE_PREVIEW__) { ... }` — guards the hooks block: `useRef<PreviewPanelHandle>`, `previewEnabled = !!config.preview`, `postId` derivation, `usePreview({...})`, `scrollToSection` callback (eslint-disable for rules-of-hooks; branch is compile-time constant).
- **L146** `if (__FEATURE_LIVE_PREVIEW__ && previewEnabled) { ... }` — guards the two-column preview layout return (`PreviewScrollProvider` + `PreviewPanel`).

`src/integrations/yoast/index.ts`:
- **L77**: `const DEBOUNCE_WINDOW_MS = __FEATURE_LIVE_PREVIEW__ ? 500 : 1000`. A **behaviour rider**: the free build's Yoast analysis debounce tightens 1000ms → 500ms on flip (to stay in cadence with the preview panel).

No other guards exist in `src/`. `feature-flags.d.ts` declares the constant. Note `src/contexts/PreviewScrollContext.tsx` and `ComponentList.tsx`'s unconditional `usePreviewScroll()` are already in the free bundle regardless (noop default); only the value-supplying `PreviewScrollProvider` is guarded.

## (b) What changes in a free build

1. Preview panel UI appears when a post-type config sets `preview: true` (two-column grid, `sek-editor--preview-active`, `PreviewPanel` iframe host).
2. **Both flag AND config required**: `previewEnabled = !!config.preview` (L111); render gate is `__FEATURE_LIVE_PREVIEW__ && previewEnabled` (L146). Free installs see the panel only on opted-in post types.
3. `config.preview` / `config.previewDebounce` already flow unconditionally (`ConfigLoader.php:154-159`, `MetaBox.php`; `post-type.schema.json:473-478`).
4. Yoast debounce tightens to 500ms.
5. The frontend preview pipeline (PHP `PreviewController`, `/sek-preview/{id}/{full|fragments|popup}` route, `preview.ts` iframe script) is **already fully present and active in free** — previously unreachable only because the panel was gated.

### Already-ungated PHP infrastructure (confirms nothing to add)

- `section-editor-kit.php`: `registerRewriteRule` (L75, `init`) and `handleTemplateRedirect` (L77, `template_redirect`) registered unconditionally.
- `PreviewController.php`: rewrite pattern (L7); `injectPreviewScripts` (~L296-323) — ungated.
- `AssetLoader.php` L182 `getPreviewScriptUrl()` — ungated; `preview.ts` is an unconditional Rollup input (`vite.config.ts` L87, NOT wrapped in `!isFreeBuild()` unlike the premium admin islands L95-115).

## (c) Tests asserting current free=off state

1. **`vite-plugins/feature-flags.test.ts:272`** — must update (see change list).
2. **`src/integrations/yoast/index.test.ts`** — L28 `vi.stubGlobal('__FEATURE_LIVE_PREVIEW__', false)`, L243 asserts 1000ms. Stubs the constant explicitly, independent of build profile — will NOT break. Consider adding a `true` → 500ms case for coverage (optional).

No PHP test asserts the flag. `PreviewControllerTest.php` and both `AssetLoaderTest.php` files test the preview script/route unconditionally and pass today. `src/types/previewConfig.test.ts` is flag-independent.

## (d) Gating NOT anticipated / surprises

- **The premium plugin has NO live-preview-specific code that free lacks.** All `preview` hits in `section-editor-kit-pro/` are the unrelated migrations-preview feature (`/sek/v1/migrations/preview`, `handleMigrationsPreview`, `collectPreviewEntriesForPost`; `AdminPages.php:325` `'preview' => false` for synthetic migration context). Pro's `AssetLoader::getPreviewScriptUrl()` is an identical copy. **After the flip, free reaches full live-preview parity with premium.**
- **The runtime manifest gate is a latent no-op** (see above).
- **`featureFlagsUrl` points to the pro dist when premium is active** (`MetaBox.php:70-72`, `AdminPages.php:432-434`) — irrelevant to preview; noted as the only `isPremium` branch near the flag plumbing.
- **No upsell/premium UI for preview exists** anywhere (searched src/ and PHP). `src/strings/editor.ts` L116-123 has neutral preview strings. Nothing to remove.

## (e) Free-bundle growth estimate

Newly included in the free `main` bundle: `PreviewPanel.tsx` (~192 lines), `usePreview.ts` (~267 lines, pulls `walkSectionArrays`/`valuesRecord`), the `PreviewScrollProvider` export. No new third-party deps (native iframe + postMessage). **Qualitatively small** — a few KB to low-tens-of-KB minified, dwarfed by existing React/Radix vendor chunks. The frontend `preview` entry is a separate Rollup output already built in free: zero delta there.

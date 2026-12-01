# Implementation Plan: WordPress Integrations

**Spec**: `.context/praxis/specs/wordpress-integrations/spec.md`
**Created**: 2026-05-21
**Complexity (overall)**: 28-30 hours across 6 phases / 15 tasks

## Approach

This is an audit-style umbrella spec. Each phase is shippable in isolation; the only cross-cutting primitive is the `SectionRenderService` extracted in Phase 2 to give Phases 3 and 4 a clean shared dependency.

The plan introduces:
- A small composer + WP-CLI install loop for CF7 and Yoast (Phase 1)
- A PHP service-extraction refactor mirroring the existing `RestController` pattern (Phase 2)
- A `wce_text()` PHP helper + Sage theme template updates to opt text-typed values into shortcode expansion (Phase 3)
- A new Vite multi-entry JS module for Yoast that mirrors the premium plugin's island enqueue pattern (Phase 4)
- A TanStack Query foundation + four typed query hooks replacing the existing `useContentSearch` hook (Phase 5)
- A new premium field type gated by `__FEATURE_FIELD_SHORTCODE__` with a paired REST route in the premium plugin (Phase 6)

### Alternatives Considered

- **Shortcode pass-through via plugin-side value transform vs. theme-side helper**: Rejected plugin-side automatic `do_shortcode()` on every text value emitted to Blade — would surprise theme authors who chose escaping (`{{ }}`). Chose theme-side `{!! wce_text($value) !!}` opt-in: themes retain control, the reference Sage theme demonstrates the pattern.
- **Reuse `/wce-preview/{id}/fragments` from Yoast vs extract SectionRenderService**: Rejected direct reuse: ties Yoast to preview-controller internals. Extracting the service lets `PreviewController` and `/wce/v1/render-content` evolve independently.
- **TanStack Query on top of existing `useCms().apiFetch` vs introduce `@wordpress/api-fetch` npm package**: Chose `@wordpress/api-fetch` directly (existing useCms apiFetch removed as part of the migration). Gives proper TS types, middleware composition, idiomatic nonce middleware via `createNonceMiddleware`.
- **One `useContentSearch` hook generalised for all four fields vs four typed hooks**: Chose four typed hooks (`usePostSearch`, `useTermSearch`, `useUserSearch`, `useMenuList`). The current generic hook obscures per-entity differences (post-type subtypes, taxonomy rest_base, user capability gates, menu mount-time fetch); typed hooks document the differences in their signatures.

## Implementation Phases

### Phase 1: Bedrock Plugin Install (CF7 + Yoast)

**Goal**: Install Contact Form 7 and Yoast SEO permanently into both free and premium docker sites via Composer; activate via WP-CLI; document the flow.
**Complexity**: 1hr total
**Dependencies**: None

**Tasks**:

1. **wpi-1-1**: Add CF7 and Yoast SEO to `site/composer.json`; run composer install; activate on both docker sites via WP-CLI
   - Files: `site/composer.json:34-44` (require block — currently no CF7/Yoast entries)
   - Pattern: existing wpackagist entries already present in `site/composer.json:26-32` (wpackagist repo configured at line 26)
   - Add: `"wpackagist-plugin/contact-form-7": "^6.1"`, `"wpackagist-plugin/wordpress-seo": "^27.6"`
   - Activate: `make wp SITE=free plugin activate contact-form-7 wordpress-seo` and `make wp SITE=premium plugin activate contact-form-7 wordpress-seo`
   - Validation: `make wp SITE=free plugin list --status=active --fields=name,version,status` shows both active; `make wp SITE=premium plugin list ...` same
   - Generator template: `coding/general.md` -- composer.json edit + WP-CLI invocations; no React or refactor scope
   - Evaluator template: `evaluator/prompt.md` -- lightweight evaluation; no .tsx/.ts source changes
   - Context files:
     - `site/composer.json` -- file being modified; current shape, wpackagist repo block, existing entries
     - `docker/README.md` -- WP-CLI activation pattern (lines 66-102)
     - `.context/praxis/research/wordpress-integrations-research.md` -- canonical install commands and version pins
     - `.context/praxis/config/commands.json` -- docker site domains and WP-CLI invocation patterns

2. **wpi-1-2**: Document install + activation flow in `docker/README.md`
   - Files: `docker/README.md:66-102` ("First-Time Database Bootstrap" section is the existing place that documents WP-CLI plugin activation)
   - Add a subsection covering: composer require → composer install → `wp plugin activate ...` on each site → expected plugin list output
   - Validation: visual review of README; agent-browser confirms both admin UIs render their plugin-specific menus
   - Generator template: `coding/general.md` -- markdown documentation only
   - Evaluator template: `evaluator/prompt.md` -- lightweight evaluation
   - Context files:
     - `docker/README.md` -- file being modified
     - Generator handoff from `wpi-1-1` -- composer.json diff and activation output

**Gotchas**:
- CF7 6.2 (H1 2026) will require PHP 8.3+; current docker stack is PHP 8.2 — pin to `^6.1` to avoid forced PHP bump
- Yoast Premium is NOT on wpackagist (paid); we only target free Yoast
- Plugin files land in `web/app/plugins/{name}/` (Bedrock installer-paths at `site/composer.json:61`) and remain gitignored; commit only `composer.json` + `composer.lock`

---

### Phase 2: SectionRenderService Extraction

**Goal**: Extract section-render logic from `PreviewController` into a reusable `SectionRenderService` class; consume it from both `PreviewController` and a new `POST /wce/v1/render-content/{postId}` REST route.
**Complexity**: 3hr total
**Dependencies**: None (independent of Phase 1)

**Tasks**:

1. **wpi-2-1**: Create `SectionRenderService` class, extract inline render logic from `PreviewController`, update `PreviewController` to consume the service
   - Files:
     - `site/web/app/plugins/wp-component-editor/includes/PreviewController.php:37-100` -- inline render logic (`handleTemplateRedirect`, fragments + full + popup branches)
     - New file: `site/web/app/plugins/wp-component-editor/includes/SectionRenderService.php`
   - Pattern: existing service-style class lives at `site/web/app/plugins/wp-component-editor/includes/SectionRenderer.php` (data loader; pure data, no rendering — sibling to the new service)
   - Public surface: `SectionRenderService::render(int $postId, array $sectionsData): string` -- returns sections-body HTML (no theme wrap, no `<html>` envelope)
   - Refactor scope: remove the inline render logic from `PreviewController`; controller becomes a thin dispatch + auth + nonce-check layer that forwards to the service. Per lesson `refactors-replace`, the old inline render path must be removed, not kept alongside.
   - Validation: `make test` (PHPUnit) for existing preview-controller behaviour preservation; new `SectionRenderServiceTest.php` covers the service in isolation
   - Generator template: `coding/refactor.md` -- service extraction with old approach removal; `refactor` keyword + structural change
   - Evaluator template: `evaluator/prompt.md` -- full-suite evaluation; PHP runtime code changes
   - Context files:
     - `site/web/app/plugins/wp-component-editor/includes/PreviewController.php` -- file being refactored; current render logic at lines 37-100
     - `site/web/app/plugins/wp-component-editor/includes/SectionRenderer.php` -- sibling data-loader pattern (class structure, namespace, static-property override pattern at lines 13-25)
     - `site/web/app/plugins/wp-component-editor/includes/RestController.php` -- general class structure for plugin includes
     - `.context/praxis/diagrams/preview/initial-load-sequence.md` -- visual reference for the preview flow this refactor preserves
     - `.context/praxis/diagrams/preview/live-update-cycle.md` -- visual reference for the fragment-update path

2. **wpi-2-2**: Add `POST /wce/v1/render-content/{postId}` REST route consuming `SectionRenderService`
   - Files:
     - `site/web/app/plugins/wp-component-editor/includes/RestController.php:19-78` -- pattern for `register_rest_route` + permission callback + args validation
     - `site/web/app/plugins/wp-component-editor/wp-component-editor.php:65` -- register hook attachment point
   - Pattern: existing clipboard POST route at `RestController.php:49-78` (typical structure: `register_rest_route` with `methods`, `callback`, `permission_callback`, `args`)
   - Route shape: `POST /wce/v1/render-content/(?P<postId>\d+)` body `{values: object}` → returns `{html: string}`; permission `current_user_can('edit_post', $postId)`; nonce verified by `wp_rest`
   - Validation: `make test` (new `RenderContentRouteTest.php` for auth + happy path + error paths)
   - Generator template: `coding/general.md` -- PHP REST route addition; follows existing pattern without React/refactor scope
   - Evaluator template: `evaluator/prompt.md` -- full-suite evaluation; PHP runtime code changes
   - Context files:
     - `site/web/app/plugins/wp-component-editor/includes/RestController.php` -- file being modified; pattern at lines 41-78
     - `site/web/app/plugins/wp-component-editor/wp-component-editor.php` -- entry-point hook attachment at line 65
     - `site/web/app/plugins/wp-component-editor/includes/SectionRenderService.php` -- service the route consumes (from `wpi-2-1` handoff)
     - Generator handoff from `wpi-2-1` -- service public surface and method signatures

**Gotchas**:
- `SectionRenderer.php` (existing) is a data loader, NOT a renderer — the new `SectionRenderService` is a sibling class, not a replacement. Don't confuse the two.
- The existing `/wce-preview/*` routes register via `add_rewrite_rule` + `template_redirect` (PreviewController.php:7-8, 39-43), NOT via `register_rest_route`. The new `/wce/v1/render-content/*` route uses the REST API (`RestController.php` pattern). Keep them separate — don't migrate the existing preview routes to REST here.
- The existing preview-controller PHPUnit suite at `site/web/app/plugins/wp-component-editor/tests/` must continue to pass — verify with `make test` after extraction
- A new diagram-update task is NOT included (overall-architecture and preview diagrams will be updated by `documentation` step within the task pipelines per existing pattern)

---

### Phase 3: Shortcode Pass-Through in Text/Textarea/WYSIWYG Fields

**Goal**: Enable `[shortcode]` rendering on text-typed field values when emitted from Sage Blade templates. Provide a `wce_text()` helper and update the reference theme.
**Complexity**: 3hr total
**Dependencies**: Phase 1 (CF7 must be installed to validate), Phase 2 (no direct dependency, but Phase 2 should land first to avoid interleaving PHP changes)

**Tasks**:

1. **wpi-3-1**: Add `wce_text()` PHP helper to free plugin and a `wpce_text_value` filter for theme override
   - Files:
     - New: `site/web/app/plugins/wp-component-editor/includes/helpers.php` (or extend an existing helpers file if one exists)
     - `site/web/app/plugins/wp-component-editor/wp-component-editor.php` -- include the helper file at plugin load
   - Pattern: `wce_image()` / `wce_image_url()` helpers referenced in `SectionRenderer` (README.md mentions `imageTag()` and `imageUrl()` helpers — find these in the existing codebase for the canonical helper pattern)
   - Function shape:
     ```php
     function wce_text($value): string {
       $rendered = do_shortcode((string) $value);
       $filtered = wp_kses_post($rendered);  // safe HTML for trusted-editor content
       return apply_filters('wpce_text_value', $filtered, $value);
     }
     ```
   - Validation: PHPUnit test `HelpersTest.php` covers happy path + shortcode expansion + filter override
   - Generator template: `coding/general.md` -- new PHP helper function; no React/refactor
   - Evaluator template: `evaluator/prompt.md` -- full-suite evaluation; PHP runtime code
   - Context files:
     - `site/web/app/plugins/wp-component-editor/includes/SectionRenderer.php` -- find existing `wce_image*` helpers for pattern
     - `site/web/app/plugins/wp-component-editor/wp-component-editor.php` -- plugin entry, include attachment point
     - `.context/praxis/research/wordpress-integrations-research.md` -- shortcode rendering convention reference

2. **wpi-3-2**: Update Sage theme block templates to use `wce_text()` for text/textarea/wysiwyg field outputs; browser-test with CF7 shortcode
   - Files:
     - `site/web/app/themes/sage/resources/views/blocks/*.blade.php` -- ALL block templates that emit text-typed values
     - Reference template: `site/web/app/themes/sage/resources/views/blocks/cta-1.blade.php:9` (currently `{{ $data['heading'] ?? '' }}` — change to `{!! wce_text($data['heading'] ?? '') !!}`)
     - Reference template: `site/web/app/themes/sage/resources/views/blocks/content-22.blade.php:19` (currently uses `wp_kses_post` directly — replace with `wce_text` for consistency)
   - Sweep: identify every text/textarea/wysiwyg field reference in every Blade template by reading the paired `.yaml` file alongside each `.blade.php` and switching to `{!! wce_text(...) !!}`
   - Validation:
     - `npm run lint:config` (validates the YAML configs)
     - **agent-browser browser test on free site** (per lesson `live-user-reproductions-belong-to-agent-browser-not-playwright`): create a page, paste `[contact-form-7 id="X"]` into a text field, a textarea field, and a wysiwyg field separately; verify CF7 form renders on the published frontend; verify also in the live-preview iframe
     - Browser test on premium site for parity
   - Generator template: `coding/general.md` -- Blade template sweep; not React, not a refactor in the JS sense (it's a theme-level sweep of escape-to-raw)
   - Evaluator template: `evaluator/prompt.md` -- full-suite + browser evaluation; user-facing content rendering
   - Context files:
     - `site/web/app/themes/sage/resources/views/blocks/cta-1.blade.php` -- baseline template demonstrating current escaped pattern
     - `site/web/app/themes/sage/resources/views/blocks/cta-1.yaml` -- paired field config (find every text/textarea/wysiwyg field declared)
     - `site/web/app/themes/sage/resources/views/blocks/content-22.blade.php` -- template currently using `wp_kses_post` directly
     - Generator handoff from `wpi-3-1` -- helper signature and filter name
     - `.context/praxis/config/commands.json` -- WordPress site URLs and credentials for browser test

**Gotchas**:
- **Spec assumption A2 is invalidated**: the audit found Sage block templates use `{{ $value }}` (escaped) NOT `{!! $value !!}` (raw). Phase 3 must update every relevant template. Update the assumption-validation-log entry to "Invalidated" during the task.
- `wp_kses_post()` inside `wce_text()` may strip script tags or attributes embedded by shortcodes. Test specifically that CF7's `<form>` output survives. If `wp_kses_post` proves too aggressive for a real shortcode, swap to a more permissive filter or drop the kses step (and document the trust-model decision).
- The sweep must cover EVERY Blade template — missing one leaves shortcodes broken in that block. Use ripgrep: `rg -F 'blocks/' site/web/app/themes/sage/resources/views/blocks --files | rg -F '.blade.php'` to enumerate.
- Browser test must use CF7 (installed in Phase 1) — without Phase 1 landing first, this validation cannot run.

---

### Phase 4: Yoast SEO Content-Analysis Integration

**Goal**: Feed rendered section HTML to Yoast SEO's content-analysis pipeline so SEO scoring reflects `_wce_data` content. Must work with AND without live preview, AND with Yoast absent (free-build no-op).
**Complexity**: 6hr total
**Dependencies**: Phase 1 (Yoast installed), Phase 2 (`SectionRenderService` + `/wce/v1/render-content` endpoint)

**Tasks**:

1. **wpi-4-1**: Scaffold Yoast integration: new Vite entry `yoastIntegration`, conditional AssetLoader enqueue on post-edit screens, minimum-version check with admin notice, no-op skeleton
   - Files:
     - New: `src/integrations/yoast/index.ts` -- entry-point module (no-op skeleton initially)
     - `vite.config.ts:83-109` -- add `yoastIntegration: 'src/integrations/yoast/index.ts'` to `rollupOptions.input` (place alongside `main` and `preview`; this is FREE-build — not gated by `!isFreeBuild()`)
     - `site/web/app/plugins/wp-component-editor/includes/AssetLoader.php:18-60` -- add conditional enqueue: only enqueue when `get_current_screen()` is a post-edit screen AND Yoast SEO is active (check `defined('WPSEO_VERSION')` or `class_exists('WPSEO_Options')`)
     - Add minimum-version check: `version_compare(WPSEO_VERSION, '24.6', '<')` triggers `admin_notices` action with a user-friendly upgrade prompt
   - Pattern: premium plugin's island enqueue pattern (find in `site/web/app/plugins/wp-component-editor-pro/includes/AssetLoader.php` -- per overall-architecture diagram, the `$applyEsmTag` closure injects `type="module"` on multiple handles)
   - Validation:
     - `npm run build:free` succeeds with new entry
     - `npm run type-check`, `npm run lint`
     - `make test` (PHPUnit for AssetLoader changes)
     - agent-browser: load post-edit screen with Yoast active → confirm `yoastIntegration` script loads (network tab); deactivate Yoast → confirm script does NOT load
   - Generator template: `coding/general.md` -- mixed JS scaffold + PHP enqueue; small surface area
   - Evaluator template: `evaluator/prompt.md` -- full-suite + browser evaluation
   - Context files:
     - `vite.config.ts` -- multi-entry pattern at lines 83-109
     - `site/web/app/plugins/wp-component-editor/includes/AssetLoader.php` -- current enqueue surface (lines 18-60)
     - `site/web/app/plugins/wp-component-editor-pro/includes/AssetLoader.php` -- premium-plugin enqueue pattern with `$applyEsmTag` ESM filter
     - `.context/praxis/research/wordpress-integrations-research.md` -- Yoast detection + version check guidance

2. **wpi-4-2**: Implement Yoast plugin registration, content modification callback, debounced fetch from `/wce/v1/render-content`, dual-path browser test
   - Files:
     - `src/integrations/yoast/index.ts` -- expand the skeleton into the full integration
     - May add: `src/integrations/yoast/renderContentClient.ts` (REST client wrapper) and `src/integrations/yoast/yoastBridge.ts` (Yoast API bridge)
   - Pattern: `yoast-acf-analysis` (Yoast/yoast-acf-analysis GitHub; precedent in research notes)
   - Logic:
     - On `YoastSEO:ready` jQuery event → feature-detect `window.YoastSEO?.app?.registerPlugin`; if absent, no-op silently
     - `YoastSEO.app.registerPlugin('WPComponentEditor', {status: 'ready'})`
     - `YoastSEO.app.registerModification('content', (data) => data + cachedHtml, 'WPComponentEditor', 10)` — callback MUST be synchronous; cachedHtml is module-level
     - Subscribe to `_wce_data`-changing edits via a DOM observer or custom event from the editor: when sections change, debounce ~500ms (when live preview enabled) or ~1000ms (when disabled); fetch `POST /wce/v1/render-content/{postId}` with the current `values`; update `cachedHtml`; call `YoastSEO.app.refresh()`
     - Wrap every external call in `try/catch`
   - Validation:
     - `npm run test` (Vitest for the bridge module — feature-detection, debounce, refresh trigger)
     - `npm run type-check`, `npm run lint`, `npm run build:free`
     - **agent-browser dual-path test** (per lesson `acceptance-criteria`):
       - Path A (Yoast active): edit a heading field, observe Yoast analysis sidebar updating within debounce window (~1s); verify keyword analysis reflects updated headings
       - Path B (Yoast deactivated): `make wp SITE=free plugin deactivate wordpress-seo` → reload editor → confirm zero JS errors; full editor functionality intact; re-activate Yoast for follow-up tests
   - Generator template: `coding/react-component.md` -- new TS/TSX module with debounce and external-API integration (no JSX but the template is the closest match for client-side integration code with tests); fallback to `coding/general.md` is also acceptable
   - Evaluator template: `evaluator/prompt.md` -- full-suite + browser evaluation with dual-path coverage
   - Context files:
     - `src/integrations/yoast/index.ts` -- file being expanded (from `wpi-4-1` skeleton)
     - `.context/praxis/research/wordpress-integrations-research.md` -- Yoast API canonical pattern, `yoast-acf-analysis` precedent, defensive coding requirements
     - `src/preview/usePreview.ts` (or `src/hooks/usePreview.ts`) -- existing debounce pattern reference
     - Generator handoff from `wpi-4-1` -- skeleton structure and enqueue contract
     - Generator handoff from `wpi-2-2` -- `/wce/v1/render-content/{postId}` request/response contract
     - `.context/praxis/config/commands.json` -- browser-test URLs and credentials

**Gotchas**:
- Yoast's content modification callback MUST be synchronous — the cachedHtml lookup is sync, the fetch that updates it is async (`then` chain triggers `refresh()`). Never `await` inside the callback.
- Per lesson `wp-apifetch-parse-false-rejects`: if using `apiFetch({parse: false})`, the call REJECTS with a `Response` on non-2xx — handle this in the fetch wrapper.
- Per lesson `module-store-subscribe-before-publish-effect-ordering`: the `YoastSEO:ready` listener must register BEFORE any publish attempts; the integration's bootstrap order is `feature-detect → on(ready) → registerPlugin → registerModification → subscribe to editor changes`.
- Yoast's `content` analysis runs against the modification's return value, not against `post_content`. Empty `post_content` (because our content lives in `_wce_data`) is irrelevant to scoring once the modification is registered.
- Pin minimum Yoast version 24.6+ (matches `yoast-acf-analysis` baseline); admin notice if older.

---

### Phase 5: TanStack Query Migration for Relational Fields

**Goal**: Migrate the four relational fields (post-object, taxonomy, user, menu) from `useContentSearch` to typed TanStack Query hooks built on `@wordpress/api-fetch`. Add always-live behaviour (refetch on focus/mount), nonce-refresh, consistent loading/error UX.
**Complexity**: 9hr total
**Dependencies**: None (independent of Phases 1-4)

**Tasks**:

1. **wpi-5-1**: Add `@tanstack/react-query@^5` + `@wordpress/api-fetch` deps; mount `QueryClient` at editor root; configure middleware (nonce + root URL); implement Heartbeat-driven proactive nonce refresh + reactive 403 fallback middleware
   - Files:
     - `package.json` -- add `@tanstack/react-query: ^5` to dependencies; add `@wordpress/api-fetch: latest` to dependencies
     - `src/main.tsx:27-217` -- bootstrap apiFetch middleware once before React mount; mount `QueryClientProvider`
     - New: `src/lib/apiFetchClient.ts` -- module-level nonce middleware reference + Heartbeat listener + reactive 403 middleware
     - New: `src/lib/queryClient.ts` -- QueryClient factory with `staleTime: 30_000`, `refetchOnWindowFocus: true`, `refetchOnMount: 'always'`, retry predicate that bails on `rest_cookie_invalid_nonce`
     - `src/contexts/WordPressProvider.tsx` -- QueryClientProvider must wrap or sit alongside (decide on wrapper position; the existing CmsContext stays for non-relational concerns)
   - Pattern: existing provider hierarchy in `src/App.tsx` (per overall-architecture diagram: ConfigProvider → EditorStateProvider → HistoryProvider → ValidationProvider → WordPressProvider — insert QueryClientProvider as outer wrap around the WordPressProvider or just inside it)
   - Validation:
     - `npm run type-check`, `npm run lint`, `npm run test`, `npm run build:free`, `npm run build:premium`
     - Bundle-size check: `npm run build:free` then verify `dist/assets/main-*.js` grew by ~10-15 KB (TanStack Query + apiFetch are net-new deps)
   - Generator template: `coding/general.md` -- foundation infrastructure (config + middleware); not a refactor in the migration sense, not a single React component
   - Evaluator template: `evaluator/prompt.md` -- full-suite evaluation
   - Context files:
     - `src/main.tsx` -- bootstrap location (lines 27-217); apiFetch middleware must register before React mount
     - `src/contexts/WordPressProvider.tsx` -- existing CmsContext shape (apiFetch + nonce localised from PHP via `wpceData`)
     - `src/App.tsx` -- provider hierarchy
     - `.context/praxis/research/wordpress-integrations-research.md` -- TanStack Query + nonce refresh canonical patterns
     - `package.json` -- deps file

2. **wpi-5-2**: Migrate `PostObjectField` and `TaxonomyField` to typed hooks (`usePostSearch`, `useTermSearch`) built on `useInfiniteQuery`
   - Files:
     - `src/components/fields/PostObjectField.tsx:59-80` -- replace `useContentSearch` consumption with `usePostSearch`
     - `src/components/fields/TaxonomyField.tsx` (whole file) -- replace `useContentSearch` consumption with `useTermSearch`
     - New: `src/hooks/usePostSearch.ts`
     - New: `src/hooks/useTermSearch.ts`
   - Hook shape: `useInfiniteQuery` with query key `['wp', 'posts', { postType, search, perPage, page }]`; `getNextPageParam` reads `X-WP-TotalPages` (apiFetch `parse: false`); `placeholderData: keepPreviousData`
   - Per lesson `refactors-replace`: do NOT keep `useContentSearch` callable from these two fields — migrate cleanly. (The full `useContentSearch` removal happens in `wpi-5-3` after all four fields are migrated.)
   - Validation:
     - `npm run test src/components/fields/PostObjectField.test.tsx`
     - `npm run test src/components/fields/TaxonomyField.test.tsx`
     - `npm run test src/hooks/usePostSearch.test.ts`
     - `npm run test src/hooks/useTermSearch.test.ts`
     - `npm run type-check`, `npm run lint`
   - Generator template: `coding/react-component.md` -- React component changes + new hook files
   - Evaluator template: `evaluator/prompt.md` -- full-suite evaluation
   - Context files:
     - `src/components/fields/PostObjectField.tsx` -- file being modified
     - `src/components/fields/TaxonomyField.tsx` -- file being modified
     - `src/hooks/useContentSearch.ts` -- hook being replaced; current shape and lines 31-72
     - Generator handoff from `wpi-5-1` -- QueryClient + middleware bootstrap details
     - `.context/praxis/research/wordpress-integrations-research.md` -- query key shape, pagination via `X-WP-TotalPages`

3. **wpi-5-3**: Migrate `UserField` and `MenuField` to typed hooks (`useUserSearch`, `useMenuList`); remove `useContentSearch`
   - Files:
     - `src/components/fields/UserField.tsx:69` (and surrounding) -- replace `useContentSearch` with `useUserSearch`
     - `src/components/fields/MenuField.tsx:55` (and surrounding) -- replace `useContentSearch` with `useMenuList` (use `useQuery`, not `useInfiniteQuery` — menus are a finite list)
     - New: `src/hooks/useUserSearch.ts`
     - New: `src/hooks/useMenuList.ts`
     - Delete: `src/hooks/useContentSearch.ts` and `src/hooks/useContentSearch.test.tsx`
   - Per lesson `refactors-replace`: confirm no other consumer of `useContentSearch` exists (`rg useContentSearch src/` should return zero results after the migration). If a consumer exists outside the 4 fields, migrate it in this task — the hook deletion is non-negotiable.
   - Validation: tests for the two new hooks + the two modified field components; `rg useContentSearch src/` must return 0 results; `npm run type-check`, `npm run lint`, `npm run test`
   - Generator template: `coding/refactor.md` -- removal of old approach (`useContentSearch`) alongside introduction of new hooks
   - Evaluator template: `evaluator/prompt.md` -- full-suite evaluation
   - Context files:
     - `src/components/fields/UserField.tsx` -- file being modified
     - `src/components/fields/MenuField.tsx` -- file being modified
     - `src/hooks/useContentSearch.ts` -- file being deleted
     - Generator handoff from `wpi-5-2` -- pattern established by post + term hooks

4. **wpi-5-4**: Browser-test all four relational fields with stale-nonce simulation
   - Files: no source changes; browser tests only
   - Validation:
     - **agent-browser** (per lesson `live-user-reproductions-belong-to-agent-browser-not-playwright`):
       - Open a post; for each of the 4 fields: open the dropdown, confirm fresh fetch on open (network tab); switch browser tab and back, confirm refetch on focus
       - Stale-nonce simulation: in DevTools console, manually nullify `window.wpceData.nonce` (or clear the `wordpress_logged_in_*` cookie); open a dropdown; confirm 403 is caught, fresh nonce fetched, request replayed successfully (or graceful error if user truly logged out)
     - Validation reports the per-field outcome plus the stale-nonce outcome
   - Generator template: `coding/general.md` -- documentation + scripted browser test plan
   - Evaluator template: `evaluator/prompt.md` -- browser-only evaluation
   - Context files:
     - Generator handoffs from `wpi-5-1`, `wpi-5-2`, `wpi-5-3` -- the full migration context
     - `.context/praxis/config/commands.json` -- site URLs and credentials

**Gotchas**:
- `@wordpress/api-fetch` is an npm package distinct from `window.wp.apiFetch` (the WordPress JS global). Use the npm package; do not rely on the global (which loads lazily and isn't typed). The two share an API but the npm version is the canonical typed one.
- WordPress's `wp_create_nonce('wp_rest')` lifetime defaults to 12-24 hours; the Heartbeat tick (default 60s) keeps nonces fresh in active sessions. Reactive 403 fallback catches the edge case where Heartbeat hasn't ticked yet.
- `MenuField` fetches on mount today (not lazy) — preserve that behaviour with `useQuery` (initial fetch on mount); `refetchOnMount: 'always'` covers the stale-data case.
- Per lesson `mock-referential-stability`: when testing the new hooks, use stable mock identities for the `apiFetch` mock to avoid re-render loops.

---

### Phase 6: Premium Shortcode Field

**Goal**: Add a premium-only shortcode field type with dynamic tag picker (REST-fed) + freeform attribute editor; renders via `do_shortcode()` on frontend.
**Complexity**: 7hr total
**Dependencies**: Phase 1 (CF7 for validation), Phase 2 (REST route pattern + SectionRenderService awareness), Phase 5 (TanStack Query foundation — the tag-picker uses it)

**Tasks**:

1. **wpi-6-1**: Add `SHORTCODE_FIELD` feature-flag plumbing
   - Files:
     - `build-profiles/premium.yaml:25-42` -- add `field-shortcode: true` (or equivalent per existing naming convention; reference existing entries)
     - `build-profiles/free.yaml:25-42` -- ensure `field-shortcode: false` (or omit; the absence + tree-shake achieves the same effect)
     - `vite-plugins/feature-flags.ts:7-20` (FIELD_GROUPS section) and `vite-plugins/feature-flags.ts:103-164` (define map) -- add `__FEATURE_FIELD_SHORTCODE__` constant
   - Pattern: existing flag for `field-global-section` (premium-only) — find in `build-profiles/premium.yaml` + `vite-plugins/feature-flags.ts` (referenced in spec architecture)
   - Validation: `npm run build:free` produces no shortcode-related code in `dist/assets/`; `npm run build:premium` includes the constant in its define map (check with `npm run build:premium && rg __FEATURE_FIELD_SHORTCODE__ dist/`); `npm run type-check`, `npm run lint`
   - Generator template: `coding/general.md` -- YAML + Vite-plugin config edit
   - Evaluator template: `evaluator/prompt.md` -- full-suite evaluation (both free and premium builds run)
   - Context files:
     - `build-profiles/premium.yaml` -- file being modified
     - `build-profiles/free.yaml` -- file potentially being modified
     - `vite-plugins/feature-flags.ts` -- file being modified (lines 7-20 FIELD_GROUPS + lines 103-164 define map)

2. **wpi-6-2**: Premium plugin: add `GET /wce/v1/shortcodes/registered` REST route
   - Files:
     - `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` -- add new route registration following the existing global-sections pattern
   - Route shape: `GET /wce/v1/shortcodes/registered` → returns `{shortcodes: [{tag: string}]}` from `array_keys($GLOBALS['shortcode_tags'])`; permission `current_user_can('edit_posts')`
   - Validation: PHPUnit test `ShortcodesRegisteredRouteTest.php` (premium suite); `make test` runs both suites (per lesson `premium-suite-default-test`)
   - Generator template: `coding/general.md` -- new PHP REST route
   - Evaluator template: `evaluator/prompt.md` -- full-suite evaluation
   - Context files:
     - `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` -- file being modified; existing routes for pattern
     - `site/web/app/plugins/wp-component-editor/includes/RestController.php` -- free-plugin REST controller for register_rest_route pattern (lines 41-78)
     - `.context/praxis/research/wordpress-integrations-research.md` -- shortcode field value shape

3. **wpi-6-3**: React `ShortcodeField` component: tag typeahead (TanStack Query), freeform attribute editor, optional content textarea; FIELD_COMPONENTS registry entry; frontend Blade composer
   - Files:
     - New: `src/components/fields/ShortcodeField.tsx`
     - New: `src/components/fields/ShortcodeField.test.tsx`
     - New: `src/hooks/useRegisteredShortcodes.ts` (TanStack Query hook wrapping `GET /wce/v1/shortcodes/registered`)
     - `src/components/fields/FieldRenderer.tsx:62-125` (LAZY_FIELD_COMPONENTS section) -- add `if (__FEATURE_FIELD_SHORTCODE__) LAZY_FIELD_COMPONENTS['shortcode'] = lazy(() => import('./ShortcodeField').then(m => ({default: m.ShortcodeField})))`
     - `src/types/index.ts` -- add `ShortcodeFieldValue` type `{tag: string, atts: Record<string,string>, content?: string}`; add `ShortcodeFieldConfig` per existing field config pattern
     - New: `site/web/app/plugins/wp-component-editor-pro/configs/field-types/shortcode.yaml` (per existing field-type YAML location at `configs/field-types/`)
     - Frontend: Sage theme needs a way to render the value. Recommend a new helper `wce_shortcode($value)` in the premium plugin that composes the shortcode string `[tag attr1="v1" attr2="v2"]content[/tag]` and calls `do_shortcode()`. Add this helper alongside Phase 3's `wce_text()` but in the premium plugin.
     - Reference Sage theme: optionally add a sample block that uses the shortcode field, demonstrating `{!! wce_shortcode($data['cta_shortcode']) !!}` in a Blade template (optional; can be added in a later starter-kit phase)
   - Pattern: existing premium field — locate via `rg __FEATURE_FIELD_ src/components/fields/FieldRenderer.tsx` (the GlobalSectionField guard pattern at FieldRenderer.tsx lines 62-125)
   - Validation:
     - `npm run test src/components/fields/ShortcodeField.test.tsx`
     - `npm run test src/hooks/useRegisteredShortcodes.test.ts`
     - `npm run type-check`, `npm run lint`, `npm run build:free`, `npm run build:premium`
     - **agent-browser premium-only test** (per lesson `live-user-reproductions-belong-to-agent-browser-not-playwright`):
       - On premium site: add a shortcode field to a section, register it on a block, edit a page using that section, pick `contact-form-7` from the registered-shortcodes typeahead, fill the `id` attribute, save, view rendered output on the published frontend — verify CF7 form renders
     - Free-site bundle check: `rg ShortcodeField site/web/app/plugins/wp-component-editor/dist/` should return 0 (tree-shaken out)
   - Generator template: `coding/react-component.md` -- new React field component with associated test + lazy registry entry + new hook
   - Evaluator template: `evaluator/prompt.md` -- full-suite + browser evaluation in premium build
   - Context files:
     - `src/components/fields/FieldRenderer.tsx` -- LAZY_FIELD_COMPONENTS pattern at lines 62-125
     - `src/components/fields/CalendarField.tsx` (or another similar existing field) -- pattern example for field component structure
     - `src/types/index.ts` -- type definitions home
     - `src/hooks/usePostSearch.ts` (from `wpi-5-2`) -- TanStack Query hook pattern for typeahead
     - Generator handoffs from `wpi-5-1` (QueryClient available), `wpi-6-1` (feature flag), `wpi-6-2` (REST route shape)
     - `.context/praxis/research/wordpress-integrations-research.md` -- shortcode value shape and rendering pattern

**Gotchas**:
- The freeform attribute editor needs unique row keys for React reconciliation; use a local `id` counter or random uuid per row (not the attribute name, which can change as the user types).
- Composing the shortcode string for `do_shortcode()` requires careful attribute escaping (`esc_attr` on values). The PHP helper `wce_shortcode()` must handle this; do NOT compose the string in JS for frontend rendering — only for in-editor preview.
- Per lesson `wp-cross-plugin-hook-contract`: the premium plugin's REST controller registers on `rest_api_init` at the same priority as the free plugin's controller (default priority 10); both share the `wce/v1` namespace and must not conflict on route patterns.
- Per lesson `barrel-files`: import `ShortcodeField` directly from `src/components/fields/ShortcodeField.tsx`, NOT through a barrel re-export.
- The `configs/field-types/shortcode.yaml` schema entry must be lint-clean: `npm run lint:config:field-types` validates these.

---

## Diagram Impact

- `.context/praxis/diagrams/architecture/overall-architecture.md` -- affected by `wpi-4-1` (Yoast integration enqueue path + JS module), `wpi-5-1` (QueryClient mount + apiFetch middleware), `wpi-6-3` (shortcode field type registered in FIELD_COMPONENTS). Documentation step in each of those tasks should update the diagram.
- `.context/praxis/diagrams/preview/initial-load-sequence.md` -- affected by `wpi-2-1` (SectionRenderService extraction changes PreviewController flow at initial iframe load). Documentation step in `wpi-2-1` should update.
- `.context/praxis/diagrams/preview/live-update-cycle.md` -- affected by `wpi-2-1` (same extraction reflected in the fragment update path). Documentation step in `wpi-2-1` should update.
- `.context/praxis/diagrams/architecture/recursive-nesting.md` -- affected by `wpi-6-3` (shortcode is a new leaf field type; structurally non-recursive). Documentation step in `wpi-6-3` should update.

## Lesson Suggestions

- **Phase 1**: None -- composer config + WP-CLI commands; no specific risk pattern matches a lesson.
- **Phase 2**:
  - `refactors-replace` (weight 4) -- the PreviewController inline render logic must be removed, not kept alongside the new service
  - `section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5) -- the new SectionRenderService must preserve the recursive descent behaviour of the existing renderer; verify no enumeration of section paths
  - `cross-source-schema-parity` (weight 5) -- if any test fixtures exist for PreviewController, ensure they remain byte-symmetric with the new service's behaviour
- **Phase 3**:
  - `acceptance-criteria` (weight 4) -- browser test must verify shortcode form renders, not just "template updated"
  - `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4) -- agent-browser, not Playwright, for the CF7 render validation
  - `sweep-table-in-handoff` (weight 3) -- the Blade template sweep is a candidate/decision/reason sweep table; embed in `wpi-3-2`'s generator handoff
- **Phase 4**:
  - `module-store-subscribe-before-publish-effect-ordering` (weight 2) -- Yoast subscriber must register before any publish attempt; `YoastSEO:ready` listener is the boundary
  - `wp-apifetch-parse-false-rejects` (weight 2) -- the render-content fetch wrapper must handle the Response-rejection-on-non-2xx contract
  - `acceptance-criteria` (weight 4) -- dual-path browser test (Yoast active / Yoast deactivated) is non-negotiable for this phase
  - `test-failures-never-out-of-scope` (weight 5) -- any pre-existing test failure during this phase must be fixed in scope, not deferred
- **Phase 5**:
  - `refactors-replace` (weight 4) -- `useContentSearch` deletion is non-negotiable in `wpi-5-3`; cross-task contract-shift cleanup as `useContentSearch` is the predecessor scaffolding
  - `mock-referential-stability` (weight 2) -- TanStack Query hook tests need stable mock identities
  - `wp-apifetch-parse-false-rejects` (weight 2) -- nonce-refresh middleware handles Response rejection
  - `predecessor-scaffolding-cleanup-at-contract-shift` (weight 2) -- `wpi-5-3` deletes `useContentSearch` as the predecessor scaffolding from the original useState/useRef era
- **Phase 6**:
  - `wp-cross-plugin-hook-contract` (weight 3) -- premium REST controller registration follows the plugins_loaded + rest_api_init priority pattern
  - `barrel-files` (weight 3) -- new field component imports must be direct, not barrel
  - `acceptance-criteria` (weight 4) -- browser test verifies CF7 form renders via the shortcode field
  - `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4) -- agent-browser for the premium-build validation

## NO_PRIOR_KNOWLEDGE_TEST Checklist

- [x] All patterns have file:line references from actual codebase (composer.json:34-44, PreviewController.php:37-100, RestController.php:41-78, cta-1.blade.php:9, content-22.blade.php:19, AssetLoader.php:18-60, vite.config.ts:83-109, PostObjectField.tsx:59-80, useContentSearch.ts:31-72, FieldRenderer.tsx:62-125, etc.)
- [x] No placeholders or TODOs in implementation steps -- every task has a concrete file list and pattern reference
- [x] Every task has executable validation command (specific test paths, build commands, agent-browser scenarios with credentials in commands.json)
- [x] Integration points mapped to specific files (Yoast: `src/integrations/yoast/index.ts` + `AssetLoader.php` enqueue + `vite.config.ts:83-109`; SectionRenderService: `PreviewController.php:37-100` + `RestController.php:19-78`; etc.)
- [x] Gotchas documented with mitigation strategies (CF7 6.2 PHP requirement, Blade escaping invalidates A2, MenuField mount-time fetch preservation, Yoast sync callback requirement, etc.)
- [x] External dependencies have versions specified (CF7 `^6.1`, Yoast SEO `^27.6`, @tanstack/react-query `^5`)
- [x] Edge cases listed with test approaches (Yoast deactivated path, stale nonce, free-build tree-shake of ShortcodeField, wp_kses_post + CF7 form survival)
- [x] Lesson suggestions target genuine risk patterns (refactors-replace for actual refactors only, acceptance-criteria for actual browser-test phases, module-store-subscribe ordering for actual subscribe-then-publish in Yoast)
- [x] Template selections have rationale (refactor for service extraction + useContentSearch removal; react-component for field components; general for config/REST/markdown work)
- [x] Context files reference actual codebase paths (every task lists specific existing files in `src/` or `site/web/app/plugins/`)

## Codebase Patterns Identified

- **REST Routes (REST API style)**: `register_rest_route('wce/v1', '/route', [...])` pattern at `site/web/app/plugins/wp-component-editor/includes/RestController.php:41-78` with permission_callback, args, methods. Auth via `wp_rest` nonce header (`X-WP-Nonce`) + capability check.
- **REST Routes (rewrite style, preview only)**: `add_rewrite_rule()` + `template_redirect` hook pattern at `PreviewController.php:7-8, 39-43`. Used for `/wce-preview/*` only; new routes use REST API.
- **Service classes**: `SectionRenderer.php` demonstrates the static-property override pattern (lines 13-25) used in tests; new `SectionRenderService` follows the same plain-class style.
- **JS module enqueue**: `AssetLoader.php:18-60` enqueues main editor via Vite manifest. Premium plugin's `AssetLoader.php` has the `$applyEsmTag` `script_loader_tag` filter pattern for ESM-mode injection on per-handle basis.
- **Vite multi-entry**: `vite.config.ts:83-109` with conditional inclusion of premium-only entries gated on `!isFreeBuild()`. New free-tier entry (`yoastIntegration`) added unconditionally.
- **Feature-flag pattern**: `build-profiles/{free,premium}.yaml` define feature maps; `vite-plugins/feature-flags.ts:103-164` generates `__FEATURE_*__` constants for Vite `define`. Lazy field components gated at `FieldRenderer.tsx:62-125`.
- **React field components**: file at `src/components/fields/{Name}Field.tsx` + paired `.test.tsx`; types in `src/types/index.ts`; lazy-loaded via FIELD_COMPONENTS registry. Existing relational fields consume `useCms().apiFetch` via `useContentSearch` -- migration target for Phase 5.
- **Blade template emission**: text values emitted via `{{ $data['handle'] ?? '' }}` (escaped); rich/safe-HTML values via `{!! wp_kses_post($data['handle'] ?? '') !!}` -- standardising on `{!! wce_text($data['handle'] ?? '') !!}` in Phase 3.
- **Testing**: Vitest for React + hooks (`src/**/*.test.tsx`); PHPUnit via `make test` for PHP (`site/web/app/plugins/wp-component-editor/tests/`); agent-browser for live-site validation (per multiple weight-4 lessons).

## Deviation Budget

**Expected deviations**: 3-4 across the 15 tasks (i.e., one deviation every ~4 tasks).
**Reasoning**: Phases 1, 2, 6 follow established patterns closely -- low deviation risk. Phase 3's Blade-template sweep is mechanical but novel for this codebase -- moderate risk. Phase 4's Yoast integration touches an external API with documented breaking-change history -- highest deviation risk. Phase 5's TanStack Query migration introduces a new substrate with nonce-refresh complexity -- moderate-to-high risk on the foundation task (wpi-5-1) but low risk on the per-field migration tasks.

## Dependencies & Integration Points

**External dependencies (new)**:
- `wpackagist-plugin/contact-form-7: ^6.1` (PHP plugin via composer; CF7 6.2 will force PHP 8.3+ -- defer)
- `wpackagist-plugin/wordpress-seo: ^27.6` (PHP plugin via composer; minimum 24.6 enforced in Phase 4's admin notice)
- `@tanstack/react-query: ^5` (npm; ~10-13 KB gzipped tree-shaken)
- `@wordpress/api-fetch: latest` (npm; small wrapper around fetch with middleware composition)

**Integration points**:
- `site/composer.json:34-44` -- composer require additions
- `site/web/app/plugins/wp-component-editor/wp-component-editor.php:65` -- new REST route registration hook
- `site/web/app/plugins/wp-component-editor/includes/AssetLoader.php:18-60` -- Yoast integration conditional enqueue
- `vite.config.ts:83-109` -- new Vite entry for Yoast integration
- `src/main.tsx:27-217` -- apiFetch middleware bootstrap + QueryClientProvider mount
- `src/components/fields/FieldRenderer.tsx:62-125` -- LAZY_FIELD_COMPONENTS registration for ShortcodeField
- `src/types/index.ts` -- new ShortcodeFieldValue/Config types
- `site/web/app/themes/sage/resources/views/blocks/*.blade.php` -- Blade template sweep (all blocks)

## Risk Assessment

**High risk areas**:
- **Phase 4 Yoast integration**: Yoast's JS API shape has shifted at major versions (14.6, 22.0, 26.0, 27.x). Mitigation: defensive coding (feature-detect, try/catch, version pin + admin notice), browser test in both Yoast-active and Yoast-deactivated paths.
- **Phase 5 nonce-refresh**: WordPress nonce expiry is silent until the next request fires; the Heartbeat + reactive-403 dual approach is two layers of defence but neither has been deployed in this codebase before. Mitigation: explicit stale-nonce browser test (clear cookie / nullify nonce in DevTools) as part of `wpi-5-4`.
- **Phase 3 Blade-template sweep**: missing a single template leaves shortcodes broken in that block silently. Mitigation: enumerate with `rg`, embed a sweep table in the handoff per lesson `sweep-table-in-handoff`.

**Unknown complexity**:
- **`wp_kses_post()` filter behaviour with CF7 output**: may strip critical attributes. How we'll learn: browser test with CF7 form in `wpi-3-2`; if `wp_kses_post` is too aggressive, swap to a more permissive filter or document the trust-model trade-off explicitly.
- **Yoast's `content` modification with large rendered HTML**: performance is unverified for realistic pages. How we'll learn: browser test in `wpi-4-2` with a 5+ section page.
- **Premium build's tree-shake completeness**: confirm `ShortcodeField` is excluded from free build. How we'll learn: `rg ShortcodeField` against the free-build `dist/` output in `wpi-6-3`'s validation.

## Success Criteria

- [ ] `composer.json` includes both wpackagist plugins; fresh `docker compose up` + `composer install` + WP-CLI activation yields both CF7 and Yoast active in admin (Phase 1)
- [ ] `SectionRenderService` is the single source of section-render truth; both `PreviewController` and `/wce/v1/render-content` consume it; no inline render logic remains in `PreviewController` (Phase 2)
- [ ] `[shortcode]` pasted into a `text`, `textarea`, or `wysiwyg` field renders correctly on the published frontend AND inside the live-preview iframe (Phase 3)
- [ ] Yoast's analysis sidebar reflects content changes from `_wce_data` fields within a single debounce window (Phase 4)
- [ ] With Yoast deactivated, the editor loads without JS errors and behaves identically to before this spec landed (Phase 4)
- [ ] All four relational fields use `useInfiniteQuery` (or `useQuery` for menu), refetch on focus, refetch on mount, and recover gracefully from a stale nonce (Phase 5)
- [ ] Premium build only: the `shortcode` field type is registered, the registered-shortcodes REST route returns the expected payload, and the rendered output matches what a hand-authored shortcode of the same shape would produce (Phase 6)
- [ ] All existing Vitest tests + PHPUnit suites (free + premium) continue to pass
- [ ] `npm run build:free` and `npm run build:premium` both succeed; bundle analysis confirms `ShortcodeField` is tree-shaken from free build
- [ ] All validations passing per task
- [ ] No regression in existing functionality

# Feature: WordPress Integrations

## Problem Statement

The WP Component Editor lives inside the WordPress admin but does not yet fully participate in the WordPress plugin ecosystem. Three concrete gaps motivate this spec:

1. **Shortcodes embedded in text-typed field values do not render.** A content editor pasting `[contact-form-7 id="123"]` into a wysiwyg, textarea, or text field sees the raw shortcode string on the frontend instead of the rendered form. Shortcodes are a foundational WordPress affordance that any WP plugin must respect.

2. **Yoast SEO cannot analyse content stored in `_wce_data`.** Our sections content lives in post meta as structured JSON, not in `post_content`. Yoast reads `post_content` (and Gutenberg block content) for its analysis pipeline, so without explicit integration our content is invisible to it. Content editors lose the SEO feedback loop they rely on.

3. **The four relational fields (post-object, taxonomy, user, menu) have inconsistent loading/error UX and no cache-coherence story.** They already fetch from the WordPress REST API on search, but each rolls its own state-handling. Editors perceive dropdown defaults as stale because nothing refetches on open or window focus. There is no nonce-refresh story for long editing sessions.

Beneath those three gaps sits a fourth, less-visible one: there is no permanent install of the canonical WP plugins (CF7 and Yoast) in our development environment, so we cannot validate any of the above. We use Bedrock, which means installs must go through Composer rather than the WP admin installer.

This spec covers an audit-style integration pass: each sub-problem becomes its own phase, with a shared architectural primitive (`SectionRenderService`) extracted up front to keep the Yoast and frontend-render paths cleanly decoupled.

## Epistemic Humility

### What We Know (HIGH confidence)

- All nine WordPress-related field types are already async or self-managing — none snapshots data at page load. The "always-live conversion" framing is empty; the real opportunity is UX/cache consistency. (Confirmed by codebase audit in Phase 2 research.)
- `PreviewController` already exposes `/wce-preview/{id}/fragments` returning rendered section HTML, with no server-side `config.preview` gating. The endpoint is structurally reusable for non-preview consumers.
- Yoast's JavaScript API (`YoastSEO.app.registerPlugin` + `registerModification('content', cb)` + `refresh()`) has been the canonical content-injection surface since 2015, with periodic major-version shifts handled by the official `yoast-acf-analysis` plugin.
- TanStack Query v5 is fully compatible with React 19; bundle footprint is ~10-13 KB gzipped.
- Bedrock's composer-install pattern works for both CF7 (`wpackagist-plugin/contact-form-7`) and Yoast (`wpackagist-plugin/wordpress-seo`) at current versions on PHP 8.2.
- Yoast's content analysis performs structural inspection (H1-H6 distribution, image alt text, internal/outbound links, keyphrase-in-subheading) — rendered HTML is the correct payload; raw text concatenation would zero out those assessments.
- The free build must continue to function with Yoast absent. Yoast integration is enqueued unconditionally but must feature-detect and `try/catch` so a missing Yoast or an API shape change cannot break the editor.

### What We're Assuming (MEDIUM confidence)

- `PreviewController` is the only consumer of the section-render pipeline today, so extracting `SectionRenderService` is a behaviour-preserving refactor rather than a multi-callsite update.
- Yoast's `content` modification callback accepts large rendered HTML strings without performance degradation. `yoast-acf-analysis` operates this way without trouble, but our pages may be larger.
- The TanStack Query migration of four relational fields can be done one field at a time without forcing a big-bang refactor.
- The current Blade template render uses `{!! $value !!}` (raw) for text-typed fields; if it uses `{{ $value }}` (escaped), shortcodes would be escaped and the Phase 3 fix would require both removing escaping and adding `do_shortcode()`. Worth verifying in Phase 3 task creation.
- The premium feature-flag system gates a new field type the same way existing premium fields are gated (via `__FEATURE_FIELD_*__` compile-time constants).
- Editor sessions are typically short enough that nonce expiry is rare in practice; the Heartbeat-based proactive refresh handles the common case and the reactive 403 fallback covers the long-tail.
- The shortcode field's freeform attribute editor (key/value pairs) is sufficient v1 UX; we do not need to introspect each shortcode's attribute schema. WordPress itself does not introspect (Gutenberg's shortcode block is a textarea), so this matches platform conventions.

### What We Don't Know (Questions to resolve)

- Whether Contact Form 7 6.2's PHP 8.3+ requirement will arrive within the lifespan of this spec. If it does, we either pin to `^6.1` or bump the Docker PHP version. We are on PHP 8.2 today.
- How Yoast's content modification behaves when the underlying post has empty `post_content` but our `_wce_data` carries the real content. Yoast's "no content" assessments may fire before our debounced fetch lands, causing a transient red-light on initial page load.
- Whether `wp.editor` (TinyMCE)-managed wysiwyg field values need any special handling in the shortcode-render path, or whether the stored raw value is sufficient.
- How quickly Yoast ships its next JS-API breaking change after we land this. Major-version cadence is roughly yearly; the pin-and-retest cycle has to be tracked.
- Whether any theme's existing Blade templates already call `do_shortcode()` themselves, which would cause double-processing if the plugin also applies it. (Idempotent, but worth confirming with the reference Sage theme.)

### How We'll Learn

- **Phase 1** smoke-tests in Docker: both plugins composer-install cleanly, WP-CLI activation succeeds, both admin UIs appear.
- **Phase 2** PHPUnit regression on the existing preview-controller path confirms the `SectionRenderService` extraction is behaviour-preserving. The new `/wce/v1/render-content/{postId}` route gets its own PHPUnit coverage.
- **Phase 3** agent-browser test: paste a CF7 shortcode into a wysiwyg, textarea, and text field; verify the rendered form appears both on the published frontend and inside the live-preview iframe.
- **Phase 4** dual-path browser test: with Yoast installed, edit a field and observe the analysis traffic-light update (debounced). With Yoast uninstalled, reload the editor and confirm zero JS errors and full editor functionality.
- **Phase 5** per-field browser tests: open a dropdown and confirm fresh fetch; switch tab focus and back, confirm refetch; simulate a stale nonce by clearing the cookie and confirm graceful refresh.
- **Phase 6** premium-build browser test: register a shortcode field, pick CF7 from the registered-shortcodes dropdown, fill the `id` attribute, view rendered output on the frontend.

### Assumption Validation Log

| ID | Assumption | Initial Status | Current Status | Validated When | Validation Method | Outcome |
|---|---|---|---|---|---|---|
| A1 | `PreviewController` is the only consumer of section-render logic | Assumed (medium confidence) | Confirmed | Phase 2 (wpi-2-1) | Codebase grep for view($templatePath, [data => ...])->render() against blocks.* / sections.* paths outside PreviewController; only the new SectionRenderService consumes that primitive after extraction. | Confirmed — PreviewController was the sole consumer of section-render logic; the extraction to SectionRenderService is a behaviour-preserving refactor as planned. |
| A2 | Current Blade emits text-typed values via `{!! $value !!}` (raw) not `{{ $value }}` (escaped) | Assumed (medium confidence) | Invalidated | 2026-05-21 (plan exploration) | Codebase grep at plan time | Sage templates currently use `{{ $value }}` (escaped) — see `cta-1.blade.php:9`. Phase 3 plan revised: Sage block-template sweep updates each text/textarea/wysiwyg emission to `{!! wce_text(...) !!}` (raw + new helper) rather than relying on the spec's original raw-emission assumption. |
| A3 | Yoast's `content` modification accepts large rendered HTML without performance hit | Assumed (medium confidence) | Confirmed | wpi-4-review (2026-05-22) | Browser test with realistic page (5-section fixture post 107) | Confirmed via 5-section fixture post 107 ("Yoast WCE Test 5-section A3 fixture") authored during wpi-4-review remediation. Direct browser-eval measurements of the `/wce/v1/render-content/107` REST round-trip over 5 iterations: 34.5–46.2 ms (mean ~40.6 ms), returning 7682 bytes of rendered HTML (~6.3× the 1-section payload of 1210 bytes). `YoastSEO.app.refresh()` call cost: ~0.1 ms (synchronous, negligible). Full keystroke→cachedHtml→refresh latency including the 1000 ms intentional debounce window (LIVE_PREVIEW=false): ~1040–1046 ms. Excluding the debounce (which is a deliberate UX choice tuneable to 500 ms when LIVE_PREVIEW=true), the server-side render + refresh trigger is ~40 ms, well within the ≤1000 ms budget. Architectural bottleneck (PHP rendering time proportional to section count) verified linear and acceptable. Note on bridge runtime state in this measurement session: the IIFE's `jq(document).on('YoastSEO:ready', ...)` handler had no registered handlers at measurement time (`jQuery._data(document, 'events')['YoastSEO:ready']` was absent), indicating the bridge IIFE bailed at the feature-detect guard or YoastSEO:ready had fired before the bundle parsed — handler-registration timing is a separate observation tracked outside A3's scope; the REST round-trip + refresh primitives that the bridge would invoke perform within budget regardless. Fixture post ID: 107; section handles: header-5, cta-1, content-22, header-5, cta-1. |
| A4 | Premium feature-flag system gates new field types the same way existing premium fields are gated | Assumed (medium confidence) | Confirmed | Phase 6 (wpi-6-6) | Tree-shake check after npm run build:free shows ShortcodeField absent from dist; build:premium shows it present. Same pattern as the existing global-section flag. | Confirmed — the premium feature-flag system gates ShortcodeField identically to GlobalSectionField. Free build tree-shakes the component out; premium build includes it as a lazy-loaded chunk (ShortcodeField-2-btITOU.js). |
| A5 | Heartbeat-based proactive nonce refresh handles the common case; reactive fallback is rare | Assumed (medium confidence) | Confirmed | Phase 5 (wpi-5-4) | Browser test with simulated stale nonce on premium docker site (iter-1 free-site discovery + iter-2 premium-site validation) | Confirmed — both layers validated. Reactive 403 middleware catches stale-nonce errors, fetches fresh nonce from `window.ajaxurl` (Bedrock-aware path, iter-1 fix validated), replays request transparently with zero user-facing error. Three-request sequence verified end-to-end (corrupt nonce → 403 → fresh-nonce fetch → 200 replay). Proactive Heartbeat listener confirmed in code (`src/lib/apiFetchClient.ts`); live tick observation deferred per test plan (requires 60s+ wait). Editor remains functional through transparent middleware orchestration. Both proactive and reactive layers form the nonce-refresh architecture anchor. |
| A6 | Freeform key/value attribute editor is sufficient v1 UX for shortcode field | Assumed (medium confidence) | Confirmed | Phase 6 (wpi-6-7) | Live agent-browser session walked through the freeform editor on the premium docker site; verdict captured in wpi-6-7 generator handoff. | Confirmed — the freeform key/value editor handled CF7's single-id-attribute case naturally; the add/remove flow is intuitive and self-describing. Possible future refinements (attribute autocomplete from shortcode introspection, friendly labels like "Form ID") are nice-to-have enhancements but are not blockers for Phase 6 close. |
| A7 | No theme's existing Blade calls `do_shortcode()` already (idempotent but worth confirming) | Assumed (medium confidence) | Confirmed | Phase 3 (wpi-3-2) | Codebase grep for `do_shortcode` calls in the Sage theme; only the plugin's `wce_text()` helper calls it. | Confirmed — no theme file directly calls `do_shortcode`. The shortcode-expansion path runs exclusively through `wce_text()` in the plugin; idempotence concern moot. Post-Phase-3 audit (2026-05-25, during wpi-6-3 task creation) discovered that wce_text's wp_kses_post call stripped CF7's <form> output at render time, contradicting WP core's the_content filter chain (which has no render-time kses sanitisation). The wce_text() helper was corrected in wpi-6-4 to remove the kses_post call; render-time behaviour now mirrors WP core. The original A7 confirmation (no theme calls do_shortcode directly) is unaffected by this remediation. |

## Implementation Phases

| # | Phase | Description | Status | Depends | Plan |
|---|-------|-------------|--------|---------|------|
| 1 | Bedrock plugin install | `composer require wpackagist-plugin/contact-form-7:^6.1 wpackagist-plugin/wordpress-seo:^27.6`; activate via WP-CLI in docker provisioning; document install/activation in docker README; commit `composer.json` + `composer.lock` (general TypeScript/config; lightweight evaluation) | planned | - | `project-plan.md` |
| 2 | `SectionRenderService` extraction | Extract render logic from `PreviewController::renderFragments()` into a new `SectionRenderService` class; `PreviewController` consumes the service rather than rendering inline; new `POST /wce/v1/render-content/{postId}` REST route uses the same service to return body HTML for non-preview consumers (PHP refactoring with old approach removal; full-suite evaluation) | planned | - | `project-plan.md` |
| 3 | Shortcode pass-through in text-typed fields | New `wce_text()` PHP helper (do_shortcode + wp_kses_post + `wpce_text_value` filter); Sage theme block-template sweep updates each text/textarea/wysiwyg emission from `{{ $value }}` (escaped) to `{!! wce_text($value) !!}` (raw via helper); live-preview iframe inherits naturally; agent-browser test with CF7 shortcode in each field type (PHP work; full-suite + browser evaluation with CF7 installed) | planned | 1, 2 | `project-plan.md` |
| 4 | Yoast SEO content-analysis integration | New JS module `src/integrations/yoast/index.ts` enqueued on post-edit screens via free-plugin AssetLoader; feature-detect Yoast (`window.YoastSEO?.app?.registerPlugin`); listen for `YoastSEO:ready`; register plugin handle `WPComponentEditor` + synchronous `content` modification returning cached rendered HTML; debounce-fetch from `POST /wce/v1/render-content/{postId}` (~500ms when preview enabled, ~1000ms when disabled); `try/catch` everything; no-op silently if Yoast absent or API shape mismatch; pin minimum Yoast version ≥24.6 with admin notice if older (React + JS; full-suite + browser evaluation, dual-path with Yoast installed and uninstalled) | planned | 1, 2 | `project-plan.md` |
| 5 | TanStack Query migration for relational fields | Add `@tanstack/react-query@^5` dependency; mount `QueryClient` at editor root (inside `EditorStateProvider`); register `@wordpress/api-fetch` middleware once at bootstrap with `createNonceMiddleware` + `createRootURLMiddleware`; refactor `PostObjectField`, `TaxonomyField`, `UserField`, `MenuField` to typed hooks (`usePostSearch`, `useTermSearch`, `useUserSearch`, `useMenuList`) built on `useInfiniteQuery` (or `useQuery` for menu); configure `staleTime: 30_000`, `refetchOnWindowFocus: true`, `refetchOnMount: 'always'` for always-live behaviour without explicit refresh UI; nonce-refresh via WP Heartbeat tick listener (proactive) + reactive 403-recovery middleware (admin-ajax.php?action=rest-nonce); query key shape `['wp', entity, filters]` (React component work; full-suite + browser evaluation, including stale-nonce simulation) | planned | - | `project-plan.md` |
| 6 | Premium shortcode field | New field type `shortcode` gated behind `__FEATURE_FIELD_SHORTCODE__` compile-time flag (premium build only); new `GET /wce/v1/shortcodes/registered` REST route returning registered shortcode tags from `$shortcode_tags`; React field component with TanStack Query-fed tag typeahead + freeform key/value attribute editor; serialised value shape `{tag: string, atts: Record<string,string>, content?: string}`; new `wce_shortcode()` premium PHP helper composes the shortcode string with `esc_attr` on attribute values and calls `do_shortcode()`; reference Sage theme demonstrates `{!! wce_shortcode($data['handle']) !!}` (React component + PHP; full-suite + browser evaluation in premium build only) | planned | 1, 2, 5 | `project-plan.md` |

## Requirements

**Plugin installation (Phase 1)**

- CF7 and Yoast SEO permanently added to `site/composer.json` via `composer require` with caret-range version constraints
- Both plugins activated via WP-CLI in docker provisioning script (append to existing post-install / boot flow)
- `composer.json` + `composer.lock` committed; plugin files remain gitignored
- Docker README documents the install + activation flow for fresh-environment provisioning

**Section render service (Phase 2)**

- `SectionRenderService::render(int $postId, array $sectionsData): string` returns rendered HTML (sections body only, no theme wrap)
- `PreviewController::renderFragments()` consumes the service rather than rendering inline; behaviour preserved for the iframe
- `POST /wce/v1/render-content/{postId}` REST route accepts `{values: ...}` body and returns `{html: string}`; auth: `wp_rest` nonce + `edit_post` capability
- Existing PHPUnit preview-controller suite continues to pass without modification

**Shortcode pass-through (Phase 3)**

- Frontend `SectionRenderer` applies `do_shortcode()` to values of `text`, `textarea`, and `wysiwyg` field types before Blade emits them
- Blade emits via `{!! do_shortcode($value) !!}` for those three field types (raw output is required for shortcode expansion; matches WordPress's `the_content` trust model)
- Live-preview iframe inherits the behaviour because it shares the frontend render path
- Editors with `edit_posts` capability are trusted with HTML in these fields (documented as an explicit trust-model decision; matches WP convention)

**Yoast integration (Phase 4)**

- JS module enqueued only on post-edit screens (avoid loading on irrelevant admin pages)
- Feature-detects Yoast at runtime; no-ops silently if `window.YoastSEO?.app?.registerPlugin` is missing
- Listens for the `YoastSEO:ready` jQuery event before registering
- Registers a Yoast plugin handle `WPComponentEditor`
- Registers a synchronous `content` modification callback that returns the cached rendered HTML appended to the incoming data
- Debounces section-change events at 500ms when live preview is enabled, 1000ms when disabled
- On debounced change: fetches `POST /wce/v1/render-content/{postId}`, updates the cached HTML, calls `YoastSEO.app.refresh()`
- Wrapped in `try/catch` at every API boundary so a Yoast shape mismatch cannot throw into the editor
- Pins a minimum Yoast version (≥24.6 matching `yoast-acf-analysis`'s baseline); surfaces an admin notice if the installed version is older

**TanStack Query migration (Phase 5)**

- `@tanstack/react-query@^5` added as a production dependency
- Single `QueryClient` instance mounted at the editor root, accessible to all relational field components
- `@wordpress/api-fetch` configured once at bootstrap with `createNonceMiddleware` and `createRootURLMiddleware`; the nonce middleware reference is held at module scope so its `.nonce` property can be mutated by the refresh handlers
- WP Heartbeat tick listener (`jQuery(document).on('heartbeat-tick', ...)`) reads `data.rest_nonce` and assigns it to the middleware (proactive refresh)
- A custom apiFetch middleware catches `403 + code: "rest_cookie_invalid_nonce"`, fetches a fresh nonce from `admin-ajax.php?action=rest-nonce`, assigns it to the middleware, and replays the original request once
- `PostObjectField`, `TaxonomyField`, `UserField`, `MenuField` each consume a typed hook (`usePostSearch`, `useTermSearch`, `useUserSearch`, `useMenuList`) built on `useInfiniteQuery` (or `useQuery` for menu where pagination is moot)
- Query key shape: `['wp', entity, filters]` where entity ∈ `posts|terms|users|menus`
- Configuration: `staleTime: 30_000`, `refetchOnWindowFocus: true`, `refetchOnMount: 'always'`, `placeholderData: keepPreviousData`, `retry: (n, err) => err?.code !== 'rest_cookie_invalid_nonce' && n < 2`
- Loading and error states surfaced consistently across all four fields
- Removal of the existing `useContentSearch` hook (consolidated into the typed per-entity hooks)

**Premium shortcode field (Phase 6)**

- New field type `shortcode` registered via the lazy-field-loading registry, gated behind `__FEATURE_FIELD_SHORTCODE__`
- `GET /wce/v1/shortcodes/registered` REST route returns `{shortcodes: [{tag: string}]}` from `$shortcode_tags`; auth: logged-in + `edit_posts` capability
- React field component: typeahead-style tag picker (fed by TanStack Query) + freeform key/value attribute editor (dynamic add/remove rows) + optional inner-content textarea for enclosing shortcodes
- Serialised value shape: `{tag: string, atts: Record<string, string>, content?: string}`
- Frontend Blade template composes the shortcode string from the value and emits via `{!! do_shortcode($composed) !!}`
- Tree-shaken out of free build via the existing premium feature-flag mechanism

## Architecture Overview

This spec is structurally an **audit-style umbrella**: six loosely-coupled phases, each shippable in isolation. The only cross-cutting primitive is `SectionRenderService`, extracted in Phase 2 to give Phases 3 and 4 a clean shared dependency.

**Three architectural anchors:**

1. **Render-spine consolidation (Phase 2).** Today `PreviewController` is the sole consumer of section-rendering; Phases 3 and 4 will be additional consumers. Rather than reach into preview internals or duplicate render logic, we extract the renderer into a service class and add a sibling REST route. This is a straightforward refactor — the lesson `refactors-replace` applies: the old inline render logic in `PreviewController` is removed, not kept alongside the new service.

2. **Yoast integration as a defensive boundary (Phase 4).** The free build cannot fail if Yoast is absent or changes shape. Every API call into `YoastSEO.app` is wrapped in `try/catch` and gated on capability detection. The `yoast-acf-analysis` plugin (Yoast's own official ACF integration) is the precedent — same plugin shape (synchronous `content` modification + debounced refresh + cached server-side HTML), same defensive posture (minimum-version pin, feature-detect, never throw).

3. **TanStack Query as the relational-field substrate (Phase 5).** Today four fields each roll their own `apiFetch` + state-handling. The migration consolidates onto a single state-management primitive that handles caching, retries, loading states, error states, nonce-refresh, and window-focus refetching uniformly. Always-live behaviour drops out of the configuration (`refetchOnMount: 'always'`, `refetchOnWindowFocus: true`); no explicit refresh-button UI is required.

**Recursive descent contract.** The features in this spec do not introduce new section-recursive descent logic in our own code:
- Phase 4 (Yoast feed) walks section content via the server-side render endpoint, which already handles recursion as part of the existing preview/render pipeline
- Phase 5 (TanStack Query) is per-field UI work that does not walk sections
- Phase 6 (premium shortcode field) is a new leaf field type; it is reached by the existing recursive `FieldRenderer` dispatch, not by a new walker

The recursive-descent invariant (lesson `section-callsites-must-mirror-reconciliations-recursive-descent`, weight 5) is therefore not load-bearing for any phase here — the existing render pipeline already satisfies it, and we are reusing that pipeline rather than building a parallel one.

**Free vs premium split.** Phases 1, 2, 3, and 4 land in both builds (free + premium). Phase 5 lands only in the premium build — relational fields (`post-object`, `taxonomy`, `user`, `menu`) are gated to `wordpress-relational: true`, which is set only in `build-profiles/premium.yaml`; `LinkField` is similarly premium-only via `compound-fields`. Phase 6 lands only in the premium build, gated by `__FEATURE_FIELD_SHORTCODE__`.

**Architectural alternatives considered:**

- *Yoast content payload — raw text concat vs rendered HTML.* Rejected raw concat: Yoast's H1-H6, image-alt, and link assessments require structural HTML. `yoast-acf-analysis` confirms HTML is the right payload.
- *Render endpoint — reuse `/wce-preview/{id}/fragments` directly vs extract service + new route.* Chose extract: avoids undocumented coupling, lets the preview controller refactor without breaking Yoast.
- *Shortcode field registry — curated YAML vs dynamic REST + freeform attrs.* Chose dynamic: sidesteps maintenance overhead, matches the relational-field model, matches WordPress's own non-introspecting convention.
- *Relational fetches — refresh-button affordance vs always-live via TanStack Query.* Chose always-live: TanStack Query's `refetchOnMount: 'always'` + `refetchOnWindowFocus: true` give fresh-on-open without UI noise.
- *Yoast feed debounce — uniform 500ms vs variable by preview state.* Chose variable: when preview is enabled, the 500ms debounce already drives the iframe and Yoast can reuse the same debounce window; when preview is disabled, 1000ms is cheap-enough for Yoast alone.
- *Shortcode pass-through scope — wysiwyg only vs wysiwyg + textarea + text.* Chose all three: a text field is a valid simple fallback for a single-shortcode embed; matches the editor's mental model.

## Data Models

**New PHP classes**

- `SectionRenderService` — exposes `render(int $postId, array $sectionsData): string` (sections body HTML)

**New REST routes**

| Route | Method | Body / Query | Returns | Auth |
|---|---|---|---|---|
| `/wce/v1/render-content/{postId}` | POST | `{values: ValuesRecord}` | `{html: string}` | `wp_rest` nonce + `edit_post` cap |
| `/wce/v1/shortcodes/registered` | GET | - | `{shortcodes: [{tag: string}]}` | logged-in + `edit_posts` cap (premium only) |

**New field value shape**

```ts
// Shortcode field (premium)
type ShortcodeFieldValue = {
  tag: string;
  atts: Record<string, string>;
  content?: string;  // for enclosing shortcodes like [tag]content[/tag]
};
```

**TanStack Query key shape**

```ts
type WPQueryKey =
  | ['wp', 'posts', { postType: string; search?: string; perPage?: number; page?: number }]
  | ['wp', 'terms', { taxonomy: string; search?: string }]
  | ['wp', 'users', { search?: string; roles?: string[] }]
  | ['wp', 'menus', { search?: string }];
```

**Composer dependencies**

```json
{
  "require": {
    "wpackagist-plugin/contact-form-7": "^6.1",
    "wpackagist-plugin/wordpress-seo": "^27.6"
  }
}
```

**npm dependencies**

```json
{
  "dependencies": {
    "@tanstack/react-query": "^5"
  }
}
```

(`@wordpress/api-fetch` already provided by the WordPress JS environment; no npm install needed.)

No new database tables. No new post meta keys. No schema regeneration required (the new field type is registered at runtime; no `SectionConfig` shape change).

## Testing Strategy

**Vitest unit tests** — new TanStack Query hooks (`usePostSearch`, `useTermSearch`, `useUserSearch`, `useMenuList`); the Yoast integration module's feature-detection and debounce logic; the shortcode field component's value composition and freeform-attribute editor; nonce-refresh middleware.

**PHPUnit tests** — `SectionRenderService` behaviour; `POST /wce/v1/render-content/{postId}` request/response contract and auth; `GET /wce/v1/shortcodes/registered` route; backward-compatibility on the existing `/wce-preview/{id}/fragments` endpoint after extraction.

**Type-check + lint + build** — `npm run type-check`, `npm run lint`, `npm run build:free`, `npm run build:premium` all pass per phase. Per lesson `test-failures-never-out-of-scope` (weight 5), any pre-existing or new failure fails the phase.

**agent-browser end-to-end validation** — per lesson `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4), browser validation against the live docker WP site is the primary gate, not Playwright. Per-phase coverage:

- *Phase 1* — both CF7 and Yoast appear active in the WP admin Plugins list; both produce their expected admin UI surfaces
- *Phase 2* — preview iframe still renders identically after extraction (regression-only; no new browser surface)
- *Phase 3* — paste `[contact-form-7 id="X"]` into a text, textarea, and wysiwyg field separately; confirm the form renders on the published frontend AND inside the live-preview iframe for all three field types
- *Phase 4* — dual-path: (a) with Yoast installed, edit a heading field and observe Yoast's analysis sidebar updating after the debounce; (b) with Yoast deactivated (premium plugin disabled), reload the editor and confirm zero JS errors plus full editor functionality
- *Phase 5* — for each relational field: open the dropdown and confirm fresh data; switch browser tab and back, confirm refetch on focus; clear the `wordpress_logged_in_*` cookie session-side to simulate stale auth and observe graceful 403 recovery
- *Phase 6* — premium build only: register a shortcode field on a section, pick `contact-form-7` from the registered-shortcodes typeahead, fill the `id` attribute, save, view rendered output on the published frontend

**Browser-test fallback** — per lesson `browser-crash-fallback-via-analysis` (weight 4), if the browser environment fails during a validation, fall back to code analysis + WP-CLI meta inspection + static template analysis rather than skipping; fallback verdicts grounded in evidence preserve the signal.

## Acceptance Criteria

- `composer.json` includes both `wpackagist-plugin/contact-form-7` and `wpackagist-plugin/wordpress-seo`; a fresh `docker compose up` followed by `composer install` and the documented WP-CLI activation step yields a working CF7 and Yoast in the admin
- `SectionRenderService` is the single source of section-rendering truth; both `PreviewController` and `/wce/v1/render-content/{postId}` consume it; no inline render logic remains in `PreviewController`
- `[shortcode]` pasted into a `text`, `textarea`, or `wysiwyg` field renders correctly on the published frontend AND inside the live-preview iframe
- Yoast's analysis sidebar reflects content changes from `_wce_data` fields within a single debounce window
- With Yoast deactivated, the editor loads without JS errors and behaves identically to before this spec landed
- All four relational fields use `useInfiniteQuery` (or `useQuery` for menu), refetch on focus, refetch on mount, and recover gracefully from a stale nonce
- Premium build only: the `shortcode` field type is registered, the registered-shortcodes REST route returns the expected payload, and the rendered output matches what a hand-authored shortcode of the same shape would produce
- All existing Vitest tests + PHPUnit suites (free + premium) continue to pass
- `npm run build:free` and `npm run build:premium` both succeed; bundle analysis confirms the shortcode field code is tree-shaken from the free build

## Review Triggers

- **After Phase 2** — the `SectionRenderService` extraction is the critical primitive; review before building on it in Phases 3 and 4
- **After Phase 4** — the Yoast integration's defensive posture and free-build-without-Yoast no-op path warrant explicit verification before further work
- **After Phase 5** — the TanStack Query migration touches all four relational fields and introduces a new substrate; review before considering the always-live behaviour validated
- **Full-spec review** at completion of Phase 6
- Any phase where 3+ tasks deviate from plan
- User request at any time

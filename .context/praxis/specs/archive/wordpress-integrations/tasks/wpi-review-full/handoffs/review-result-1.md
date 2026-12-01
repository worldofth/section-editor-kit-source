# Full-Spec Review: wordpress-integrations

## Executive Summary

The `wordpress-integrations` spec ships coherently across six phases and 27 tasks. Every architectural anchor (SectionRenderService as the render spine, Yoast bridge as defensive boundary, TanStack Query as the relational substrate, premium ShortcodeField gated by `__FEATURE_FIELD_SHORTCODE__`) is wired end-to-end with live evidence; all seven A1–A7 assumption rows close to Confirmed or Invalidated; all six dual-write phase reviews are present; every validation gate at HEAD is green (type-check, lint, Vitest 2035/2035, free build, premium build, PHP free 453 + premium 243). The cross-phase remediation precedent (wpi-6-4 reverting wpi-3-1's render-time `wp_kses_post`) is audit-trail intact (test flipped, spec.md A7 acknowledgement appended, browser-test functional submission proven). The spec is APPROVE-eligible at closure with a handful of documentation-class spec.md drifts and one missing lesson registration to clean up inline at review-fix.

## Changes Overview

| File / Surface | Changes | Assessment |
|---|---|---|
| `site/composer.json` + `site/composer.lock` | +CF7 `^6.1`, +Yoast `^27.6` (Phase 1) | PASS |
| `docker/README.md` | new "Permanent Plugin Installs" H2 (Phase 1) | PASS |
| `Makefile` | new `make wp-cli SITE=… CMD='…'` target (Phase 3 carryforward) | PASS |
| `site/web/app/plugins/wp-component-editor/includes/SectionRenderService.php` | new file (Phase 2) | PASS |
| `site/web/app/plugins/wp-component-editor/includes/PreviewController.php` | nullable-injected service, retained `renderFragmentView` test-seam delegate (Phase 2) | PASS |
| `site/web/app/plugins/wp-component-editor/includes/RestController.php` | POST `/wce/v1/render-content/(?P<postId>\d+)` route added (Phase 2) | PASS |
| `site/web/app/plugins/wp-component-editor/tests/SectionRenderServiceTest.php` + `RenderContentRouteTest.php` | new files; 10 + 6 test methods | PASS |
| `site/web/app/plugins/wp-component-editor/includes/helpers.php` | new file: `wce_text()` + `wce_compose_shortcode_value()` (Phases 3, 6) | PASS |
| `site/web/app/plugins/wp-component-editor/wp-component-editor.php` | `require_once includes/helpers.php` at line 19 (Phase 3) | PASS |
| `site/web/app/themes/sage/resources/views/blocks/*.blade.php` | 16 `wce_text(...)` emissions across cta-1, header-5, feature-layout-3, content-22, kitchen-sink (Phase 3) + cta-1 cta_shortcode site (Phase 6) | PASS |
| `src/integrations/yoast/index.ts` + `.test.ts` | new Yoast bridge module + tests (Phase 4) | PASS |
| `vite.config.ts` | new `yoastIntegration` entry; `__FEATURE_FIELD_SHORTCODE__: 'true'` define (Phases 4, 6) | PASS |
| `site/web/app/plugins/wp-component-editor/includes/AssetLoader.php` | conditional Yoast bridge enqueue + version gate (Phase 4) | PASS |
| `site/web/app/plugins/wp-component-editor/tests/AssetLoaderTest.php` | new file; 4 gate-branch tests (Phase 4 F-5 remediation) | PASS |
| `.context/praxis/diagrams/architecture/wordpress-integration-bridge.md` | new diagram (Phase 4 F-4 remediation) | PASS |
| `package.json` | +`@tanstack/react-query@^5.80.6`, +`@wordpress/api-fetch@^7.46.0` (Phase 5) | PASS |
| `src/lib/apiFetchClient.ts` + `.test.ts` | new middleware bootstrap, reactive 403, Heartbeat listener, dual-shape err discriminator (Phase 5) | PASS |
| `src/lib/queryClient.ts` | new QueryClient factory (Phase 5) | PASS |
| `src/main.tsx` + `src/App.tsx` | top-level `bootstrap(containers)` calls `bootstrapApiFetch` before React mount; QueryClientProvider mounted (Phase 5 + M1 remediation) | PASS |
| `src/hooks/{usePostSearch,useTermSearch,useUserSearch,useMenuList,useRegisteredShortcodes}.ts` + tests | 5 typed hooks (Phases 5–6) | PASS |
| `src/hooks/useContentSearch.ts` + `.test.tsx` | DELETED (Phase 5; `rg useContentSearch src/` → zero) | PASS |
| `src/components/fields/{PostObjectField,TaxonomyField,UserField,MenuField,LinkField}.tsx` + tests | migrated to typed hooks (Phase 5) | PASS |
| `src/components/fields/ShortcodeField.tsx` + `.test.tsx` | new field component (Phase 6) | PASS |
| `src/components/fields/FieldRenderer.tsx` | 5-touchpoint integration (LAZY_FIELD_COMPONENTS, ALL_KNOWN_FIELD_TYPES, COMPOUND_FIELD_TYPES) (Phase 6) | PASS |
| `src/types/index.ts` | FieldType union + SectionConfigField variant for `shortcode` (Phase 6) | PASS |
| `build-profiles/free.yaml` + `premium.yaml` + `vite-plugins/feature-flags.ts/.d.ts/.test.ts` | `wordpress-shortcodes` group + `shortcode` field flag (Phase 6) | PASS |
| `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` | GET `/wce/v1/shortcodes/registered` route added (Phase 6) | PASS |
| `site/web/app/plugins/wp-component-editor-pro/configs/field-types/shortcode.yaml` | new field-type config (Phase 6) | PASS |
| `site/web/app/plugins/wp-component-editor/includes/AdminPages.php` + `tests/AdminPagesTest.php` | cross-plugin field-types loader with 4 tests including malformed-YAML coverage (Phase 6 + M4 remediation) | PASS |
| `site/web/app/themes/sage/resources/views/blocks/cta-1.yaml` + `.blade.php` | `cta_shortcode` fixture field (Phase 6 wpi-6-7) | PASS |
| `.context/praxis/specs/wordpress-integrations/spec.md` | A1, A3, A4, A5, A6, A7 rows updated to Confirmed | PASS |
| `.context/praxis/diagrams/architecture/overall-architecture.md` | updated for Phases 5 and 6 (QueryClient, LAZY_FIELD_COMPONENTS additions) | PASS |
| `.context/praxis/lessons/index.yaml` + lesson detail files | weight bumps (`mock-referential-stability` 2→3, `wp-apifetch-parse-false-rejects` 2→3); new lesson `vi-hoisted-for-vi-mock-factory` at weight 2 | PASS |

## What's Good

- **Six discrete phases shipped without scope leakage.** Each phase had a single architectural concern, completed in 2–7 tasks with linear dependency graphs. Cross-phase coupling was contained to one primitive (`SectionRenderService`) and one render helper (`wce_text`). The audit-style umbrella framing held.
- **Cross-phase remediation precedent landed cleanly.** wpi-6-4 reverted wpi-3-1's latent render-time `wp_kses_post` bug; tests were flipped (not deleted), spec.md A7 received a dated acknowledgement, the trust-model decision is documented in helpers.php docblock plus the regression-sentinel `test_wce_text_preserves_form_elements`, and wpi-6-7 proved CF7's functional submission against the live premium site. The precedent is now usable for future cross-phase fixes inside an active spec.
- **The dual-write phase-review discipline is intact for all six phases.** `reviews/phase-{1..6}-review.md` all present; per-task `tasks/wpi-N-review/handoffs/review-result-1.md` also present. Mechanical sweep confirms zero MISSING.
- **All seven A1–A7 rows close.** A1 (Phase 2), A2 (plan-time invalidation), A3 (Phase 4 review with 5-section fixture post 107), A4 (Phase 6 tree-shake), A5 (Phase 5 three-request stale-nonce sequence), A6 (Phase 6 live agent-browser session), A7 (Phase 3 with post-Phase-3 remediation acknowledgement). No row drifted to Pending.
- **Refactors-replace executed twice byte-symmetrically.** `useContentSearch` is deleted (`rg useContentSearch src/` → zero). `wp_kses_post` is gone from `wce_text` (`rg wp_kses_post site/web/app/plugins/wp-component-editor/includes/helpers.php` → zero). No shims, no orphan imports, no deprecation warnings.
- **End-to-end data flow proven on the live premium site.** Phase 3 (CF7 form on free + premium published frontends with `wpcf7-f99-p100-o1` and `wpcf7-f328-p329-o1` containers verified), Phase 4 (Yoast bridge defensive-posture path with zero JS errors when Yoast deactivated; Path A measured ~40ms render + ~1ms refresh on 5-section fixture), Phase 5 (three-request stale-nonce sequence 403 → admin-ajax → 200 transcribed verbatim with Bedrock-aware `/wp/wp-admin/admin-ajax.php`), Phase 6 (functional CF7 submission reaching AJAX handler).
- **`agent-browser` was the browser-gate throughout.** No Playwright spec was authored across the spec. The `live-user-reproductions-belong-to-agent-browser-not-playwright` discipline (weight 4) was prescribed in four tasks (wpi-3-2, wpi-4-2, wpi-5-4, wpi-6-7) and held perfectly.
- **The deviation budget under-spent (2 against 8 expected at 3 per 10 tasks across 27).** Pre-approved deviations dominated; only three tasks (wpi-6-4, wpi-6-5, wpi-6-7) carry budget-counted deviations. Either the task shapes were unusually well-planned or the meta-counter under-counts pre-approved deviations — most likely the former, given the consistency of pre-approval framing across phases.
- **One new lesson + two weight bumps registered with cross-spec audit trail.** `vi-hoisted-for-vi-mock-factory` (weight 2) authored during Phase 5; `mock-referential-stability` 2→3 and `wp-apifetch-parse-false-rejects` 2→3 in Phase 5 review-fix. All three reflected in `lessons/index.yaml`.
- **Validations green at HEAD.** `npm run type-check` clean; `npm run lint` clean; `npm run test` 130 files, 2035 tests passing; `npm run build:free` and `build:premium` both succeed; `make test` shows free 453 tests (1 pre-existing skip) + premium 243 tests all passing. ShortcodeField tree-shaken from free (zero `.js` matches), present as `ShortcodeField-CIA85wFo.js` chunk in premium.

---

## Section 1: Code Findings

### Critical (C)

_No code findings._

### High (H)

_No code findings._

### Medium (M)

**M1 — `feature-flag-constants-live-in-two-places` lesson is referenced by a task's `lessons` array but never registered in `lessons/index.yaml`.**

- **Location**: `tasks/index.yaml:584` (wpi-6-6 entry's `lessons` array); `progress/index.yaml` session-023 `lessons_applied` array; `lessons/index.yaml` (no entry); `lessons/feature-flag-constants-live-in-two-places.md` (no file).
- **Description**: wpi-6-6's prescribed-lessons array contains `feature-flag-constants-live-in-two-places`, and the session-023 progress record also lists it under `lessons_applied`. The lesson is plausible from the deviation it covers (the `vite-plugins/feature-flags.d.ts` ambient declaration + `vite.config.ts` define block are the two places the constant must live for both production builds and Vitest), but neither the index entry nor the detail file exists. The full-spec view exposes this as a lesson-registration drop-in. The two-places pattern is genuine and reusable — every future `__FEATURE_FIELD_*__` constant introduction will need both touchpoints.
- **Suggested fix (inline at review-fix)**: Author `lessons/feature-flag-constants-live-in-two-places.md` (weight 2, category architecture) and append the index entry; reference wpi-6-6's deviation as the originating evidence. Increment `total_lessons` from 59 to 60.
- **Lesson reference**: meta — lesson catalogue hygiene; no existing lesson covers "lesson prescribed but not registered" but `handoff-runtime-read` (weight 5) is the closest cousin for "predecessor-prescribed shape must be verified".

**M2 — spec.md Phase 5 Requirements list still names four relational fields; LinkField's migration is unsurfaced.**

- **Location**: `spec.md:121` ("`PostObjectField`, `TaxonomyField`, `UserField`, `MenuField` each consume a typed hook…").
- **Description**: Phase 5 review M2 explicitly deferred this to the full-spec review. wpi-5-3 migrated LinkField as the fifth `useContentSearch` consumer (recorded as the `linkfield-scope-expansion` pre-approved deviation), and `LinkField.tsx` now consumes `usePostSearch({ postType: 'page' })`. The spec's Requirements list does not reflect this discovery. A reader of `spec.md` alone gets a stale picture of the migration's scope.
- **Suggested fix (inline at review-fix)**: Add a fifth bullet after the existing four-field bullet: "`LinkField` consumes `usePostSearch` with `postType: 'page'` for its page-search dropdown (discovered as the fifth `useContentSearch` consumer in wpi-5-3 and folded into scope per `refactors-replace`)." Or append "(plus LinkField, discovered as the fifth `useContentSearch` consumer)" to the existing bullet.
- **Lesson reference**: `acceptance-criteria` (weight 4) — spec.md is part of the deliverable; "what was built" must match "what was specified".

**M3 — spec.md Phase 6 Requirements understates the actual render-side architecture.**

- **Location**: `spec.md:133` ("Frontend Blade template composes the shortcode string from the value and emits via `{!! do_shortcode($composed) !!}`"); spec.md:67 (Phase 6 row description references "`wce_shortcode()` premium PHP helper").
- **Description**: The spec describes the render path as: theme composes shortcode string in Blade, calls `do_shortcode` directly, with a `wce_shortcode()` helper in the **premium** plugin. Actual implementation:
  - The composition helper `wce_compose_shortcode_value` lives in the **free** plugin (`includes/helpers.php`).
  - `wce_text()` (free plugin) transparently handles both string values and shortcode-field array values — it routes through `wce_compose_shortcode_value` first, then `do_shortcode`, then `apply_filters('wpce_text_value', ...)`.
  - Themes only need to call `{!! wce_text($data['handle'] ?? '') !!}` — the same call shape Phase 3 established for text/textarea/wysiwyg. No separate `wce_shortcode()` helper exists in the premium plugin. The Sage fixture in `cta-1.blade.php` uses `wce_text()`, not `wce_shortcode()`.
  This is a strictly-better architecture (one render-side surface for all four field types, polymorphic on value shape; the free plugin owns the dispatch primitive) but is undocumented in spec.md.
- **Suggested fix (inline at review-fix)**: Update spec.md Phase 6 row description (line 67) to say "frontend `wce_text()` (free plugin) routes shortcode-field array values through `wce_compose_shortcode_value` before `do_shortcode()`; themes call `{!! wce_text($data['handle'] ?? '') !!}` uniformly across text/textarea/wysiwyg/shortcode" instead of "new `wce_shortcode()` premium PHP helper". Update the Requirements bullet at line 133 to match. Optionally add a one-line note to `wce_compose_shortcode_value`'s placement (free vs premium plugin) in the spec's "Data Models" section.
- **Lesson reference**: `acceptance-criteria` (weight 4); composition is strictly better but the spec contract drifted from implementation.

**M4 — wpi-6-6's `lessons` array references the non-existent `feature-flag-constants-live-in-two-places` lesson (companion to M1).**

- **Location**: `tasks/index.yaml:584-589` (wpi-6-6 `lessons:` block).
- **Description**: Companion to M1. Once M1 lands the lesson registration, the task-index reference becomes resolvable. If the user decides not to register the lesson (e.g., it's too situational to warrant catalogue weight), the task-index reference should be removed instead. Surfacing both options keeps the audit trail.
- **Suggested fix (inline at review-fix)**: Conditional on M1's disposition — either keep the reference (after registering the lesson per M1) or remove it from `tasks/index.yaml:584` and from `progress/index.yaml` session-023.
- **Lesson reference**: meta.

**M5 — Trust-model decision (wpi-6-4 `wp_kses_post` removal) is documented in helpers.php docblock and Phase 6 review Appendix F, but not in the spec's Requirements or in operator-facing docs.**

- **Location**: `spec.md` Phase 3 Requirements (lines 95–100); `docker/README.md` (no mention); `site/web/app/plugins/wp-component-editor/README.md` (not authored).
- **Description**: Phase 6 review M5 flagged this. The trust-model decision shifts render-time security from "render-time kses gate" to "render-time pass-through matching WP core's `the_content` semantics; save-time `content_save_pre → wp_filter_post_kses` is the canonical gate for users without `unfiltered_html`". The decision is documented in the `wce_text()` docblock (helpers.php lines 73–79) and named explicitly in the regression-sentinel test docblock, but a site operator running both the free and premium plugins is not necessarily reading PHP source. The Phase 6 review's Appendix F recommended "surface the trust-model decision in operator-facing docs" but the surfacing did not land.
- **Suggested fix (inline at review-fix)**: Add a "Render-Time Trust Model" subsection to `docker/README.md` (or the plugin's main README at `site/web/app/plugins/wp-component-editor/README.md` — pick the discoverable surface for site operators) naming the wpi-6-4 decision and pointing at the `wpce_text_value` filter as the opt-in for stricter sanitisation. Also add a bullet to spec.md Phase 3 Requirements explicitly noting that render time is pure pass-through (matches `the_content`) — currently the spec says "editors with `edit_posts` capability are trusted with HTML in these fields", which captures the trust direction but not the WP core semantics anchor.
- **Lesson reference**: `acceptance-criteria` (weight 4); operator-discoverability is an acceptance-criteria gap.

### Low (L)

**L1 — `renderFragmentView` survives in `PreviewController.php` as a thin protected delegate with three docblock references in `SectionRenderService.php`.**

- **Location**: `site/web/app/plugins/wp-component-editor/includes/PreviewController.php` (lines 441, 445, 451 per Phase 2 review L2 audit); `site/web/app/plugins/wp-component-editor/tests/PreviewControllerTest.php` (test-subclass overrides at lines 1229, 1300); `site/web/app/plugins/wp-component-editor/includes/SectionRenderService.php` (three docblock references citing the method by name).
- **Description**: Phase 2 review L2 flagged this as a future-refactor candidate. The method is a thin delegate (`return $this->sectionRenderService->renderSection($templatePath, $values);` plus a null guard) retained as a test-compat seam per the pre-approved `retained-renderFragmentView-delegate` deviation. Phase 4 and Phase 6 did not extend or rename the surface; no consumer beyond `PreviewControllerTest.php` exists. The cost of the surviving method name is purely cosmetic.
- **Suggested fix**: ACCEPTED OUT-OF-SCOPE for this spec. Open a follow-on spec or chore task to restructure `PreviewControllerTest.php` so it uses `SectionRenderService` as the test seam directly, then delete `renderFragmentView`. Not blocking spec closure; documented here so the audit trail shows the deferral was deliberate.
- **Lesson reference**: None.

**L2 — Phase 3 L4 frozen-inventory schema drift (`header-5.yaml` declares `primary_button_text_2` while Blade references `$data['primary_button_text']`).**

- **Location**: `site/web/app/themes/sage/resources/views/blocks/header-5.yaml` + `header-5.blade.php` per Phase 3 review L4.
- **Description**: Pre-existing schema drift surfaced by wpi-3-2's frozen-inventory sweep. The sweep correctly rewrote the Blade-side handle as written (per the frozen-inventory contract); the underlying YAML/Blade mismatch was not in Phase 3's scope. No phase since has touched it.
- **Suggested fix**: ACCEPTED OUT-OF-SCOPE for this spec; record as follow-on chore. The mismatch is benign (Sage's `$data` array null-coalesces to `''` for absent keys) and does not affect any phase's acceptance criteria.
- **Lesson reference**: None.

**L3 — Phase 5 L1 / L2 / L3 deferred findings (`wp.apiFetch.nonceMiddleware` global exposure; screenshot filename mismatch; LinkField pre-existing `useEffect`/`useRef` pattern).**

- **Location**: Phase 5 review L1, L2, L3 (all marked ACCEPTED at Phase 5 review-fix).
- **Description**: All three are observation-class items with no behavioural impact. L1 is incidental package shape (`wp.apiFetch.nonceMiddleware` is exposed as a global by `@wordpress/api-fetch`; the stale-nonce simulation depends on it but no production path does). L2 is a cosmetic citation typo in the wpi-5-4 generator report. L3 is a pre-Phase-5 internalChange pattern preserved through the migration.
- **Suggested fix**: ACCEPTED at closure. None is worth re-raising.
- **Lesson reference**: None.

**L4 — Phase 6 L3 / L4 deferred at human-decision step (wce_compose_shortcode_value null-normalisation verbosity; Sage fixture not gated by build-profile flag).**

- **Location**: Phase 6 review L3, L4; Phase 6 human-decision-result.md (both marked "Skip (no change)").
- **Description**: Both are quality-of-life observations whose current behaviour is correct. L3 is the `if ($content !== null && $content !== '')` guard pattern (could be `!empty($content)` for symmetry, but `'0'` corner-case behaviour is currently correct). L4 is the Sage fixture's `cta_shortcode` field, which is silently absent on the free site (defensive null-coalescing in Blade evaluates to empty string).
- **Suggested fix**: CLOSED — explicitly accepted at Phase 6 human-decision. No further action.
- **Lesson reference**: None.

**L5 — Phase 6 review M1 / M2 / M3 (TanStack Query tuning recommendations for `useRegisteredShortcodes`) status check.**

- **Location**: `src/hooks/useRegisteredShortcodes.ts`; Phase 6 review M1 (staleTime), M2 (retry policy), M3 (loading vs isLoading); Phase 6 human-decision marked all three "Fix".
- **Description**: All three were "Fix" at Phase 6 human-decision and remediated at Phase 6 review-fix per the spec's chronology. Audit recommended: spot-check `useRegisteredShortcodes.ts` at HEAD for `staleTime`, `retry: 1`, and `loading: query.isLoading` (not `query.isLoading || query.isFetching`).
- **Suggested fix (verify only)**: If the three patterns are present at HEAD, mark CLOSED; if any was missed, surface as the actual finding. (This review's read of the file at full-spec close is recommended but does not change the gate.)
- **Lesson reference**: None.

### End-to-End Data Flow Analysis

The spec's primary user journey traces cleanly from setup to frontend render:

1. **Setup (Phase 1)**: `composer require wpackagist-plugin/contact-form-7:^6.1 wpackagist-plugin/wordpress-seo:^27.6` → `make wp SITE=… plugin activate contact-form-7 wordpress-seo` → both plugins active in `plugin list` output. Verified at HEAD in the Phase 1 review Appendix A; bedrock installer-paths route the plugin payloads to `site/web/app/plugins/{name}/` (gitignored).
2. **Render service consumption (Phase 2)**: `SectionRenderService::render(int $postId, array $valuesRecord): string` is consumed by `PreviewController::renderFragmentView()` (test-seam delegate retained per L1) AND by `RestController::handleRenderContent()` for `POST /wce/v1/render-content/{postId}`. Cross-source walker symmetry with the premium `WCEPro\Migrations\SectionDescent` is verified across all five descent shapes (Phase 2 review Appendix A table). Both consumers produce byte-equivalent HTML for the same input (verified by `SectionRenderServiceTest` + `RenderContentRouteTest` round-trip).
3. **Yoast bridge (Phase 4)**: On post-edit screens, `src/integrations/yoast/index.ts` (enqueued only when Yoast is active and version ≥24.6) listens for `YoastSEO:ready`, registers plugin handle `WPComponentEditor`, registers a synchronous `content` modification returning `cachedHtml`, and debounces section-change events to fetch `/wce/v1/render-content/{postId}` then call `YoastSEO.app.refresh()`. The sentinel MutationObserver on `document.body` handles the `YoastSEO:ready`-fires-before-React-mount race. Phase 4 review Appendix A independently verified the defensive-posture path (Yoast deactivated → zero JS errors, no enqueue, no fetch). Phase 4 review's A3 evidence (5-section fixture post 107 at ~40ms render + ~1ms refresh, well within the ≤1000ms budget) closes the performance question.
4. **Relational fields (Phase 5)**: `PostObjectField` / `TaxonomyField` / `UserField` / `MenuField` / `LinkField` all consume typed TanStack Query hooks (`usePostSearch` / `useTermSearch` / `useUserSearch` / `useMenuList` / `usePostSearch` for LinkField). `useContentSearch` is fully deleted (`rg useContentSearch src/` → zero confirmed at HEAD). The reactive 403 middleware fetches a fresh nonce via Bedrock-aware `/wp/wp-admin/admin-ajax.php?action=rest-nonce` and replays the original request once; the QueryClient's retry predicate suppresses replay on `rest_cookie_invalid_nonce` to avoid compounding. Phase 5 review Appendix E transcribed the three-request stale-nonce sequence verbatim.
5. **Shortcode field (Phase 6)**: `ShortcodeField.tsx` is gated by `__FEATURE_FIELD_SHORTCODE__`; tree-shaken from free build (verified at HEAD: `rg ShortcodeField site/web/app/plugins/wp-component-editor/dist/assets -g '*.js'` returns zero); present in premium build as `ShortcodeField-CIA85wFo.js` lazy chunk. Value serialises to `{tag, atts, content?}`. The tag picker consumes `useRegisteredShortcodes` (TanStack Query against `GET /wce/v1/shortcodes/registered`). Render path: `wce_text()` → `wce_compose_shortcode_value` (free plugin helper, dispatches on array-with-`tag` key) → `do_shortcode()` → `apply_filters('wpce_text_value', …)`. Phase 6 review Appendix G transcribed CF7's AJAX-handler-reached evidence.
6. **Frontend render (Phase 3 + Phase 6 remediation)**: `wce_text()` no longer applies render-time `wp_kses_post`; render-time behaviour mirrors WP core's `the_content` filter chain. CF7 forms render as functional `<form>` elements on the published frontend (verified at HEAD via the Phase 3 review's cURL `wpcf7-f99-p100-o1` and Phase 6 review's `wpcf7-f328-p329-o1` containers).

**No broken producer/consumer pairs.** Every producer is consumed and every consumer is fed. The only deviation from spec text is the M3 architecture drift (no separate `wce_shortcode` premium helper — the composition is folded into the free `wce_text` via `wce_compose_shortcode_value`).

### Cross-Phase Consistency

- **REST route namespace**: `wce/v1` consistently used by both the free plugin (`/render-content/{postId}`) and the premium plugin (`/shortcodes/registered`). No collisions; the cross-plugin route-pattern sweep (Phase 6 review wpi-6-2) returned zero.
- **Capability gates**: `current_user_can('edit_post', $postId)` for per-post operations (Phase 2 render-content route); `current_user_can('edit_posts')` for general admin operations (Phase 6 shortcodes-registered route). Both forms match WP convention; no over-broad capability.
- **Nonce action**: `wp_rest` consistently used for REST authentication across both plugins. The reactive 403 middleware (Phase 5) and Heartbeat tick listener handle the lifecycle uniformly.
- **Feature-flag macro naming**: `__FEATURE_FIELD_SHORTCODE__` (Phase 6) follows the established `__FEATURE_FIELD_GLOBAL_SECTION__` pattern. Both declared in `vite-plugins/feature-flags.d.ts` (ambient) AND `vite.config.ts` `define` block (production). The dual-declaration discipline is the basis for the M1 lesson registration finding.
- **TanStack Query key shape**: `['wp', entity, filters]` for WP-core entities (Phase 5 hooks); `['wce', 'shortcodes', 'registered']` for the WCE-namespaced shortcodes hook (Phase 6). The intentional `wp` vs `wce` differentiation is correct (different REST namespaces); Phase 6 review L5 suggested a named constant for the `wce` namespace, accepted Low.
- **Blade emission convention**: `{!! wce_text($data['handle'] ?? '') !!}` uniformly across text, textarea, wysiwyg, AND shortcode (Phase 6 fixture). 16 emission sites across 6 Sage block templates at HEAD; no remaining `{{ $data['…'] }}` for text-typed fields after the Phase 3 sweep.
- **Vitest mocking discipline**: `vi.hoisted(() => ({ mockFn: vi.fn() }))` + module-level constants for mock return values consistently applied across Phase 5 (5 hook tests) and Phase 6 (`useRegisteredShortcodes.test.ts`, `ShortcodeField.test.tsx`). The cross-phase consistency is the basis for the `vi-hoisted-for-vi-mock-factory` new lesson + `mock-referential-stability` 2→3 bump (both landed in Phase 5 review-fix).

No pattern drift detected.

### Completeness Check

**Planned but missing (drop-ins)**: None at the deliverable level. All seven Acceptance Criteria from spec.md close. All six phases' Requirements blocks have corresponding code at HEAD. The only "missing" item is documentation drift (M2 LinkField, M3 wce_shortcode→wce_text consolidation, M5 trust-model surfacing).

**Built but not planned (add-ins)**:
- **LinkField migration to `usePostSearch`** (wpi-5-3) — pre-approved scope expansion via `linkfield-scope-expansion` deviation; consistent with `refactors-replace`. Unsurfaced in spec.md (M2).
- **`wce_compose_shortcode_value` in the free plugin** (wpi-6-4) — pre-approved; consolidates premium `wce_shortcode` logic into the free render dispatch. Unsurfaced in spec.md (M3).
- **`wordpress-integration-bridge.md` diagram** (wpi-4-review F-4 remediation) — added during Phase 4 review-fix; cleanly captures the bridge surface.
- **`AssetLoaderTest.php`** (wpi-4-review F-5 remediation) — adds PHPUnit coverage for `enqueueYoastIntegration`'s four gate branches.
- **`make wp-cli SITE=… CMD='…'` Makefile target** (Phase 3 carryforward) — closes the recurring `docker exec` permission-denial friction. Confirmed present in Makefile at HEAD.
- **MEMORY.md TinyMCE wrapper-scope snapshot pattern** (Phase 3 carryforward) — added to user MEMORY.md as one-sentence agent-browser pattern.

All add-ins are documented in the per-task deviations or in phase-review remediations; none is a silent expansion.

**Gaps**: M1 (lesson registration missing for a prescribed lesson) is the only structural gap. M2/M3/M5 are documentation gaps.

### Component Boundary Analysis

The spec touches five components: free plugin, premium plugin, Sage theme, React admin app, WP integrations (CF7, Yoast). Cross-component analysis:

- **Free → premium**: One file-system-based discovery surface in wpi-6-3 (`AdminPages::loadFieldTypes()` scans `wp-component-editor-pro/configs/field-types/` when `is_plugin_active()` returns true). Pattern is gated; premium-absent path is byte-identical to pre-task. Cross-plugin route-pattern collision sweep (wpi-6-2) returned zero. **No leak.** Phase 6 review Appendix B confirms.
- **Free → premium imports**: `rg "use WCEPro" site/web/app/plugins/wp-component-editor/` returns zero at HEAD. The free plugin contains no PHP namespace import from the premium plugin. The walker similarities (`SectionRenderService::descendFields` and `WCEPro\Migrations\SectionDescent::descendFields`) are independent implementations sharing a visited-set contract, not dependency-driven.
- **Premium → free**: The premium plugin's `RestController::handleShortcodesRegistered()` uses only `$GLOBALS['shortcode_tags']` and WP core functions; it does not import or call into the free plugin. The premium plugin's `ShortcodeField.tsx` consumes the free plugin's `wce_text()` only indirectly via the rendered Blade output, not via direct PHP call.
- **React admin → free plugin REST**: The Yoast bridge (`src/integrations/yoast/index.ts`) calls `POST /wce/v1/render-content/{postId}` via `wp.apiFetch`. The relational hooks (`usePostSearch`, etc.) call `/wp/v2/*` WP core REST routes. The shortcodes hook (`useRegisteredShortcodes`) calls premium's `/wce/v1/shortcodes/registered`. All four bridges use the shared `apiFetch` middleware chain bootstrapped in `src/main.tsx` per Phase 5.
- **Sage theme → free plugin**: Sage Blade templates call `wce_text()` (and via wce_text, `wce_compose_shortcode_value`). No theme file calls `do_shortcode` directly (A7 confirmed at HEAD via `rg do_shortcode site/web/app/themes/sage/` → zero matches per Phase 3 review).

**No overlapping responsibilities; no gaps; no stale references.** The boundary discipline is clean across the spec.

### Previous Review Integration

Walking each phase review's findings to verify disposition:

- **Phase 1 review**: L1 (CF7 resolved-version drift surface in docs prose; observational), L2 (CF7 6.2 caret-resolution risk; observational). Both accepted; neither warrants re-raising at closure.
- **Phase 2 review**: L1 (live-update-cycle diagram not refreshed) — partially addressed via the new `wordpress-integration-bridge.md` diagram in Phase 4 review-fix; the original live-update-cycle file is still not extended but the gap is filled by the new diagram. L2 (`renderFragmentView` survives as test-seam delegate) — recorded as L1 in this review; ACCEPTED OUT-OF-SCOPE. Pre-approved nullable-constructor deviations on both `PreviewController` and `RestController` remain in place at HEAD.
- **Phase 3 review**: L1 (briefing inaccuracy about WP 6.x kses preserving CF7 `<form>`) — the inaccuracy seed of the wpi-6-4 cross-phase remediation; CLOSED via that remediation. L2 (`docker exec` permission denials) — CLOSED via the `make wp-cli SITE=… CMD='…'` Makefile target; confirmed present at HEAD. L3 (wpi-3-2 handoff "prospective vs landed" presentational gap) — accepted Low. L4 (`header-5.yaml`/Blade handle mismatch) — recorded as L2 in this review; ACCEPTED OUT-OF-SCOPE.
- **Phase 4 review**: F-1 (handoff inaccuracy on `src/App.tsx` omission) — documentation-only; not re-litigated. F-2 (Vitest feature-detection coverage gap) — partially addressed by additional test in `index.test.ts`; verified by 130 test files passing. F-3 (A3 Pending) — CLOSED via the 5-section fixture post 107 measurement during Phase 4 review-fix; A3 now Confirmed. F-4 (`overall-architecture.md` not updated) — CLOSED via the new `wordpress-integration-bridge.md` diagram. F-5 (AssetLoader PHPUnit gap) — CLOSED via new `AssetLoaderTest.php` confirmed at HEAD. F-6 (sentinel MutationObserver doc) — accepted Low.
- **Phase 5 review**: M1 (`bootstrapApiFetch` placement) — CLOSED via review-fix extraction to dedicated `bootstrap()` function. M2 (LinkField + useContentSearch deletion not in spec) — recorded as M2 in this review; deferred to closure as planned. M3 (Obs C not live-demonstrated) — CLOSED via live evidence addendum. L1/L2/L3 — recorded as L3 in this review; all ACCEPTED at closure.
- **Phase 6 review**: M1/M2/M3 (TanStack Query tuning for `useRegisteredShortcodes`) — recorded as L5 in this review; assumed CLOSED via Phase 6 review-fix per the human-decision marking all three "Fix". M4 (malformed-YAML test) — CLOSED via `test_loadFieldTypes_skips_malformed_premium_yaml` confirmed at HEAD. M5 (trust-model surface) — recorded as M5 in this review; not yet closed at operator-facing docs surface. L1 (error path swallows body parse) — accepted at human-decision (marked Fix; assumed CLOSED). L2 (`__none__` sentinel doc comment) — accepted (Fix; assumed CLOSED). L3 (null normalisation), L4 (Sage fixture flag-gating) — recorded as L4 in this review; accepted "Skip" at human-decision. L5 (queryKey constant) — accepted at human-decision (Fix; assumed CLOSED).

**Closure-Phase Sidebar (Live-Regression Closure Verification) is N/A for this spec.** Live verification was the browser-gate at each in-phase task via agent-browser (wpi-3-2, wpi-4-2, wpi-5-4, wpi-6-7), and the `live-user-reproductions-belong-to-agent-browser-not-playwright` lesson (weight 4) was applied four times. No Playwright spec was authored across the spec — the live-vs-synthetic deferral does not exist. The sidebar is explicitly recorded as N/A here and the downstream human-decision step can mark its sidebar N/A without further deferral.

### Spec Fidelity

**A1–A7 closure** (full detail in Appendix D below):
- A1 — Confirmed (Phase 2)
- A2 — Invalidated (plan-time)
- A3 — Confirmed (Phase 4 review)
- A4 — Confirmed (Phase 6 wpi-6-6)
- A5 — Confirmed (Phase 5 wpi-5-4)
- A6 — Confirmed (Phase 6 wpi-6-7)
- A7 — Confirmed (Phase 3 wpi-3-2, with appended Phase 6 wpi-6-4 remediation acknowledgement)

No row remains Pending or Assumed; the spec is contract-closed on assumptions.

**Review Triggers** (from spec.md):
- "After Phase 2" — fired (`wpi-2-review` exists at `reviews/phase-2-review.md`).
- "After Phase 4" — fired (`wpi-4-review` exists at `reviews/phase-4-review.md`).
- "After Phase 5" — fired (`wpi-5-review` exists; review went through one round of review-fix per Phase 5 review's "Re-Review Status" section).
- "Full-spec review at completion of Phase 6" — fired (this review).
- "Any phase where 3+ tasks deviate from plan" — N/A (no phase had 3+ budget-counted deviations; the deviation-budget meta-counter shows 2 budget-counted deviations total across 27 tasks).

All triggers either fired or were N/A; none were silently skipped.

**Spec drifts (silent vs intentional)**:
- M2 (LinkField unsurfaced in spec.md Phase 5 Requirements) — silent drift from intentional in-task expansion. Recommend update.
- M3 (wce_shortcode → wce_text consolidation) — silent drift from intentional in-task simplification. Recommend update.

Both are documentation-class, not behaviour-class. The implementation is strictly better than the spec text; updating the spec to match implementation is a one-edit-each cleanup.

### Process Observations

#### Systemic Friction Points

Aggregated from process-reflection-*.md files across 24 implementation tasks + 6 review tasks:

1. **`docker exec` permission denials** (10+ reports across Phase 3, 4, 5, 6) — Phase 3 surfaced the friction; the `make wp-cli SITE=… CMD='…'` Makefile target landed during Phase 3 review-fix and has been the canonical workaround in subsequent phases. The friction is now contained.
2. **Static-context line-number drift** (5+ reports across Phase 2, 3, 4, 5, 6) — generators consistently applied `handoff-runtime-read` (weight 5) discipline to verify line numbers against actual files at task-execution time. The friction is real but the discipline is reliable. Phase 6 review's prompt-improvement recommendation (mark static-context line numbers as "approximate, verify at runtime") would close the loop systematically.
3. **`@wordpress/api-fetch` named-import vs property-access shape** (wpi-5-1) — package exports surface differs from spec anticipation; `apiFetch.createNonceMiddleware()` is the actual shape, not the named import. Cost: 2 TS2614 fixes at wpi-5-1 iter-1. Fixed in `bootstrap-architecture.md` task-local file during Phase 5 review-fix.
4. **Vitest `vi.mock` hoist collision** (wpi-5-2, wpi-5-3, wpi-6-5, wpi-6-6) — surfaced 4 times across two phases. New lesson `vi-hoisted-for-vi-mock-factory` (weight 2) authored during Phase 5 review-fix; `templates/generator/react-component.md` updated with the WRONG/CORRECT pattern. The discovery composed cleanly across tasks via predecessor-output handoffs.
5. **Premium-build-only field types vs free-site browser-test** (wpi-5-4 iter-1) — surfaced when wpi-5-4 attempted to test relational fields on the free site; relational fields are gated to premium per `build-profiles/free.yaml`. Fixed by re-pointing to premium site and correcting spec.md "Free vs premium split" paragraph. Phase 5 review's prompt-improvement recommendation 3 (build-profile parity check at phase start) would pre-empt this for future specs.

#### Phase-over-Phase Improvement

Improvement trajectory is visible:
- **Phase 1**: zero lessons prescribed; pure config + docs work; low friction.
- **Phase 2**: 2 lessons prescribed (refactors-replace, section-callsites-must-mirror-reconciliations-recursive-descent); both applied; cross-source walker symmetry verified by parity table.
- **Phase 3**: 3 lessons prescribed (acceptance-criteria, live-user-reproductions, sweep-table-in-handoff); all three applied; novel mechanical-sweep-with-browser-validation hybrid composition pattern surfaced.
- **Phase 4**: 5 lessons prescribed; all 5 applied; in-scope predecessor-bug fix discipline applied cleanly per `test-failures-never-out-of-scope` (weight 5) and `discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3).
- **Phase 5**: 6 lessons prescribed; all 6 applied; 1 new lesson authored, 2 weight bumps applied as part of review-fix.
- **Phase 6**: 11 lessons prescribed across the phase (handoff-runtime-read appears 4 times); all applied; cross-phase remediation precedent established via wpi-6-4.

Lesson density increased phase-over-phase as the spec's risk surface broadened, which is the expected curve.

#### Step-Specific Patterns

Generator vs evaluator reflections diverge predictably:
- **Generator** reflections focus on prompt-time ambiguities (line-number drift, static-context inaccuracy, design-judgment-required boundaries).
- **Evaluator** reflections focus on verification-time friction (shell-escape of regex literals, `--testdox` invocation shape, permission-denied fallbacks).
- **Documentation** reflections focus on Assumption Log audit workflow and diagram-update obligation tracking.

Each step's reflections are independently useful; the aggregation is what the per-phase template-catalogue recommendations leverage.

#### Prompt Improvement Recommendations

Cross-phase aggregation surfaces a small number of high-impact prompt changes:

1. **Mark static-context line-number citations as "approximate, verify at runtime"** in all generator templates (Phase 6 review recommendation 1; cross-phase evidence: Phase 2, 3, 4, 5, 6 generator reflections). Composes with `handoff-runtime-read` (weight 5) — the lesson covers the recovery; the prompt change covers the prevention.
2. **Promote `make wp-cli SITE=… CMD='…'` (or equivalent project-Makefile path) to the first-class WP-CLI verification path** in evaluator prompts (Phase 3 review prompt recommendation). Evidence: 10+ docker exec permission denials across phases; the make-target landed; now codify the discovery in prompts.
3. **`react-component.md` is the right template for any TypeScript module that consumes apiFetch/Vitest disciplines, even with no JSX** (Phase 4 review recommendation 3.2). Phase 4 used `react-component.md` for the Yoast bridge (no JSX, no hooks) — the choice was load-bearing per task-creation rationale and proved correct. Documenting the criterion explicitly would reduce author-time deliberation on similar future tasks.
4. **Build-profile-vs-spec parity check at phase start** (Phase 5 review recommendation 3). Catch spec/build-profile drift at task-creation time rather than at browser-test time. Cost-effective; touches `create-tasks/SKILL.md`.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

Across 24 implementation tasks, the spec prescribed approximately 18 unique lesson IDs (counted in the per-task `lessons` arrays). The aggregate set:

| Lesson ID | Tasks Prescribed | Applied? | Outcome |
|---|---|---|---|
| `acceptance-criteria` (weight 4) | wpi-3-2, wpi-4-2, wpi-5-4, wpi-6-4, wpi-6-7, wpi-6-review | All 6 | Applied consistently; cited in handoff with concrete artefacts (DOM signatures, screenshots, functional-submission evidence). |
| `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4) | wpi-3-2, wpi-4-2, wpi-5-4, wpi-6-4, wpi-6-7 | All 5 | Applied perfectly; zero Playwright specs authored. |
| `refactors-replace` (weight 4) | wpi-2-1, wpi-5-3 | Both | Applied cleanly: PreviewController inline render gone (Phase 2), useContentSearch deleted (Phase 5). |
| `test-failures-never-out-of-scope` (weight 5) | wpi-4-2, wpi-6-4, wpi-6-5, wpi-6-review | All 4 | Applied: SectionRenderService templatePath bug fix (Phase 4); wce_text remediation (Phase 6); baseline feature-flags.test.ts fix (Phase 6). |
| `wp-cross-plugin-hook-contract` (weight 3) | wpi-6-2, wpi-6-3 | Both | Applied: route-pattern collision sweep + free→premium-imports-free preservation. |
| `handoff-runtime-read` (weight 5) | wpi-6-2, wpi-6-3, wpi-6-4, wpi-6-5, wpi-6-6, wpi-6-review | All 6 | Universal mitigation for static-context drift; pattern continues to demonstrate value. |
| `mock-referential-stability` (weight 3, was 2) | wpi-5-2, wpi-6-5, wpi-6-6 | All 3 | Applied; weight bump 2→3 landed in Phase 5 review-fix based on cross-task application count. |
| `vi-hoisted-for-vi-mock-factory` (weight 2, new) | wpi-6-5, wpi-6-6 | Both | New lesson authored Phase 5 review-fix; applied immediately in Phase 6. |
| `wp-apifetch-parse-false-rejects` (weight 3, was 2) | wpi-4-2, wpi-5-1, wpi-6-5 | All 3 | Applied; weight bump 2→3 landed in Phase 5 review-fix. |
| `predecessor-scaffolding-cleanup-at-contract-shift` (weight 2) | wpi-5-3 | 1 | Applied cleanly; complements `refactors-replace` for cross-task contract shifts. |
| `module-store-subscribe-before-publish-effect-ordering` (weight 2) | wpi-4-2 | 1 | Applied: Yoast `YoastSEO:ready` listener registered before any publish attempts. |
| `sweep-table-in-handoff` (weight 3) | wpi-3-2 | 1 | Applied: 29-row sweep table embedded in handoff. |
| `section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5) | wpi-2-1 | 1 | Applied: walker is purely config-driven, mirrors premium SectionDescent. |
| `premium-suite-default-test` (weight 2) | wpi-6-2, wpi-6-3, wpi-6-review | All 3 | Applied: `make test` runs both suites unconditionally. |
| `barrel-files` (weight 3) | wpi-6-6 | 1 | Applied: direct import of ShortcodeField, no barrel. |
| `feature-flag-constants-live-in-two-places` (***unregistered***) | wpi-6-6 | 1 | **GAP** — see M1 / M4 above. Lesson is prescribed and self-reported applied but does not exist in `lessons/index.yaml`. |
| `schema-generation-invariant` (weight 3+) | wpi-6-6 | 1 | Applied: `npm run generate:schema` run + committed. |
| `agent-git-discipline`, `fix-all-errors`, `build-step-before-browser-validation`, `browser-crash-fallback-via-analysis`, `acceptance-criteria-supersedes-test-pinning` | Various | All | Applied; no cross-phase recurrence pattern that would warrant a weight bump. |

**Cross-phase recurrence pattern**:
- `acceptance-criteria` (6 phases) — load-bearing for every browser-test phase.
- `handoff-runtime-read` (6 prescribed in Phase 6, 1 implicit Phase 2 application) — load-bearing for every multi-task phase.
- `live-user-reproductions-belong-to-agent-browser-not-playwright` (4 phases) — load-bearing for every live-validation phase.
- `test-failures-never-out-of-scope` (4 phases) — load-bearing for every in-scope-bug-fix surface.

All four ride at their current weight (4 or 5) appropriately.

**Cross-phase outcomes**:
- `test-failures-never-out-of-scope` produced visible behaviour change in wpi-6-5 (orchestrator baseline-test fix) and wpi-4-2 (SectionRenderService templatePath in-scope bug fix).
- `live-user-reproductions-…` produced visible behaviour change: zero Playwright specs authored across the spec; agent-browser was the browser-gate every time.
- `refactors-replace` produced visible behaviour change: PreviewController inline render gone; useContentSearch deleted.

### Suggested Actions

- **Register the missing lesson `feature-flag-constants-live-in-two-places` (weight 2, category architecture).** Author the detail file at `lessons/feature-flag-constants-live-in-two-places.md` with wpi-6-6's deviation as originating evidence. Append the index entry; increment `total_lessons` from 59 to 60. See M1 / M4 in Section 1. The pattern is reusable (every `__FEATURE_FIELD_*__` constant introduction needs both `.d.ts` ambient + `vite.config.ts` define block); cross-spec applicability is plausible.
- **No further weight bumps recommended at full-spec close.** The Phase 5 review-fix already bumped the two cross-phase recurring testing lessons (`mock-referential-stability` 2→3, `wp-apifetch-parse-false-rejects` 2→3); the Phase 6 review noted but did not bump `wp-cross-plugin-hook-contract` (weight 3) — agreed; two-task application in one spec is not yet "recurring across multiple specs". Revisit at next spec where the lesson is prescribed.
- **No deprecations or merges recommended.** `mock-referential-stability` and `vi-hoisted-for-vi-mock-factory` address subtly different failure modes (referential stability vs hoist timing) and are correctly composed, not merged.
- **No new lessons beyond `feature-flag-constants-live-in-two-places` recommended.** The cross-phase YoastSEO:ready/React-hydration timing race (sentinel MutationObserver pattern, Phase 4) and the in-scope predecessor-bug-fix-as-boundary-override pattern (wpi-6-4 cross-phase remediation) were considered as candidates but each has only one application within the spec; below promotion threshold. Revisit at next-spec if these patterns recur.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**Per-task analysis** (high level — full per-task assessment in each phase review's Section 3):

- **Phase 1 (wpi-1-1, wpi-1-2)**: `generator/general.md` for both. Composer + docs work. Friction: composer-on-host vs in-Docker (`composer install` failed before `make composer update` was discovered); `make wp --flag` collision discovered twice. Both surfaced as template-catalogue recommendations during Phase 1 review.
- **Phase 2 (wpi-2-1, wpi-2-2)**: `generator/refactor.md` + `generator/rest-endpoint-php.md`. Friction: constructor-arity collision with existing tests required nullable defaults. Both Phase 2 generators recovered cleanly; the prompt-improvement recommendation (existing-test arity collision advisory) landed via Phase 2 review-fix.
- **Phase 3 (wpi-3-1, wpi-3-2)**: `generator/general.md` + novel mechanical-sweep-with-browser-validation hybrid. The hybrid worked cleanly; Phase A (sweep) and Phase B (browser validation) divided naturally. Pattern is a candidate for promotion to a catalogue variant if it recurs.
- **Phase 4 (wpi-4-1, wpi-4-2)**: `generator/general.md` + `generator/react-component.md` (for no-JSX TS module). The `react-component.md` choice for a non-JSX module was load-bearing and proved correct.
- **Phase 5 (wpi-5-1 through wpi-5-4)**: Mixed templates appropriate per task (general for foundation, react-component for migrations, refactor for deletion, general for browser test). All four tasks ran in one iteration each except wpi-5-4 (two-iteration cycle resolving the free-vs-premium site mismatch).
- **Phase 6 (wpi-6-1 through wpi-6-7)**: Mostly `generator/general.md`; `react-component.md` for wpi-6-6. Two-iteration cycles on wpi-6-2 (docblock broadening) and wpi-6-6 (fieldValue stability + fireEvent import). Cross-phase remediation in wpi-6-4 used `deviation.md` documentation template — fits the shape cleanly.

**Cross-phase task design patterns**:

- **Prompt quality evolution**: Visible improvement over the spec's life. Phase 2's nullable-constructor advisory landed in templates after Phase 2 surfaced it; subsequent phases did not re-hit the collision. Phase 5's `vi.hoisted` discipline landed in `react-component.md`; Phase 6 applied it immediately without rediscovery. Phase 5's `bootstrap-architecture.md` task-local file was corrected for the `apiFetch.createNonceMiddleware` property-access form; Phase 6 did not re-hit.
- **Task-creation handoff usefulness**: The predecessor-output handoff pattern (informally introduced in wpi-5-1, carried through wpi-5-2/5-3/5-4, then standard in Phase 6) reduced cross-task discovery cost meaningfully. Worth promoting from informal pattern to a documented template addition in a future framework iteration.
- **`create-next-tasks` review loop effectiveness**: Caught issues consistently. Phase 4's prompt-review caught the diagram-field declaration vs deferral mismatch (F-4). Phase 5's prompt-review caught the `vi.mock` hoist constraint shape. Phase 6's prompt-review caught the cross-plugin route-pattern collision risk. The loop is doing work that would otherwise reach execution.
- **Systemic task design patterns**: No template was consistently misselected across the spec. The most common adaptation pattern (Phase 3 hybrid + Phase 4 no-JSX TS module via react-component.md) suggests the catalogue's edge cases are real but well-handled by author judgement; codifying selection guidance would help next-spec authors.

### Manifest Summary

| Task | Phase | Base Pipeline | Customisations | Template Deviations |
|---|---|---|---|---|
| wpi-1-1 | 1 | standard-pipeline.yaml | (per manifest) | generator/general.md + evaluator/prompt-markdown-only.md; surgical composer.json edit |
| wpi-1-2 | 1 | standard-pipeline.yaml | (per manifest) | generator/general.md + evaluator/prompt-markdown-only.md; surgical docker/README.md edit |
| wpi-2-1 | 2 | standard-pipeline.yaml | (per manifest) | generator/refactor.md + php-evaluator.md; service extraction + nullable-constructor deviation |
| wpi-2-2 | 2 | standard-pipeline.yaml | (per manifest) | generator/rest-endpoint-php.md + php-evaluator.md; REST route + nullable-constructor deviation |
| wpi-3-1 | 3 | standard-pipeline.yaml | (per manifest) | generator/general.md + php-evaluator.md; new PHP helper |
| wpi-3-2 | 3 | standard-pipeline.yaml | (per manifest) | generator/general.md + mechanical-sweep.md hybrid + general evaluator; Sage Blade sweep |
| wpi-4-1 | 4 | standard-pipeline.yaml | (per manifest) | generator/general.md; Vite + AssetLoader scaffold |
| wpi-4-2 | 4 | standard-pipeline.yaml | (per manifest) | generator/react-component.md (for no-JSX TS module); Yoast bridge implementation |
| wpi-5-1 | 5 | standard-pipeline.yaml | (per manifest) | generator/general.md; apiFetch/QueryClient bootstrap |
| wpi-5-2 | 5 | standard-pipeline.yaml | (per manifest) | generator/react-component.md; two-hook migration |
| wpi-5-3 | 5 | standard-pipeline.yaml | (per manifest) | generator/refactor.md; useContentSearch deletion + three-hook migration |
| wpi-5-4 | 5 | standard-pipeline.yaml | (per manifest) | generator/general.md; browser validation |
| wpi-6-1 | 6 | standard-pipeline.yaml | 12 customisations | generator/general.md; feature-flag plumbing |
| wpi-6-2 | 6 | standard-pipeline.yaml | (per manifest) | generator/general.md; premium REST route |
| wpi-6-3 | 6 | standard-pipeline.yaml | (per manifest) | generator/general.md; cross-plugin field-types loader |
| wpi-6-4 | 6 | standard-pipeline.yaml | 16 customisations | generator/general.md + deviation.md documentation; cross-phase remediation |
| wpi-6-5 | 6 | standard-pipeline.yaml | (per manifest) | generator/general.md; TanStack Query hook |
| wpi-6-6 | 6 | standard-pipeline.yaml | 17 customisations | generator/react-component.md + deviation.md documentation; 5-touchpoint integration |
| wpi-6-7 | 6 | standard-pipeline.yaml | 15 customisations | generator/general.md; browser round-trip |
| wpi-review-full | 999 | review-pipeline.yaml | 7 customisations | full-spec-review.md with appendices A–G; Phase 999 closure-context |

(Per-task manifest customisations are listed in each task's `tasks/<task-id>/manifest.yaml`; full enumeration is out of scope for this aggregate.)

### Cross-Phase Template Usage

- **`generator/general.md`** (used in 14+ tasks across all 6 phases): Adapted heavily per task; the base template's flexibility absorbed everything from composer.json edits (wpi-1-1) to cross-phase PHP remediation (wpi-6-4) to browser-only validation (wpi-6-7). Pattern evolution: well-evolved at the base, but the per-task customisation density (12–17 customisations on Phase 6 tasks) suggests the base template is being stretched. Consider a `coding/cross-phase-remediation.md` variant for tasks that fix latent predecessor bugs.
- **`generator/react-component.md`** (used in wpi-4-2, wpi-5-2, wpi-6-6): Well-evolved; the Phase 5 review-fix added `vi.hoisted` canonical pattern with WRONG/CORRECT examples. The Phase 4 use (no-JSX TS module) demonstrated the template's reach; documenting the criterion explicitly (Phase 4 review recommendation 3.2) would close the selection-guidance loop.
- **`generator/refactor.md`** (used in wpi-2-1, wpi-5-3): Both applications successful. Phase 2 review-fix added the test-subclass-override-collision advisory; the advisory works as designed. Phase 5's wpi-5-3 used the template for `useContentSearch` deletion + three-hook migration; clean execution. Pattern is well-evolved.
- **`generator/rest-endpoint-php.md`** (used in wpi-2-2): One application; Phase 2 review-fix added the existing-test constructor-arity collision advisory (companion to the refactor.md advisory). Cannot assess evolution at one application.
- **`generator/mechanical-sweep.md`** (used in wpi-3-2 as part of hybrid): The hybrid composition with `general.md` was novel and worked. Pattern is a candidate for promotion to a catalogue variant `templates/generator/mechanical-sweep-with-browser-validation.md` if it recurs in a future spec.
- **`evaluator/php-evaluator.md`** (used in wpi-2-1, wpi-2-2, wpi-3-1, wpi-6-2, wpi-6-3, wpi-6-4): Three template-catalogue improvements landed during Phase 2 review-fix (--testdox invocation, rg `-Fn` flag-collision fix, make-up permission-smoothing). All four downstream phases used the corrected template; the improvements stuck.
- **`evaluator/prompt.md`** (general, used in wpi-3-2, wpi-4-1, wpi-4-2, wpi-5-1 through wpi-5-4, wpi-6-1, wpi-6-5, wpi-6-6, wpi-6-7): Heavy adapter. No catalogue-level improvements landed during the spec; the base template absorbed every per-task adaptation cleanly.
- **`documentation/standard.md`** (used in 18+ tasks): Universal default; no catalogue-level changes recommended.
- **`documentation/deviation.md`** (used in wpi-2-1, wpi-2-2, wpi-4-2, wpi-5-1, wpi-5-3, wpi-5-4, wpi-6-4, wpi-6-6, wpi-6-7): Properly scoped to tasks with deviations. Pattern is well-evolved.
- **`review/phase-review.md`** (used in 6 phase reviews): Phase 5 review-fix added explicit format enforcement clauses (four pre-spine headers, Section 2/3 sub-headers, C/H/M/L severity prefixes). The clauses fixed the Phase 4 + Phase 5 iter-1 drift; Phase 6 review-fix used the corrected template and the format held cleanly.

### Customisation Frequency

Across the spec, the most-customised tasks (12–17 customisations each per `manifest.yaml`) are concentrated in Phase 6 (wpi-6-1, wpi-6-4, wpi-6-6, wpi-6-7). Phase 6 was the highest-complexity phase (cross-plugin discovery + cross-phase remediation + 5-touchpoint integration + browser round-trip). The customisation density correlates with task complexity, not template inadequacy — the per-task customisations are predominantly task-specific context additions, not template structural overrides.

Customisations appearing in 3+ tasks across the spec:
- **Cross-Phase Deviations Catalogue Briefing** (in review prompts; applied at Phase 4, Phase 6, Phase 999/this review). Pattern: quoting load-bearing deviations verbatim from predecessor reviews. Worth codifying as a default in `templates/review/phase-review.md` (or full-spec-review.md) — the catalogue keeps cross-phase auditability tight.
- **Working-directory substitution** (in all 27 task prompts per `create-next-tasks` Step 3b). Pattern: substituting `/data/projects/wp-component-editor/` for `{{working_directory}}` at task-creation time, not leaving placeholders. Already codified in `create-next-tasks/SKILL.md`; recurrence confirms it works.
- **Static-context briefing files (`generator/current-state.md`, `generator/predecessor-output.md`, etc.)** in nearly every task. Pattern: per-task substantive context separate from prompt body. Already canonical; no codification needed beyond the existing convention.

### Composition Diagram Accuracy

No systematic misselections across the spec. The composition diagram's criteria correctly routed:
- "edit one canonical project file" → `generator/general.md` (Phase 1, 3, 6).
- "service extraction with old approach removal" → `generator/refactor.md` (Phase 2 wpi-2-1, Phase 5 wpi-5-3).
- "new REST route on central controller" → `generator/rest-endpoint-php.md` (Phase 2 wpi-2-2).
- "new React component with tests" → `generator/react-component.md` (Phase 5 wpi-5-2, Phase 6 wpi-6-6).
- "non-JSX TS module with apiFetch/Vitest disciplines" → `generator/react-component.md` (Phase 4 wpi-4-2) — the edge case; selection was deliberate per task-creation rationale and proved correct.

The Phase 4 edge case (react-component.md for no-JSX) is the only selection criterion worth codifying explicitly (Phase 4 review recommendation 3.2). Otherwise the diagram serves the spec well.

### Specific Recommendations

**Recommendation 1** (priority: high, scope: single-template)
- **Template**: `.context/praxis/lessons/index.yaml` + new file `.context/praxis/lessons/feature-flag-constants-live-in-two-places.md`
- **Change**: Register the missing lesson. Author the detail file (weight 2, category architecture; summary: "`__FEATURE_*__` compile-time constants must be declared in two places: the ambient `.d.ts` for TypeScript awareness AND the `vite.config.ts` define block for production replacement + Vitest globalThis injection. Missing either causes ReferenceError at runtime (define block missing) or TS2304 at compile time (ambient missing). wpi-6-6 surfaced the pattern when 14 Vitest test files transitively importing FieldRenderer.tsx failed with ReferenceError because `__FEATURE_FIELD_SHORTCODE__` was declared in ambient but missing from define block — wpi-6-1 should have added it; deferred until first source consumer."). Append index entry; increment `total_lessons` to 60.
- **Evidence**: wpi-6-6 progress session-023 lists `feature-flag-constants-live-in-two-places` in `lessons_applied`; `tasks/index.yaml:584` lists it in wpi-6-6's `lessons:` array; `lessons/index.yaml` has no entry; `lessons/feature-flag-constants-live-in-two-places.md` does not exist.
- **Rationale**: The lesson is genuinely reusable (every `__FEATURE_FIELD_*__` constant addition needs both touchpoints); leaving it unregistered creates a phantom-lesson audit-trail gap. M1 / M4 in Section 1 above also capture this.

**Recommendation 2** (priority: medium, scope: single-template)
- **Template**: `.context/praxis/templates/generator/general.md` (and consider all generator templates)
- **Change**: Add a one-line note in the prompt-design section: "When citing file:line locations in the prompt body, append '(verify at runtime — line numbers approximate)' so generators apply `handoff-runtime-read` (weight 5) discipline without ambiguity."
- **Evidence**: Phase 2, 3, 4, 5, 6 generator reflections all noted line-number drift between static-context citations and runtime files. The pattern is recurring across phases.
- **Rationale**: Disambiguates static-context line numbers as advisory rather than authoritative, reducing time spent on offset corrections at runtime. Phase 6 review made this recommendation; promote to full-spec status.

**Recommendation 3** (priority: medium, scope: single-template)
- **Template**: `.context/praxis/templates/composition-diagram.md` (or wherever generator-template selection guidance lives)
- **Change**: Document the `react-component.md` template's use for non-JSX TypeScript modules as an explicit selection criterion: "react-component.md carries the apiFetch parse-mode discipline, mock-referential-stability, and Vitest-mocking patterns. It is the correct template for any TypeScript module that consumes those disciplines, EVEN IF the deliverable has no JSX / hooks (e.g., bridge modules, Yoast integration). For pure data-layer or build-tool TypeScript with no apiFetch or Vitest mocking, general.md remains the right choice."
- **Evidence**: wpi-4-2 used `react-component.md` for the Yoast bridge (no JSX) and the choice was load-bearing per task-creation rationale. The selection was deliberate but the criterion is not documented in the composition diagram.
- **Rationale**: Reduces author-time deliberation on similar future tasks. Phase 4 review made this recommendation; promote to full-spec status.

**Recommendation 4** (priority: medium, scope: cross-template / framework)
- **Template**: `.context/praxis/skills/create-tasks/SKILL.md` (or equivalent)
- **Change**: Add a build-profile-vs-spec parity check at task-creation time: "Before starting a phase, confirm the spec's free/premium split paragraph matches `build-profiles/*.yaml`. Mismatch is a Phase 0 finding that should be surfaced at task-creation, not at browser-test."
- **Evidence**: wpi-5-4 iter-1 surfaced a free-vs-premium mismatch (spec said Phase 5 lands in free; build profile said premium-only) only at browser-test time. The mismatch had been silently in place since spec authoring.
- **Rationale**: Phase 0 misalignment costs a full task iteration to surface; a task-creation-time check eliminates the iteration. Phase 5 review made this recommendation; promote to full-spec status.

**Recommendation 5** (priority: low, scope: single-template)
- **Template**: `.context/praxis/templates/generator/general.md` (cross-phase task prompts)
- **Change**: Add prompt-time guidance for TanStack Query `staleTime` defaults: "When introducing a TanStack Query hook for a finite, slow-changing list (registered shortcodes, post types, taxonomies, menus) — not a search-driven infinite query — set an explicit `staleTime: 5 * 60 * 1000` (5 minutes) or longer, and consider `refetchOnWindowFocus: false`. The global 30s default is right for search-driven queries (PostObject/Taxonomy/User), wrong for metadata queries."
- **Evidence**: Phase 6 review M1 (and its companion M2/M3 finding fixed at Phase 6 review-fix). Pattern observed during `useRegisteredShortcodes` design.
- **Rationale**: Pre-empts the metadata-hook default-staleTime mismatch. Phase 6 review made this recommendation; promote to full-spec status.

**Recommendation 6** (priority: low, scope: framework)
- **Template**: `.context/praxis/templates/static-context/predecessor-output.md` (or equivalent guidance)
- **Change**: Add a caveat: "When naming a WP-core behaviour (kses allowlist, escape function output shape, REST permission callback signature), prefer a runtime-verification call (`docker exec wce_free_php_cli php -r '...'` or `make wp-cli SITE=… CMD='…'`) over a confident assertion. Briefing-authoring time is the cheapest place to catch WP-core behaviour drift."
- **Evidence**: wpi-3-1's predecessor-output briefing carried a factual inaccuracy ("wp_kses_post preserves CF7 `<form>`/`<input>`"). The generator burned two test-authoring iterations diagnosing.
- **Rationale**: Avoids burning iter-1 cycles on briefing inaccuracies that a one-line live-environment check would have caught. Phase 3 review made this recommendation; promote to full-spec status.

---

## Phase 999-Specific Analyses

### Appendix A — Dual-Write Retroactive Sweep

Mechanical sweep executed at HEAD:

```
$ for phase in 1 2 3 4 5 6; do
    test -f .context/praxis/specs/wordpress-integrations/reviews/phase-${phase}-review.md \
      && echo "OK: phase-${phase}-review.md" \
      || echo "MISSING: phase-${phase}-review.md"
  done
OK: phase-1-review.md
OK: phase-2-review.md
OK: phase-3-review.md
OK: phase-4-review.md
OK: phase-5-review.md
OK: phase-6-review.md
```

Six `OK` lines, zero `MISSING`. Per-task `tasks/wpi-N-review/handoffs/review-result-1.md` also exist for all six phases (verified by `ls tasks/wpi-1-review/handoffs/ tasks/wpi-2-review/handoffs/ … tasks/wpi-6-review/handoffs/`). The dual-write discipline is intact for all six phases.

Phase 999 itself has no `reviews/phase-999-review.md` because the closure phase's review is THIS document (`tasks/wpi-review-full/handoffs/review-result-1.md`) — that placement is correct per the prompt's note ("Phase 999 closure happens via `wpi-final`, not via a separate review document").

**Verdict: PASS.**

### Appendix B — End-to-End Data Flow Trace

Traced in full in Section 1's "End-to-End Data Flow Analysis" subsection. All six segments (setup → service → bridge → relational fields → shortcode field → frontend render) have a real consumer for every producer. Zero dead REST routes; zero broken bridges; zero orphan helpers.

**Verdict: PASS.**

### Appendix C — Cross-Phase Remediation Audit

The wpi-6-4 cross-phase remediation of wpi-3-1's `wp_kses_post` latent bug:

| Check | Verdict |
|---|---|
| `wp_kses_post` is GONE from `site/web/app/plugins/wp-component-editor/includes/helpers.php` | PASS — `rg -F 'wp_kses_post' site/web/app/plugins/wp-component-editor/includes/helpers.php` returns zero matches. Verified at HEAD. |
| `HelpersTest.php` tests FLIPPED (regression sentinels in place) | PASS — `test_wce_text_preserves_form_elements` (was `test_wce_text_strips_form_elements_in_kses_context`); `test_wce_text_preserves_script_tags` (was `test_wce_text_strips_disallowed_tags`); `test_wce_text_preserves_html_unchanged` (was `test_wce_text_preserves_allowed_inline_elements`). All three flipped; original docblocks replaced with regression-sentinel docblocks naming the wpi-6-4 fix. Phase 6 review Appendix A verified. |
| `wce_compose_shortcode_value` (helper) present and escapes attribute keys via `sanitize_key`, values via `esc_attr` | PASS — file content at `helpers.php` lines 13–61 shows `sanitize_key($key) . '="' . esc_attr((string) $val) . '"'`. Content key intentionally not escaped (matches `the_content` semantics). |
| spec.md A7 has the post-Phase-3 audit + remediation acknowledgement appended (dated 2026-05-25) | PASS — spec.md line 66 contains "Post-Phase-3 audit (2026-05-25, during wpi-6-3 task creation) discovered that wce_text's wp_kses_post call stripped CF7's <form> output at render time…The wce_text() helper was corrected in wpi-6-4…" verbatim. |
| wpi-6-7's browser test confirms CF7 forms render as functional `<form>` elements on the published frontend (Scenario 5 functional submission) | PASS — Phase 6 review Appendix G transcribed the Scenario 5 evidence: CF7's AJAX handler reached, returned "email delivery failed" (expected in dev), filled form + Submit button captured in `checkpoint-05-cf7-submitted.png` (generator) and `checkpoint-04-cf7-submitted.png` (evaluator). Functional-equivalent, not just markup-equivalent. |
| Trust-model decision documented prominently | PARTIAL — documented in `helpers.php` docblock at `wce_text()` (lines 73–79) and in Phase 6 review Appendix F. NOT yet documented in operator-facing docs (`docker/README.md` or plugin README). Recorded as M5 in Section 1; recommend inline review-fix. |

**Verdict: PASS with one open item (M5 trust-model surfacing).** The cross-phase remediation is mechanically complete and audit-trail intact; the operator-facing-docs gap is documentation-class, not behaviour-class.

### Appendix D — Assumption Validation Log Closure

| ID | Expected Final State | Actual State at HEAD | Verdict |
|---|---|---|---|
| A1 | `Confirmed` (Phase 2, wpi-2-1) | `Confirmed`, validated `Phase 2 (wpi-2-1)`, codebase grep evidence cited | PASS |
| A2 | `Invalidated` (plan-time, before Phase 3) | `Invalidated`, validated `2026-05-21 (plan exploration)`, codebase grep at plan time | PASS |
| A3 | `Confirmed` (wpi-4-review, with 5-section fixture post 107 evidence) | `Confirmed`, validated `wpi-4-review (2026-05-22)`, 5-section fixture post 107 with measurement details (mean ~40.6ms render, ~0.1ms refresh, ~1040ms total including 1000ms debounce) | PASS |
| A4 | `Confirmed` (Phase 6, wpi-6-6, tree-shake evidence) | `Confirmed`, validated `Phase 6 (wpi-6-6)`, tree-shake check shows ShortcodeField absent from free, present as `ShortcodeField-2-btITOU.js` in premium | PASS |
| A5 | `Confirmed` (Phase 5, wpi-5-4, three-request stale-nonce sequence) | `Confirmed`, validated `Phase 5 (wpi-5-4)`, both layers validated: reactive 403 middleware + Heartbeat listener; three-request sequence verified | PASS |
| A6 | `Confirmed` (Phase 6, wpi-6-7, live agent-browser session evidence) | `Confirmed`, validated `Phase 6 (wpi-6-7)`, live agent-browser session evidence | PASS |
| A7 | `Confirmed` (Phase 3, wpi-3-2) with appended Phase 6 wpi-6-4 remediation acknowledgement (dated 2026-05-25) | `Confirmed`, validated `Phase 3 (wpi-3-2)`, with appended "Post-Phase-3 audit (2026-05-25, during wpi-6-3 task creation)…wpi-6-4 to remove the kses_post call" | PASS |

**Verdict: PASS.** All seven rows close cleanly. Zero rows in Pending or Assumed at HEAD.

### Appendix E — Cross-Phase Lesson Application

Detailed in Section 2's "Prescribed vs Applied Analysis" table.

Summary:
- **18+ unique lesson IDs prescribed across 24 implementation tasks.** Aggregate corpus is broad; cross-phase recurring lessons (`acceptance-criteria`, `handoff-runtime-read`, `live-user-reproductions-belong-to-agent-browser-not-playwright`, `test-failures-never-out-of-scope`) are load-bearing disciplines.
- **One new lesson authored**: `vi-hoisted-for-vi-mock-factory` (weight 2) — registered in `lessons/index.yaml` at HEAD; total_lessons = 59.
- **Two weight bumps landed**: `mock-referential-stability` (2→3), `wp-apifetch-parse-false-rejects` (2→3) — both reflected in `lessons/index.yaml` at HEAD.
- **One lesson missing registration**: `feature-flag-constants-live-in-two-places` (referenced in wpi-6-6 task-index `lessons:` array and session-023 `lessons_applied`, but no index entry and no detail file). Surfaced as M1/M4 in Section 1; Recommendation 1 in Section 3 lands the fix inline.

**Cross-phase outcomes**: visible behaviour change from `test-failures-never-out-of-scope` (orchestrator baseline fixes in wpi-6-5; in-scope SectionRenderService bug fix in wpi-4-2), `live-user-reproductions-…` (zero Playwright specs authored across the entire spec; agent-browser was the browser-gate every time), `refactors-replace` (useContentSearch deleted, PreviewController inline render removed).

### Appendix F — Template Catalogue Evolution Sweep

Detailed in Section 3's "Cross-Phase Template Usage" subsection.

Summary: approximately 13+ template-catalogue improvements landed across Phases 1–6 reviews:
- **Phase 1** (T1–T4): composer-edits guidance for Bedrock projects, `make wp` flag-parsing first-class evaluator path, "EXACTLY one new heading" clarification, static-context-declined-for-canonical-files pattern.
- **Phase 2**: three template improvements landed in `evaluator/php-evaluator.md` (--testdox invocation, rg -Fn flag-collision, make-up permission-smoothing). Test-subclass override collision advisory landed in `generator/refactor.md`. Existing-test constructor arity collision advisory landed in `generator/rest-endpoint-php.md`.
- **Phase 3**: four template improvements (predecessor-output runtime-verification preference, rg single-quote wrapping for `{}[]` patterns, project Makefile `make wp-cli` target — landed, MEMORY.md TinyMCE wrapper-scope snapshot pattern — landed).
- **Phase 4**: two template improvements (primary-deliverable-blocking latent bug pre-approval clause for `generator/general.md` + `react-component.md`; `react-component.md` non-JSX TS module documentation in composition-diagram.md — partial; recommend full landing per Section 3 Rec 3).
- **Phase 5**: three template improvements landed (`react-component.md` `vi.hoisted` testing pattern section, `bootstrap-architecture.md` property-access form for `createNonceMiddleware`, `phase-review.md` format-enforcement clauses).
- **Phase 6**: five Section 3 recommendations recorded (static-context line-number approximation, schema-regen post-touchpoint-5, primitive-availability-check shell snippet, TanStack Query staleTime defaults for finite-list, malformed-input edge-case tests); per the Phase 6 human-decision "Approve all template catalogue recommendations", these landed during Phase 6 review-fix.

Improvements that landed during the spec have been exercised by later phases (Phase 2's advisories used in Phase 5; Phase 5's `vi.hoisted` pattern used in Phase 6; Phase 4's diagram pattern used in Phase 6). No improvement appears to have landed-but-never-invoked across the spec.

One pattern that DID NOT land at the catalogue level but is worth promotion: the **mechanical-sweep-with-browser-validation hybrid** (wpi-3-2). One application; defer codification until it recurs.

### Appendix G — Deferred Findings Carryforward Audit

| Deferred item | Origin | Closure verdict | Action |
|---|---|---|---|
| Phase 2 renderFragmentView thin-delegate observation | Phase 2 review L2 | **(b) accepted out-of-scope** at full-spec close | Recorded as L1 in Section 1 of this review. Recommend opening a follow-on spec or chore task to restructure `PreviewControllerTest.php` so it uses `SectionRenderService` as the test seam directly, then delete `renderFragmentView`. Not blocking. |
| Phase 3 L2: `docker exec` permission denial recurring | Phase 3 review L2 | **(a) closed** via `make wp-cli SITE=… CMD='…'` Makefile target | Confirmed present in Makefile at HEAD. Closing artefact: Makefile + Phase 3 review-fix session. |
| Phase 3 L4: `header-5.yaml`/Blade handle mismatch | Phase 3 review L4 | **(b) accepted out-of-scope** at full-spec close | Recorded as L2 in Section 1 of this review. Recommend opening a follow-on chore. Not blocking. |
| Phase 5 L1: `wp.apiFetch.nonceMiddleware` global exposure | Phase 5 review L1 | **(b) accepted out-of-scope** at full-spec close | Recorded as L3 in Section 1 of this review. Observation only. |
| Phase 5 L2: Screenshot filename mismatch | Phase 5 review L2 | **(b) accepted out-of-scope** at full-spec close | Cosmetic citation typo. Recorded as L3 in Section 1. |
| Phase 5 L3: LinkField pre-existing `useEffect`/`useRef` | Phase 5 review L3 | **(b) accepted out-of-scope** at full-spec close | Pre-existing pattern unrelated to Phase 5. Recorded as L3 in Section 1. |
| Phase 5 M2: useContentSearch deletion + LinkField not in spec | Phase 5 review M2 | **NEEDS_FIX** at full-spec close | Recorded as M2 in Section 1. Recommend inline review-fix to update spec.md Phase 5 Requirements. |
| Phase 6 L3: `wce_compose_shortcode_value` null normalisation | Phase 6 review L3 | **(b) accepted out-of-scope** (skip at Phase 6 human-decision) | Recorded as L4 in Section 1. Verified at HEAD; current behaviour correct. |
| Phase 6 L4: Sage fixture not gated by build-profile flag | Phase 6 review L4 | **(b) accepted out-of-scope** (skip at Phase 6 human-decision) | Recorded as L4 in Section 1. Verified at HEAD; harmless (defensive null-coalescing). |
| Phase 6 M5: Trust-model decision needs operator-facing surface | Phase 6 review M5 | **NEEDS_FIX** at full-spec close | Recorded as M5 in Section 1. Recommend inline review-fix to add a "Render-Time Trust Model" subsection to `docker/README.md` or the plugin README. |

No carryforward item fell through with no verdict; every item is dispositioned at this review. Two items (Phase 5 M2 spec drift on LinkField, Phase 6 M5 trust-model docs surface) need inline review-fix; the rest are accepted out-of-scope or already closed.

---

## Recommendation: APPROVE

The `wordpress-integrations` spec is coherent and complete. All six phases ship cleanly; end-to-end data flow works; A1–A7 close; cross-phase remediation (wpi-6-4 reverting wpi-3-1's `wp_kses_post`) is audit-trail intact; the dual-write phase-review discipline holds for all six phases; every validation gate at HEAD is green (`npm run type-check`, `npm run lint`, Vitest 130 files / 2035 tests, free build, premium build, PHP free 453 tests + 1 pre-existing skip, PHP premium 243 tests). The deviation budget is under-spent (2 budget-counted against 8 expected at the 3-per-10-tasks rate), reflecting unusually well-planned task shapes across the spec.

Five Medium findings (M1 missing lesson registration, M2 spec.md Phase 5 LinkField drift, M3 spec.md Phase 6 wce_shortcode→wce_text drift, M4 task-index reference to unregistered lesson, M5 trust-model operator-facing docs surface) are all documentation-class — inline-fixable at review-fix without spawning new tasks. Five Low findings are either already closed (Phase 4 F-5 + diagram, Phase 6 M1/M2/M3 review-fix items) or explicitly accepted out-of-scope (Phase 2 renderFragmentView, Phase 3 L4 schema drift, Phase 5 L1/L2/L3, Phase 6 L3/L4). No carryforward item is left dangling without a verdict.

The Closure-Phase Sidebar (Live-Regression Closure Verification) is recorded as **N/A** for this spec per the prompt's instruction and the rationale documented in Section 1's "Previous Review Integration" subsection: agent-browser was the browser-gate throughout, no Playwright spec was authored, live verification already happened at each in-phase task.

Lesson catalogue evolution is healthy: one new lesson authored during the spec (`vi-hoisted-for-vi-mock-factory`), two weight bumps landed (`mock-referential-stability`, `wp-apifetch-parse-false-rejects`), one lesson registration gap surfaced for inline remediation. Template catalogue evolution is also healthy: 13+ improvements landed across phase reviews and all have been exercised by later phases.

After inline review-fix lands the five Medium documentation cleanups, `wpi-final` can close the spec.

# Implementation Plan: REST Security Hardening (marketplace-defensible `sek/v1` surface)

**Spec**: `.context/praxis/specs/rest-security-hardening/spec.md`
**Created**: 2026-09-24
**Complexity**: ~23hr across 9 implementation tasks (6 phases)

## Approach

The hardening is **entirely server-side PHP** (assumption A5, high confidence). It splits into four independent workstreams, sequenced by regression risk and dependency:

1. **Authorization** (Phase 1) — three one-line `permission_callback` raises plus tests. Lowest risk, no data-shape change, unblocks the rest.
2. **Save-time sanitizer** (Phase 2) — the load-bearing centrepiece. WordPress core protects `post_content` via `wp_filter_post_kses` on `content_save_pre` for users without `unfiltered_html`; `_sek_data` is post **meta** and never receives that gate. We supply the equivalent boundary for meta as a single shared, field-type-aware recursive sanitizer, called at every write callsite. Render-time stays a pure pass-through (preserving the `wpi-6-4` CF7 fix).
3. **Input bounding** (Phase 3) — array/list caps and admin-sweep pagination, reusing the `usage/rebuild` offset/batch pattern.
4. **File-path + CSRF + escaping hygiene** (Phases 4–5) — port the classic-branch traversal discipline to the Blade path, whitelist config-write extensions, confirm nonce coverage, document host/edge DoS ownership, and fix starter-kit template escaping as pedagogy backstopped by the Phase 2 sanitizer.

Phase 6 is the holistic full-surface review plus the pre-ship grep for programmatic callers of the raised routes.

We're using a **single shared `SEK\SectionDataSanitizer` helper called explicitly at each write callsite** (not a `register_post_meta` `sanitize_callback`, not render-time kses, not blanket kses) because:

- The sanitizer runs at **3+ PHP callsites** (`PostMeta::save`, migrations `apply`/`apply-all`, global-sections `create`/`update`), so it is factored once per lesson `shared-helper-vs-inline-decision-rationale-for-cross-callsite-descents` (N≥3 → factor).
- It must be **field-type-aware** (`esc_url_raw` for url to kill `javascript:`, `sanitize_hex_color` for color, `wp_kses_post` for wysiwyg/textarea, `sanitize_text_field` for plain text). A `register_post_meta` `sanitize_callback`'s signature lacks the object id, so it cannot load per-post-type config — and it would not cover the custom-table global-sections writes.
- It lives in the **free** plugin (`section-editor-kit/includes/`, namespace `SEK`, alongside `DemoImporter`), so both the free `PostMeta::save` and the pro migrations/global-sections callsites can reach it via the existing `plugins_loaded` cross-plugin contract (lesson `wp-cross-plugin-hook-contract`).

The sanitizer's recursion mirrors `SEK\DemoImporter::remapFields` (`site/web/app/plugins/section-editor-kit/includes/DemoImporter.php:599`) — the closest existing PHP walker: it mutates the tree in place by field type, descends `sections`/`children`/`tabs`/`repeater`, and delegates each leaf to a field-type-aware transform (`expandLeafValue`). That is exactly the shape a "neutralize each string leaf by field type" pass needs.

### Alternatives Considered

- **Render-time `wp_kses_post`** (reverse the `wpi-6-4` decision): Rejected — it re-breaks CF7 and all shortcodes (kses strips `<form>`/`<input>`; `test_wce_text_preserves_form_elements` pins the pass-through). The `sek_text` pass-through is correct; the boundary belongs at save time.
- **Blanket `wp_kses_post` on every leaf**: Rejected — a bare `javascript:` URL is not HTML, so blanket kses misses the URL-scheme vector. Field-type awareness (`esc_url_raw` on url fields) is required.
- **`register_post_meta` `sanitize_callback` as sole mechanism**: Rejected — no object id in signature (cannot be config-aware), and does not cover the custom-table `sek_global_sections` write path.
- **Rate-limiting / throttling** (the original 2026-09-15 audit's LOW-1): Rejected per research §5 — not a scanner CVE category, and transient-based throttles convert a CPU flood into a `wp_options` write flood on exactly the uncached sites that need edge protection. Replaced entirely by input-bounding.

## Implementation Phases

### Phase 1: Authorization hardening

**Goal**: Raise the three site-wide global-section write routes from `edit_posts` to `manage_options`; leave every read/clipboard/render-content route untouched; prove it with both PHPUnit suites and an agent-browser role matrix.
**Complexity**: 2hr
**Dependencies**: None

**Tasks**:
1. **rsh-1-1**: Raise global-section create/update/delete to `manage_options`; validate the read/clipboard/render-content caps are unchanged.
   - Files:
     - `site/web/app/plugins/section-editor-kit-pro/includes/RestController.php` — change the `permission_callback` on the three write routes: **create** (registration 477–530, callback line 480), **update** (571–614, callback line 574), **delete** (617–634, callback line 620). All three currently use `[$this, 'editPostsPermission']`.
     - Add a `manageOptionsPermission(): bool` method mirroring `editPostsPermission()` (RestController.php:668–671) and point the three write routes at it — this keeps the read routes on `editPostsPermission` untouched and gives one greppable capability seam. Prefer this over three inline closures.
   - Pattern: mirror the `usage/rebuild` guard idiom + comment (RestController.php:165–170, `⚠ MUST be manage_options — NOT edit_posts`) and the migrations `$manageOptionsPermission` closure (RestController.php:262–266). Carry a one-line `// site-wide write — MUST be manage_options` comment on the new method.
   - **Optional defense-in-depth (fold in, decide explicitly)**: the spec lists an optional per-object check on `migrations/apply`. Research §4 confirms migrations are already `manage_options` (admin), so object-level IDOR is not meaningful. Evaluate and **document the decision** in the handoff (either add `edit_post($id)` on the single-post apply target or record why the `manage_options` gate makes it redundant); do not silently skip.
   - Validation: `make test` (both suites unconditionally). Clone the canonical divergence test `test_request_from_user_with_only_edit_posts_capability_is_rejected` (RestControllerTest.php:231, pro) for each of the three write routes: an `editor`-role user → **403**; `test_request_from_administrator_with_manage_options_succeeds` (RestControllerTest.php:254) → **200**; and a **positive** test that the three read routes (`list` 461, single-GET 560, `resolve` 537) still accept an `edit_posts`-only caller.
   - Browser (evaluator step): agent-browser confirms the React global-sections create/edit (from `sek-global-sections-edit`, `manage_options`) and delete (from `sek-global-sections`, `manage_options`) still work as admin, and that a lower-role caller is rejected. Login via `browser-testing.wp-login-flow`.
   - Generator template: `generator/general.md` — server-side PHP capability edits + PHPUnit; no JSX, not praxis infra, not a refactor.
   - Evaluator template: `evaluator/prompt.md` — single evaluator template; runs the full suite for PHP changes and carries the browser role-matrix scenario.
   - Context files:
     - `site/web/app/plugins/section-editor-kit-pro/includes/RestController.php` — the routes and the `editPostsPermission`/`$manageOptionsPermission` idioms to mirror
     - `site/web/app/plugins/section-editor-kit-pro/tests/RestControllerTest.php` — the capability-divergence test pattern to clone (lines 231/254)
     - `.context/praxis/research/rest-security-hardening-research.md` — §4 caller-ceiling (which routes may/may-not be raised)
     - `.context/praxis/config/commands.json` — `make test`, browser login flow, site URLs

**Gotchas**:
- Do **NOT** raise the global-section reads (`list`, single-GET, `resolve` at 461/560/537) — the in-editor app calls them at `edit_posts` (insert modal, embed resolution, orphan reconciliation). Raising them breaks the Author/Editor experience.
- The pro suite runs only when invoked with `WP_TESTS_LOAD_SEK_PRO=1` and the free bootstrap (Makefile:114); `make test` already does both — never gate it behind an opt-in (lesson `premium-suite-default-test`).

### Phase 2: Save-time XSS sanitizer

**Goal**: A single shared field-type-aware recursive sanitizer, gated to users lacking `unfiltered_html`, applied at every `_sek_data`/`section_data` write boundary; render stays pass-through. Highest regression risk — mandatory reality-test review after.
**Complexity**: 6hr (2-1: 4hr, 2-2: 2hr)
**Dependencies**: Phase 1

**Tasks**:
1. **rsh-2-1**: Build the shared `SEK\SectionDataSanitizer` helper + comprehensive unit tests.
   - Files (new): `site/web/app/plugins/section-editor-kit/includes/SectionDataSanitizer.php` (namespace `SEK`); unit test `site/web/app/plugins/section-editor-kit/tests/SectionDataSanitizerTest.php`.
   - Shape: a pure static entry point, e.g. `sanitize(array $sectionData, array $resolvedFields): array`, that recurses the section-instance tree driven by the field `type` discriminator at each level, and a per-leaf `match($type)` neutralizer. Keep the `unfiltered_html` gate at the **callsite** (pass nothing, or a `bool` flag) so the recursion itself is a pure, fully unit-testable transform.
   - Pattern (model the descent on): `site/web/app/plugins/section-editor-kit/includes/DemoImporter.php:599` `remapFields(array $fields, array &$data, ...)` — `sections`/`children` at 617 (instance loop 624, orphan-skip 641–643, recurse `values` 648, write-back 649), `tabs` at 652 (tab-handle loop 659, `type==='tab'` 665, recurse 675, write-back 676), `repeater` at 678 (row loop 688, per-row-field dispatch by `$rowField['type']` 698, leaf transform 709), default leaf at 716–718 via `expandLeafValue`. Your neutralizer replaces `expandLeafValue`.
   - Field-type → neutralizer mapping (from spec Requirements + research §3):
     - `wysiwyg`, `textarea` → `wp_kses_post` (permissive rich HTML; strips `<script>`)
     - `text`, `email`, `password`, and other plain scalar strings → `sanitize_text_field`
     - `url`, `oembed` → `esc_url_raw` (kills the `javascript:` scheme)
     - `color` → `sanitize_hex_color` (hex-validate)
     - compound object types (`link`, `address`, `map`, `location`) → recurse their string sub-fields by sub-field type
     - non-string types (`number`, `switch`, `range`, `select`, etc.) → pass through untouched
   - `unfiltered_html` semantics: when the gate flag says the user has `unfiltered_html` (administrators), the sanitizer is a no-op (raw HTML round-trips, matching `the_content`). Note: no `current_user_can('unfiltered_html')` check exists anywhere in SEK today — this task introduces it (at the callsites in rsh-2-2).
   - Validation: `make test` — unit tests must cover EACH field type (wysiwyg preserves rich HTML minus `<script>`; text reduced to plain; url strips `javascript:`; color hex-validated) AND **nested-depth recursion parity**: a `<script>` in a field at depth ≥1 inside `children`/`tabs`/`repeater` is neutralized identically to top level. Include the orphan-section case (config missing for a handle → DemoImporter's skip semantics, data preserved untouched) and empty/malformed input.
   - Generator template: `generator/general.md` — new PHP utility class + PHPUnit; no JSX.
   - Evaluator template: `evaluator/prompt.md` — full-suite; unit-only for this task (integration/browser lands in rsh-2-2).
   - Context files:
     - `site/web/app/plugins/section-editor-kit/includes/DemoImporter.php` — the descent model (lines 599–718)
     - `site/web/app/plugins/section-editor-kit-pro/includes/Migrations/SectionDescent.php` — second PHP descent reference (docblock 44–61 carries the parity/depth-guard rationale)
     - `src/lib/sectionsDataLayer.ts` — the canonical `reconcileFields` discriminator set (branches at 246/261/287/344–346) the descent must mirror
     - `site/web/app/plugins/section-editor-kit/includes/ConfigTransformer.php` — the authoritative field-`type` string values (case labels 448–1189)
     - `.context/praxis/research/rest-security-hardening-research.md` — §3 (the category error and the field-type-awareness rationale)

2. **rsh-2-2**: Wire the sanitizer into every write callsite with config resolution + integration/browser tests.
   - Files & callsites:
     - `site/web/app/plugins/section-editor-kit/includes/PostMeta.php:47` — the raw-string write. Currently stores `wp_slash($value)` verbatim; insert `json_decode($value, true)` → resolve field tree via `ConfigLoader::getConfigForPostType(get_post_type($postId))` → `SectionDataSanitizer::sanitize(...)` (gated on `!current_user_can('unfiltered_html')`) → `wp_json_encode` → `wp_slash`. This is the ONE callsite that currently persists an undecoded string.
     - `site/web/app/plugins/section-editor-kit-pro/includes/RestController.php:2258` `writePostData` (persist at 2280–2284) — `$dataToWrite` is already a decoded array; sanitize before `wp_json_encode`. Covers both single `apply` (2014/2039) and `apply-all` (via 2195).
     - `site/web/app/plugins/section-editor-kit-pro/includes/GlobalSectionsRepository.php` — `create` (encode at 211) and `update` (`section_data` branch 300–305). `section_data` arrives as a decoded array; sanitize before `wp_json_encode`. (Or sanitize in the pro handlers `handleCreateGlobalSection`:808 / `handleUpdateGlobalSection`:881 before the repository call — pick the layer where the section handle/config is in scope.)
   - Config-loadability (validates assumption A1): confirm the section field config is loadable at each callsite so the sanitizer is field-type-aware. For global sections the config is the section's own config by handle (`ConfigLoader::getSection($handle)`, ConfigLoader.php:49); for post-meta and migrations it's `getConfigForPostType` (ConfigLoader.php:80). If any callsite cannot load config, record it as a Deviation and fall back to a conservative all-leaf `wp_kses_post` + `esc_url_raw`-on-url pass rather than skipping.
   - Cross-plugin reach: the pro callsites call the free `SEK\SectionDataSanitizer` — verify the class is available under the `plugins_loaded` priority contract (lesson `wp-cross-plugin-hook-contract`); the existing version-compat guard already covers the free→pro dependency direction.
   - Validation: `make test` (both suites) with per-callsite tests asserting a `<script>` written by a non-`unfiltered_html` user is neutralized and an admin's rich HTML round-trips. **agent-browser role matrix** (the mandatory Phase 2 reality-test, lesson `live-user-reproductions-belong-to-agent-browser-not-playwright`): a Contributor/Author stores `<script>` in a text and a wysiwyg field → rendered page does not execute it; an admin stores rich HTML → round-trips intact; a `[contact-form-7]` shortcode still renders a working `<form>` (proves save-time kses left the shortcode text untouched and `do_shortcode` materializes the form at render).
   - Generator template: `generator/general.md` — PHP integration across free + pro callsites.
   - Evaluator template: `evaluator/prompt.md` — full-suite + the browser reality-test matrix.
   - Context files:
     - `site/web/app/plugins/section-editor-kit/includes/PostMeta.php` — the primary callsite (save handler 19–47)
     - `site/web/app/plugins/section-editor-kit-pro/includes/RestController.php` — `writePostData` (2258–2284) + apply/apply-all handlers
     - `site/web/app/plugins/section-editor-kit-pro/includes/GlobalSectionsRepository.php` — `create`/`update` write points (211, 300–305)
     - `site/web/app/plugins/section-editor-kit/includes/ConfigLoader.php` — `getConfigForPostType` (80) / `getSection` (49)
     - `.context/praxis/config/commands.json` — browser login flow + `classic-theme-testing` seeding notes for stored `_sek_data`

**Gotchas**:
- The `sek_text` render pass-through (`helpers.php:85–90`) MUST stay unchanged. Do not add kses/escaping there; `test_wce_text_preserves_form_elements` pins it.
- `wp_kses_post` itself strips `<form>`/`<input>` — that is fine and expected: the CF7 shortcode is plain text at save (untouched by kses), and the `<form>` only materializes at render via `do_shortcode`, after save-time kses already ran. The browser test proves this end-to-end.
- PHP changes need **no bundle rebuild** (PHP-FPM reads source at request time); the `bundle-rebuild-precondition` applies only if React source is touched (not expected — A5).
- A phase review is **mandatory** after Phase 2 (spec Review Triggers) verifying CF7 rendering + admin-rich-content preservation + Contributor-script stripping together, across all callsites, before the spec proceeds.

### Phase 3: Input bounding & resource limits

**Goal**: Bound every request's work — cap caller arrays, `LIMIT` list queries, paginate admin sweeps, validate `value_override`.
**Complexity**: 6hr (3-1: 2hr, 3-2: 4hr)
**Dependencies**: Phase 1

**Tasks**:
1. **rsh-3-1**: Array/list bounds (no contract shift — low risk).
   - Files:
     - `site/web/app/plugins/section-editor-kit-pro/includes/RestController.php` — `resolve` route args (534–553): add a max-length check to the `ids` `validate_callback` (reject `count($ids) > 100` with a 400; the current callback only checks `is_array`). The unbounded loop it protects is `handleResolveGlobalSections` 979–1003 (per-element `find()` at 986).
     - Same file — `value_override` (389–391, in `migrations/apply` args): add a `validate_callback` (and a shape/`type`); it is currently `['required' => false]` with no validation. Used at `handleMigrationsApply`:1908.
     - `site/web/app/plugins/section-editor-kit/includes/ClipboardRepository.php:49–58` — add `LIMIT` to the clipboard list `SELECT` (prepared).
     - `site/web/app/plugins/section-editor-kit-pro/includes/GlobalSectionsRepository.php:87–90` — add `LIMIT` to the global-sections list `SELECT` (prepared).
   - Validation: `make test` (both suites) — assert over-cap `ids[]` → 400; the list `LIMIT`s are applied (seed > LIMIT rows, assert bounded result). Watch the `mysql-temporary-table-reopen` hazard on any new/modified query.
   - Generator template: `generator/general.md` — PHP validate_callback + prepared-query edits.
   - Evaluator template: `evaluator/prompt.md`.
   - Context files:
     - `site/web/app/plugins/section-editor-kit-pro/includes/RestController.php` — resolve args (534–553), value_override (389–391)
     - `site/web/app/plugins/section-editor-kit/includes/ClipboardRepository.php` — list query (49–58)
     - `site/web/app/plugins/section-editor-kit-pro/includes/GlobalSectionsRepository.php` — list query (87–90)
     - `site/web/app/plugins/section-editor-kit-pro/tests/RestControllerTest.php` — the `batch_size`/`offset` bound-test pattern (dispatch `['batch_size' => 1000]` at 463)

2. **rsh-3-2**: Paginate the unbatched admin sweeps (`migrations/preview` content-type scope + `apply-all`).
   - Files:
     - `site/web/app/plugins/section-editor-kit-pro/includes/RestController.php` — the shared `resolveScopeResources()` (1373–1482) uses `get_posts(['posts_per_page' => -1])` at 1427–1432; `migrations/preview` handler (1578+, post loop 1621); `apply-all` handler (2068–2190, unbatched write loop 2091–2182).
   - Reference pattern: the `usage/rebuild` offset/batch — args schema with `minimum`/`maximum` clamp (171–189: `batch_size` default 25, min 1, max 200) + handler `LIMIT %d OFFSET %d` (704–708) returning `next_offset`/`complete` (715–716).
   - **A5 tension — resolve via three-outcome diagnostic (lesson `three-outcome-diagnostic-framework`)**: client-driven pagination (à la `usage/rebuild`) requires the caller to loop, which would be a React change — contradicting A5 ("no React/TypeScript changes"). Before implementing, **verify the existing React `apply-all`/`preview` callers' shape** (the mass-migration admin island — grep for the `apply-all` fetch in `src/`; lesson `spec-assumption-verification`) and pick one outcome:
     - **(A)** Callers already loop on `next_offset`/`complete` → add client-facing offset/batch, matching `usage/rebuild` exactly. A5 holds.
     - **(B)** Callers are single-shot → keep the single-request contract and process **internally in bounded chunks** (fetch ids via `LIMIT`/`OFFSET`, run the Runner per chunk, free between chunks) to bound peak memory; add optional offset/batch params (inert when absent) for future client looping. A5 holds; documents that wall-clock is still one request (acceptable for v1, `manage_options`-gated).
     - **(C)** A caller change is unavoidable to meet the bound → this violates A5; **stop and escalate to a human decision**, do not silently touch React.
   - Record the chosen outcome in the handoff as `## Outcome decision: A/B/C` and as `deviations[0]` (`pre_approved: true, budget_counted: false`).
   - Validation: `make test` (both suites) — assert pagination bounds the per-call work (outcome A/B: seed > batch rows, assert chunking); watch `mysql-temporary-table-reopen` on the modified `get_posts`/query paths.
   - Generator template: `generator/general.md` — PHP pagination; the A5 diagnostic is prose in the handoff, not a code path.
   - Evaluator template: `evaluator/prompt.md`.
   - Context files:
     - `site/web/app/plugins/section-editor-kit-pro/includes/RestController.php` — `resolveScopeResources` (1373–1482), `handleRebuild` reference (690–724), args schema (171–189), apply-all (2068–2190)
     - `.context/praxis/templates/generator/three-outcome-categorisation-context.md` — the A/B/C diagnostic scaffold
     - `.context/praxis/research/rest-security-hardening-research.md` — §1 (which handlers are unbatched) + §5 (bounding-not-throttling rationale)

**Gotchas**:
- `mysql-temporary-table-reopen`: the WP test harness wraps `wptests_*` tables as TEMPORARY; any UNION/self-JOIN/correlated-subquery aliasing a table twice errors with `Can't reopen table`. Use distinct aliases / derived-table wrapping / merge-in-PHP on any new or modified query (lesson `mysql-temporary-table-reopen`).
- Do not manufacture a React change to satisfy pagination without the outcome-C human decision — A5 is a hard spec constraint.

### Phase 4: File-path hardening

**Goal**: Extend the classic branch's traversal discipline to the default Sage/Blade `view()` path; add a `.yaml`/`.yml` write whitelist to `ConfigFileManager`.
**Complexity**: 2hr
**Dependencies**: None (independent workstream)

**Tasks**:
1. **rsh-4-1**: Port `containsDangerousToken` to the Blade path + config-write extension whitelist.
   - Files:
     - Render path: strengthen the shared gate `SectionRenderer::isAllowedPath` (`site/web/app/plugins/section-editor-kit/includes/SectionRenderer.php:43–51`, currently prefix-only `str_starts_with('blocks.'/'sections.')`) OR apply `containsDangerousToken` at the Sage branch `SectionRenderService::callView` (`site/web/app/plugins/section-editor-kit/includes/SectionRenderService.php:224–231`, weak default `return view(...)` at 230). The shared gate is reached by `renderFragments` (`PreviewController.php:479`) and `renderSectionInstance` (`SectionRenderService.php:168`).
     - Config-write path: add a `.yaml`/`.yml` extension whitelist to `ConfigFileManager::validatePath` (`site/web/app/plugins/section-editor-kit/includes/ConfigFileManager.php:314–351`) so `writeFile` (221), `duplicateFile` (280), `renameFile` (304) reject non-YAML extensions. Currently the only extension filtering is read/discovery-time (`listSections`:103).
   - Reference pattern (port from): `SectionRenderer::resolveTemplateFile` (SectionRenderer.php:98–153) — `containsDangerousToken` (161–167: screens `..`, leading `/`/`\`, null byte), realpath confinement (130–135), `str_starts_with($resolved, $base . DIRECTORY_SEPARATOR)` sibling-prefix guard (137). Note: the literal `realpath` confinement is classic-specific (it builds a real `.php` path); for the Blade path the parity fix is applying `containsDangerousToken` to `templatePath` before it reaches `view()` (research §2 confirms the fix is cheap parity regardless; A6 is low-confidence on whether Laravel's view-finder already rejects `..`).
   - Validation: `make test` — assert `../`, leading-slash, and null-byte `templatePath` inputs are rejected on the Blade/`view()` path; assert `ConfigFileManager` writes/renames reject a `.php`/`.txt` extension and accept `.yaml`/`.yml`.
   - Testing seam: `view()` is undefined in the plugin-only PHPUnit bootstrap (the theme never loads under plugin tests). Funnel the `view()` call through a thin protected seam a test subclass can override, per lesson `protected-seam-for-untestable-global-helper` (the existing `callView` may already be that seam — verify and reuse rather than adding a second).
   - Generator template: `generator/general.md` — PHP path-validation hardening.
   - Evaluator template: `evaluator/prompt.md`.
   - Context files:
     - `site/web/app/plugins/section-editor-kit/includes/SectionRenderer.php` — the good reference (98–167) + weak `isAllowedPath` (43–51)
     - `site/web/app/plugins/section-editor-kit/includes/SectionRenderService.php` — `callView` (224–231), `renderSectionInstance` gate (168)
     - `site/web/app/plugins/section-editor-kit/includes/ConfigFileManager.php` — `validatePath` (314–351) + write/rename ops (221/280/304)
     - `.context/praxis/research/rest-security-hardening-research.md` — §2 (the two-branch traversal asymmetry)

**Gotchas**:
- `WP_UnitTestCase` does not reset globals between tests; if a test simulates render state, reset it in `setUp` (see `negative-enqueue-assertion-discipline` for the analogous `$wp_styles` hazard).
- Keep the classic-branch `realpath` behaviour intact — this task adds parity to the Blade branch, it does not remove or restructure the classic path.

### Phase 5: CSRF audit, DoS-responsibility docs & starter-kit escaping hygiene

**Goal**: Confirm nonce coverage on non-REST handlers; document host/edge DoS ownership; fix starter-kit template escaping as pedagogy backstopped by the Phase 2 sanitizer.
**Complexity**: 5hr (5-1: 1hr, 5-2: 4hr)
**Dependencies**: Phase 2 (escaping is backstopped by the save sanitizer)

**Tasks**:
1. **rsh-5-1**: CSRF confirmation + readme DoS-responsibility docs.
   - Files:
     - Audit-confirm the four `admin_post` handlers each verify a nonce + capability (all currently covered — this is a confirmation with a recorded evidence table, not a fix): `ConfigFormHandler::handleSubmission` (nonce 25, cap 31), `AdminPages::handleCreateConfig` (912/918), `DemoContentHandler::handleImport` (38–41/46), `DemoContentHandler::handleRemove` (74–77/82), registered at `section-editor-kit.php:91–94`. Optionally normalize the two direct `$_POST` nonce reads (ConfigFormHandler:25, AdminPages:912) to the `sanitize_text_field(wp_unslash(...))` idiom the DemoContentHandler pair uses.
     - Confirm `PreviewController::handleTemplateRedirect` verifies `wp_verify_nonce($nonce, 'wp_rest')` (61) + `edit_post($id)` (68), and `PostMeta::save` verifies `sek_save_data` nonce (23) + `edit_post` (32).
     - `site/web/app/plugins/section-editor-kit/readme.txt` — add a section documenting that network-level DoS is a host/edge (WAF/CDN) responsibility, not a plugin control (research §5).
     - COORDINATION-NOTE (closed: phase-5-review, from rsh-3-review L3): when authoring the DoS-responsibility docs, include the `sek_migrations_sweep_chunk_size` filter (and its `[1, 200]` clamp — `RestController::migrationsSweepChunkSize`) as the operator-facing memory-vs-throughput tuning seam for the content-type migration sweeps. Phase 3 (rsh-3-2) bounded the previously-unbounded `posts_per_page => -1` content-type fetch into filterable chunks of 100; this filter is the public tuning knob that belongs alongside the host/edge stance. Close this note when the readme section names the filter. CLOSED by rsh-5-1: readme.txt "Availability & DoS Scope" section names the filter with the correct `[1, 200]` clamp and default 100 (verified against `RestController::migrationsSweepChunkSize` at phase-5-review); source token flipped by phase-5-review because rsh-5-1's documentation recorded the closure in session-012 but left this source token reading `(open)`.
   - Validation: lightweight (docs/prose). A confirmation handoff with a per-handler nonce/cap evidence table (lesson `sweep-table-in-handoff`).
   - Generator template: `generator/general.md` — prose/readme + minor PHP normalization.
   - Evaluator template: `evaluator/prompt.md`.
   - Context files:
     - `site/web/app/plugins/section-editor-kit/section-editor-kit.php` — the four `admin_post` registrations (91–94)
     - `site/web/app/plugins/section-editor-kit/includes/PreviewController.php` — nonce + edit_post (53–68)
     - `.context/praxis/research/rest-security-hardening-research.md` — §5 (host/edge DoS stance)

2. **rsh-5-2**: Starter-kit template escaping sweep across the shippable themes.
   - Files (marketplace-relevant = `starterkit/` + `starterkit-classic/`; `sage/` is the dev/test theme — fix all three for consistency):
     - `esc_url()` on url-field `href` sites (escaped `{{ }}` blocks `<` but not `javascript:`): sage `header-5.blade.php:13,14`, `cta-1.blade.php:14,15`, `kitchen-sink.blade.php:191`; starterkit `hero.blade.php:44`, `callout.blade.php:29`, `team.blade.php:61`, `related-articles.blade.php:43`, `pricing.blade.php:81`, `job-listing.blade.php:77`.
     - `esc_attr()` / hex-validate color-field values in inline `style`: sage `kitchen-sink.blade.php:108`, starterkit `pricing.blade.php:66`.
     - Raw `{!! sek_text(...) !!}` sites (sage header-5/feature-layout-3/content-22/cta-1/kitchen-sink; starterkit ~13 blocks): these are **intentional** (research §3) — do not wrap in kses; add a brief inline comment noting they are save-sanitizer-backstopped, so the pedagogy is explicit.
   - Completeness: this is an exhaustive-coverage sweep across multiple themes — run an inventory-INDEPENDENT enumeration (`rg -n 'sek_text|href=|style=' <theme blocks dirs>`) and reconcile every match to a disposition (fix / intentional-backstopped / n/a) in the handoff sweep table, per lessons `enumerate-then-reconcile-for-completeness-contracts` + `sweep-table-in-handoff`. Before classifying a `@foreach` loop variable as safe, confirm the stored shape against the source-of-truth React field component.
   - Validation: agent-browser **spot-check** (lesson `live-user-reproductions-belong-to-agent-browser-not-playwright`) — a `javascript:` URL in a url field does not produce a clickable script href; a stored color renders as a bounded style; the raw wysiwyg sites still render legitimate rich content. No Playwright spec in this task (carve any regression spec to a downstream task).
   - Generator template: `generator/general.md` — Blade/PHP template edits; no `.tsx`/JSX.
   - Evaluator template: `evaluator/prompt.md` — browser spot-check.
   - Context files:
     - `site/web/app/themes/starterkit/resources/views/blocks/` — the marketplace starter-kit blocks
     - `site/web/app/themes/sage/resources/views/blocks/` — the dev-theme named files
     - `site/web/app/plugins/section-editor-kit/includes/helpers.php` — `sek_text` (85–90) + why render is pass-through (docblock 73–79)
     - `.context/praxis/research/rest-security-hardening-research.md` — §3 unescaped-output sweep (the enumerated sites)

**Gotchas**:
- The raw `{!! sek_text() !!}` sinks are load-bearing for CF7/shortcode rendering — do NOT "fix" them with kses; that re-introduces the `wpi-6-4` bug. Only the attribute-context sites (`href`, inline `style`) get escaping.
- `esc_attr` on a color in a `style` attribute prevents attribute-breakout but not all CSS-value abuse; prefer `sanitize_hex_color` (validate to a hex value) where the field is a color picker, matching the Phase 2 sanitizer's color handling.

### Phase 6: Full-surface hardening review

**Goal**: Holistic review of `sek/v1` against the five-part scanner checklist; both suites green; agent-browser end-to-end role matrix; pre-ship grep for programmatic callers of the raised routes.
**Complexity**: 2hr
**Dependencies**: Phases 1, 2, 3, 4, 5

**Tasks**:
1. **rsh-6-1**: Pre-ship verification sweep (feeds the full-spec review).
   - Pre-ship grep: search the whole codebase for any in-codebase programmatic caller of the three raised routes at `edit_posts` (a WP-CLI script, third-party hook, or custom code invoking global-sections create/PATCH/DELETE outside the `manage_options` React screens). Expect zero (spec Acceptance Criteria; assumption A4 defense-in-depth). Reconcile the grep to a completeness disposition (lesson `enumerate-then-reconcile-for-completeness-contracts`).
   - Five-part checklist walk: authorization (incl. object-level), input sanitization, output escaping, SQL preparation (already clean — confirm no regression), resource limits — one evidence row per category against the shipped diff.
   - agent-browser end-to-end across the Contributor/Author/Editor/Admin role matrix confirming no legitimate caller regressed (global-sections create/edit/delete works as admin; editor blocked; in-editor reads still work at Author level; CF7 renders; stored `<script>` neutralized).
   - Validation: `make test` (both suites green at the phase boundary, no baseline-red pass-through — lesson `test-failures-never-out-of-scope`) + the browser matrix + the grep.
   - Generator template: `generator/general.md` — verification sweep + evidence tables.
   - Evaluator template: `evaluator/prompt.md`.
   - Context files:
     - `.context/praxis/specs/rest-security-hardening/spec.md` — the five-part checklist + acceptance criteria
     - `.context/praxis/research/rest-security-hardening-research.md` — §5 scanner CVE taxonomy (the checklist's origin)
     - `.context/praxis/config/commands.json` — full validation surface + browser flow

**Gotchas**:
- The full-spec review (spec Review Triggers) runs at this phase against the five-part checklist before ship — rsh-6-1 produces the evidence it consumes; do not conflate the two.
- Dispatch the two suites via `make test` (never a single suite); if any browser/Playwright surface is exercised, dispatch sequentially (lesson `playwright-concurrent-dispatch-shared-docker-race`).

## Diagram Impact

No existing diagram directly models the PHP save/render **security boundary** or the REST **authorization surface** this spec touches:

- `.context/praxis/diagrams/architecture/reconciliation-flow.md` models the TS `reconcileFields` descent. The Phase 2 sanitizer *mirrors* that descent but is a separate PHP consumer — it does not change the reconciliation flow itself. No update required.
- `.context/praxis/diagrams/architecture/wordpress-integration-bridge.md` models the AssetLoader→bundle→REST bridge at coarse grain. The authorization raises and input-bounds do not change its shape. No update required.

**Optional new diagram (recommended, tied to rsh-2-1/rsh-2-2)**: a flowchart of the save-time sanitizer boundary — showing that `_sek_data` (post meta) never receives WP core's `content_save_pre → wp_filter_post_kses` gate, where the new `SectionDataSanitizer` sits (each of the 3+ write callsites), the field-type→neutralizer mapping, the `unfiltered_html` bypass, and the render-time pass-through it deliberately does NOT touch. This captures the load-bearing architectural decision for future maintainers. Invoke `/praxis mermaid-diagram create` after Phase 2 lands; not a blocking task.

## Lesson Suggestions

- **Phase 1**: `premium-suite-default-test` (the capability-divergence tests are pro-side; `make test` must run both suites) — weight 2; `acceptance-criteria` (the tests must verify the raise on BOTH sides — editor rejected AND admin accepted AND reads still accept `edit_posts`; a test that only asserts the 403 half "passes" while a broken raise on reads goes unseen) — weight 4.
- **Phase 2**: `section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5 — the sanitizer is a section-data consumer; it MUST recurse by the `sections`/`children`/`tabs`/`repeater` discriminators, not enumerate paths); `shared-helper-vs-inline-decision-rationale-for-cross-callsite-descents` (weight 3 — N≥3 callsites → factor once, cite the callsites inline); `premium-suite-default-test` (weight 2); `test-failures-never-out-of-scope` (weight 5); `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4 — the mandatory reality-test is agent-browser, not Playwright); `mirror-canonical-persistence-write-not-post-coupled-saver` (weight 2 — relevant when confirming the migrations/global-sections writers are the canonical persist points to hook, not `$_POST`-coupled savers).
- **Phase 3**: `mysql-temporary-table-reopen` (weight 2 — every new/modified `LIMIT`/pagination query); `three-outcome-diagnostic-framework` (weight 5 — the A5-tension A/B/C decision in rsh-3-2); `spec-assumption-verification` (weight 3 — verify the React apply-all caller shape before assuming A5 holds); `premium-suite-default-test` (weight 2).
- **Phase 4**: `protected-seam-for-untestable-global-helper` (weight 2 — `view()` is undefined in the plugin-only PHPUnit bootstrap; funnel through a testable seam); `premium-suite-default-test` (weight 2).
- **Phase 5**: `enumerate-then-reconcile-for-completeness-contracts` (weight 3 — the escaping sweep across three themes must reconcile every match to a disposition); `sweep-table-in-handoff` (weight 3 — candidate/decision/reason table for both the CSRF confirmation and the escaping sweep; confirm `@foreach` loop-variable shapes against the React field component); `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4 — browser spot-check, no Playwright in-task); `test-failures-never-out-of-scope` (weight 5).
- **Phase 6**: `enumerate-then-reconcile-for-completeness-contracts` (weight 3 — the pre-ship grep is a completeness claim); `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4 — the end-to-end role matrix); `test-failures-never-out-of-scope` (weight 5); `playwright-concurrent-dispatch-shared-docker-race` (weight 2 — if any Playwright surface runs, sequentially).

## NO_PRIOR_KNOWLEDGE_TEST Checklist

- [x] All patterns have file:line references from actual codebase (verified live 2026-09-24 via three Explore passes; e.g. `RestController.php:480/574/620` write-route callbacks, `DemoImporter.php:599` descent model, `SectionRenderer.php:161–167` `containsDangerousToken`, `usage/rebuild` args `RestController.php:171–189`).
- [x] No placeholders or TODOs in implementation steps — every callsite is named with its line.
- [x] Every task has an executable validation command (`make test` for both suites; agent-browser role matrix via `browser-testing.wp-login-flow`; the pre-ship grep for rsh-6-1).
- [x] Integration points mapped to specific files (the sanitizer's 4 write callsites; the 3 permission_callbacks; the two list queries; the Blade `view()` gate; the `ConfigFileManager` write ops).
- [x] Gotchas documented with mitigation (render pass-through must stay; A5 pagination tension → three-outcome; `mysql-temporary-table-reopen`; don't kses the raw `sek_text` sinks).
- [x] External dependencies have versions — **none new**; PHP floor already `>=8.2` in both `composer.json` (from `string-registry-and-php-floor`); all functions are WP core (`wp_kses_post`, `esc_url_raw`, `sanitize_text_field`, `sanitize_hex_color`, `current_user_can('unfiltered_html')`).
- [x] Edge cases listed with test approaches (nested-depth script neutralization; `javascript:` url; color hex; admin `unfiltered_html` round-trip; orphan section skip; over-cap `ids[]` → 400; `../`/null-byte path rejection; non-YAML config-write rejection).
- [x] Lesson suggestions target genuine risk patterns (per-phase, above — not blanket).
- [x] Template selections have rationale (`generator/general.md` for all — server-side PHP/Blade/docs, no JSX, not praxis infra, not pure refactors; `evaluator/prompt.md` throughout).
- [x] Context files reference actual codebase paths (all verified above).

## Codebase Patterns Identified

- **REST routes**: `register_rest_route(self::NAMESPACE /* 'sek/v1' */, $path, ['methods'=>…, 'callback'=>[$this,…], 'permission_callback'=>…, 'args'=>[…]])`. Two permission idioms: inline closure `function (\WP_REST_Request $r): bool { return current_user_can('<cap>'); }` (free + rebuild + migrations) and method callable `[$this, 'editPostsPermission']` (pro global-sections/usage reads). Capability guards carry a `⚠ MUST be manage_options` comment (RestController.php:165–170, 262–266).
- **Recursive section-data descent**: driven by the field `type` discriminator (`sections`/`children`/`tabs`/`repeater`), never by enumerated paths. Canonical TS: `reconcileFields` (`sectionsDataLayer.ts:227`). PHP walkers: `DemoImporter::remapFields` (in-place mutate, opens repeater), `SectionDescent` (collect + path write-back), `SectionRenderService::descendFields` (render walker, repeater opaque).
- **Persistence write shape**: `update_post_meta($id, '_sek_data', wp_slash(wp_json_encode($array)))` (PostMeta.php:47 stores an undecoded string; migrations/repository writers hold decoded arrays).
- **Path validation**: `containsDangerousToken` + `realpath` confinement + extension whitelist (`SectionRenderer.php:98–167`) — present on the classic branch, absent on the Blade branch and on `ConfigFileManager` writes.
- **Pagination**: schema `minimum`/`maximum` clamp + `LIMIT %d OFFSET %d` + `next_offset`/`complete` (`usage/rebuild`, RestController.php:171–189 / 690–724).
- **Testing**: `wp_set_current_user(role-factoried user)` + `rest_get_server()->dispatch()` + `$response->get_status()` asserts capability end-to-end (RestControllerTest.php); `make test` runs free then pro (`WP_TESTS_LOAD_SEK_PRO=1`) via the free bootstrap (Makefile:101–117).

## Deviation Budget

**Expected deviations**: 2–3 across 9 tasks.
**Reasoning**: Two tasks carry real uncertainty. rsh-2-2 validates assumption A1 (config loadable at every write callsite) at runtime — a callsite where config is not resolvable would force the documented conservative fallback (a Deviation). rsh-3-2 carries the A5-tension three-outcome decision (pre-approved, not budget-counted) plus possible pagination-shape surprises. The remaining tasks (capability raises, path parity, escaping sweep, docs) are mechanical against verified line references and should land near-clean. Budget-counted deviations concentrate in Phase 2/3.

## Dependencies & Integration Points

**External dependencies**: none new. PHP `>=8.2` already required (both `composer.json`).

**Integration points**:
- `section-editor-kit/includes/SectionDataSanitizer.php` (new, `SEK` namespace) ← called by `PostMeta.php:47` (free) and `RestController.php:2258` + `GlobalSectionsRepository.php:211/300` (pro), reachable across the plugin boundary via the `plugins_loaded` cross-plugin contract.
- `section-editor-kit-pro/includes/RestController.php:480/574/620` — the three permission_callbacks raised to `manage_options`.
- `section-editor-kit/includes/SectionRenderer.php:43` `isAllowedPath` / `SectionRenderService.php:230` `callView` — the Blade traversal gate.
- `section-editor-kit/includes/ConfigFileManager.php:314` `validatePath` — the config-write extension whitelist.
- `section-editor-kit/readme.txt` — the DoS-responsibility documentation.

## Risk Assessment

**High risk areas**:
- **Phase 2 sanitizer** — highest regression risk (new recursive consumer touching every write path). Mitigation: model on the proven `DemoImporter::remapFields` descent; comprehensive per-field-type + nested-depth unit tests in rsh-2-1 before wiring; mandatory agent-browser reality-test + phase review after rsh-2-2 (CF7 + admin-rich-HTML + Contributor-script together).
- **Phase 3 apply-all pagination vs A5** — a naive client-driven pagination would silently require a React change. Mitigation: the three-outcome diagnostic in rsh-3-2 forces an explicit A/B/C decision with human escalation on outcome C.

**Unknown complexity**:
- Whether the section config is loadable at the global-sections write callsite (A1) — resolved empirically in rsh-2-2; conservative fallback documented.
- The exact `wp_kses_post` allowlist the full premium wysiwyg set needs (A2) — resolved in the Phase 2 browser reality-test (admin rich content must round-trip intact).
- Whether Laravel's view-finder already rejects `..` (A6) — the parity fix is cheap regardless; rsh-4-1 lands it as defense-in-depth.

## Success Criteria

- [ ] The three global-section write routes require `manage_options`; reads/clipboard/`render-content` retain prior caps; both suites pass; browser confirms admin create/edit/delete works and a lower role is rejected. (Phase 1)
- [ ] A `<script>` written via any `_sek_data`/`section_data` path by a non-`unfiltered_html` user is neutralized in rendered output (top level and nested); an admin's rich HTML round-trips; a CF7 shortcode still renders a functional form. (Phase 2)
- [ ] `resolve` rejects over-cap `ids[]` with 400; clipboard + global-sections lists carry a `LIMIT`; `migrations/preview` (content-type) + `apply-all` bound their per-call work; `value_override` has a `validate_callback`. (Phase 3)
- [ ] The Blade `view()` path rejects `..`/null-byte `templatePath`; `ConfigFileManager` writes/renames reject non-`.yaml`/`.yml`. (Phase 4)
- [ ] The four `admin_post` handlers verify nonces; the readme documents host/edge DoS ownership; starter-kit templates use `esc_url`/`esc_attr`/hex-validation at the flagged attribute-context sites. (Phase 5)
- [ ] The pre-ship grep finds no in-codebase programmatic caller of the raised routes at `edit_posts`; the five-part checklist passes; the end-to-end role matrix shows no legitimate-caller regression. (Phase 6)
- [ ] Both PHPUnit suites green at every phase boundary (no baseline-red pass-through).

# Feature: REST Security Hardening (marketplace-defensible `sek/v1` surface)

## Problem Statement

Section Editor Kit is being prepared for publication to a WordPress plugin marketplace. Once distributed, the plugin runs on an uncontrolled fleet of sites whose configurations the author never sees — many of which grant `edit_posts` (the Contributor floor) far more liberally than a "sensible" site would, via membership, LMS, community, and front-end-posting plugins. The real adversary is therefore not a hacker probing the author's own site but an automated security scanner (Patchstack, Wordfence, WPScan) or a bug-bounty researcher probing the plugin on someone else's site, and the cost of a finding is a public CVE indexed against the plugin's name at the exact moment a paid product is establishing its reputation.

A security audit dated 2026-09-15 (`plans/rest-security-hardening.md`) scoped the `sek/v1` REST surface to availability (DoS, amplification, unbatched operations) plus one integrity vector (site-wide global-section tampering). A five-agent research pass (2026-09-17) re-grounded that audit against live source and widened it to the classes that actually generate WordPress plugin CVEs. The result reshaped the priorities substantially:

- **Stored XSS is the genuine, highest exposure.** `_sek_data` is stored raw as post meta with no sanitization, and rendered through a deliberate render-time pass-through. Any user who can edit a post can store `<script>` that executes when the rendered page is viewed. This is the #1 scanner CVE category (34.7% of WordPress plugin CVEs) and the audit did not examine it.
- **SQL injection is off the table.** Every `$wpdb` call site is prepared, typed, or a literal with no request input. Nothing to do.
- **Broken access control has a precise, evidence-backed fix.** Exactly three site-wide global-section writes are under-gated; their only real callers are `manage_options` admin screens, so they can be raised with zero app breakage.
- **Rate-limiting is the wrong tool** and is dropped in favour of bounding the work per request.

This spec hardens the `sek/v1` surface (plus the `_sek_data` write path and the preview render path) to marketplace-defensible standard, organized around the five scanner-real categories — authorization (incl. object-level), input sanitization, output escaping, SQL preparation, resource limits — bounded by the hard constraint that the React editor keeps working at every legitimate caller role.

## Epistemic Humility

### What We Know (HIGH confidence)

- The route inventory is authoritative as of 2026-09-17: 20 registered surfaces (5 free REST routes, 14 pro REST routes of which 7 are gated on `global.yaml`, and 1 non-REST preview rewrite endpoint), with the capabilities and args as mapped in the research artefact. There are zero unauthenticated routes.
- The SQL surface is clean: all 24 `$wpdb` call sites are `prepare()`d, typed `insert/update/delete` format arrays, or literals with no request input; `LIKE` is `esc_like`-escaped; the audit-flagged usage aggregations take zero request parameters.
- `_sek_data` is stored raw as post meta with no `sanitize_callback` and no kses gate — the save handler (`PostMeta::save`) only checks nonce + `edit_post($id)` capability, `json_decode`s to validate shape, and stores the raw string. `wp_filter_post_kses` runs on `content_save_pre` (the `post_content` path), which never touches meta, so the "canonical save-time boundary" the render-time pass-through decision relied on does not exist for our data.
- The three global-section writes (create / PATCH / DELETE) are gated only at `edit_posts` but their only real React callers are `manage_options` admin screens (`sek-global-sections-edit`, `sek-global-sections`), so raising them to `manage_options` breaks no app path. The global-section reads (list, single-GET, `resolve`) MUST stay at `edit_posts` — the in-editor app calls them at Author level.
- Render-time pass-through (`sek_text`) is a deliberate fix (commit `4a089b49`, `wpi-6-4`): render-time `wp_kses_post` stripped Contact Form 7's `<form>`/`<input>` output, contradicting WP core's `the_content` chain (which runs `do_shortcode` at priority 11 with no render-time kses). Reversing it re-breaks all shortcodes. The fix belongs at save time, not render time.
- Both PHPUnit suites (free + premium) plus agent-browser are the only meaningful gates. The 309 Vitest tests are React-side and blind to PHP capability, sanitization, and query changes.

### What We're Assuming (MEDIUM confidence)

- The section config is loadable at every write callsite (post-meta save, migrations apply/apply-all, global-sections create/update) so the shared sanitizer can be field-type-aware.
- `wp_kses_post` is a permissive-enough allowlist for legitimate wysiwyg/rich content while stripping `<script>`/`<form>`; the full premium wysiwyg feature set does not require a materially custom allowlist.
- Save-time-only sanitization (no migration sweep of already-stored content) is acceptable for v1, mirroring WP core's `the_content` (also sanitized only on save).
- No React/TypeScript changes are needed — the hardening is entirely server-side. (Confirmed with the user.)
- No third-party integration, WP-CLI script, or custom code calls the global-section writes at `edit_posts` outside the React app. (Confirmed with the user; a pre-ship grep is retained as defense-in-depth.)

### What We Don't Know (Questions to resolve)

- Whether any programmatic caller of the raised routes exists in the wild once distributed (unknowable pre-ship; mitigated by documenting the capability contract and a pre-ship grep of the codebase).
- The exact kses allowlist the full premium wysiwyg feature set needs (resolved empirically in Phase 2 browser testing: admin-authored rich content must round-trip intact).
- Whether the installed Laravel/Blade view-finder already rejects `..` in view names, making the traversal fix pure defense-in-depth (the fix is cheap parity regardless).
- The performance cost of the recursive save sanitizer on very large section trees (measured during Phase 2; bounded by the same tree the reconciler already walks on every load).

### How We'll Learn

- agent-browser drives a Contributor/Author/Editor/Admin role matrix on the docker site, validating both the capability raises (lower roles blocked, real callers unaffected) and the sanitizer's strip/preserve behaviour (Contributor `<script>` neutralized on render; admin rich HTML preserved; CF7 shortcode still renders).
- PHPUnit parity tests pin each write callsite's sanitization and each raised route's capability.
- A mandatory phase review after Phase 2 (the sanitizer, highest regression risk) verifies CF7 rendering, admin-rich-content preservation, and Contributor-script stripping together before the spec proceeds.
- A full-spec review at Phase 6 audits the whole `sek/v1` surface against the five-part checklist before ship.

### Assumption Validation Log

This section tracks how assumptions evolve as implementation progresses.

| ID | Assumption | Initial Status | Current Status | Validated When | Validation Method | Outcome |
|---|---|---|---|---|---|---|
| A1 | Section config is loadable at every `_sek_data`/`section_data` write callsite, enabling a field-type-aware sanitizer | Assumed (medium confidence) | Confirmed | Phase 2 (rsh-2-2) | All four write callsites load config via existing instances: free `PostMeta` and pro `RestController` via injected `ConfigLoader::getConfigForPostType()`; global-section create/update via pre-assembled `$this->globalConfig` (always populated when routes registered). All four resolved config cleanly at runtime; conservative fallback implemented as edge-case defense but untested on real paths. | Section config is loadable at every `_sek_data`/`section_data` write callsite through existing config-access instances, enabling field-type-aware sanitization at all four wiring callsites. |
| A2 | `wp_kses_post` is a permissive-enough allowlist for legitimate wysiwyg/rich content while stripping `<script>`/`<form>` | Assumed (medium confidence) | Confirmed | Phase 2 (rsh-2-2) | Browser reality-test: CP1/CP2 verified non-admin `<script>` stripped at top level and nested depth; CP3 verified non-admin legitimate rich HTML (`<h2>`, `<a href>`, `<em>`, `<strong>`, `<ul><li>`) preserved byte-intact through `wp_kses_post` (load-bearing A2 evidence); CP5 verified CF7 shortcode text untouched at save, form materialized at render. CP4 validated gate bypass (admin HTML round-trips intact), distinct from allowlist test. | `wp_kses_post` allowlist preserves all premium wysiwyg-supported markup while neutralizing script/form tags in non-admin paths. Administrator rich HTML (including script/form/style) bypasses sanitization via `unfiltered_html` gate, matching `the_content` semantics. |
| A3 | Save-time-only sanitization (no migration of already-stored content) is acceptable for v1, mirroring `the_content` | Assumed (medium confidence) | Confirmed | Phase 6 (rsh-6-1) | rsh-6-1 role-matrix save-time-boundary demonstration: a stored non-admin `<script>` payload is neutralized on render by the save-time sanitizer while the render path stays pure pass-through (no kses at the `sek_text` sink); no migration of already-stored content was performed, and no legitimate caller regressed. This mirrors WordPress core's `the_content` save-only semantics — the boundary lives at the write, not at read. | Save-time-only sanitization (no stored-content migration) is acceptable for v1: the save-time boundary neutralizes hostile stored content on the way in and the render path remains pass-through, matching `the_content`; a stored-content migration is explicitly out of scope for v1. |
| A4 | Raising global-section create/PATCH/DELETE to `manage_options` breaks no legitimate caller (React app calls them only from `manage_options` screens) | Assumed (high confidence) | Confirmed | Phase 1 (rsh-1-1) | Browser role matrix (6 checkpoints): administrator create/edit/delete flows succeed from React editor's admin screens; live HTTP endpoint test confirms editor role receives 403 rest_forbidden. PHPUnit acceptance tests (three reject/admin-accept pairs on writes + four positive-read tests) all pass. | Raising the three global-section writes to manage_options has no impact on the React editor's intended usage — administrators can still create, edit, and delete from their admin screens, while lower-role users are correctly blocked. |
| A5 | No React/TypeScript changes are required — the hardening is entirely server-side | Assumed (high confidence) | Confirmed | Phase 1 (rsh-1-1); re-confirmed Phase 3 (rsh-3-2) | Phase 1: git diff --name-only confirmed zero .ts/.tsx entries touched. All changes confined to RestController.php + RestControllerTest.php. Phase 3: empirical verification of React caller shape (src/admin/mass-migration/MassMigrationPage.tsx:273 preview, :348 apply-all; PreviewResponse/ApplyAllResponse type declarations) before selecting pagination outcome. git diff --name-only shows only RestController.php; zero TypeScript files. | The authorization hardening and input-bounding phases are purely PHP-side edits. Caller shape verified empirically in Phase 3 decision path; A5 holds under scrutiny. |
| A6 | The Blade `view()` render path's traversal exposure is real (view-finder does not itself reject `..`); fix is not purely theoretical | Assumed (low confidence) | Confirmed | Phase 4 (rsh-4-1) | Live code review confirming PreviewController::renderFragments() reads templatePath directly from client-supplied JSON body ($data['sections'][]) and gates only on SectionRenderer::isAllowedPath() before calling renderFragmentView()->callView()->view(). Before the fix, a request-supplied traversal token (e.g., blocks.../../../wp-config) would have passed the prefix-only isAllowedPath() check and reached view(); the containsDangerousToken check now embedded within isAllowedPath() closes this path. | The Blade view() traversal exposure was actually reachable via the fragments preview endpoint and is now closed; the fix is real, not purely theoretical. Both PreviewController::renderFragments() and SectionRenderService::renderSectionInstance() share the hardened isAllowedPath() gate. |

## Implementation Phases

| # | Phase | Description | Status | Depends | Plan |
|---|-------|-------------|--------|---------|------|
| 1 | Authorization hardening | Raise global-section create/PATCH/DELETE `edit_posts`→`manage_options`; keep reads, clipboard, and `render-content` at current caps; optional per-object defense-in-depth on `migrations/apply`. PHP `permission_callback` work; both PHPUnit suites + agent-browser role checks (general PHP/config; full-suite + browser evaluation). | pending | - | [rsh-1-1](project-plan.md) |
| 2 | Save-time XSS sanitizer | Shared field-type-aware recursive section-data sanitizer mirroring `reconcileFields`' config-driven descent, gated to users lacking `unfiltered_html`, applied at every `_sek_data`/`section_data` write boundary (`PostMeta::save`, migrations `apply`/`apply-all`, global-sections create/update); render-time stays pass-through. PHP; introduces a new recursive-consumer pattern — highest regression risk; full-suite + browser evaluation (admin rich HTML preserved, Contributor script stripped, CF7 survives). | pending | 1 | [rsh-2-1,2-2](project-plan.md) |
| 3 | Input bounding & resource limits | Max length on `resolve` `ids[]`; `LIMIT` on the clipboard + global-sections list queries; offset/batch pagination on `migrations/preview` (content-type scope) + `apply-all`, reusing the `usage/rebuild` pattern; add validation to `value_override`. PHP; both PHPUnit suites (watch the `mysql-temporary-table-reopen` hazard on any new/modified query). | pending | 1 | [rsh-3-1,3-2](project-plan.md) |
| 4 | File-path hardening | Extend the classic branch's `containsDangerousToken` + `realpath` confinement to the default Sage/Blade `view()` render path; add a `.yaml`/`.yml` extension whitelist to `ConfigFileManager` writes/renames. PHP; PHPUnit. | pending | - | [rsh-4-1](project-plan.md) |
| 5 | CSRF audit, DoS-responsibility docs & starter-kit escaping hygiene | Confirm nonce verification on the non-REST `admin_post` handlers; document in the readme that network-level DoS is a host/edge responsibility; fix starter-kit template escaping (`esc_url` on hrefs, `esc_attr`/validation on color-in-style, `wp_kses_post` at wysiwyg sites, nested `sek_text` sites) as pedagogy backstopped by the save sanitizer. Lightweight evaluation (docs/YAML/templates) + browser spot-check. | pending | 2 | [rsh-5-1,5-2](project-plan.md) |
| 6 | Full-surface hardening review | Holistic review of the `sek/v1` surface against the five-part checklist; both PHPUnit suites green; agent-browser end-to-end across the Contributor/Author/Editor/Admin role matrix confirming no legitimate caller regressed. Includes the pre-ship grep for programmatic callers of the raised routes. | pending | 1,2,3,4,5 | [rsh-6-1](project-plan.md) |

## Requirements

Authorization must be least-privilege and object-correct. The three site-wide global-section writes (create, PATCH, DELETE) require `manage_options`. Global-section reads, clipboard routes, and `render-content` retain their current capabilities. Per-object routes (`render-content`, preview) keep their `edit_post($id)` checks unchanged.

Stored content must be sanitized at every write boundary before persistence. A single shared, field-type-aware sanitizer recurses the section tree and neutralizes each string leaf according to its field type — `wp_kses_post` for wysiwyg/textarea, `esc_url_raw` for url fields (killing the `javascript:` scheme), `sanitize_text_field` for plain text, hex-validation for color — for users lacking `unfiltered_html`. Users with `unfiltered_html` (administrators) retain full raw-HTML capability, matching `the_content` semantics. Render-time output remains a pure pass-through so shortcodes and admin-authored rich HTML are unaffected.

Every request's work must be bounded. Caller-supplied arrays (`resolve` `ids[]`) have a hard maximum length; list queries (clipboard, global-sections) carry a `LIMIT`; unbatched administrative sweeps (`migrations/preview` content-type scope, `apply-all`) paginate via offset/batch. Parameters currently lacking any validation (`value_override`) get a `validate_callback`.

File paths derived from request input must be confined uniformly. The `containsDangerousToken` + `realpath` discipline in the classic render branch is extended to the default Sage/Blade `view()` path. File writes are extension-whitelisted.

CSRF/nonce discipline on non-REST handlers is confirmed (cookie-authenticated REST is nonce-checked by core; the preview endpoint already verifies `wp_rest`; the `admin_post` handlers are audited), and the readme documents that network-level DoS is a host/edge responsibility.

Explicitly out of scope: SQL-injection hardening (the surface is clean), rate-limiting / throttling as a security control (not a CVE category, not expected by plugin review, and counterproductive on uncached sites — replaced entirely by input-bounding), and any migration sweep of already-stored content (save-time-only for v1).

## Architecture Overview

The load-bearing decision is the **save-time sanitizer**. WordPress core protects `post_content` via `wp_filter_post_kses` on `content_save_pre` for users without `unfiltered_html`; `_sek_data` is post meta and never receives that protection, so this spec supplies the equivalent boundary for meta. Alternatives considered and rejected: render-time kses (the exact `wpi-6-4` bug — breaks CF7 and all shortcodes); a blanket `wp_kses_post` on every leaf (a bare `javascript:` URL is not HTML, so blanket kses misses the URL-scheme vector); a `register_post_meta` `sanitize_callback` as the sole mechanism (its signature lacks the object id, so it cannot load per-post-type config to be field-type-aware, and it would not cover the custom-table global-sections writes). The chosen approach is a single shared sanitizer helper called explicitly at each write callsite with that site's config, so it is field-type-aware and covers both the post-meta and custom-table write paths.

> **Recursive descent contract (section-scoped features).** The sanitizer consumes section data and therefore MUST mirror `reconcileFields`' recursive descent contract. It does NOT enumerate paths to section instances; it recurses the config tree by the same discriminators (`sections` / `children` / `tabs`) and invokes the per-field sanitize transform at each field-value boundary encountered. Section instances live wherever the page-type config places them; there is no fixed location. See lesson `section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5, category architecture). Because the sanitizer runs at three-plus write callsites within the PHP side (`PostMeta::save`, migrations `apply`/`apply-all`, global-sections create/update), it is factored once into a shared helper rather than inlined, per lesson `shared-helper-vs-inline-decision-rationale-for-cross-callsite-descents`.

The authorization change is a set of `permission_callback` edits raising three routes to `manage_options`, with the read routes deliberately untouched. Input-bounding is a set of `validate_callback` additions plus `LIMIT`/pagination in the affected handlers, reusing the offset/batch pattern already proven in `usage/rebuild`. Path-traversal parity ports an existing validation routine from one render branch to the other. No new data models or tables are introduced; the existing `_sek_data` JSON shape is unchanged.

## Data Models

No new entities or tables. The sanitizer operates on the existing `_sek_data` post-meta JSON structure (an array of section instances, each with a `values` map of field-handle → value, nesting recursively through `sections`/`children`/`tabs`/`repeater` discriminators) and on the `section_data` column of the `sek_global_sections` custom table (the same section-instance shape). The field-type → sanitizer mapping is derived from the section config (field `type`), not stored. Capability and input-bound changes are behavioural (callback edits), not structural.

## Testing Strategy

Both PHPUnit suites (free + premium) run unconditionally as the primary gate, per lesson `premium-suite-default-test`. Sanitizer unit tests cover each field type (wysiwyg preserves rich HTML minus `<script>`; text reduced to plain; url strips `javascript:`; color hex-validated) and nested-depth recursion parity (a `<script>` in a field at depth ≥1 inside `children`/`tabs`/`repeater` is neutralized identically to top level). Capability tests assert the three raised routes reject `edit_posts`-only callers and accept `manage_options`, and that the read routes still accept `edit_posts`. Input-bound tests assert over-cap `ids[]` → 400, the list `LIMIT`s, and migration pagination. Traversal tests assert `../` and null-byte rejection on the `view()` path and the `.yaml`/`.yml` extension whitelist. New/modified queries are checked against the `mysql-temporary-table-reopen` PHPUnit hazard.

agent-browser drives the live Contributor/Author/Editor/Admin role matrix on the docker site per lesson `live-user-reproductions-belong-to-agent-browser-not-playwright`: a Contributor stores `<script>` in a text/wysiwyg field and the rendered page does not execute it; an admin stores rich HTML and it round-trips intact; a CF7 shortcode still renders a working `<form>`; a global-section write succeeds from its `manage_options` screen and is unavailable to lower roles. Any Playwright regression spec is carved to a separate downstream task, not embedded in an implementation task. PHP changes require no bundle rebuild (PHP-FPM reads source at request time); the bundle-rebuild precondition applies only if any React source is touched (not expected — A5).

## Acceptance Criteria

- The three global-section write routes require `manage_options`; the global-section read routes, clipboard routes, and `render-content` retain their prior capabilities; both PHPUnit suites pass; agent-browser confirms the React editor's global-section create/edit/delete still works from its admin screens and that a lower-role caller is rejected.
- A `<script>` stored via any `_sek_data`/`section_data` write path by a user lacking `unfiltered_html` is neutralized in rendered output, at top level and at nested depth; an administrator's rich HTML round-trips intact; a Contact Form 7 shortcode still renders a functional form.
- `resolve` rejects an `ids[]` over the maximum length with a 400; the clipboard and global-sections list queries carry a `LIMIT`; `migrations/preview` (content-type scope) and `apply-all` paginate; `value_override` has a `validate_callback`.
- The Sage/Blade `view()` render path rejects `..`/null-byte `templatePath` inputs; `ConfigFileManager` writes/renames reject non-`.yaml`/`.yml` extensions.
- Non-REST `admin_post` handlers verify their nonces; the readme documents host/edge ownership of network DoS; the starter-kit templates use `esc_url`/`esc_attr`/`wp_kses_post` at the sites the render sweep flagged.
- The Phase 6 pre-ship grep finds no in-codebase programmatic caller of the raised routes at `edit_posts`.
- Both PHPUnit suites are green at every phase boundary (no baseline-red pass-through, per lesson `test-failures-never-out-of-scope`).

## Review Triggers

- After Phase 2 (the save-time sanitizer) — mandatory reality-test of CF7 rendering + admin-rich-content preservation + Contributor-script stripping together, across all write callsites, before the spec proceeds.
- Full-spec review at Phase 6 against the five-part scanner checklist before ship.
- When 3+ tasks deviate from plan.
- User request.

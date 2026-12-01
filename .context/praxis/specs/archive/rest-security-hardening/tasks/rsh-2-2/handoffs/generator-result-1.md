# Generator Result — rsh-2-2: Wire `SectionDataSanitizer` into every write callsite

## What was implemented

I wired the pure `SEK\SectionDataSanitizer` (built in rsh-2-1) into all four
`_sek_data` / `section_data` write boundaries, each behind a new
`!current_user_can('unfiltered_html')` gate applied at the callsite (never inside the
transform), each resolving the field config so the descent stays field-type-aware, and
added per-callsite integration tests plus the reality-test seed the evaluator consumes.

The `unfiltered_html` capability check is introduced to the codebase for the first time
here (recon-confirmed it appeared nowhere before). Administrators (and single-site
editors) hold the cap and bypass sanitization so their raw HTML round-trips intact,
matching WP core's `the_content` semantics; everyone else is neutralized at save.

I wired against rsh-2-1's actual signature, read at runtime from
`rsh-2-1/handoffs/generator-result-1.md` and cross-checked against the class file (they
agree): `SectionDataSanitizer::sanitize(array $sectionData, array $resolvedFields): array`,
where `$sectionData` is a values-map keyed by field handle and `$resolvedFields` is the
config field-node list for that level. The gate lives entirely at each callsite; I did
not modify the class.

Two design decisions worth calling out:

1. **Global-section `section_data` is a `Section[]` list, not a values-map.** Rather than
   re-implement the recursive descent at the handler (which the
   `section-callsites-must-mirror-reconciliations-recursive-descent` lesson forbids), I
   wrap the list under a synthetic `sections`-type field carrying the resolved allowed
   section configs, then call `sanitize()`. This delegates the full descent (orphan-skip,
   handle-match, nested recursion) to the shared sanitizer and unwraps the result.

2. **`writePostData`'s `$dataToWrite` carries two possible shapes.** The migration write
   payload is either the content-type WRAPPER shape (`{values, lostValues}`, optionally
   `$sekWrapper`-sentinel-marked) or the legacy FLAT shape (the values-map keyed by field
   handle at top level, e.g. `{sections:[…]}`). The values-map — the level the config
   fields descend against, and where nested section instances live — is located with the
   SAME discriminator `extractValuesAndLostValues()` uses (sentinel-first, then legacy
   two-key), then sanitized in place. This keeps the sanitizer descent congruent with the
   existing `SectionDescent`/`reconcileFields` walkers.

## Files changed

- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/PostMeta.php` — Callsite 1. Added an optional `?ConfigLoader` constructor (promoted property). Rewrote `save()` to `json_decode(…, true)` into an array, gate on `unfiltered_html` (trusted user or non-array payload → store the original string verbatim), else resolve `getConfigForPostType(get_post_type($postId))['fields']`, sanitize, `wp_json_encode` → `wp_slash` → `update_post_meta`. Added a minimal inline `conservativeSanitize()` A1 fallback (recursive `wp_kses_post` + `esc_url_raw` on url-shaped keys). Existing nonce / autosave / `edit_post` guards preserved verbatim.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/section-editor-kit.php` — Injected the already-instantiated `$configLoader` into `new \SEK\PostMeta($configLoader)`.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/includes/RestController.php` — Callsites 2/3/4. `writePostData()` now calls a new private `sanitizeDataToWrite()` before the canonical `update_post_meta` write. `handleCreateGlobalSection()` and `handleUpdateGlobalSection()` now call a new private `sanitizeGlobalSectionData()` before handing `section_data` to the repository. Added three private helpers: `sanitizeDataToWrite()`, `sanitizeGlobalSectionData()`, and a shared `conservativeSanitize()` A1 fallback. All pro callsites carry a `class_exists(\SEK\SectionDataSanitizer::class)` guard.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/PostMetaTest.php` — Added 5 tests for callsite 1 (non-admin top-level + nested neutralization, non-admin legitimate rich content survives, admin round-trip, A1 fallback). Added a stub `ConfigLoader` subclass and an author-user/owned-post seeder. `wp_set_current_user(0)` added to `tearDown`.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/tests/SanitizationWiringTest.php` — New file. 7 tests covering callsites 2/3/4 (non-admin neutralization top + nested, admin round-trip each). Exercises the sanitize branch via direct calls (reflection for the private `writePostData`; direct handler calls for the global handlers).

## Per-callsite table

| # | Callsite | Layer sanitized at | Config resolution | `unfiltered_html` gate wraps the call | Reachability |
|---|---|---|---|---|---|
| 1 | `SEK\PostMeta::save()` (free) | The canonical `update_post_meta(_sek_data,…)` writer, on the decoded array | `$this->configLoader->getConfigForPostType(get_post_type($postId))['fields']` (injected loader) | Yes — trusted users store the original string verbatim; non-trusted are sanitized | **Live non-admin surface** (Author/Contributor via `edit_post`) — the active XSS-defense surface |
| 2 | `SEKPro\RestController::writePostData()` | Just before the canonical `update_post_meta(_sek_data,…)` write (covers single apply + apply-all) | `$this->configLoader->getConfigForPostType(get_post_type($postId))['fields']`; values-map located via the wrapper/flat discriminator | Yes — `sanitizeDataToWrite()` returns unchanged for `unfiltered_html` holders | `manage_options`-only defense-in-depth (gate always bypasses live) |
| 3 | `SEKPro\RestController::handleCreateGlobalSection()` | Handler layer, before `repository->create()` (handler has the section configs in scope; repository is pure data-access with no config) | `$this->globalConfig` `sections`-field's resolved `sections` list; `section_data` wrapped under a synthetic `sections`-type field | Yes — `sanitizeGlobalSectionData()` returns unchanged for `unfiltered_html` holders | `manage_options`-only defense-in-depth (gate always bypasses live) |
| 4 | `SEKPro\RestController::handleUpdateGlobalSection()` | Handler layer, before `repository->update()`, on the `section_data` branch only | same as #3 | Yes — same helper | `manage_options`-only defense-in-depth (gate always bypasses live) |

## A1 outcome

**A1 Confirmed at all four callsites.** Config is resolvable at every callsite through the
instance each class already holds:

- Callsites 1 & 2 resolve via `ConfigLoader::getConfigForPostType(get_post_type($postId))`
  (free loader injected into `PostMeta`; the same loader constructor-injected into the pro
  `RestController` per the `wp-cross-plugin-hook-contract` constructor-injection sub-pattern).
- Callsites 3 & 4 resolve via `$this->globalConfig` (the assembled
  `getGlobalContentTypeConfig()` output) — always populated, because the global-section
  routes are only registered when it is non-null (rsh-1-1 / pa-8.5-5).

No callsite required the conservative fallback for its primary path, so **no A1 Deviation
is recorded**. The conservative inline fallback (`wp_kses_post` all leaves + `esc_url_raw`
on url-shaped keys) is nonetheless implemented at each write class as defense against the
unexpected config-less edge (e.g. no loader injected, or a post type with no SEK config) —
it neutralizes rather than skips. The free callsite's fallback branch is covered by
`test_a1_fallback_neutralizes_when_config_unresolvable` so it is not untested dead code.

## Reachability note per callsite

- **Callsite 1 (`PostMeta::save`)** — the live non-admin surface. An Author/Contributor
  with `edit_post` really writes here, the gate really fires, and the sanitizer really
  runs. This is the callsite the browser reality-test exercises live.
- **Callsites 2–4** — `manage_options`-only after Phase 1. A real caller always has
  `unfiltered_html`, so the gate always bypasses through a live request; the sanitize
  branch never fires via a real caller. Their tests are **direct-call unit exercises of a
  defense-in-depth branch** (reflection for the private `writePostData`; direct handler
  invocation for the global handlers, with a non-admin `wp_set_current_user`), NOT live
  non-admin coverage. The phase-review coverage matrix should read them as defense-in-depth.

## Reality-test seed (for the evaluator's agent-browser reality-test)

The live browser matrix runs against **`PostMeta::save`** — the Author/Contributor-reachable
surface (callsites 2–4 cannot be reached by a non-admin live). Stage on the **free** Docker
site (`free.sek.dev.tom-hopkins.com`); PHP changes need NO bundle rebuild (PHP-FPM reads
source at request time) and no React source was touched (A5).

- **Roles**: create/one-time an **Author** (or Contributor) user — NOT an editor (single-site
  editors have `unfiltered_html` and would hit the bypass branch). Also test as the
  **administrator** for the bypass case.
- **Field types to plant payloads in**: a `wysiwyg`/`textarea` field (kses-neutralized:
  keeps safe rich HTML, strips `<script>`), a plain `text` field (all tags stripped), and —
  if available in the page-type config — a `url`/`link` field (verify `javascript:` scheme
  killed). Nested payload should sit inside a `sections`/`tabs`/`repeater` instance to prove
  depth-invariant neutralization.
- **Payloads / cases** (each saved through the editor's normal save, then re-read):
  1. **Non-admin `<script>` case** (must be NEUTRALIZED): e.g. `<script>alert(1)</script><p>ok</p>`
     in a wysiwyg field at top level AND inside a nested section instance. Expect the stored
     `_sek_data` to contain no `<script`; the `<p>ok</p>` survives.
  2. **Non-admin legitimate-rich-content case** (must SURVIVE — validates A2's allowlist
     permissiveness; the admin path bypasses kses and does NOT test it): e.g.
     `<h2>…</h2><p>… <a href="https://example.com">link</a> <em>…</em></p><ul><li>…</li></ul>`.
     Expect all of it preserved.
  3. **Admin rich-HTML case** (validates the gate bypass): the same `<script>`-bearing HTML
     saved as administrator round-trips intact (script preserved).
- **Where the stored data lands**: post meta key `_sek_data` on the edited post. Read it back
  via WP-CLI `wp eval` `$wpdb` (see `commands.json` `docker-db-query.fallback-1-wp-eval`) or
  re-open the editor; assert on the decoded JSON. (Manual-seed shape reference:
  `commands.json` `classic-theme-testing.sek-data-manual-seed` — full `{id,handle,templatePath,values}`
  envelope, plain JSON string, `content_tab` tab key.)
- **Render-path parity to confirm (CF7 / shortcodes)**: a CF7-style shortcode saved by a
  non-admin is plain text at save (kses leaves it), and the `<form>` only materializes at
  render via `do_shortcode` — so the shortcode must still render a working form. `sek_text()`
  is byte-unchanged (see Deviations / do-not-touch), so `test_wce_text_preserves_form_elements`
  stays green; the browser test proves the end-to-end CF7 path is not re-broken.

## Test contract

Callsite → tests pinning **script-neutralized-for-non-admin (top + nested)** and
**admin-HTML-round-trips**:

- **Callsite 1** (`PostMetaTest`, free suite):
  `test_non_admin_script_neutralized_at_top_level`,
  `test_non_admin_script_neutralized_at_nested_depth` (script in a `hero` section instance's
  `values`), `test_non_admin_legitimate_rich_content_survives`,
  `test_admin_rich_html_round_trips_intact`, `test_a1_fallback_neutralizes_when_config_unresolvable`.
- **Callsite 2** (`SanitizationWiringTest`, premium suite):
  `test_writePostData_non_admin_neutralizes_top_level_wrapper_shape`,
  `test_writePostData_non_admin_neutralizes_nested_section_flat_shape`,
  `test_writePostData_admin_html_round_trips_intact`.
- **Callsite 3**: `test_create_non_admin_neutralizes_top_and_nested`,
  `test_create_admin_html_round_trips_intact`.
- **Callsite 4**: `test_update_non_admin_neutralizes_top_and_nested`,
  `test_update_admin_html_round_trips_intact`.

`make test` ran **both** suites green (Docker preflight: both sites already up — I did not
start them, so no `make down`): **free 643 tests / 3267 assertions** (1 pre-existing skip,
unrelated), **premium 298 tests / 1577 assertions** (the `strpos/str_replace` deprecations
are pre-existing WP-core notices, not from this diff). `--testdox` confirmed all 12 new
tests ran by name. No baseline-red pass-through.

## Deviations

None. (`SectionDataSanitizer.php` unmodified; `helpers.php` `sek_text()` byte-unchanged —
confirmed no diff; Phase-1 `manageOptionsPermission` and route registrations untouched —
diff hunks are only in the sanitize wiring and new helper methods; no React/TypeScript
touched; no Playwright spec authored; no `git commit` run.)

## Coordination notes

- **Consumes rsh-2-1's `SectionDataSanitizer::sanitize(array, array): array`** — I call it
  with the values-map + config-fields shapes rsh-2-1's handoff specifies, byte-identical to
  how `remapFields`/`descendFields` receive data + config. The class docblock's three named
  wiring sites are now all wired.
- **Cross-plugin contract**: pro callsites reach the free `SEK\SectionDataSanitizer` via the
  Composer autoload + `plugins_loaded` priority hierarchy; a defensive
  `class_exists(\SEK\SectionDataSanitizer::class)` guard is present at each pro callsite
  (no lazy service-locator loading — that would reintroduce the autoload-fatal trap).
- **`PostMeta` now requires wiring its loader**: `section-editor-kit.php` injects the
  existing `$configLoader`. The constructor param is optional/nullable, so any other
  instantiation still constructs (falling back to the conservative neutralizer).

## Lessons applied

- **`handoff-runtime-read` (w5)** — read `rsh-2-1/handoffs/generator-result-1.md` at runtime
  for the exact `sanitize()` signature/shape and cross-checked it against the class file
  (they agree); wired against the real signature, not a guessed one. Also re-read the live
  callsite files (line numbers had drifted from the callsite map, e.g. `writePostData` at
  ~2288, handlers at ~812/~876).
- **`section-callsites-must-mirror-reconciliations-recursive-descent` (w5)** — did NOT
  enumerate "places a section can live"; resolved config at each callsite and delegated the
  descent to the shared `sanitize()`. For global sections I wrapped the `Section[]` list
  under a synthetic `sections`-type field so the shared descent (not a re-implementation)
  handles orphan-skip + nested recursion. For `writePostData` I located the values-map with
  the same discriminator the existing `SectionDescent`/`extractValuesAndLostValues` walkers
  use, keeping the sanitizer congruent with them.
- **`wp-cross-plugin-hook-contract` (w3)** — reused the loader the pro `RestController`
  already receives by constructor injection (property `$configLoader`) and the free
  `PostMeta`'s newly-injected loader; added `class_exists` guards at the pro callsites; no
  bootstrap global reached from inside a request handler.
- **`mirror-canonical-persistence-write-not-post-coupled-saver`** — sanitized at the
  canonical `update_post_meta` / `wp_json_encode` write at each callsite; introduced no
  parallel writer, and preserved the site's existing `wp_slash` slashing.
- **`premium-suite-default-test` (w2)** — validated with `make test`, which runs both suites
  unconditionally (`WP_TESTS_LOAD_SEK_PRO=1`); premium stayed green.
- **`test-failures-never-out-of-scope` (w5)** — both suites green with zero new failures; the
  single pre-existing free skip and the pre-existing WP-core deprecation notices are not
  introduced by this diff.
- **`live-user-reproductions-belong-to-agent-browser-not-playwright` (w4)** — authored NO
  Playwright spec; provided the agent-browser reality-test seed for the evaluator instead.

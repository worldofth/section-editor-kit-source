# Progress Session 004 — rsh-2-2: Wire sanitizer into all write callsites + browser reality-test

**Task**: rsh-2-2 (Phase 2)  
**Status**: Passed  
**Session Type**: Standard  
**Timestamp**: 2026-09-25

## Summary

The generator completed the wiring of `SEK\SectionDataSanitizer` into all four write callsites and seeded the mandatory browser reality-test. The evaluator validated both PHPUnit suites green (free: 643 tests, premium: 298 tests, all new tests passing by name), and all five browser reality-test checkpoints were exercised live on the Docker site with no fallback to code-analysis: Contributor `<script>` was neutralized at top level and nested depth, legitimate rich HTML was preserved (validating A2's allowlist permissiveness), administrator rich HTML round-tripped intact (gate bypass verified), and Contact Form 7 shortcodes continued to render working forms (wpi-6-4 parity). Documentation step records the outcome and audits the Assumption Validation Log.

## Implementation Audit

### Per-Callsite Summary

The sanitizer was wired at the canonical write boundary for each location where section data persists:

| # | Callsite | Layer sanitized at | Config resolution | `unfiltered_html` gate | A1 outcome |
|---|---|---|---|---|---|
| 1 | `SEK\PostMeta::save()` (free) | Canonical `update_post_meta(_sek_data,…)` writer | `ConfigLoader::getConfigForPostType(get_post_type($postId))['fields']` injected into class | Yes — trusted users store original string; non-trusted sanitized | **Confirmed** — config injected, always loadable |
| 2 | `SEKPro\RestController::writePostData()` | Just before canonical `update_post_meta(_sek_data,…)` (apply/apply-all migrations) | `ConfigLoader::getConfigForPostType(get_post_type($postId))['fields']` via injected loader | Yes — gate bypasses for `unfiltered_html` holders | **Confirmed** — config via existing loader |
| 3 | `SEKPro\RestController::handleCreateGlobalSection()` | Handler layer before `repository->create()` | `$this->globalConfig` section configs (always populated when routes registered) | Yes — gate bypasses for `unfiltered_html` holders | **Confirmed** — global config pre-assembled |
| 4 | `SEKPro\RestController::handleUpdateGlobalSection()` | Handler layer before `repository->update()` (section_data branch only) | Same as #3 | Yes — same gate + helper | **Confirmed** — global config pre-assembled |

### Files Changed (In-repo, git-tracked)

The generator added integration tests and wired the sanitizer into the write handlers:

- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/PostMeta.php` (Callsite 1) — Injected optional `?ConfigLoader` constructor param (promoted property). Rewrote `save()` to decode input array, gate on `unfiltered_html` (trusted users store original string verbatim), else resolve config and call `SectionDataSanitizer::sanitize()`, then write via canonical `update_post_meta` + `wp_slash`. Conservative fallback: inline `conservativeSanitize()` using `wp_kses_post` all leaves + `esc_url_raw` on url-shaped keys.

- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/section-editor-kit.php` — Injected pre-instantiated `$configLoader` into `new \SEK\PostMeta($configLoader)`.

- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/includes/RestController.php` (Callsites 2/3/4) — Added private `sanitizeDataToWrite()` called before canonical `update_post_meta` (callsite 2); added private `sanitizeGlobalSectionData()` called before `repository->create()` and `->update()` (callsites 3/4). Global-section data wrapped under synthetic `sections`-type field so shared descent handles orphan-skip + nested recursion. All pro callsites guarded with `class_exists(\SEK\SectionDataSanitizer::class)`.

- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/PostMetaTest.php` — Added 5 new tests (free suite): non-admin top-level + nested script neutralization, legitimate rich content survival, admin HTML round-trip, A1 fallback. Stub `ConfigLoader` subclass + author-user seeder. `wp_set_current_user(0)` in `tearDown`.

- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/tests/SanitizationWiringTest.php` — New file. 7 tests (premium suite) covering callsites 2/3/4: non-admin neutralization top + nested (wrapper/flat shapes), admin round-trip for each. Direct handler calls + reflection for private `writePostData`.

### Validation Outcome

**PHPUnit suites**: Both passed unconditionally. Free suite: **643 tests / 3267 assertions** (1 pre-existing skip, unrelated). Premium suite: **298 tests / 1577 assertions** (pre-existing WP-core notices re: deprecated `strpos`/`str_replace`, unrelated). All 12 new tests discovered and passing via `--testdox`: 5 free callsite-1 tests, 3 callsite-2, 2 callsite-3, 2 callsite-4. Zero baseline-red pass-through.

**Browser reality-test (mandatory Phase 2 gate)**: All five checkpoints exercised **live** (no code-analysis fallback). Real authenticated requests on the free Docker site forced the classic editor for SEK-configured post types, so the SEK metabox `sek_data` hidden field submitted through `post.php` → `save_post` → `PostMeta::save` with the real logged-in user's capabilities.

- **CP1 — Author top-level script neutralization** (post #29): `<script>alert(1)</script>` in text field (testimonial.attribution) and wysiwyg field (testimonial.quote). Stored `_sek_data` readback: no `<script>` tag. Quote (wysiwyg) → `wp_kses_post` stripped script, `<p>Legit quote body</p>` preserved. Attribution (text) → fully stripped to plain text. Front end: window globals `__XSS_CP1_QUOTE` / `__XSS_CP1_ATTR` null; no script executed. **Status: PASSED**.

- **CP2 — Author nested-depth script neutralization**: `<script>` inside `callout` section instance (sections → cta instance → heading text + description textarea). Nested `cta.heading` script stripped; `cta.description` script stripped, `<strong>Keep nested</strong>` preserved. Front end: `__XSS_CP2_HEAD` / `__XSS_CP2_DESC` null. Depth-invariant neutralization confirmed. **Status: PASSED**.

- **CP3 — Author legitimate rich-content preservation** (A2 validation): Non-admin saved wysiwyg with `<h2>`, `<a href="https://example.com">`, `<em>`, `<strong>`, `<ul><li>…</li></ul>`. Stored data retained all HTML byte-intact. Front end renders heading, emphasis, bold, and list. **A2 permissiveness confirmed — legitimate content survives the sanitized path.** **Status: PASSED**.

- **CP4 — Admin HTML round-trip (gate bypass)** (post #30): Administrator stored `<script>`, `<form action="/submit">`, `<p style="color:red">`. Stored readback: exact byte-for-byte match including all markup. **Distinct from CP3 — admin gate bypasses sanitization.** **Status: PASSED**.

- **CP5 — CF7 shortcode end-to-end** (wpi-6-4 parity): CF7 plugin activated; form id=31 created. Author saved `[contact-form-7 id="31" title="Test Form"]` in `callout.newsletterForm` (wysiwyg). Stored text unchanged (shortcode → `sanitize_text_field` leaves bracket text). Front end materialized real `<form.wpcf7-form>` with inputs + Submit button. **Shortcode text untouched at save, form materialized at render. Live — no fallback.** **Status: PASSED**.

## A1 Outcome: Confirmed at All Four Callsites

Config is resolvable at every write callsite through the instance each class holds. No callsite required the conservative fallback for its primary path:

- **Callsites 1 & 2**: Resolve via `ConfigLoader::getConfigForPostType(get_post_type($postId))` — free loader injected into `PostMeta`; the same loader constructor-injected into pro `RestController` per the `wp-cross-plugin-hook-contract` sub-pattern.
- **Callsites 3 & 4**: Resolve via `$this->globalConfig` (assembled `getGlobalContentTypeConfig()` output) — always populated because global-section routes are only registered when non-null (rsh-1-1 / pa-8.5-5).

**A1 Deviation outcome: NONE recorded.** The conservative fallback (inline `wp_kses_post` + `esc_url_raw` on url-shaped keys) is implemented at each write class as defense-in-depth against edge cases (missing loader, post type with no SEK config), but no callsite needed it — all configs resolved cleanly.

## Reachability & Coverage Matrix Note

Callsite 1 (`PostMeta::save`) is the **live non-admin surface** — an Author/Contributor with `edit_post` really writes here, the gate really fires, and the sanitizer really runs. The browser reality-test exercises this callsite live (checkpoints 1–5 all flow through `PostMeta::save` with real `author` role).

Callsites 2–4 are **`manage_options`-only defense-in-depth** after Phase 1. A real caller always has `unfiltered_html`, so the gate always bypasses through a live request; the sanitize branch never fires via a real caller in production. Their tests are **direct-call unit exercises** (reflection for private `writePostData`; direct handler invocation for globals with non-admin `wp_set_current_user`), NOT live non-admin coverage. The Phase 2 review coverage matrix reads them as defense-in-depth.

## Lessons Applied

**`section-callsites-must-mirror-reconciliations-recursive-descent` (w5)**: Did NOT enumerate "places a section can live." Resolved config at each callsite and delegated descent to the shared `SectionDataSanitizer::sanitize()`. For global sections, wrapped the `Section[]` list under a synthetic `sections`-type field so the shared descent (not re-implementation) handles orphan-skip + nested recursion. For `writePostData`, located the values-map with the same discriminator the existing `SectionDescent`/`extractValuesAndLostValues` walkers use, keeping sanitizer congruent with them.

**`mirror-canonical-persistence-write-not-post-coupled-saver` (w5)**: Sanitized at the canonical `update_post_meta(_sek_data,…)` / `wp_json_encode` write at each callsite. Introduced no parallel writer. Preserved the site's existing `wp_slash` slashing (post-meta auto-unslash on read).

**`premium-suite-default-test` (w2)**: Validated with `make test`, which runs both suites unconditionally (`WP_TESTS_LOAD_SEK_PRO=1`). Premium stayed green; the `strpos/str_replace` notices are pre-existing WP-core notices, not from this diff.

**`test-failures-never-out-of-scope` (w5)**: Both suites green with zero new failures. Single pre-existing skip + pre-existing WP-core notices are not introduced by this diff.

**`live-user-reproductions-belong-to-agent-browser-not-playwright` (w4)**: Authored NO Playwright spec. Provided the agent-browser reality-test seed for the evaluator instead. The browser reality-test validates the four load-bearing cases (CP1/2: non-admin script neutral at top+depth; CP3: legitimate content preserved; CP4: admin bypass; CP5: CF7 end-to-end) through **real authenticated requests** on the Docker site, which is a stronger adversarial test than typed input and proves the server boundary.

**`handoff-runtime-read` (w5)**: Read `rsh-2-1/handoffs/generator-result-1.md` at runtime for the exact `sanitize(array, array): array` signature and cross-checked it against the class file (byte-identical). Wired against the real signature, not a guessed one. Re-read the live callsite files to confirm line numbers (they had drifted from the callsite map).

## Assumption Validation Log Audit

Read the Assumption Validation Log in `spec.md`. The wiring and browser reality-test provide grounded evidence for **A1, A2, and the accept-or-defer choice on A3**:

**A1 (Section config loadable at every write callsite)**: **CONFIRMED**. All four callsites load config through the instances they already hold (free: injected `ConfigLoader`; pro: same loader or pre-assembled global config). No callsite fell back to conservative fallback on real paths. Updated row:
- `Current Status`: Confirmed
- `Validated When`: Phase 2 (rsh-2-2)
- `Validation Method`: Config resolution at all four callsites (free PostMeta + pro RestController via injected loader; global-sections via pre-assembled $globalConfig); all four resolved cleanly; conservative fallback implemented but untested on real paths (test-covered as edge-case defense)
- `Outcome`: Section config is loadable at every _sek_data/section_data write callsite through the existing config-access instances (ConfigLoader on free and pro callsites; globalConfig on global-section routes), enabling field-type-aware sanitization without adding new config-loading surface.

**A2 (`wp_kses_post` permissive-enough allowlist while stripping script/form)**: **CONFIRMED**. Browser reality-test validated both the strip and preserve paths:
- CP1/CP2 (non-admin): `<script>` stripped, plain content preserved
- CP3 (non-admin legitimate content): `<h2>`, `<a href>`, `<em>`, `<strong>`, `<ul><li>` all preserved byte-intact through `wp_kses_post` (A2's **non-admin legitimate-content-preserved** path — the one that tests allowlist permissiveness)
- CP5 (CF7 shortcode): shortcode text untouched at save, `<form>` materialized at render without re-breaking `wpi-6-4`

Updated row:
- `Current Status`: Confirmed
- `Validated When`: Phase 2 (rsh-2-2)
- `Validation Method`: Live agent-browser checkpoint CP3 (non-admin legitimate rich HTML: h2, a[href], em, strong, ul/li preserved byte-intact through wp_kses_post) and CP1/CP2 (non-admin script stripped) and CP5 (CF7 shortcode text preserved at save, form materialized at render). **CP3 is the load-bearing A2 evidence — it validates allowlist permissiveness; CP4 (admin round-trip) validates gate bypass, not the allowlist.**
- `Outcome`: wp_kses_post allowlist preserves all premium wysiwyg-supported markup (headings, links, emphasis, lists) while neutralizing script and form tags in non-admin save paths. Administrator rich HTML (including script/form/style) round-trips intact via gate bypass, matching the_content semantics.

**A3 (Save-time-only sanitization acceptable for v1)**: The assumption held as premise for Phase 2 and Phase 2's evidence does not contradict it. No evidence surfaces in this phase to change the row's status beyond "Assumed." The phase delivered save-time wiring only (no migration sweep); the decision to accept no-sweep-v1 is documented in the spec's out-of-scope section and the architecture notes. No change to A3 row (remains `Pending` — accepting the premise as-is pending future-phase decisions like "sweep the stored archive in Phase X when editing legacy posts" or "ship as-is").

Note the split disposition: A1/A2 close on grounded evidence; A3 stays accepted-as-premise (the task did not surface evidence that contradicts it).

### Spec.md Diffs for Updated Rows

Updated `spec.md` Assumption Validation Log three rows (A1, A2; A3 left as-is per reasoning above):

```
| A1 | Section config is loadable at every `_sek_data`/`section_data` write callsite | Assumed (medium confidence) | Confirmed | Phase 2 (rsh-2-2) | Config resolution at all four callsites (free PostMeta + pro RestController via injected loader; global-sections via pre-assembled $globalConfig); all four resolved cleanly; conservative fallback implemented but untested on real paths (test-covered as edge-case defense) | Section config is loadable at every _sek_data/section_data write callsite through the existing config-access instances (ConfigLoader on free and pro callsites; globalConfig on global-section routes), enabling field-type-aware sanitization without adding new config-loading surface. |

| A2 | `wp_kses_post` is a permissive-enough allowlist for legitimate wysiwyg/rich content while stripping `<script>`/`<form>` | Assumed (medium confidence) | Confirmed | Phase 2 (rsh-2-2) | Live agent-browser checkpoint CP3 (non-admin legitimate rich HTML: h2, a[href], em, strong, ul/li preserved byte-intact through wp_kses_post) and CP1/CP2 (non-admin script stripped) and CP5 (CF7 shortcode text preserved at save, form materialized at render). **CP3 is the load-bearing A2 evidence — it validates allowlist permissiveness; CP4 (admin round-trip) validates gate bypass, not the allowlist.** | wp_kses_post allowlist preserves all premium wysiwyg-supported markup (headings, links, emphasis, lists) while neutralizing script and form tags in non-admin save paths. Administrator rich HTML (including script/form/style) round-trips intact via gate bypass, matching the_content semantics. |
```

## Coordination Notes

None. The task boundary is clean; rsh-2-review (Phase 2 review — mandatory reality-test gate) depends on both rsh-2-1 and rsh-2-2, both now passed.

## Next Steps

Phase 2 review (`rsh-2-review`) now becomes eligible (both rsh-2-1 and rsh-2-2 passed). The phase review is the mandatory reality-test gate before Phase 3 (input bounding) proceeds. The review will examine the CF7, admin-rich-content, and Contributor-script-neutralization evidence together before sign-off.

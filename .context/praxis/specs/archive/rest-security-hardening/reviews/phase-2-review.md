# Code Review: rest-security-hardening - Phase 2: Save-time XSS sanitizer

## Summary

Phase 2 supplies the missing save-time security boundary for `_sek_data` — the highest-exposure vector in the spec (stored XSS via post meta that WordPress core's `wp_filter_post_kses`/`content_save_pre` never touches). It landed in two tasks:

- **rsh-2-1** (`e1992728`) built `SEK\SectionDataSanitizer`, a pure, gate-free, field-type-aware recursive transform that walks a decoded section-data tree alongside its resolved field-config and neutralizes each string leaf by field `type` (`wp_kses_post` for wysiwyg/textarea, `esc_url_raw` for url/oembed, `sanitize_hex_color` for color, `sanitize_text_field` conservative default, pass-through for numeric/temporal/id-array types, per-sub-field descent for compound objects). 31 unit tests.
- **rsh-2-2** (`b2412ab4`) wired the sanitizer into all four write callsites behind a `current_user_can('unfiltered_html')` callsite gate (first introduction of that capability check in SEK), added 12 integration tests (5 free + 7 pro), and drove the mandatory Phase 2 agent-browser reality-test (5 live checkpoints).

The design is the one the architecture section prescribes: sanitize at save time at each callsite with that site's config; leave the render path (`sek_text`) a pure pass-through so CF7/shortcodes and admin-authored rich HTML are unaffected. I independently re-ran `make test` (both suites green), re-verified the recursive descent against `reconcileFields` and `SectionRenderService::descendFields`, confirmed field-type coverage against the authoritative TS type sets, confirmed the gate direction at all four callsites, and confirmed `helpers.php` is byte-unchanged. The mandatory reality-test genuinely happened live (no code-analysis fallback). No Critical, High, or Medium findings; three Low findings (future-proofing/DRY/defense-in-depth-completeness).

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `section-editor-kit/includes/SectionDataSanitizer.php` | +306 (new) | PASS — pure recursive transform, discriminator-driven descent, non-string-leaf guard |
| `section-editor-kit/includes/PostMeta.php` | +87/− | PASS — callsite 1 gate + config resolution + conservative fallback |
| `section-editor-kit/section-editor-kit.php` | +2/-1 | PASS — injects `$configLoader` into `PostMeta` |
| `section-editor-kit-pro/includes/RestController.php` | +171 | PASS — callsites 2/3/4, gate + descent + cross-plugin guard |
| `section-editor-kit/tests/SectionDataSanitizerTest.php` | +500 (new) | PASS — 31 tests, per-type + nested-depth parity |
| `section-editor-kit/tests/PostMetaTest.php` | +214 | PASS — 5 callsite-1 integration tests |
| `section-editor-kit-pro/tests/SanitizationWiringTest.php` | +376 (new) | PASS — 7 callsite-2/3/4 tests |
| `helpers.php` | 0 (unchanged) | PASS — render pass-through preserved, empty diff |
| `spec.md` (AVL A1/A2) | +4/-2 | PASS — two rows Pending→Confirmed with grounded evidence |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | No TypeScript touched (A5); correctly excluded from validations |
| Lint | N/A | Not in validations array |
| Tests | PASS | Independently re-ran `make test` (exit 0). Free: **643 tests / 3267 assertions, 1 skip** (pre-existing, unrelated). Premium: **298 tests / 1577 assertions, 0 failures** (only pre-existing WP-core `strpos/str_replace` null-deprecation notices). Matches session-004 exactly. |
| Build | N/A | PHP-only diff; PHP-FPM reads source at request time, no bundle rebuild needed |
| Browser (reality-test) | PASS | 5/5 checkpoints exercised LIVE by the evaluator; no fallback used. Verified below. |

All 12 new integration tests confirmed present and passing by name via `rg` on the test files (`test_non_admin_script_neutralized_at_top_level`, `..._at_nested_depth`, `..._legitimate_rich_content_survives`, `..._admin_rich_html_round_trips_intact`, `..._a1_fallback_...`; and the 7 pro `test_writePostData_*` / `test_create_*` / `test_update_*`). Discovery is real, not an aggregate `OK`.

## What's Good

- **Descent mirrors the real render walker exactly.** `SectionDataSanitizer::sanitize()` recurses by the `sections`/`children`/`tabs`/`repeater` discriminators, never enumerating "places sections can live" — and I confirmed its visited-set matches `SectionRenderService::descendFields()` (the walker that actually produces front-end HTML), which is the correct parity target for a save-time XSS gate. Orphan-skip semantics mirror `remapFields`/`descendFields`. The `repeater` branch is a documented additive superset (a repeater row can carry a compound sub-field), explained inline.
- **Pure/gate-free transform + callsite gate is the right seam.** Keeping `current_user_can('unfiltered_html')` at the four callsites (not inside the recursion) makes the transform fully unit-testable and keeps the single trust decision where the request context lives. First introduction of `unfiltered_html` in SEK, applied uniformly.
- **Field-type coverage sourced from the authoritative set.** `COMPOUND_OBJECT_TYPES` is byte-identical to `sectionsDataLayer.ts` (`link, image, file, address, map, location, post-object, taxonomy, user, menu`); pass-through set correctly excludes `repeater` (structural). The `javascript:`-URL vector is handled — `url`/`oembed`→`esc_url_raw`, not a blanket kses. `shortcode`→`sanitize_text_field` default preserves CF7 bracket text (CP5).
- **Non-string-leaf guard** (`applyStringNeutralizer`) correctly maps over multi-value arrays (multi-select/checkbox/button-group) and passes non-string scalars through, avoiding the array-to-string-sanitizer fatal the authoring review pre-empted (finding E).
- **The mandatory reality-test genuinely happened live** through real authenticated `post.php`→`save_post`→`PostMeta::save` requests with an actual `author` (`unfiltered_html`=0) — a stronger adversarial test than typing into TinyMCE because it proves the *server* boundary against a malicious client. CP4 used a real `admin` for the bypass. CF7 was activated and rendered a working `<form>` end-to-end.
- **Render path fenced off hard** — `helpers.php` empty diff; no render-time kses anywhere; `wpi-6-4` not reintroduced.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None. In particular, the phase's spec-mandated gate — the live reality-test across all write surfaces — was actually performed (5/5 live checkpoints, no skipped-and-uncorroborated case), so the "reality-test skipped" High trigger does not apply.

### Medium (M)

None. The AVL A1/A2 rows were correctly transitioned Pending→Confirmed with grounded evidence (see appendix); no now-validated assumption is left stale.

### Low (L)

**L1 — Sanitizer (and render walker) do not descend scalar-string `sections:` named-list references; add an inline note pinning the array-only assumption.**
`SectionDataSanitizer::sanitize()`'s `sections`/`children` branch descends only when `$field['sections']` is an array (`SectionDataSanitizer.php:134`). A scalar-string named-list reference (`sections: "fieldTypes"`, resolved on the React side by `resolveSections()` via `sectionLists`) yields `$sectionConfigs = []`, so every instance under it is orphan-skipped and left unsanitized. This is **not currently an XSS gap**: (a) the only scalar-string `sections:` config in the tree is the admin-only (`manage_options`) field-types showcase in `AdminPages.php:405,446` — admins bypass the gate anyway and it is not a savable post type via `PostMeta::save`; (b) `ConfigLoader::resolveField()` (`ConfigLoader.php:185`) itself resolves only array-form handle lists, and `SectionRenderService::descendFields()` relies on that same array resolution (`SectionRenderService.php:347` — "always present after `ConfigLoader::resolveHandles` expands string handles"), so a scalar-ref section does not render server-side either. The sanitizer's visited-set therefore matches the front-end render walker exactly, which is the load-bearing property. The risk is latent drift: if a future front-end-rendered post-type config adopts a scalar-string `sections:` reference, **both** the render walker and the sanitizer would need updating together, and a maintainer reading only the sanitizer might not realize it. Recommend a one-line comment at `SectionDataSanitizer.php:134` noting the array-only handling is deliberate parity with `SectionRenderService::descendFields` (post-`resolveHandles`), not an oversight.

**L2 — `conservativeSanitize()` is duplicated verbatim across the free `PostMeta` and pro `RestController`.**
The A1-exception fallback (`PostMeta.php:113-131` and `RestController.php:2451-2470`) is byte-identical. The evaluator already flagged this as a non-blocking observation. It is a deliberate cross-plugin trade-off (the pro class cannot reach the free class's `private static` method, and the fallback is intended never to fire in practice), so per-class inlining is defensible. A future consolidation pass could expose a `public static SectionDataSanitizer::conservativeSanitize()` in the free plugin (already the natural home, already `class_exists`-guarded at the pro callsites) and delete both copies. Low priority; no correctness impact.

**L3 — `sanitizeDataToWrite()` sanitizes the wrapper's `values` map but leaves `lostValues` untouched.**
In `RestController::sanitizeDataToWrite()` (`RestController.php:2400-2406`), when the payload is the `{values, lostValues}` wrapper shape, only `values` is descended. `lostValues` (a flat dotted-key map of orphaned field values preserved across config changes) is written unsanitized. This is defensible — lost values have no matching config to drive a field-type-aware descent, and this callsite is `manage_options`-only defense-in-depth (a real caller always holds `unfiltered_html` and bypasses entirely) — but a `<script>` that reached `lostValues` and was later reapplied by `reconcileFields` Step 2 to a real field would render. Recommend either a conservative `conservativeSanitize($dataToWrite['lostValues'])` pass or a one-line comment documenting why lost values are intentionally not descended. Low; not reachable by a non-admin live request under current caps.

### Process Observations

#### Common Friction Points

- **Docker cold-start before `php-test`** (rsh-2-1 generator, rsh-2-1 evaluator reflections): stacks were down between phases, requiring `make up SITE=free && make up SITE=premium` + `make isAccessible` polling before `make test`. Recurred across both agents. Low-cost but repeatable; a preflight note would remove the surprise.
- **`_sek_data` data-model archaeology** (rsh-2-2 generator): the wrapper (`{values, lostValues}`) vs flat (values-map keyed by handle) shapes were not stated in `callsite-map.md`; the generator had to read `extractValuesAndLostValues()`, `SectionDescent`, and existing fixtures to locate the values-map for `writePostData`. The generator explicitly suggested naming both shapes in the callsite map.
- **`$_POST` slashing mismatch in save-path unit tests** (rsh-2-2 generator): the first `PostMetaTest` run hit 2 failures because `save()` `wp_unslash()`es `$_POST['sek_data']` but the test set an unslashed `wp_json_encode()` string, corrupting embedded quotes. Fixed by `wp_slash()`ing the POST value to mirror a real request.
- **`rg`/`wp eval` shell traps** (rsh-2-2 evaluator): `rg -n 'repository->create...'` misparsed `->` as a flag; inline multi-statement `wp eval` fataled on quote escaping — resolved by the config-documented `docker cp` + `wp eval-file` pattern.

#### Effective Patterns

- **PSR-4 autoloading** meant no `composer dump` for the new classes/tests — immediate discovery.
- **`handoff-runtime-read` applied cleanly**: rsh-2-2 read rsh-2-1's generator handoff for the exact `sanitize(array, array): array` signature and cross-checked it byte-for-byte against the class file before wiring — no guessed signature.
- **Reused fixture patterns**: the `RestEndpointsTest` anonymous-subclass `ConfigLoader` stub was reused for both new test files with no friction; reflection-invocation of private `writePostData` worked first try.
- **Live agent-browser matrix ran with zero retries** (rsh-2-2 evaluator): viewport/open/snapshot-i/@ref login/eval-inject/publish/front-end-probe/absolute-path screenshots all succeeded first try, no permission denial, no silent screenshot failure.

#### Prompt Improvement Recommendations

1. **Add the two `_sek_data` shapes to `callsite-map.md`.** Both the rsh-2-2 generator and evaluator independently lost cycles on the wrapper-vs-flat distinction and where the values-map lives for `writePostData`. The template that produced `callsite-map.md` (`generator/general.md` Mode-B static-context) should carry a short data-model note naming the wrapper (`{values, lostValues}`) and flat (values-map keyed by handle) shapes and the `extractValuesAndLostValues()` discriminator. Supports: rsh-2-2 generator friction #1, evaluator suggestion #2.
2. **Cross-reference `wp-eval-bootstrap-globals.prefer-eval-file` for all docker-side PHP introspection** in the evaluator prompt, not just service re-instantiation — the inline `wp eval` escaping trap recurs for any multi-statement readback. Supports: rsh-2-2 evaluator suggestion #1.
3. **Note the cold-start sequence** (`make up` + `isAccessible` before `make test`) in the php-test preamble of `commands.json` notes or the generator/evaluator prompt. Supports: rsh-2-1 generator + evaluator reflections.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**rsh-2-1** (prescribed: `section-callsites-must-mirror-reconciliations-recursive-descent` w5, `shared-helper-vs-inline-decision-rationale-for-cross-callsite-descents` w3, `premium-suite-default-test` w2, `test-failures-never-out-of-scope` w5):
- **Recursive-descent (w5)** — CONFIRMED by code. `sanitize()` dispatches on `type` per config field and recurses `sections`/`children`/`tabs`/`repeater`; no path enumeration. `test_deeply_nested_tabs_then_children_parity` exercises a permutation. Independently verified the visited-set matches both `reconcileFields` and `SectionRenderService::descendFields`. Highly effective — this is the property the whole phase rests on.
- **Shared-helper (w3)** — CONFIRMED. Factored once into the free plugin; the class docblock names all three wiring callsites.
- **premium-suite-default-test (w2) / test-failures-never-out-of-scope (w5)** — CONFIRMED. `make test` ran both suites; independently re-confirmed green.

**rsh-2-2** (prescribed: `section-callsites-must-mirror-...` w5, `mirror-canonical-persistence-write-not-post-coupled-saver` w5, `premium-suite-default-test` w2, `test-failures-never-out-of-scope` w5, `live-user-reproductions-belong-to-agent-browser-not-playwright` w4):
- **Recursive-descent (w5)** — CONFIRMED. Global sections wrap the `Section[]` list under a synthetic `sections`-type field to reuse the shared descent rather than re-implement it; `writePostData` locates the values-map with the same discriminator as `extractValuesAndLostValues()`. Clean application.
- **mirror-canonical-persistence-write (w5)** — CONFIRMED. Sanitizes at the canonical `update_post_meta(_sek_data,…)` write at each callsite; no parallel writer; existing `wp_slash` preserved.
- **live-user-reproductions-belong-to-agent-browser (w4)** — CONFIRMED. No Playwright spec authored; the reality-test ran via agent-browser as the browser-gate.
- **premium-suite-default-test / test-failures-never-out-of-scope** — CONFIRMED, both suites green.
- `handoff-runtime-read` (w5) was applied though not in the prescribed array (it appears in `lessons_applied`) — correctly used and effective (signature verified against source, drifted line numbers re-read).

No discrepancies: every prescribed lesson is genuinely reflected in the code, not just claimed.

### Suggested Actions

- **No new lessons recommended.** The phase is a textbook application of existing lessons; nothing surfaced a novel, reusable pattern not already captured. The L1 scalar-string-ref parity nuance is a refinement of an existing lesson (see below), not a new lesson.
- **Weight adjustments: none.** `section-callsites-must-mirror-reconciliations-recursive-descent` is already at the ceiling (w5) and was decisive here — no change needed.
- **Optional sharpening (low priority):** `section-callsites-must-mirror-reconciliations-recursive-descent`'s detail file could add a one-line clause that for a **save-time sanitizer protecting the render path**, the load-bearing parity target is the server-side render walker (`SectionRenderService::descendFields`), which may be a subset of the editor's `reconcileFields` (the latter resolves scalar-string named-list refs via `sectionLists` that PHP never renders). The rule "mirror the walker that produces the output you are protecting" prevents both over- and under-scoping. This is the generalizable insight behind L1. Not urgent — the existing summary already captures the core discipline.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**rsh-2-1** (`task-creation-result.md`):
- **Prompt effectiveness** — High. The generator produced exactly the pure, gate-free, discriminator-driven transform the task author intended, first pass, both suites green on the first `make test`. The two dominant failure modes the author optimized against (enumerate-don't-recurse; incomplete field-type coverage) did not materialize.
- **Prompt issues** — The task author's load-bearing correction (source the type set from `sectionsDataLayer.ts`, NOT `ConfigTransformer.php`'s incomplete case labels, which omit `text`/`url`/`email`/`password`) was the right call and demonstrably prevented the exact gap it targeted. The only residual friction (compound-object sub-field key names not in a single TS source) was minor and self-resolved by reading the field components.
- **Template usage** — `generator/general.md` Mode-B + one static `field-type-coverage.md` was well-matched. `evaluator/prompt.md` correctly stripped TS/browser and tuned to descent/coverage/pure-transform.
- **Validations accuracy** — `[php-test]` correct and complete for a pure transform with no runtime callsite; browser correctly deferred to rsh-2-2.

**rsh-2-2** (`task-creation-result.md`):
- **Prompt effectiveness** — High. All four callsites wired correctly, gate direction correct at each, reality-test executed live. The four authoring-review corrections (A: `editor` has `unfiltered_html` on single-site → use author/contributor; B: callsites 2–4 reachability; C: A2 must cite non-admin legitimate-content preservation, not the admin bypass; D: fallback is inline, not a second sanitizer mode) all landed and are visibly reflected in the code, tests, and documentation.
- **Prompt issues** — The one real friction (wrapper-vs-flat `_sek_data` shapes absent from `callsite-map.md`) is the basis for Prompt Recommendation 1 below. The corrected line numbers in the callsite map drifted again by execution time (`repository->create()` landed at 844, `update()` at 919 per the evaluator) — expected, and the relocate-by-marker discipline absorbed it.
- **Template usage** — `documentation/deviation.md` was the right variant (the A1 conservative-fallback deviation path + A1/A2/A3 AVL updates). The reality-test was correctly elevated from optional corroboration to a first-class mandatory gate with named checkpoints.
- **Validations accuracy** — `[php-test, browser]` correct; the evaluator's five-checkpoint matrix (with CP3 as the load-bearing A2 permissiveness check, distinct from CP4's bypass) matched the acceptance contract precisely.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| rsh-2-1 | `templates/base/standard-pipeline.yaml` | 9 | Mode-B runtime-read + 1 static `field-type-coverage.md`; plan-assumption correction (ConfigTransformer→sectionsDataLayer type set); model override generator=opus/eval=sonnet/doc=haiku |
| rsh-2-2 | `templates/base/standard-pipeline.yaml` | 9 | Mode-B + 1 static `callsite-map.md`; load-bearing predecessor handoff read; `documentation/deviation.md`; browser elevated to mandatory gate; model override generator=opus/eval=opus/doc=haiku |

### Pattern Observations

- **Customisation candidates:** Both tasks used the same shape — `generator/general.md` Mode-B + exactly one static context file carrying recon-verified, line-drift-prone signal the prompt alone could not (`field-type-coverage.md`, `callsite-map.md`). This "one static recon-file alongside Mode-B runtime reads" is a recurring, effective pattern for phases touching large canonical PHP sources; it is working as intended and needs no template change, only the data-model-note enrichment in Recommendation 1.
- **Context removal candidates:** None. Every context file was used; no unused-context signal in either reflection.
- **Optional step candidates:** None skipped.
- **Handoff format candidates:** The rsh-2-1 handoff's entry-point-signature section was directly consumed by rsh-2-2 (`handoff-runtime-read`) with no parsing friction — the format worked. No revision needed.

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: the static-context authoring guidance under `templates/generator/general.md` § "Mode-B" (the section describing recon-verified static context files) — or, more precisely, the callsite-map static-context pattern it produces.
- **Change**: When a callsite-map static context targets `_sek_data`/section-data write paths, require a short "Data shapes" note naming the wrapper (`{values, lostValues}`) vs flat (values-map keyed by field handle) shapes and the `extractValuesAndLostValues()` discriminator that distinguishes them, plus where the values-map lives per callsite.
- **Evidence**: rsh-2-2 generator friction #1 ("data-model archaeology across two `_sek_data` shapes") and evaluator suggestion #2 (a top-level values-map leaf does not exist in the free tabs→sections config) both cost targeted Reads that the note removes.
- **Rationale**: the shape ambiguity is intrinsic to this data model and will recur in Phase 3 (input bounding on the same payloads) and Phase 5 (starter-kit escaping); naming it once in the callsite-map pattern amortizes the cost.

**Recommendation 2** (priority: low)
- **Template**: `templates/evaluator/prompt.md` § the docker/PHP-introspection guidance (the section that points at `commands.json` docker helpers).
- **Change**: Add a pointer to `wp-eval-bootstrap-globals.prefer-eval-file` for ALL multi-statement docker-side PHP readback (not only service re-instantiation).
- **Evidence**: rsh-2-2 evaluator hit the inline `wp eval` quote/backslash-escaping fatal and resolved it via `docker cp` + `wp eval-file`; suggestion #1 asks for the pre-pointer.
- **Rationale**: the escaping trap is generic to any `$wpdb` readback script and recurs across specs; a one-line pointer prevents the rediscovery.

---

## Phase 2-Specific Analyses

### Save-Time Sanitizer Boundary Audit

#### 1. Four-Callsite Coverage Matrix

| # | Callsite | Sanitizer wired (line) | `unfiltered_html` gate + direction | Config resolved via | Reachability | Pinning test(s) |
|---|----------|------------------------|-------------------------------------|---------------------|--------------|-----------------|
| 1 | `SEK\PostMeta::save()` | Y — `PostMeta.php:84` (before `update_post_meta` at :96) | Y — `:73` bypass for `unfiltered_html` holders, sanitize otherwise (correct) | injected `ConfigLoader::getConfigForPostType()['fields']` | **LIVE non-admin surface** (author/contributor via classic-editor metabox) — gate fires and sanitizer runs live | `test_non_admin_script_neutralized_at_top_level`, `..._at_nested_depth`, `..._legitimate_rich_content_survives`, `..._admin_rich_html_round_trips_intact`, `..._a1_fallback_...` + live CP1–CP5 |
| 2 | `RestController::writePostData()` (apply / apply-all) | Y — `RestController.php:2323` `sanitizeDataToWrite()` (before `update_post_meta` at :2326) | Y — `:2378` bypass for `unfiltered_html`, sanitize otherwise (correct) | injected `$this->configLoader->getConfigForPostType()['fields']`; conservative fallback on A1 exception | `manage_options`-only defense-in-depth (Phase 1); real caller always holds `unfiltered_html` → gate bypasses live; sanitize branch exercised by direct-call/reflection unit tests | `test_writePostData_non_admin_neutralizes_top_level_wrapper_shape`, `..._nested_section_flat_shape`, `..._admin_html_round_trips_intact` |
| 3 | `RestController::handleCreateGlobalSection()` | Y — `RestController.php:825` `sanitizeGlobalSectionData()` (before `repository->create()` at :844) | Y — `:2436` bypass for `unfiltered_html`, sanitize otherwise (correct) | `$this->globalConfig` section configs; conservative fallback if none | `manage_options`-only defense-in-depth; gate bypasses live; sanitize branch via direct handler-call unit tests | `test_create_non_admin_neutralizes_top_and_nested`, `test_create_admin_html_round_trips_intact` |
| 4 | `RestController::handleUpdateGlobalSection()` | Y — `RestController.php:909` `sanitizeGlobalSectionData()` (section_data branch only, before `repository->update()` at :919) | Y — shares `:2436` gate (correct) | same as #3 | `manage_options`-only defense-in-depth; gate bypasses live; sanitize branch via direct handler-call unit tests | `test_update_non_admin_neutralizes_top_and_nested`, `test_update_admin_html_round_trips_intact` |

All four are wired (no N), gates present and correctly directed (no N), config resolved (no N). Reachability is accurately represented: **only callsite 1 fires live for a non-admin** — after Phase 1's `manage_options` raise, callsites 2–4 have callers who always hold `unfiltered_html`, so their gate always bypasses through a real request, and their sanitize branch is exercised by direct-call unit tests, not live coverage. This is legitimate defense-in-depth, not weakened coverage: callsite 1 is the actual Author/Contributor XSS surface and it is covered live (CP1–CP5). The matrix in session-004 and the evaluator handoff present callsites 2–4 as defense-in-depth (not live Contributor-covered) — accurate, no misrepresentation to flag.

#### 2. Reality-Test Evidence Table

| Required behaviour | How verified | Verdict |
|--------------------|--------------|---------|
| Contributor/Author `<script>` neutralized at **top level** | LIVE CP1 (post #29, author `sam-ellery-demo`, `unfiltered_html`=0): text `testimonial.attribution` + wysiwyg `testimonial.quote`; stored `_sek_data` readback `RAW_HAS_SCRIPT=NO`; front-end `__XSS_CP1_*` null, 0 live scripts. Screenshot `cp1-3-5-author-frontend.png`. Pinned by `test_non_admin_script_neutralized_at_top_level`. | PASSED |
| Same at **nested depth** (children/tabs/repeater) | LIVE CP2: `callout.embeddedCta` (sections) → cta instance → `heading` (text) + `description` (textarea); nested script stripped, `<strong>` preserved; front-end `__XSS_CP2_*` null. Descent runs through the real free tabs→sections config. Pinned by `..._at_nested_depth` + `test_deeply_nested_tabs_then_children_parity` (rsh-2-1). | PASSED |
| **Non-admin legitimate rich content preserved by `wp_kses_post`** (the A2 permissiveness check) | LIVE **CP3** (same non-admin role): `<h2>`, `<a href>`, `<em>`, `<strong>`, `<ul><li>` stored byte-intact and rendered. This is the load-bearing A2 evidence and is correctly cited as such — distinct from the admin bypass. | PASSED |
| Administrator rich HTML round-trips intact (gate bypass) | LIVE CP4 (post #30, real `admin`, `unfiltered_html`=1): `<script>` + `<form action="/submit">` + `<p style="color:red">` round-tripped `ROUND_TRIP_EXACT=YES-INTACT` byte-for-byte. Distinct from CP3. Pinned by the four `*_admin_html_round_trips_intact` tests. | PASSED |
| CF7 shortcode renders a working `<form>` (wpi-6-4 parity) | LIVE CP5: CF7 activated, form id=31; author stored `[contact-form-7 id="31" …]` in `callout.newsletterForm`; shortcode text untouched at save (`sanitize_text_field` default leaves brackets), front-end materialized real `<form.wpcf7-form>` with inputs + Submit. No PHPUnit-pin fallback needed. | PASSED |

Every checkpoint was verified **live** via agent-browser through real authenticated requests; no checkpoint fell back to code-analysis. The A2 row correctly rests on CP3 (non-admin legitimate content preserved), not on CP4's bypass — so A2 is not over-claimed.

### Trust-Model Note

Phase 2 **introduces** a save-time security boundary and **deliberately** leaves the render-time `sek_text` pass-through untouched. This is the correct architecture, and I verified it:

- **Sanitization belongs at save time** at the four write callsites, gated on `unfiltered_html`. `_sek_data` is post meta, so WP core's `content_save_pre → wp_filter_post_kses` (which only touches `post_content`) never applies — this phase supplies the equivalent boundary for meta. The gate mirrors `the_content` semantics: users trusted with raw HTML (admins; editors on single-site) bypass; everyone else is neutralized.
- **The render path stays a pure pass-through.** `helpers.php` `sek_text()` is byte-unchanged (empty diff); it composes shortcode values, runs `do_shortcode`, and applies the `sek_text_value` filter — no kses, no escaping. `current_user_can('unfiltered_html')` appears in production source only at the three new gate sites (`PostMeta.php:73`, `RestController.php:2378`, `:2436`) — never at render. Adding render-time kses would re-break CF7 (the `wpi-6-4` regression that `test_wce_text_preserves_form_elements` pins); the review found none.
- **Why save-time, not render-time (auditable for future maintainers):** render-time kses was the exact `wpi-6-4` bug — it stripped CF7's `<form>`/`<input>`, contradicting WP core's `the_content` chain (which runs `do_shortcode` at priority 11 with no render-time kses). Reversing to render-time would re-break all shortcodes. The chosen save-time boundary neutralizes hostile input once, at write, while leaving trusted/admin content and shortcode text intact for the render chain to expand. A stricter opt-in remains available to operators via the `sek_text_value` filter (documented in `helpers.php:78`).
- **Correct parity target:** the sanitizer's descent visited-set matches `SectionRenderService::descendFields()` — the walker that actually produces the front-end HTML where XSS would fire — both operating on `ConfigLoader`-resolved (array-form) configs. Protecting exactly what renders is the load-bearing property (see L1 for the one latent scalar-string-ref nuance, which is not currently reachable because neither the render walker nor the sanitizer descends scalar-string section refs).

**AVL disposition confirmation:** A1 and A2 were correctly transitioned Pending→Confirmed in `spec.md` on grounded evidence (A1: all four callsites resolve config through existing instances, no callsite needed the conservative fallback on a real path — no deviation recorded, consistent with a clean A1; A2: CP3 non-admin legitimate-content preservation). A3 ("save-time-only, no migration sweep, acceptable for v1") legitimately **remains Pending** — the phase delivered save-time wiring only and its evidence neither validates nor invalidates the product-scoping decision about already-stored content; the documentation's reasoning for leaving it accepted-as-premise is sound and is **not** a finding. No A1 conservative-fallback deviation exists to reconcile against the task `deviations` array (which is correctly empty).

---

## Recommendation: APPROVE

Phase 2 is sound and its spec-mandated gate genuinely passed. The save-time sanitizer mirrors the real render walker's recursive descent (verified independently against both `reconcileFields` and `SectionRenderService::descendFields`), field-type coverage is sourced from the authoritative type set and handles the `javascript:`-URL vector, the `unfiltered_html` gate is newly introduced and correctly directed at all four callsites, the render path is byte-unchanged, and the mandatory reality-test was performed **live** across all five required behaviours — Contributor `<script>` neutralized at top level and nested depth, non-admin legitimate rich content preserved by `wp_kses_post` (the load-bearing A2 check), administrator rich HTML round-tripping via the bypass, and CF7 rendering a working `<form>`. Both PHPUnit suites are green (independently re-run: free 643/3267, premium 298/1577, zero failures). The AVL A1/A2 transitions are grounded and A3's continued Pending status is correctly reasoned.

The three Low findings are future-proofing (L1 scalar-string-ref parity comment), maintainability (L2 duplicate fallback), and defense-in-depth completeness (L3 `lostValues`) — none affects correctness of the live non-admin surface and all can be addressed later. No Critical, High, or Medium findings. The spec may proceed to Phase 3.

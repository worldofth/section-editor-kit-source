# Code Review: config-editor - Phase 2: Mount integration

## Summary

Phase 2 contains a single implementation task, ce-2-1, which adds a parallel React editor mount path for WordPress admin "config editor" screens alongside the existing post-editor path. `AdminPages` gains a hidden `wce-config-edit` submenu, `renderEditPage()`, `renderCreatePage()`, and a private `renderEditorPage()` helper that emits the same DOM contract as `MetaBox::render()` (a `.cf-section-editor` container, a `data-config` script tag, a hidden `wce_config_data` input, and a `.cf-section-editor__root` div) but intentionally omits the `data-cms` script tag so the React app boots in config-editor mode. The `admin_enqueue_scripts` callback in `wp-component-editor.php` was refactored to enqueue the same React assets on config editor screens and preserve the ESM `script_loader_tag` filter. Edit URLs in both list tables were rewired from `action=edit&file=` to `page=wce-config-edit&type=...&path=...`. The implementation was iterated once after the evaluator caught three qualitative issues (capability stripped by `DISALLOW_FILE_EDIT`, missing `wp_enqueue_media/editor` on config screens, single-quote attribute escaping bug); all three were fixed cleanly in iteration 2 and the browser checkpoint suite passes.

The work is small (~110 lines of production PHP + 188 lines of tests) and conceptually tight. It is, however, a **cross-cutting capability change** that was only applied in `AdminPages` — `ConfigFormHandler` still uses `edit_themes`, so form submission from the new edit/create page is silently broken in this environment. This is the most important finding in the review.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `includes/AdminPages.php` | +104/-6 | WARN (create-flow wiring gap — see H2, plus L1, L3) |
| `wp-component-editor.php` | +18/-3 | PASS |
| `tests/AdminPagesTest.php` | +181/-8 | WARN (save path never exercised end-to-end — see H1) |
| `includes/ConfigFormHandler.php` | unchanged | WARN (pre-existing `edit_themes` guard now blocks the new flow — H1) |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | PHP-only phase, no TypeScript changes |
| Lint | N/A | No PHP linter configured |
| Tests | PASS | 204/204 PHPUnit tests passing, 538 assertions |
| Build | N/A | No build step for PHP in this phase |
| Browser | PASS | 5/5 checkpoints passing (evaluator iteration 2) — see H1 caveat below on what was *not* exercised |

## What's Good

- **DOM contract parity is clean.** `renderEditorPage()` emits `.cf-section-editor`, `<script type="application/json" data-config>`, the hidden `wce_config_data` input, and `.cf-section-editor__root` in the same order as `MetaBox::render()`, with the `data-cms` script tag correctly absent for config-editor mode. Browser checkpoints 02–04 visually confirm the React editor mounts, populates from the hidden input, and syncs on field edits.
- **Capability fix was the right call.** Replacing `'edit_themes'` with `'manage_options'` across all six sites in `AdminPages.php` is the correct baseline for plugin administration pages and correctly neutralises the `DISALLOW_FILE_EDIT=true` stripping behaviour exposed by the evaluator. The reasoning in generator-result-2 is accurate (see `wp-includes/capabilities.php map_meta_cap`).
- **Hidden input escaping fix is conservative and correct.** Switching from `value='...'` with raw JSON to `value="..."` with `esc_attr()` is the simplest and most robust fix; it matches the pattern `MetaBox::render()` uses for `$savedValue` on line 56 (`esc_attr($this->postMeta->load($post->ID))`). The iteration-1 finding was a genuine correctness bug that would have bitten real data.
- **Hidden submenu pattern is idiomatic.** `add_submenu_page(null, ...)` is the canonical WordPress trick for registering a URL-addressable admin page without a visible nav entry. The four-page menu registration (top-level + Sections + Content Types + hidden Edit) is clean.
- **Screen detection is reasonable.** `str_contains($screen->id, 'wce-config-edit')` correctly matches `admin_page_wce-config-edit` (the screen ID WordPress generates for `parent=null` submenu pages) without being fragile to WordPress version differences.
- **Asset enqueue restructure preserves the ESM-module invariant.** The `wp_enqueue_media` / `wp_enqueue_editor` calls were moved outside the `$isConfigEditorScreen` branch per the iteration-1 feedback, and the `script_loader_tag` filter that strips `?ver=` and injects `type="module"` still runs for both post and config editor screens. The `?ver=` strip is load-bearing for ESM module identity (duplicate React instances) and the fix did not regress it.
- **Browser evidence is real.** Five screenshots at `tasks/ce-2-1/handoffs/screenshots/` show the React editor actually rendered in WordPress (not just in the dev harness). Checkpoint 03 shows `Label`, `Handle`, `Source View`, `Save Config`, and the undo/redo/history toolbar all mounted and interactive.
- **Test coverage for the rendering surface is strong.** Nine new tests cover capability checks, editor DOM container presence, file data loading, empty create-mode hidden input, form nonce + hidden inputs, and edit URL wiring for both list tables. Two pre-existing `action=edit` tests were updated to match the new URL shape rather than left broken (good application of `fix-all-errors`).

---

## Section 1: Code Findings

### Critical (C)

No critical findings.

### High (H)

**H1: `ConfigFormHandler` still uses `edit_themes` — save path is silently broken in the environment where Phase 2 was tested**

`includes/ConfigFormHandler.php:29` uses `current_user_can('edit_themes')` as its capability guard. This is the exact capability the iteration-1 evaluator identified as being stripped by `DISALLOW_FILE_EDIT=true` in `config/application.php`. Iteration 2 correctly changed six sites in `AdminPages.php` from `'edit_themes'` to `'manage_options'`, but did **not** update `ConfigFormHandler`. Because Phase 2 is exactly the phase where the new edit/create pages now post their forms to `admin_post_wce_save_config` (handled by `ConfigFormHandler::handleSubmission()`), the submission pipeline will hit `wp_die('Insufficient permissions.')` on any environment where `DISALLOW_FILE_EDIT` is defined and true — including the development environment the evaluator used to certify the phase.

The Phase 2 browser checkpoints were:
1. Load list page — PASS
2. Click Edit — PASS
3. Editor mounts — PASS
4. Field sync (type into Label, verify hidden input updates) — PASS
5. Create page loads with empty defaults — PASS

Notice what is **not** in that list: clicking "Save Config" and verifying the form round-trips successfully. The evaluator's narrative for iteration 2 explicitly confirms the new edit flow works right up to the submit button, but the actual save never happened. When a user clicks Save in production, `ConfigFormHandler` will reject them exactly as the list pages did in iteration 1.

This is a High (not Critical) finding because (a) the infrastructure to fix it is already in place (just change one string), (b) unit tests still pass because `WP_UnitTestCase` does not load `config/application.php` and therefore `DISALLOW_FILE_EDIT` is not defined in the test environment, and (c) no data corruption — the request fails closed.

Interaction with Phase 1 review: the Phase 1 review report (`reviews/phase-1-review.md`) listed capability standardisation as an H-class concern only in its description of `AdminPages`; it did not call out `ConfigFormHandler` separately. The Phase 1 review-fix commit (`6f1463b`) did not touch `ConfigFormHandler` either. So this has been latent through two review cycles.

**Fix**: In `ConfigFormHandler.php:29`, change `current_user_can('edit_themes')` to `current_user_can('manage_options')`. Also update the three capability-rejection tests in `ConfigFormHandlerTest.php` that assert subscribers are rejected — the tests already work because subscribers don't hold `manage_options` either, so the assertion is unchanged, but the comments/test method names should match.

Files:
- `site/web/app/plugins/wp-component-editor/includes/ConfigFormHandler.php` (line 29)
- `site/web/app/plugins/wp-component-editor/tests/ConfigFormHandlerTest.php` (lines 81–89 if the test name references `edit_themes`, otherwise just verify the test still makes sense)

---

**H2: Create-flow form submission is broken — `wce_config_action` hidden field is never emitted**

`renderEditorPage()` emits these hidden fields in the form (`AdminPages.php:239-241`):
```php
echo '<input type="hidden" name="action" value="wce_save_config">';
echo '<input type="hidden" name="wce_config_type" value="' . esc_attr($type) . '">';
echo '<input type="hidden" name="wce_config_path" value="' . esc_attr($path) . '">';
```

It does **not** emit `wce_config_action`. But `ConfigFormHandler::handleSubmission()` reads that exact key at line 50:
```php
$action = isset($_POST['wce_config_action']) ? sanitize_text_field(wp_unslash($_POST['wce_config_action'])) : 'update';
```

Consequence: every submission from the new edit/create page defaults to `$action === 'update'`, regardless of whether the user clicked "Save Config" on the create page or the edit page. For the create case (`$path === ''`), the handler will:
1. Skip the duplicate-path existence check (only runs when `$action === 'create'`)
2. Skip the rename branch (only runs when `$action === 'update'` and `$originalPath !== '' && $originalPath !== $path`)
3. Fall through to `$this->fileManager->writeFile('', $data, 'sections')` — which will throw `InvalidArgumentException` from `ConfigFileManager::validatePath()` because empty paths are rejected
4. Get redirected back with a `notice=error` query string

From the user's perspective: the Create New Section page loads, you fill in the fields, you click Save Config, and you get an error notice with no way forward. The browser checkpoint 05 verified the create **page** renders, but did not click Save.

Additionally, `wce_config_original_path` is never emitted either, so rename-during-update (Phase 3/later) will also silently not work — but that's less of a current problem because Phase 2's test config doesn't let users edit the path anyway.

**Fix**: In `renderEditorPage()`, add:
```php
echo '<input type="hidden" name="wce_config_action" value="' . esc_attr($isCreate ? 'create' : 'update') . '">';
```
alongside the other hidden inputs. Also consider emitting `wce_config_original_path` so that when Phase 3 lets users rename, the rename path fires (can be deferred to Phase 3 if the form is reworked then, but is cheap to add now).

Add a test that asserts the rendered form contains `name="wce_config_action"` with the right value for both create and edit modes. The current `test_render_edit_page_contains_form_with_nonce_and_hidden_inputs` test checks for `wce_config_type` and `wce_config_path` but does not check for `wce_config_action`, which is what let this slip through.

Files:
- `site/web/app/plugins/wp-component-editor/includes/AdminPages.php` (around line 241)
- `site/web/app/plugins/wp-component-editor/tests/AdminPagesTest.php` (extend `test_render_edit_page_contains_form_with_nonce_and_hidden_inputs`)

---

### Medium (M)

**M1: `renderCreatePage()` is unreachable dead code**

`AdminPages::renderCreatePage()` is a public method, but no menu registration points at it. `registerMenu()` only registers `wce-config-edit` with `[$this, 'renderEditPage']` as the callback (line 51). The create flow works because `renderEditPage()` inspects `$_GET['action']` and branches on `$isCreate = ($action === 'create' || $path === '')`, so the create URL (`...&action=create`) is handled end-to-end by `renderEditPage()`. `renderCreatePage()` is only ever called by the `test_render_create_page_produces_empty_hidden_input` unit test (line 450).

This means:
- The method duplicates the capability check and GET parsing logic with no runtime caller.
- Tests against it give a false sense of coverage — the test asserts the create-mode DOM rendering works via `renderCreatePage()`, but the actual runtime path is `renderEditPage()`, which is tested by a different test.
- A future maintainer could add behaviour to `renderCreatePage()` thinking it matters, and it would never fire.

The generator noted this in the "Deviations" section of generator-result-1: *"Implemented as a standalone public method that delegates to the private renderEditorPage() helper, rather than calling renderEditPage() with a null path."* The reasoning ("keeps the public API clean and makes testing simpler") does not hold up — the public API has a dead entry point, and testing both codepaths against the same underlying private helper is redundant.

**Fix**: Either (a) remove `renderCreatePage()` and rewrite the create-mode unit test to drive `renderEditPage()` with `$_GET['action'] = 'create'` (one line change), or (b) register a second hidden submenu page `wce-config-create` that uses `renderCreatePage()` as its callback, and split the create/edit URLs accordingly (more intrusive, probably not worth it). Option (a) is strongly preferred.

File: `site/web/app/plugins/wp-component-editor/includes/AdminPages.php` (lines 192-201)

---

**M2: `sanitize_text_field(urldecode(wp_unslash($_GET['path'])))` double-decodes**

At `AdminPages.php:184`:
```php
$path = isset($_GET['path']) ? sanitize_text_field(urldecode(wp_unslash($_GET['path']))) : '';
```

PHP already URL-decodes `$_GET` values when populating the superglobal. Calling `urldecode()` again decodes a second time, which corrupts any literal `%`-sequence in the original value. For example, a filename `foo%20bar.yaml` (with a literal percent) would become `foo bar.yaml` after the second decode. This is unlikely for valid YAML filenames but introduces a subtle difference from the Phase 1 list-table encoding, which uses `urlencode($section['path'])` (single encode) and then relies on PHP's single implicit decode when the link is followed.

Compare with `ConfigFormHandler.php:48` which handles the same data in the round-trip and does NOT double-decode:
```php
$path = isset($_POST['wce_config_path']) ? sanitize_text_field(wp_unslash($_POST['wce_config_path'])) : '';
```

The two codepaths are inconsistent. The `urldecode()` call here was probably added defensively but is wrong.

**Fix**: Remove the inner `urldecode()` so the line matches the POST-side convention:
```php
$path = isset($_GET['path']) ? sanitize_text_field(wp_unslash($_GET['path'])) : '';
```

File: `site/web/app/plugins/wp-component-editor/includes/AdminPages.php` (line 184)

---

**M3: Empty submenu `__('Edit Config')` label is non-idiomatic**

`registerMenu()` passes `'Edit Config'` for both the page title and the menu title on the hidden submenu (`AdminPages.php:47-48`). Because the submenu has `parent=null`, the menu title is never displayed. The page title is shown in the browser tab and in WordPress's `<h1>` region — but `renderEditorPage()` already emits its own `<h1>` with the type-aware title (`Create New Section`, `Edit Content Type`, etc.). The `add_submenu_page()` page title ends up as the `<title>` tag only.

This is not wrong, just a bit confusing: three different titles exist (`<title>Edit Config</title>`, the `<h1>Edit Section</h1>` from `renderEditorPage()`, and the menu title never seen). The evaluator didn't flag it because it's cosmetic, but it's worth aligning the three for cleanliness — or at least changing the page title to something more specific like `__('Edit Configuration File')`.

**Fix (low priority)**: Change the `add_submenu_page` page title to something more descriptive, or accept the inconsistency as cosmetic.

File: `site/web/app/plugins/wp-component-editor/includes/AdminPages.php` (lines 47-48)

---

**M4: Test config is hardcoded inside `renderEditorPage()` — no extraction path for Phase 3**

The two-field test config is a local variable in `renderEditorPage()` (lines 206-211). Phase 3 (ce-3-1) will replace it with the real section meta-config. Because the test config is not extracted to a constant, a private method, or a collaborator, Phase 3 will have to either (a) edit the same method inline or (b) introduce a new collaborator at that time. Neither is a problem right now, but the task-creation-result handoff noted this was deliberate ("The test config is intentionally minimal... real meta-config comes in Phase 3"). Worth a TODO comment pointing at Phase 3 so the next generator has an unambiguous anchor.

**Fix (low priority)**: Add a `// TODO(ce-3-1): replace with real section meta-config loader` comment above the test config array.

File: `site/web/app/plugins/wp-component-editor/includes/AdminPages.php` (line 205-211)

---

### Low (L)

**L1: `$action` from `$_GET` is read but `esc_attr` is not applied when echoed into the page title logic**

Minor: `renderEditPage()` reads `$action` from `$_GET` and passes it through `sanitize_text_field` + `wp_unslash`, then uses it only for the `$isCreate` boolean check. It's not re-echoed anywhere, so no XSS surface. Mentioning for completeness — the treatment is correct as-is, no change needed. *Not a finding, just noting the audit trail.*

---

**L2: `value="{}"` assertion in `test_render_create_page_produces_empty_hidden_input` is brittle**

The test asserts `$this->assertStringContainsString('value="{}"', $output)`. If the `esc_attr` implementation ever changes to emit `&quot;{}&quot;` (depending on WordPress version or `htmlspecialchars` flags), the assertion will fail. Current WordPress behaviour is fine but the test would survive better with a more structural match, e.g., `assertMatchesRegularExpression('/name="wce_config_data"[^>]*value="\{\}"/', $output)`.

**Fix (optional)**: Use a structural match for the hidden input value assertion.

File: `site/web/app/plugins/wp-component-editor/tests/AdminPagesTest.php` (line 457)

---

**L3: Duplicate filter registration on repeat `admin_enqueue_scripts` fires**

`wp-component-editor.php:93-106` calls `add_filter('script_loader_tag', function (...) { ... }, 10, 3)` inside the `admin_enqueue_scripts` callback every time a qualifying screen is loaded. WordPress only fires `admin_enqueue_scripts` once per page render, so in practice no leak occurs — but the filter is stacking a new closure on every fire, and any code that re-runs the hook (e.g., a hook-introspection plugin) would cause multiple copies of the filter to run. This is a pre-existing pattern inherited from the original MetaBox wiring; Phase 2 did not introduce it. Worth noting for a future cleanup.

**Fix (optional, future)**: Register the `script_loader_tag` filter once at plugin bootstrap and internally gate on screen detection, rather than re-registering on each `admin_enqueue_scripts` fire.

File: `site/web/app/plugins/wp-component-editor/wp-component-editor.php` (lines 93-106)

---

**L4: `admin_notices` from `ConfigFormHandler` will not appear on the new edit/create page**

`ConfigFormHandler::renderAdminNotice()` only renders on `$_GET['page'] === 'wce-config'` or `'wce-config-content-types'` (line 98-102). The new edit page has `$_GET['page'] === 'wce-config-edit'`, which is not in the allowlist, so any "saved" or "error" notices from a redirect would not be shown if the redirect landed on the edit page. Currently `handleSubmission()` redirects to the list pages, not back to the edit page, so this is a latent issue — it only bites if a future change sends the user back to the edit page after save (which is a reasonable UX and likely to happen in Phase 3+).

**Fix (future)**: Add `'wce-config-edit'` to the `$configPages` allowlist in `ConfigFormHandler::renderAdminNotice()`.

File: `site/web/app/plugins/wp-component-editor/includes/ConfigFormHandler.php` (line 98)

---

### Process Observations

#### Common Friction Points

1. **Git diff shows wrong changes when work is uncommitted** (evaluator iteration 1): The evaluator ran `git diff HEAD~1 HEAD` and saw only the Phase 1 review-fix commit, not the ce-2-1 generator changes. Required re-running `git diff HEAD` (no range) to see the correct uncommitted diff. This is the same friction point the Phase 1 review report already flagged as Prompt Improvement Recommendation #1; the fix has not been applied to `templates/evaluator/prompt.md` yet.

2. **`DISALLOW_FILE_EDIT` silently strips `edit_themes`** (evaluator iteration 1): Four WP-CLI calls required to diagnose why the admin user was "not allowed to access this page". The root cause — WordPress core removes `edit_themes` from `current_user_can` whenever `DISALLOW_FILE_EDIT` is defined and true — is non-obvious unless you've seen it before. The Phase 1 review did not catch this because Phase 1's browser coverage was limited to unit tests, and the production capability check path was first exercised by Phase 2's browser test.

3. **Create-page URL discovery** (evaluator iteration 2): The prompt said "navigate to the create new config page" without an explicit URL. The evaluator first tried `page=wce-config-new` and got a WP error page, then grepped `AdminPages.php` to discover the correct URL pattern. An explicit example URL in the browser-test scenarios would save a round trip.

#### Effective Patterns

1. **Direct screenshot evidence** — the five checkpoint screenshots at `tasks/ce-2-1/handoffs/screenshots/` are concrete, reviewable artefacts. The Phase 1 review had nothing equivalent. This is a strong pattern and should be preserved for any phase with browser validations.

2. **Iteration 2 turnaround was tight** — three evaluator findings, three targeted fixes, no scope creep, no new issues introduced. The generator correctly limited the changes to only what was flagged.

3. **Architecture diagram was updated in the same commit** — documentation-result-1 notes the diagram was updated with a parallel mount path node and a changelog entry. This is the kind of lightweight maintenance the Phase 1 review recommended (Recommendation 1 from `phase-1-review.md` section 3 isn't about diagrams specifically, but the discipline is the same — update adjacent artefacts in the same task, not as follow-up work).

#### Prompt Improvement Recommendations

1. **Browser test scenarios must include the save-round-trip, not just the render-and-mount.** The evaluator's five checkpoints verified everything up to (but not including) clicking Save. The H1 and H2 findings in this review would have been caught at checkpoint 06 if the scenario had been "click Save Config, verify success notice, verify file on disk was updated". This is exactly the gap that `acceptance-criteria` lesson describes. Add a sixth scenario to any mount-integration task that requires the save path to be exercised end-to-end.
   - Evidence: H1, H2 both bypass the unit-test layer and only manifest on real submission.
   - Template: `templates/evaluator/prompt.md` (browser test scenarios section) and/or the task-creation prompt for mount-integration tasks.

2. **Cross-cutting capability changes must be scoped to every consumer, not just the proximate caller.** The iteration-1 finding correctly identified `AdminPages` as needing `manage_options`, but the generator only fixed `AdminPages` because that's where the browser test failed. The same capability constraint applies to `ConfigFormHandler` (form submission) and anywhere else `edit_themes` is checked. A grep-and-replace pattern was appropriate but was not applied across the codebase.
   - Evidence: H1 above.
   - Template: `templates/generator/general.md` could add a "when fixing capability/auth/security constants, grep the whole plugin for other usages" instruction.

3. **Apply the Phase 1 Recommendation #2 now — PHP-specific evaluator variant.** The Phase 1 review already recommended a `templates/evaluator/php-evaluator.md` that strips TypeScript checks and pre-includes PHP/WordPress qualitative review dimensions. Phase 2 was a PHP-only task that still had to manually strip TypeScript checks in its manifest customisations. That's three PHP-only tasks in a row (ce-1-1, ce-1-2, ce-1-3 were all PHP; ce-2-1 is PHP) with the same customisation. The recommendation should now be actioned rather than re-observed.
   - Evidence: ce-2-1 manifest.yaml customisation #1: `"Evaluator includes php-test and browser validations; TypeScript checks (type-check, lint, build) stripped — PHP-only task"`.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**ce-2-1 (lessons: fix-all-errors)**

- **Prescribed**: `fix-all-errors` only.
- **Self-reported**: Generator-result-1 reported applying it by updating two pre-existing tests (`test_render_sections_page_shows_action_links`, `test_render_content_types_page_shows_action_links`) that asserted the old `action=edit` URL pattern, rather than leaving them broken. Generator-result-2 reported applying it again during iteration 2 by updating three test method names and one assertion to match the new attribute delimiter.
- **Code evidence**: Confirmed. The git diff shows both test updates. The Phase 2 full suite run returns 204/204 passing, so no broken tests were silently left behind.
- **Verdict**: Effective application. `fix-all-errors` was the right prescription.

### Missed lesson opportunity

The H2 finding (missing `wce_config_action` hidden field) is exactly the kind of issue `acceptance-criteria` is designed to catch. The task's acceptance criteria, implicitly, was "user can navigate to the edit page, fill in fields, and save the config back to the YAML file" — the full end-to-end round-trip. The tests and browser checkpoints verified the render-and-mount half but not the save half. `acceptance-criteria` was NOT prescribed on ce-2-1, which was a prescription gap. It should have been.

### Suggested Actions

- **Prescribe `acceptance-criteria` on future mount-integration tasks.** The lesson's one-liner is *"Task acceptance criteria must actually verify stated goals — otherwise tasks 'pass' while underlying problems remain unresolved"*, which is exactly what happened here. The task passed with green checkmarks but the save path is broken. Consider adding `acceptance-criteria` to the lessons list for ce-3-1, ce-4-1, and any other future task that involves form submission.
- **No weight increase for `acceptance-criteria` yet.** The lesson was not prescribed, so we can't count this as a failure of the lesson itself — it's a failure of prescription. Keep weight at 2.
- **`fix-all-errors` stays at weight 2.** Cleanly applied across both iterations of ce-2-1 (test updates + attribute delimiter fix). Still not at the "3 successful applications" threshold for an increase across this spec (applied once in ce-1-1 prophylactically, once in ce-1-2 reactively, once in ce-2-1 twice). Getting closer — one more clean application should trigger the bump.
- **No new lessons needed.** The H1 finding (cross-cutting capability change) is specific enough that it belongs in a generator prompt improvement, not a generalisable lesson. The H2 finding is captured by the existing `acceptance-criteria` lesson.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**ce-2-1 (Render edit/create page with React editor mount)**

- **Prompt effectiveness**: Mixed. The DOM contract instructions were precise enough that the generator reproduced `MetaBox::render()` correctly. The predecessor-awareness instructions worked (the generator did not overwrite Phase 1 additions to `wp-component-editor.php`). However, the prompt's browser-test scenarios stopped at "React mounts and hidden input syncs" and did not require exercising the save path, which is exactly where the two High findings live. The task-creation-result handoff explicitly lists three browser scenarios (page load with React mount, hidden input sync, create page rendering) — all three are render-time, none are submit-time. This prompt-design choice is the root cause of the H1/H2 gaps.
- **Prompt issues**:
  - The browser test scenario list was render-biased. "Does React mount?" is a reasonable first scenario but cannot be the only one for a feature whose purpose is to edit-and-save YAML.
  - The prompt did not instruct the generator to audit all consumers of the capability constant being changed. When iteration-1 feedback said "replace `edit_themes` with `manage_options`", the generator did a find/replace in `AdminPages.php` only and stopped. A broader instruction ("grep the entire plugin for `edit_themes` and decide whether each site should change") would have caught `ConfigFormHandler`.
  - The create-page URL in the browser test scenarios was given as prose ("navigate to the create new config page") rather than as a concrete URL. This cost the evaluator a round trip (see process reflection).
- **Template catalogue usage**: `templates/generator/general.md` was appropriate for a PHP rendering task. The manifest customisations (strip TS checks, tune evaluator to DOM contract + asset enqueuing + screen detection) were sensible. No structural deviation from the template itself.
- **Validations accuracy**:
  - `php-test`: correct and complete for the render-side unit-test layer. All 9 new tests passed.
  - `browser`: correct but insufficient — the scenarios did not include the save round-trip, so the mechanical "browser: passed" signal is misleading.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| ce-2-1 | `templates/base/standard-pipeline.yaml` | 5 (strip TS checks, tune evaluator qualitative review, predecessor awareness, browser scenario enumeration, no static context) | None structural — all customisations are prompt tuning |

### Pattern Observations

- **Customisation candidates**:
  - "Strip TypeScript checks from evaluator" has now been applied to all four implementation tasks in this spec so far (ce-1-1, ce-1-2, ce-1-3, ce-2-1). This is the same recommendation the Phase 1 review made (Recommendation 2 in `phase-1-review.md` Section 3). It should be actioned before Phase 3.
  - "Tune evaluator qualitative review for DOM contract + security + asset enqueuing" — this is a WordPress-specific set of concerns that could be factored into a `wordpress-admin-page` evaluator variant or a pre-filled section in the PHP evaluator template.

- **Context removal candidates**: None. Phase 2 used zero static context files and relied on embedded file:line references, which worked cleanly. Same pattern as Phase 1.

- **Optional step candidates**: None. Generator → Evaluator → Documentation all ran and all produced useful output.

- **Handoff format candidates**: The `task-creation-result.md` for ce-2-1 was informative for this review — the "Concerns and risks" section explicitly called out the two risks the task was worried about (screen detection robustness, `script_loader_tag` filter scope). Both of those concerns were addressed correctly in the implementation. But the handoff did NOT call out "does save work?" as a concern, and neither did the browser-test scenarios — so the render-biased framing propagated from task-creation → prompt → browser scenarios → evaluator → pass verdict. Consider adding a "does the feature's primary user-visible workflow complete end-to-end?" check to the task-creation-result "concerns" section.

### Specific Recommendations

**Recommendation 1** (priority: high)
- **Template**: `templates/evaluator/prompt.md` — browser scenarios section
- **Change**: Require any browser-test scenario list for a form-rendering task to include at least one scenario that submits the form and verifies the side effect (file written, DB row created, redirect destination correct). For this codebase specifically, add the phrase: *"If the feature renders a form, scenario N must include: fill the form → click submit → verify the expected success notice and assert the underlying side effect (e.g., file on disk contains the saved data)."*
- **Evidence**: ce-2-1 H1 and H2 — both bugs would have been caught at a "click Save and verify" checkpoint. The unit tests and render-time browser checkpoints did not exercise the save path.
- **Rationale**: This is the direct application of `acceptance-criteria` to the browser-test layer. Without it, form tasks can "pass" while the form is silently broken.

**Recommendation 2** (priority: medium)
- **Template**: `templates/generator/general.md` — add a "cross-cutting constants and capability changes" section
- **Change**: When a task is iterated on because of a capability/constant/auth change, the generator prompt should instruct: *"Before applying the fix, grep the entire plugin for other usages of the same constant or capability string. Decide case-by-case whether each site should also change. Do not assume the feedback applies only to the proximate file."*
- **Evidence**: ce-2-1 H1 — iteration 2 fixed six sites in `AdminPages.php` but missed one site in `ConfigFormHandler.php`, which the evaluator's browser test did not exercise because it never clicked Save.
- **Rationale**: Capability stripping, security constants, and env-aware flags are almost always cross-cutting by nature. A grep-first instruction turns this from "spotted because someone happened to look" into a deterministic step.

**Recommendation 3** (priority: medium — re-raising from Phase 1)
- **Template**: Create `templates/evaluator/php-evaluator.md` as a PHP variant
- **Change**: Same as Phase 1 Recommendation 2. Strip TypeScript checks by default, pre-include PHP/WordPress qualitative review dimensions (namespaces, hook patterns, sanitisation, nonce, capability, esc_attr/esc_url/esc_html usage).
- **Evidence**: ce-1-1, ce-1-2, ce-1-3, ce-2-1 — four consecutive PHP-only tasks with the same customisation.
- **Rationale**: Eliminates repeated customisation, reduces risk of forgetting a step when Phase 3 arrives.

**Recommendation 4** (priority: low)
- **Template**: Task-creation template / `task-creation-result.md` format
- **Change**: Add an explicit "end-to-end user workflow verification" question to the "Concerns and risks" checklist. Example wording: *"What is the primary end-to-end workflow a user will execute on this feature? Does the validation plan exercise that workflow from start to finish?"*
- **Evidence**: ce-2-1 task-creation-result.md listed screen detection and script_loader_tag scope as concerns but did not list "does save work?" as a concern, which propagated downstream.
- **Rationale**: Surfaces workflow-completeness gaps at task-creation time rather than at review time.

---

## Recommendation: REQUEST_CHANGES

Phase 2 is structurally sound and the React editor mount works correctly — the browser evidence is real. But the save path has two independent blockers (H1: `ConfigFormHandler` still gated on `edit_themes`, and H2: `wce_config_action` hidden field never emitted) that will both trigger the moment a user clicks "Save Config" in the environment where Phase 2 was certified. The current green checkmarks on unit tests and browser checkpoints conceal this because neither layer exercised the save path.

**Blocking issues to fix**:
1. **H1**: Change `ConfigFormHandler.php:29` from `current_user_can('edit_themes')` to `current_user_can('manage_options')`.
2. **H2**: Emit `<input type="hidden" name="wce_config_action" value="..."/>` in `renderEditorPage()` alongside the other hidden inputs.

**Also worth fixing in the same review-fix pass**:
3. **M1**: Remove the dead `renderCreatePage()` method and port its test over to `renderEditPage()` with `$_GET['action'] = 'create'`.
4. **M2**: Remove the double `urldecode()` call on `$_GET['path']` in `renderEditPage()`.

**After the fixes, re-run the browser validation with an added scenario**: load the create page, fill fields, click Save Config, verify the success notice appears, and verify the YAML file exists on disk at the expected path with the expected contents. This scenario should replace the render-only coverage and become the Phase 2 acceptance bar.

M3, M4, and L1–L4 are not blocking and can be deferred or rolled up into Phase 3.

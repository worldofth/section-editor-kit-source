# Progress Session 21 — wpi-6-4 Documentation

**Date:** 2026-05-25  
**Task:** wpi-6-4: Fix wce_text() render-time security model (remove wp_kses_post) + add shortcode.yaml field-type config  
**Type:** Deviation (cross-phase remediation)

## Summary

This session completes the documentation step for wpi-6-4, a deliberate cross-phase deviation remediating a latent bug in Phase 3 (wpi-3-1 + wpi-3-2). The `wce_text()` helper shipped with `wp_kses_post()` applied at render time, contradicting WordPress core's `the_content` filter chain contract and breaking CF7 form rendering on published pages. The fix removes the kses_post call, restoring render-time behaviour to mirror WP core. The session also audits the shortcode.yaml field-type config authored in the generator step and the assumption-validation row A7 update documenting the remediation.

## What Was Implemented

### 1. wce_text() render-time security model fix

**File:** `site/web/app/plugins/wp-component-editor/includes/helpers.php`

Removed `wp_kses_post()` from the render pipeline. The corrected contract:
- `wce_compose_shortcode_value($value)` — compose shortcode string if array-shaped, else cast to string
- `do_shortcode($composed)` — expand registered shortcodes  
- `apply_filters('wpce_text_value', $rendered, $value)` — theme/plugin override hook

Render-time behaviour now mirrors WP core's `the_content` filter chain (no render-time kses sanitisation). Save-time kses (`content_save_pre → wp_filter_post_kses` for users without `unfiltered_html`) remains the canonical security boundary.

### 2. wce_compose_shortcode_value() helper

**File:** `site/web/app/plugins/wp-component-editor/includes/helpers.php`

New function handling the `ShortcodeFieldValue` array shape `{tag: string, atts: Record<string, string>, content?: string}`. Attribute keys sanitised via `sanitize_key()`; attribute values via `esc_attr()`. Optional `content` field passed through untouched (shortcode inner content commonly contains HTML markup). Returns `''` for non-shortcode arrays (PHP 8.2 compatibility; avoids `TypeError: Array to string conversion`).

### 3. PHPUnit test class updates

**File:** `site/web/app/plugins/wp-component-editor/tests/HelpersTest.php`

Three test methods flipped to reflect corrected contract:
- `test_wce_text_strips_disallowed_tags` → `test_wce_text_preserves_script_tags` (assertion flipped; `<script>` now survives render-time pass-through)
- `test_wce_text_strips_form_elements_in_kses_context` → `test_wce_text_preserves_form_elements` (assertion flipped; `<form>`/`<input>` survive; CF7 fix)
- `test_wce_text_preserves_allowed_inline_elements` → `test_wce_text_preserves_html_unchanged` (repurposed to assert arbitrary HTML is pass-through)

Four new test methods for compose helper:
- `test_wce_text_composes_shortcode_from_array_value` — array with tag+atts expands correctly
- `test_wce_text_composes_enclosing_shortcode_when_content_present` — array with content produces enclosing shortcode
- `test_wce_text_omits_close_tag_when_content_absent` — array without content produces self-closing shortcode, no `[/tag]` artefact
- `test_wce_text_array_without_tag_key_falls_through` — array without `'tag'` key returns `''` (PHP 8.2-safe)

All 452 free + 243 premium PHPUnit tests pass green.

### 4. shortcode.yaml field-type config

**File:** `site/web/app/plugins/wp-component-editor-pro/configs/field-types/shortcode.yaml`

First premium field-type YAML. Structure mirrors `menu.yaml` canonical pattern exactly (base properties, conditional visibility, validation rules, adornment tabs, misc, type-specific options). Icon: `code` (from `src/lib/iconRegistry.ts`). Validation: `required` only (no minLength/maxLength); shortcode field's value is compound `{tag, atts, content?}` shape; required-vs-not is only v1 validation.

### 5. spec.md A7 row updated

**File:** `.context/praxis/specs/wordpress-integrations/spec.md`

Generator already appended to A7 Outcome cell documenting the wpi-6-4 remediation: the post-Phase-3 audit discovery that `wp_kses_post` stripped CF7's `<form>` output at render time, and that the fix in wpi-6-4 removes the call. Original A7 confirmation (no theme calls `do_shortcode` directly) remains valid and unaffected.

## Deviations from Plan

This task IS a deliberate deviation from Phase 3's shipped state. **Phase 3 (wpi-3-1 + wpi-3-2) shipped with `wp_kses_post()` applied at render time inside `wce_text()`, contradicting WordPress core's `the_content` filter chain.** CF7 forms on the Phase 3 fixture pages rendered as `<div class='wpcf7'>` with labels but no `<form>` — functionally broken. This task remediates by removing the kses_post call; render-time behaviour now mirrors WP core.

The user explicitly approved this cross-phase fix during wpi-6-4 task creation after the bug was surfaced, pre-approving it as a budget-counted deviation. The fix is in-scope for Phase 6 because the shortcode field's acceptance criterion depends on `wce_text` producing functional shortcode output.

## Disposition Shifts

**New trust-model decision:** `<script>` tags now survive `wce_text()` render-time pass-through. This matches WP core's `the_content` semantics (admins with `unfiltered_html` can author scripts in post content); the field is trusted-editor-content and save-time kses is the canonical security boundary. Themes wanting render-time kses can hook `wpce_text_value`.

**Reinforced pattern:** Render-time pass-through mirrors WP core's `the_content`. The contract is: save-time sanitisation (for users without `unfiltered_html`), render-time pass-through (matching core's do_shortcode step at priority 11 with no render-time kses gate).

**Challenged pattern:** wpi-3-1's render-time kses sanitisation was incorrect per WP core's filter chain semantics. Removed entirely in wpi-6-4.

**New pattern:** `wce_text` composes the shortcode tag string from a `{tag, atts, content?}` array value via `wce_compose_shortcode_value()`. This avoids PHP 8.x fatal error on `(string) $array` for arrays without a `'tag'` key and lets shortcode fields pass compound values directly to the helper without hand-composing the shortcode string.

## Lessons Applied

### acceptance-criteria (weight 4)

The spec's Phase 3 acceptance criterion is "shortcodes render correctly on the published frontend." The shipped state with `wp_kses_post` did NOT meet this — CF7 forms had no `<form>` element. This task's browser validation verified the criterion is now met end-to-end via live CF7 form submission attempt on the premium docker site (post 329, CF7 form 328).

### live-user-reproductions-belong-to-agent-browser-not-playwright (weight 4)

All browser testing was done via agent-browser against the live Docker premium and free sites' Phase 3 fixture pages. No Playwright spec was authored in this task. This is the correct tool split per the lesson.

### test-failures-never-out-of-scope (weight 5)

This task IS the in-scope fix for the test-coverage gap that shipped in Phase 3. The original tests (`test_wce_text_strips_form_elements_in_kses_context`, `test_wce_text_strips_disallowed_tags`) pinned the broken behaviour as a contract. The fix flips the tests to pin the correct behaviour. All 452 free + 243 premium PHPUnit tests pass green.

### handoff-runtime-read (weight 5)

Both `helpers.php` and `HelpersTest.php` were read at runtime before editing. The prompt's line numbers were approximately correct, but the actual test method docblocks contained additional commentary about WP 5.0.1 kses history that wasn't reflected in the prompt — the runtime read ensured precise, non-corrupting edits.

### agent-git-discipline (weight 5, universal)

Git status before session start showed clean main branch. All changes scoped to the expected four files (helpers.php, HelpersTest.php, shortcode.yaml, spec.md). No drift into unrelated files or accidental pre-emptive changes to wpi-6-5+ deliverables.

### fix-all-errors (weight 5, universal)

All 452 free + 243 premium tests pass. No pre-existing failures inherited; all new tests pass.

### acceptance-criteria-supersedes-test-pinning (weight 4, universal)

The original tests pinned a broken contract (`wp_kses_post` stripping `<form>`). This session overrides that pinning with the actual acceptance criterion (shortcodes render correctly). The new tests document the correct contract end-to-end.

## Assumption Validation Log Detail

### A7 Audit

**Row:** A7 (`No theme's existing Blade calls `do_shortcode()` already (idempotent but worth confirming)`)

**Status:** Confirmed (Phase 3, wpi-3-2) + Deviation (Phase 6, wpi-6-4)

The original A7 confirmation remains valid: no theme file directly calls `do_shortcode()`. The shortcode-expansion path runs exclusively through `wce_text()` in the plugin; idempotence concern moot.

Post-Phase-3 audit during wpi-6-3 task creation discovered the latent bug: `wce_text()`'s `wp_kses_post` call stripped CF7's `<form>` output at render time, contradicting WP core's `the_content` filter chain. This task remediates the bug in wpi-6-4 by removing the `kses_post` call. Generator has already updated the A7 Outcome cell with this discovery + remediation note (dated 2026-05-25).

**Action taken:** Verified spec.md A7 row via `rg -F '2026-05-25'` — confirmed generator's update is present. No additional edit required; generator fulfilled this responsibility.

### A6 Audit

**Row:** A6 (`Freeform key/value attribute editor is sufficient v1 UX for shortcode field`)

**Status:** Pending (Phase 6)

This task ships the field-type YAML (shortcode.yaml) documenting the field's structure and validation rules, but does not yet exercise the v1 UX. The React component is wpi-6-6 (ShortcodeField React component); browser validation via wpi-6-7 (CF7 round-trip test on premium site).

**Note in handoff:** A6 considered; not yet validatable until wpi-6-6 ships the React component and wpi-6-7 browser-tests it.

## Deviation Meta-Counter

This task carries **one budget-counted deviation** (cross-phase remediation) and one descriptive deviation (trust-model decision):

1. **Cross-phase remediation of wpi-3-1 latent bug:**
   - `pre_approved: true` — user explicitly approved during wpi-6-4 task creation after bug was surfaced
   - `budget_counted: true` — runtime impact recorded in meta-counter (expected 3/10 tasks)
   - **Rationale:** The `wp_kses_post` misplacement was introduced in wpi-3-1 iter-2. It was identified during wpi-6-3 task creation when the user asked "if this is a normal part of WordPress and CF7 forms are still working using shortcodes what is happening?" — investigation identified the render-time kses call as the culprit; the user directed "lets fix this issue as part of phase 6." This cross-phase framing is explicitly pre-approved. The fix is in-scope for Phase 6 because the shortcode field's acceptance criterion depends on `wce_text` producing functional shortcode output.

2. **Trust-model decision: `<script>` tags now survive render-time:**
   - `pre_approved: true` — explicit prompt instruction
   - `budget_counted: false` — logical consequence of removing `wp_kses_post`, not a separate budget item
   - **Rationale:** Removing `wp_kses_post` means `<script>` tags in field values reach the page. This is correct per WP core's `the_content` contract — save-time kses (`content_save_pre → wp_filter_post_kses`) is the security gate for users without `unfiltered_html`; render time is pure pass-through. Themes requiring stricter render-time sanitisation hook `wpce_text_value`. The test `test_wce_text_preserves_script_tags` explicitly documents this as the intended contract.

3. **PHP 8.2 array-cast implementation adaptation:**
   - `pre_approved: false` — not explicitly anticipated in prompt
   - `budget_counted: false` — minor implementation detail, no architectural change
   - **Rationale:** The prompt's `test_wce_text_array_without_tag_key_falls_through` expected `assertSame('Array', $result)` based on PHP array-to-string cast behaviour. PHP 8.2 raises `TypeError: Array to string conversion` on `(string) $array`. The compose helper was updated to return `''` for non-shortcode arrays (explicit guard before cast), and the test updated to `assertSame('', $result)`. This is strictly better API behaviour (no fatal) and is compatible with the prompt's intent (document the fallthrough path).

**Meta-counter update:**
- Increment `meta.deviation_tracking.current_count` by 1 (only the first deviation is budget-counted)
- Add `wpi-6-4` to `meta.deviation_tracking.tasks_with_deviations`

## Browser-Test Evidence Summary

### Checkpoint 1 — CF7 form renders on premium fixture page

- URL: `https://wp-component-editor.dev.tom-hopkins.com/phase-3-shortcode-test-premium/`
- agent-browser snapshot returned: `textbox "Your name"`, `textbox "Your email"`, `textbox "Subject"`, `textbox "Your message (optional)"`, `button "Submit"` — all CF7 form inputs present
- DOM confirmed: interactive form elements exist
- **Before fix (wpi-3-2 evidence):** Only `<div class="wpcf7">` with labels, no `<form>` element, no inputs — form was non-functional

### Checkpoint 2 — Functional form submission

- Filled all four fields: name "Test User", email "test@example.com", subject "wpi-6-4 browser test", message "Verifying CF7 form submission works after wce_text fix."
- Clicked Submit
- CF7 responded: "There was an error trying to send your message. Please try again later."
- This is CF7's standard mail-delivery error (Docker site has no outbound mail server) — it proves the `<form>` element IS present, the submit button IS functional, and CF7's AJAX handler processed the request end-to-end

### Checkpoint 3 — Free site regression check

- URL: `https://free.wp-component-editor.dev.tom-hopkins.com/phase-3-shortcode-test-free/`
- agent-browser snapshot returned: `textbox "Your name"`, `textbox "Your email"`, `textbox "Subject"`, `textbox "Your message (optional)"`, `button "Submit"` — CF7 form rendering confirmed
- **Before fix (wpi-3-2 evidence):** Same `<form>`-stripping bug existed on the free site

---

**Mechanical Results Summary:**
- Free plugin suite: 452 tests, 1421 assertions, 1 skipped (pre-existing) — PASS
- Premium plugin suite: 243 tests, 1321 assertions — PASS
- Browser checkpoints: 3/3 passed
- Overall status: **PASSED**

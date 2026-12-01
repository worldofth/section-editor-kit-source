# Human Decision: Phase 2 Review

Decision timestamp: 2026-04-09T10:32:56Z
Decided by: human (user `tomh`)

## Section 1: Code Findings — APPROVE with fixes

Fix the following findings in the review-fix step:

- **H1**: Change `site/web/app/plugins/wp-component-editor/includes/ConfigFormHandler.php:29` from `current_user_can('edit_themes')` to `current_user_can('manage_options')`. Verify `ConfigFormHandlerTest.php` still passes; update any test method names that reference `edit_themes` to `manage_options` for consistency.
- **H2**: In `AdminPages.php` `renderEditorPage()`, emit a hidden input `<input type="hidden" name="wce_config_action" value="...">` where the value is `create` in create mode and `update` in edit mode. Extend `test_render_edit_page_contains_form_with_nonce_and_hidden_inputs` (and the create-mode equivalent) to assert this field exists with the correct value.
- **M1 (option a)**: Remove the dead `renderCreatePage()` method from `AdminPages.php`. Rewrite `test_render_create_page_produces_empty_hidden_input` to drive `renderEditPage()` with `$_GET['action'] = 'create'` instead. Ensure coverage of the create-mode rendering path is preserved.
- **M2**: Remove the inner `urldecode()` in `AdminPages.php:184`. The line should read `$path = isset($_GET['path']) ? sanitize_text_field(wp_unslash($_GET['path'])) : '';` so it matches the POST-side convention in `ConfigFormHandler.php:48`.
- **M3**: Change the submenu page title in `AdminPages.php` `registerMenu()` from the generic `'Edit Config'` to something more specific — suggested `'Edit Configuration File'` or similar. Cosmetic, no behavioural impact.
- **M4**: Add a `// TODO(ce-3-1): replace with real section meta-config loader` comment above the hardcoded test config array in `renderEditorPage()` so the Phase 3 anchor is explicit.
- **L2**: Replace the brittle literal `assertStringContainsString('value="{}"', $output)` assertion in `test_render_create_page_produces_empty_hidden_input` with a structural regex match such as `assertMatchesRegularExpression('/name="wce_config_data"[^>]*value="\{\}"/', $output)`.
- **L3**: Move the `add_filter('script_loader_tag', ...)` registration out of the `admin_enqueue_scripts` callback in `wp-component-editor.php` so it's registered once at plugin bootstrap. Internally gate on screen detection. Ensure the ESM `type="module"` injection + `?ver=` strip still applies to both post and config editor screens.
- **L4**: Add `'wce-config-edit'` to the `$configPages` allowlist in `ConfigFormHandler::renderAdminNotice()` (line ~98) so admin notices render on the new edit/create page.

**Not approved for fix in this pass**: L1 (no-op, documented for audit trail only).

## Section 2: Lesson Recommendations — APPROVE

- **Prescribe `acceptance-criteria` on future mount-integration tasks** (ce-3-1, ce-4-1, any future task involving form submission). Update their entries in `.claude/specs/config-editor/tasks/index.yaml` to include `acceptance-criteria` in the `lessons` array.
- **No weight changes**: `acceptance-criteria` stays at 2, `fix-all-errors` stays at 2.
- **No new lessons added**.

## Section 3: Template Catalogue Recommendations — APPROVE

- **Recommendation 1 (high)**: Update `.claude/templates/evaluator/prompt.md` browser scenarios section. Require that any form-rendering task's browser scenario list include at least one scenario that fills the form, clicks submit, and asserts the underlying side effect (file written, DB row created, redirect destination correct). Specific wording suggestion in the review report.
- **Recommendation 2 (medium)**: Update `.claude/templates/generator/general.md` to add a "cross-cutting capability/constant changes" instruction: when a task is iterated on because of a capability, auth, or security-constant change, the generator must grep the entire plugin for other usages of the same constant/capability string and decide case-by-case whether each site should also change.
- **Recommendation 3 (medium, re-raised from Phase 1)**: Create `.claude/templates/evaluator/php-evaluator.md` as a PHP variant of the standard evaluator prompt. Strip TypeScript checks (type-check, lint, build) by default. Pre-include PHP/WordPress qualitative review dimensions (namespaces, hook patterns, sanitisation, nonce, capability, `esc_attr`/`esc_url`/`esc_html` usage).

**Not approved for fix in this pass**: Recommendation 4 (task-creation template update) — deferred.

## Next step

Proceed to `review-fix` step with this approval. The review-fix agent must:
1. Apply all code fixes listed in Section 1.
2. Re-run PHP tests and (if possible) the browser save-round-trip scenario (load create page → fill fields → click Save → assert success notice + YAML file on disk).
3. Update `tasks/index.yaml` to add `acceptance-criteria` to the `lessons` array of ce-3-1 and ce-4-1.
4. Apply the three template catalogue updates.
5. Write `review-fix-result-1.md` documenting everything changed.

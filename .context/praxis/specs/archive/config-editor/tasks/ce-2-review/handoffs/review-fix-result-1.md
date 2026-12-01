# Review-Fix Result: Phase 2 (ce-2-review)

Timestamp: 2026-04-09T11:55:00Z
Executed by: review-fix agent (main conversation, sequential)

## Summary

Applied all approved fixes from the human decision handoff: 2 High findings, 4 Medium findings, 3 Low findings (L1 remained not approved; L2, L3, L4 applied), the `acceptance-criteria` lesson prescription on ce-3-1 and ce-4-1, and all three approved template catalogue recommendations (Rec 1, 2, 3). Re-ran PHP tests (205/205 passing, 540 assertions) and exercised the browser save round-trip end-to-end against the dev site — capability check passed, `wce_config_action=update` was read correctly, the file on disk was mutated, and the success notice rendered on the list page.

## Section 1: Code Fixes Applied

### H1 — ConfigFormHandler capability → manage_options

File: `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/includes/ConfigFormHandler.php`

- Line 29: changed `current_user_can('edit_themes')` to `current_user_can('manage_options')`.
- Verified with ripgrep that no other site in the plugin still references `edit_themes` (0 matches).
- `ConfigFormHandlerTest.php` required no method-name updates — the existing `test_handleSubmission_rejects_unprivileged_user` is generically named and the subscriber role fails both `edit_themes` and `manage_options`, so the test still passes with no change.

### H2 — Emit wce_config_action hidden input in renderEditorPage()

File: `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/includes/AdminPages.php`

- Added `<input type="hidden" name="wce_config_action" value="create|update">` alongside the other hidden inputs inside `renderEditorPage()` (around line 230).
- Value is `create` when `$isCreate` is true, otherwise `update`.

Test changes in `tests/AdminPagesTest.php`:

- Extended `test_render_edit_page_contains_form_with_nonce_and_hidden_inputs` with an `assertMatchesRegularExpression('/name="wce_config_action"[^>]*value="create"/', $output)` assertion (create mode, since this test drives `action=create`).
- Added a new test `test_render_edit_page_emits_wce_config_action_update_in_edit_mode` that drives `renderEditPage()` with `$_GET['path'] = 'hero.yaml'` (no `action` param) and asserts the hidden input is emitted with `value="update"`. This is the first test in the suite that exercises the edit-mode branch of `$isCreate` explicitly.

### M1 (option a) — Delete renderCreatePage() and rewrite its test

File: `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/includes/AdminPages.php`

- Deleted the `public function renderCreatePage()` method (lines 192-201 in the original file). The create flow is fully handled by `renderEditPage()` inspecting `$_GET['action']`, and no menu registration pointed at `renderCreatePage()`, so removing it has no runtime effect.

Test changes in `tests/AdminPagesTest.php`:

- Rewrote `test_render_create_page_produces_empty_hidden_input` to drive `renderEditPage()` with `$_GET['type'] = 'section'; $_GET['action'] = 'create';` instead of calling the deleted method. Preserves the coverage of the create-mode rendering path exactly (same output is asserted).
- Also fixed the block comment `// renderEditPage / renderCreatePage` → `// renderEditPage (create and edit modes)` for accuracy.

### M2 — Remove inner urldecode() on $_GET['path']

File: `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/includes/AdminPages.php`

- Line 184 (formerly): `$path = isset($_GET['path']) ? sanitize_text_field(urldecode(wp_unslash($_GET['path']))) : '';`
- Now reads: `$path = isset($_GET['path']) ? sanitize_text_field(wp_unslash($_GET['path'])) : '';`
- Matches the POST-side convention in `ConfigFormHandler.php:48`.

### M3 — Submenu page title → "Edit Configuration File"

File: `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/includes/AdminPages.php`

- Changed both the page title and menu title arguments of the hidden `add_submenu_page()` call from `'Edit Config'` to `'Edit Configuration File'` (lines 47-48 in the original file).

### M4 — TODO(ce-3-1) anchor comment

File: `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/includes/AdminPages.php`

- Added `// TODO(ce-3-1): replace with real section meta-config loader` above the hardcoded `$testConfig` array in `renderEditorPage()` so the Phase 3 anchor is explicit.

### L2 — Structural regex assertion

File: `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/tests/AdminPagesTest.php`

- Replaced `$this->assertStringContainsString('value="{}"', $output)` with `$this->assertMatchesRegularExpression('/name="wce_config_data"[^>]*value="\{\}"/', $output)` inside `test_render_create_page_produces_empty_hidden_input`. The regex anchors the match to the `wce_config_data` hidden input specifically, so it is robust to future `esc_attr()` quoting changes.

### L3 — Move script_loader_tag filter to plugin bootstrap

File: `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/wp-component-editor.php`

- The `add_filter('script_loader_tag', ...)` block was moved out of the `admin_enqueue_scripts` closure and registered once at plugin bootstrap (top-level, after the `admin_enqueue_scripts` callback).
- The filter internally gates on `$handle !== 'wce-editor-script'`, so it only affects our script regardless of which screen triggered the enqueue. The `?ver=` strip and `type="module"` injection are preserved exactly.
- A comment block explains why the filter is registered at bootstrap rather than per-screen (closure stacking prevention).

### L4 — Add 'wce-config-edit' to admin_notices allowlist

File: `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/includes/ConfigFormHandler.php`

- Line 98 (formerly): `$configPages = ['wce-config', 'wce-config-content-types'];`
- Now reads: `$configPages = ['wce-config', 'wce-config-content-types', 'wce-config-edit'];`
- Ensures admin notices from `ConfigFormHandler::renderAdminNotice()` render on the new edit/create page if a future change routes a redirect back to it.

### L1 — Not approved for fix

Explicitly excluded per the human decision handoff. No change made.

## Section 2: Lesson Prescription Updates

File: `/data/projects/wp-component-editor/.claude/specs/config-editor/tasks/index.yaml`

- **ce-3-1** (Author section meta-config YAML): lessons array changed from `[premature-abstraction, config-enablement]` to `[premature-abstraction, config-enablement, acceptance-criteria]`.
- **ce-4-1** (Author content-type meta-config with dynamic section population): lessons array changed from `[]` to `[acceptance-criteria]`.
- **ce-1-1, ce-1-2, ce-1-3, ce-2-1** (already passed): **not changed**, per the instructions.
- **ce-5-1**: was already `[acceptance-criteria]`, left as-is.

An IDE diagnostic warning fired on the YAML schema during the edit (`Property tasks is not allowed`, etc.) — this is a spurious validator applying the wrong schema to the file. The file structure is the canonical project format used by every passed task in this spec and was not altered beyond the scoped `lessons` array changes.

## Section 3: Template Catalogue Updates

### Recommendation 1 (high) — Evaluator browser scenarios require save round-trip

File: `/data/projects/wp-component-editor/.claude/templates/evaluator/prompt.md`

Added a new "Form-Rendering Tasks: Save Round-Trip Is Mandatory" subsection inside Phase 2 (Browser Testing). The subsection mandates a five-step scenario sequence for any form-rendering task (navigate → fill → submit → verify notice → assert side effect), calls out that render-and-mount checkpoints are necessary but insufficient, and instructs the evaluator to flag missing save-round-trip scenarios as a qualitative finding in Phase 3.

### Recommendation 2 (medium) — Generator cross-cutting capability/constant instruction

File: `/data/projects/wp-component-editor/.claude/templates/generator/general.md`

Added a new "Cross-cutting capability, auth, and security-constant changes" instruction in the "How to Work" section, directly after the retry-attempts instruction. It prescribes a three-step discipline when a task is iterated because of a capability/auth/constant change: (1) grep the entire plugin for every other usage, (2) decide case-by-case per hit, (3) apply all site changes in the same commit. It also explains why (capability stripping is inherently cross-cutting, unit tests often miss non-proximate consumers).

### Recommendation 3 (medium) — PHP-specific evaluator template

File: `/data/projects/wp-component-editor/.claude/templates/evaluator/php-evaluator.md` (new)

Created a new file that is a PHP variant of the standard evaluator prompt. Key differences:

- TypeScript mechanical checks (type-check, lint, build) are explicitly stripped with a note that they should only run if listed in the task's validations array.
- Phase 1 "Mechanical Checks" lists `php-test` as the primary check.
- Phase 3 "Qualitative Code Review" has a pre-filled PHP/WordPress review dimensions section covering: namespaces & autoloading, hook wiring & registration order, input sanitisation, output escaping, nonces, capability checks (including an explicit warning that `edit_themes` is unsafe under `DISALLOW_FILE_EDIT`), database access, file I/O, error handling & redirects, and test coverage.
- Browser phase includes the same "Save Round-Trip Is Mandatory" subsection as Recommendation 1 so PHP-only tasks that render forms get the same discipline.
- Adds a "Git Diff Discipline" subsection instructing the evaluator to use `git diff` (no range) and `git status` instead of `git diff HEAD~1 HEAD` — this addresses the recurring friction point from Phase 1 and Phase 2.

### Recommendation 4 — Not approved

Explicitly excluded per the human decision handoff. No change made.

## Section 4: Validation

### PHP tests

Ran `make test` (canonical `php-test` command from `.claude/config/commands.json`).

Result: **205 tests, 540 assertions — OK.**

(Phase 2 baseline was 204/538; the delta of +1 test and +2 assertions corresponds to the new `test_render_edit_page_emits_wce_config_action_update_in_edit_mode` test plus the extended assertion in `test_render_edit_page_contains_form_with_nonce_and_hidden_inputs`.)

### Browser save round-trip

Executed against the live dev site at `https://wp-component-editor.dev.tom-hopkins.com`. Backed up `site/web/app/themes/sage/resources/views/blocks/cta.yaml` to `/tmp/cta-backup.yaml` before the test so the mutation could be reverted.

Steps:
1. Logged in as `admin` via `agent-browser` using the `wp-login-flow` from `config/commands.json`.
2. Navigated to `admin.php?page=wce-config-edit&type=section&path=cta.yaml`.
3. Verified the React editor mounted and the Label/Handle textboxes were pre-populated with `"Call to Action"` and `"cta"` from the existing file.
4. Filled Label with `"Call to Action REVIEW-FIX-TEST"` and Handle with `"cta-review-fix"`.
5. Clicked the **Save Config** button.
6. Verified the post-save URL was `admin.php?page=wce-config&notice=saved` — confirming both (a) the capability check passed (H1 fix works), (b) the `wce_config_action=update` branch was taken (H2 fix works), and (c) the redirect landed on the list page with the success notice query.
7. Read `cta.yaml` from disk — contents were mutated to `label: 'Call to Action REVIEW-FIX-TEST'` and `handle: cta-review-fix`, proving the file write occurred.
8. Restored the original file from the backup and verified the restore.
9. Closed the browser session.

As expected and documented in M4, the save clobbered the non-exposed fields in cta.yaml (templatePath, category, icon, the full `fields` array). This is the known Phase 2 limitation — the hardcoded `$testConfig` only exposes Label + Handle, and the React editor serialises only those two fields back into `wce_config_data`. Phase 3 (ce-3-1) will replace the hardcoded test config with the real meta-config, at which point the editor will preserve the full schema. The TODO anchor added in M4 marks this location.

Screenshots (all in `.claude/specs/config-editor/tasks/ce-2-review/handoffs/screenshots/`):
- `checkpoint-01-create-page-loaded.png` — blank create page with Label/Handle fields mounted
- `checkpoint-02-edit-form-filled.png` — edit page with cta.yaml loaded and test values typed in
- `checkpoint-03-save-success-notice.png` — post-save list page showing the "saved" redirect landed

### Side-effect verification

The save round-trip test verified the underlying file mutation on disk before restoring the backup. This is exactly the kind of end-to-end acceptance criterion that the new "Save Round-Trip Is Mandatory" evaluator clause now requires for future form-rendering tasks.

## Files Touched

Production source:
- `site/web/app/plugins/wp-component-editor/includes/AdminPages.php` — H2, M1, M2, M3, M4
- `site/web/app/plugins/wp-component-editor/includes/ConfigFormHandler.php` — H1, L4
- `site/web/app/plugins/wp-component-editor/wp-component-editor.php` — L3

Tests:
- `site/web/app/plugins/wp-component-editor/tests/AdminPagesTest.php` — H2 assertion extensions, new test, L2 regex, M1 test rewrite, comment update

Spec bookkeeping:
- `.claude/specs/config-editor/tasks/index.yaml` — acceptance-criteria prescription on ce-3-1 and ce-4-1

Template catalogue:
- `.claude/templates/evaluator/prompt.md` — Recommendation 1 (save round-trip)
- `.claude/templates/generator/general.md` — Recommendation 2 (cross-cutting capability discipline)
- `.claude/templates/evaluator/php-evaluator.md` — Recommendation 3 (new PHP variant)

Handoffs:
- `.claude/specs/config-editor/tasks/ce-2-review/handoffs/review-fix-result-1.md` — this file
- `.claude/specs/config-editor/tasks/ce-2-review/handoffs/screenshots/checkpoint-01-create-page-loaded.png`
- `.claude/specs/config-editor/tasks/ce-2-review/handoffs/screenshots/checkpoint-02-edit-form-filled.png`
- `.claude/specs/config-editor/tasks/ce-2-review/handoffs/screenshots/checkpoint-03-save-success-notice.png`

## Notes for the Orchestrator

- All fixes landed in a single atomic set of edits against the main repo (no worktree — this is a sequential review-fix step, not a parallel batch).
- Ready for commit. The orchestrator should `git add -A` and commit with a message in the style of the Phase 1 review-fix commit (`6f1463b [ce-1-review]: fix - Phase 1 review fixes (10 findings)`). Suggested commit title: `[ce-2-review]: fix - Phase 2 review fixes (9 findings + 3 template updates)`.
- The review report file at `.claude/specs/config-editor/reviews/phase-2-review.md` was written during the earlier review step and is currently untracked — per the Post-Review Checklist in CLAUDE MEMORY, it should be committed as part of this same commit (or a follow-up commit).
- No deviations from the approved scope. L1 and Recommendation 4 were honoured as not-approved and are unchanged.

# Session 006: Phase 2 Review (ce-2-review)

**Task**: ce-2-review — Phase 2 review
**Phase**: 2
**Type**: review
**Status**: passed
**Date**: 2026-04-09

## Summary

Phase 2 review of ce-2-1 (Render edit/create page with React editor mount). Opus-powered reviewer produced verdict `REQUEST_CHANGES` with 2 High, 4 Medium, 4 Low findings plus template catalogue recommendations. Human decision approved fixes H1, H2, M1 (option a), M2, M3, M4, L2, L3, L4, all three template recommendations, and the lesson prescription update.

## Review findings (all approved fixes applied)

### High — save path blockers that rendered-only browser tests missed

- **H1**: `ConfigFormHandler.php:29` still used `current_user_can('edit_themes')`, which is stripped by `DISALLOW_FILE_EDIT=true` in this dev environment. Changed to `manage_options`. Verified via ripgrep that no other `edit_themes` references remain in the plugin.
- **H2**: `renderEditorPage()` never emitted `<input name="wce_config_action">`. `ConfigFormHandler` defaults missing field to `'update'`, so every create-page submission fell into the update branch and called `writeFile('', ...)` → `InvalidArgumentException`. Added the hidden input emitting `create|update` based on mode. Extended the existing test and added a new edit-mode assertion test.

### Medium

- **M1 (option a)**: Deleted dead `renderCreatePage()` method (no menu registration pointed at it). Rewrote the create-mode test to drive `renderEditPage()` with `$_GET['action'] = 'create'` instead.
- **M2**: Removed the inner `urldecode()` on `$_GET['path']` in `AdminPages.php:184`. PHP already decodes `$_GET`, so the inner call was double-decoding literal `%`-sequences. Now matches the POST-side pattern in `ConfigFormHandler.php:48`.
- **M3**: Changed hidden submenu title from `'Edit Config'` to `'Edit Configuration File'` for clarity in `<title>` tag.
- **M4**: Added `// TODO(ce-3-1): replace with real section meta-config loader` anchor comment above the hardcoded test config array.

### Low

- **L2**: Replaced brittle literal `value="{}"` assertion with a structural regex match.
- **L3**: Moved the `script_loader_tag` filter out of the `admin_enqueue_scripts` callback to plugin bootstrap in `wp-component-editor.php`. Filter now gates internally on `$handle === 'wce-editor-script'`. Preserves ESM `type="module"` injection and `?ver=` strip for both post and config editor screens.
- **L4**: Added `'wce-config-edit'` to the `$configPages` allowlist in `ConfigFormHandler::renderAdminNotice()` so admin notices render on the new edit/create page.

**Not applied**: L1 (no-op, audit trail only — per human decision).

## Lesson prescription

Added `acceptance-criteria` to the `lessons` array of `ce-3-1` and `ce-4-1` in `tasks/index.yaml`. Rationale: H2 was exactly the kind of "tasks pass while underlying problems remain unresolved" failure that `acceptance-criteria` is designed to catch, but it was not prescribed on ce-2-1 (prescription gap, not lesson failure). Passed tasks were not touched.

## Template catalogue updates

- **Rec 1**: Updated `.claude/templates/evaluator/prompt.md` to require a "Save Round-Trip Is Mandatory" scenario for any form-rendering task: navigate → fill → submit → verify notice → assert side effect (file on disk, DB row, etc).
- **Rec 2**: Updated `.claude/templates/generator/general.md` with a "cross-cutting capability, auth, and security-constant changes" instruction. When iterating on a capability/constant fix, grep the entire plugin for other usages before applying.
- **Rec 3**: Created `.claude/templates/evaluator/php-evaluator.md` as a PHP variant. Strips TypeScript checks (type-check, lint, build). Pre-fills PHP/WordPress qualitative review dimensions (namespaces, hook wiring, sanitisation, nonces, capability checks with explicit `edit_themes`/`DISALLOW_FILE_EDIT` warning, escaping, DB access, file I/O, redirects).

**Not applied**: Rec 4 (task-creation template update) — deferred per human decision.

## Validation

- **PHP tests**: 205 tests, 540 assertions — all passing. Delta from baseline (204/538) matches the new edit-mode assertion test and the extended hidden-input assertion.
- **Browser save round-trip**: Executed end-to-end on the live dev site. Backed up `cta.yaml`, logged in, navigated to `wce-config-edit`, confirmed existing data loaded, mutated Label + Handle fields, clicked Save Config. Post-save URL was `admin.php?page=wce-config&notice=saved` (confirms H1 capability passed and H2 `action=update` branch fired). Read `cta.yaml` from disk — contents matched the mutation. Restored backup. Three screenshots saved under `tasks/ce-2-review/handoffs/screenshots/`.

## Files modified

- `site/web/app/plugins/wp-component-editor/includes/AdminPages.php`
- `site/web/app/plugins/wp-component-editor/includes/ConfigFormHandler.php`
- `site/web/app/plugins/wp-component-editor/wp-component-editor.php`
- `site/web/app/plugins/wp-component-editor/tests/AdminPagesTest.php`
- `.claude/specs/config-editor/tasks/index.yaml` (lessons prescription for ce-3-1, ce-4-1)
- `.claude/templates/evaluator/prompt.md` (Rec 1)
- `.claude/templates/generator/general.md` (Rec 2)
- `.claude/templates/evaluator/php-evaluator.md` (new, Rec 3)
- `.claude/specs/config-editor/reviews/phase-2-review.md` (review report)

## Lessons applied

None prescribed on this review task directly — it is a review task whose job is to apply lessons to downstream tasks.

## Notes

- This was the first use of the updated human-decision pipeline step. The flow worked cleanly: reviewer wrote findings → orchestrator surfaced them inline (no AskUserQuestion) → user approved per finding → review-fix agent applied exactly the approved set.
- The browser save round-trip executed during review-fix validation is now the acceptance bar for Phase 2. Rec 1 codifies this for future form-rendering tasks.

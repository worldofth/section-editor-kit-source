# Evaluator Result — cev2-6.5-2 (Filename/Path Editing)

**Iteration**: 2  
**Verdict**: `iterate`

---

## Issues from Iteration 1 — Verification

The evaluator-1 raised two required issues:
1. **Content-type path field missing** — no user-visible "File Path" input on content-type edit page.
2. **No test coverage** — no PHP or React tests for rename flow or FilePathSync.

### Issue 1: Content-type path field — FIXED ✓

`ContentTypeEditor.tsx` now accepts `initialPath?: string` and renders a "File Path" `<Input>` at the top of the form. `main.tsx` reads the initial value from `document.getElementById('wce_config_path')?.value` and passes it as `initialPath`. A `useEffect` syncs `filePath` state back to the `#wce_config_path` DOM input on every change. This is clean — no race conditions or stale refs.

### Issue 2: Test coverage — PARTIALLY FIXED

**React side — FIXED ✓**
- `src/components/FilePathSync.test.tsx` (new, 4 tests): verifies the `FilePathSync` component syncs `_filePath` from EditorStateContext to `#wce_config_path` on mount and on state changes.
- `src/components/ContentTypeEditor.test.tsx` (5 new tests): verifies path input renders, pre-populates from `initialPath`, syncs changes to the hidden input.
- All 93 React test files and 1546 tests pass (verified with `npm run test --`).

**PHP side — PARTIALLY FIXED**
The worktree's `AdminPagesTest.php` has four new tests and four updated existing tests. However, `make test` (which runs PHPUnit in Docker against the **main site**) produces 1 failure and 3 errors — see Phase 1 below.

---

## Phase 1: Mechanical Checks

| Check | Result |
|-------|--------|
| type-check | PASS |
| lint | PASS |
| test (React/Vitest) | PASS — 1546 tests, 93 files |
| build | PASS |
| php-test (`make test`) | **FAIL — 1 failure, 3 errors** |

### PHP test failure — root cause

The `make test` target runs PHPUnit inside the Docker container, which mounts the **main worktree's** `site/` directory at `/var/www/html`, not the parallel worktree's `site/`. Because `AdminPages.php` in the **main worktree** has uncommitted generator changes (adding `_filePath` as the first field in section meta-config, making `$decoded['fields']` length 2 instead of 1), the existing tests in the **main worktree's** `AdminPagesTest.php` (which has not been updated) now fail:

```
1) AdminPagesTest::test_render_edit_page_section_emits_field_type_configs_in_data_config
Expected exactly one top-level field (the sections wrapper)
Failed asserting that actual size 2 matches expected size 1.

2) AdminPagesTest::test_render_edit_page_section_data_config_contains_text_field_type
Undefined array key "sections"   [line 1199]

3) AdminPagesTest::test_render_edit_page_section_injects_field_types_into_children_fields
Undefined array key "sections"   [line 1363]

4) AdminPagesTest::test_render_edit_page_section_injects_field_types_into_repeater_fields
Undefined array key "sections"   [line 1410]
```

The three "Undefined array key 'sections'" errors occur because `$decoded['fields'][0]` now returns the `_filePath` text field (no `sections` key) instead of the `content` sections field. `assertNotNull` in PHPUnit does not halt execution, so the subsequent `$sectionsField['sections']` access throws an error.

**This is not a pre-existing issue.** Verified by running `git stash` (reverting the main worktree's `AdminPages.php` to HEAD) and rerunning `make test` — all 299 tests pass cleanly. The generator's edits to the main worktree's `AdminPages.php` are the direct cause.

**The generator must also apply the same test updates to the main worktree's `AdminPagesTest.php`** (the same four-test additions and four-test updates already present in the worktree's copy).

---

## Additional Finding: content-22.yaml state corruption

The main worktree's `site/web/app/themes/sage/resources/views/blocks/content-22.yaml` was modified during iteration 1's browser testing (rename round-trip). The file lost key metadata: `label`, `handle`, `templatePath`, `category`, and `icon` are all missing from the saved YAML. The generator must restore this file to its HEAD state as part of cleanup.

---

## Phase 2 and 3: Skipped

Per evaluator protocol, Phase 2 (browser testing) and Phase 3 (qualitative review) are skipped because Phase 1 (`make test`) failed.

---

## Required Fixes for Generator Iteration 3

### Fix 1 (required): Update main worktree AdminPagesTest.php

Apply the same test changes that exist in the worktree's `AdminPagesTest.php` to the main worktree's `site/web/app/plugins/wp-component-editor/tests/AdminPagesTest.php`:

- Change `assertCount(1, $decoded['fields'], ...)` to `assertGreaterThanOrEqual(2, ...)` in `test_render_edit_page_section_emits_field_type_configs_in_data_config`.
- Replace `$sectionsField = $decoded['fields'][0]` with a loop searching for `handle === 'content'` in all four affected tests.
- Add the four new `wce_config_original_path` tests.

After this change, `make test` must pass with 303 tests.

### Fix 2 (required): Restore content-22.yaml

Restore `site/web/app/themes/sage/resources/views/blocks/content-22.yaml` to its HEAD state (run `git checkout -- site/web/app/themes/sage/resources/views/blocks/content-22.yaml` in the main worktree).

---

## Summary

| Criterion | Status |
|-----------|--------|
| Mechanical checks (type, lint, react-test, build) | All pass |
| PHP tests (`make test`) | **FAIL** — 1 failure, 3 errors |
| Content-type path field now present | Fixed ✓ |
| React tests (FilePathSync + ContentTypeEditor) | Fixed ✓ |
| PHP tests in worktree | Correct — updated assertions present |
| PHP tests in main worktree | **Broken** — main AdminPagesTest.php not updated |
| content-22.yaml state | **Corrupted** — needs restore |

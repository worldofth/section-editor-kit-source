# Evaluator Result — cev2-6.5-2 (Filename/Path Editing)

**Iteration**: 1  
**Verdict**: `iterate`

---

## Phase 1: Mechanical Checks

| Check | Result |
|-------|--------|
| type-check | PASS |
| lint | PASS |
| test | PASS (1537 tests, 92 test files) |
| build | PASS |
| php-test | PASS (299 tests, 1105 assertions) |

All mechanical checks passed. PHP test run produced transient `wptests_posts`
database-error noise in one run but passed cleanly in a second run — infrastructure
flakiness, not a code defect.

---

## Phase 2: Browser Testing

Tests run against worktree code temporarily deployed to main `site/` directory
(Docker does not serve parallel worktrees directly).

### Scenario 1: Path field renders on section edit ✓

Navigated to `wce-config-edit&type=section&path=content-22.yaml`.  
A "File Path" text input rendered with value `content-22.yaml` and a description
"Path relative to the sections directory (e.g. content-22.yaml)".  
Screenshot: `screenshots/checkpoint-01-path-field.png`

### Scenario 2: Section file rename round-trip ✓

Changed path to `content-22-renamed.yaml`, clicked Save.  
- Success notice: "Config saved successfully."
- Disk: `content-22-renamed.yaml` created, `content-22.yaml` gone.
- YAML content: no `_filePath` in the output (correctly stripped).
- Renamed back to `content-22.yaml` successfully.
- `wce_config_path` updated in real-time as path was typed (FilePathSync working).  
Screenshot: `screenshots/checkpoint-02-rename-success.png`

### Scenario 3: Path field on content-type edit — PARTIAL FAIL

Navigated to `wce-config-edit&type=content-type&path=main.yaml`.  
Hidden inputs `wce_config_path` and `wce_config_original_path` are present with
correct values and correct `id` attributes. However, **no user-facing "File Path"
text input appears** in the editor UI for content-types.  
The PHP code deliberately skips `_filePath` injection and meta-config field for
`type === 'content-type'`. This deviates from the spec's scenario 3 requirement
("Verify the path field appears").  
Screenshot: `screenshots/checkpoint-03-content-type-path.png`

### Scenario 4: Original path hidden input ✓

Both `wce_config_original_path` and `wce_config_path` hidden inputs verified:
- `wce_config_path` has `id="wce_config_path"` — confirmed via `getElementById`.
- `wce_config_original_path` present with correct initial value.

---

## Phase 3: Qualitative Code Review

### PHP: `wce_config_original_path` escaping ✓
`esc_attr($path)` applied — correct.

### PHP: `wce_config_path` has `id` attribute ✓
`id="wce_config_path"` added so React's `document.getElementById('wce_config_path')`
can target it.

### React: `FilePathSync` — no race conditions ✓
`useEffect` with `[filePathStr]` dependency. DOM write happens synchronously after
React render. No stale refs (DOM element identified by stable `id`, not a ref).

### ConfigTransformer: `_filePath` excluded from YAML output ✓
`editorToConfig` only copies an explicit whitelist of keys. `_filePath` is not on
the list. Confirmed on disk: saved YAML contains no `_filePath` key.

### Security: path traversal ✓
`ConfigFileManager::validatePath()` rejects absolute paths and `..` segments
explicitly before resolving to an absolute path under the scope directory.

### Tests: rename flow NOT tested ✗
No PHP test covers:
- `_filePath` injection in `AdminPages::renderEditorPage()`.
- The `wce_config_original_path` → rename flow in `ConfigFormHandler`.

No React/Vitest test covers:
- `FilePathSync` syncing `values['_filePath']` to `#wce_config_path`.
- The initial value of `_filePath` flowing into the text field.

---

## Issues for Generator Iteration

### Issue 1 (required): No test coverage for rename flow and FilePathSync

The spec requires "Tests: rename flow tested end-to-end." Neither PHP nor React
tests exist for these new code paths.

**PHP test needed** (in `ConfigFormHandlerTest.php` or a new test file):
- Submit a POST with `wce_config_original_path=content-22.yaml` and
  `wce_config_path=content-22-renamed.yaml` — verify `renameFile` is called.
- Submit a POST where original and path are equal — verify `renameFile` is NOT
  called (no spurious rename).

**React test needed** (in `App.test.tsx` or a dedicated `FilePathSync.test.tsx`):
- Render `FilePathSync` with a `wce_config_path` hidden input in the DOM.
- Provide initial values with `_filePath: 'content-22.yaml'`.
- Verify the hidden input's `.value` is updated to `'content-22.yaml'`.
- Change `_filePath` via state update — verify the hidden input reflects the change.

### Issue 2 (required): Content-type edit shows no visible path field

Scenario 3 of the spec asks to "Verify the path field appears" on the content-type
edit page. The current implementation deliberately omits the `_filePath` meta-config
field and injection for `type === 'content-type'`. The hidden inputs are present but
no user-facing text field renders.

The generator must either:
- (a) Also add a `_filePath` field to the content-type meta config and inject
  `_filePath` into editor state for content-types, OR
- (b) Explicitly justify in a deviation note why content-types don't need a
  user-facing path field, and propose updating the spec scenario.

Given that the `wce_config_original_path` hidden input is already wired for
content-types (the rename flow would work server-side), option (a) appears simpler:
add the same `_filePath` field definition to the content-type meta config branch
and inject `$editorData['_filePath'] = $path` unconditionally (remove the
`$type !== 'content-type'` guard).

---

## Summary

| Criterion | Status |
|-----------|--------|
| Mechanical checks | All pass |
| Section path field renders | Pass |
| Rename round-trip | Pass |
| Content-type path field | Fail — no visible field |
| Hidden inputs present | Pass |
| PHP escaping | Pass |
| React sync (no race) | Pass |
| YAML excludes `_filePath` | Pass |
| Security | Pass |
| Tests | Fail — no coverage |

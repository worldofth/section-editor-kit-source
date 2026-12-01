# Phase 7 Review: .wce.yml Onboarding Flow

**Reviewer**: claude-opus-4-6  
**Date**: 2026-04-15  
**Scope**: Phase 7 (single task: `cev2-7-1` — Interactive .wce.yml creation form)  
**Commits reviewed**: `3e18fca..7ae69bd` (plus handoff commit `deae44f`)  
**Type**: First review (no prior review found)

---

## Validation Results

| Command | Result |
|---------|--------|
| `make test` | PASS (314 tests, 1090 assertions) |
| `npm run type-check` | PASS |
| `npm run lint` | PASS |
| `npm run test` | PASS (92 files, 1540 tests) |
| `npm run build` | PASS (built in 2.06s) |

---

## Code Findings

### H1: .wce.yml renamed to .wce.yml.bak and committed

**Severity**: High  
**File**: `site/web/app/themes/sage/.wce.yml` (renamed to `.wce.yml.bak`)

The Phase 7 commit (`7ae69bd`) renames `site/web/app/themes/sage/.wce.yml` to `site/web/app/themes/sage/.wce.yml.bak`. This was done for browser testing (to trigger the empty-state form) but was never restored. The development environment is now in a broken state: the plugin sees no `.wce.yml` and renders the onboarding form instead of the config editor.

**Required fix**: Rename `.wce.yml.bak` back to `.wce.yml` to restore the working development environment. The browser test backup/restore pattern should use runtime rename (via `agent-browser` or a test fixture), not a committed file rename.

### M1: Redundant null byte check in validateDirectoryPath

**Severity**: Medium  
**File**: `AdminPages.php`, lines 535-537

The null byte check (`str_contains($path, "\0")`) is redundant because the control character regex on lines 539-541 already catches `\x00`. Both produce the same error message. The redundant check is harmless but adds dead code.

```php
// Line 535-537: This is fully covered by lines 539-541
if (str_contains($path, "\0")) {
    return $fieldLabel . ' contains invalid characters.';
}
```

**Suggested fix**: Remove the separate null byte check since the regex subsumes it. Alternatively, keep it as defence-in-depth documentation with a comment explaining the overlap.

### M2: Tilde path validation only checks exact match

**Severity**: Medium  
**File**: `AdminPages.php`, line 531

The validation rejects `$path === '~'` but does not reject `~/something` which would expand to the user's home directory on systems that resolve tilde. In practice, `sanitize_text_field()` does not strip `~` and the path is appended to `get_template_directory()`, so the actual risk is low (it would create a literal `~` directory inside the theme). However, the intent was clearly to block home directory references, and `~/foo` would slip through the validation while appearing suspicious.

**Suggested fix**: Extend to also reject paths starting with `~/`.

### L1: Form does not check if .wce.yml already exists

**Severity**: Low  
**File**: `AdminPages.php`, line 488

The `handleCreateConfig()` method writes `.wce.yml` without first checking if one already exists. Since the form is only shown when `isConfigured()` returns `false`, this is not reachable through the normal UI flow. However, a direct `POST` to `admin-post.php?action=wce_create_config` would overwrite an existing `.wce.yml`.

The risk is mitigated by nonce verification + capability check, so only authenticated admins can trigger this. Still, an explicit `file_exists()` guard before writing would be a straightforward safety net.

**Suggested fix**: Add `if (file_exists($configPath)) { /* redirect with error */ }` before the `file_put_contents` call.

---

## Security Checklist

| Dimension | Status | Notes |
|-----------|--------|-------|
| Nonce verification | PASS | Unique action `wce_create_config_nonce`, separate from `wce_config_nonce` |
| Capability check | PASS | Uses `manage_options` (not `edit_themes`) |
| Input sanitization | PASS | `wp_unslash()` + `sanitize_text_field()` on both path inputs |
| Path traversal protection | PASS | Rejects `..` segments, absolute paths, control characters |
| Output escaping | PASS | `esc_html()`, `esc_attr()`, `esc_url()` at all echo boundaries; hardcoded defaults wrapped with `esc_attr()` |
| Redirect safety | PASS | `wp_safe_redirect()` + `$this->terminate()` (extracts `exit` for testability) |
| YAML serialization | PASS | Uses `Symfony\Component\Yaml\Yaml::dump()`, not string concatenation |
| File write error handling | PASS | `file_put_contents` return checked, error suppressed with `@` for clean test assertions |
| Directory creation | PASS | `mkdir($path, 0755, true)` — recursive, correct permissions |
| Theme path resolution | PASS | Uses `get_template_directory()`, not hardcoded |

---

## Test Coverage Assessment

The test suite adds 9 new test methods covering:

| Scenario | Covered |
|----------|---------|
| Success path (file write + directory creation + redirect) | Yes |
| Missing nonce | Yes |
| Invalid nonce | Yes |
| Unprivileged user | Yes |
| Absolute path rejection | Yes |
| Path traversal (`..`) rejection | Yes |
| Empty path rejection | Yes |
| File write failure (unwritable directory) | Yes |
| Form HTML structure verification | Yes |

Two pre-existing tests were correctly updated to assert on the new form structure rather than the old static notice.

**Test quality**: Tests use temp directories with `uniqid()`, `template_directory` filter override, and `try/finally` cleanup. The `removeDir` helper handles recursive cleanup. The `TestableAdminPages` subclass overrides `terminate()` to prevent `exit`. All well-structured.

**Missing coverage**: No test for `~/` prefix paths or `.wce.yml` overwrite scenario. These align with findings M2 and L1 respectively.

---

## Task Design Assessment

### Prompt effectiveness
The generator prompt was well-structured. The security checklist ordering (nonce -> capability -> sanitize -> validate -> act -> redirect) produced correctly ordered code on the first try. The explicit call-out of `Yaml::dump()` prevented the string-concatenation anti-pattern.

### Prompt issues
The output escaping of hardcoded default values was missed in iteration 1 and caught by the evaluator. This is a minor prompt gap -- the security checklist could have explicitly mentioned "default attribute values" as an escaping target.

### Template catalogue usage
`generator/general.md` was appropriate. This is a PHP form handler task, not a React component. The `evaluator/php-evaluator.md` variant was a good match -- it includes WordPress-specific security dimensions out of the box.

### Validations accuracy
`[php-test, browser]` were correct and sufficient. TypeScript checks were correctly excluded since no TS files were touched.

---

## Process Observations

### From generator reflection
- Read-before-write discipline worked well; `ConfigFormHandler` pattern was replicated cleanly
- `@file_put_contents()` suppression was the right call for testable error paths
- Pre-existing test updates aligned with `refactors-replace` lesson

### From evaluator reflection
- Clean runs throughout; no tool friction beyond a minor `ls` vs `Glob` preference
- Iteration 1 caught the output escaping issue; iteration 2 confirmed the fix
- Browser test skip in iteration 2 was well-reasoned (single-line attribute change)

### From documentation reflection
- All operations succeeded first-try; no path confusion or edit failures

### Friction points
None significant. This was a clean execution of a well-specified single-task phase.

---

## Template Catalogue Recommendations

### R1: Add hardcoded attribute escaping to PHP security checklist

**Template**: `templates/evaluator/php-evaluator.md`  
**Change**: In the output escaping dimension, add explicit mention of hardcoded default `value=""` attributes as targets for `esc_attr()` wrapping  
**Evidence**: Iteration 1 missed this; evaluator caught it but a prompt-level reminder would catch it at generation time  
**Priority**: Low (evaluator caught it anyway, but shifting left is always better)

---

## Lesson Alignment Verification

Task `cev2-7-1` has no prescribed lessons in the task index (empty `lessons` array in `tasks/index.yaml`). However, the progress session reports four lessons applied: `refactors-replace`, `fix-all-errors`, `premature-abstraction`, `acceptance-criteria`. These are correctly applied in the implementation:

- **refactors-replace**: Pre-existing tests updated to assert on new form, not the old notice
- **fix-all-errors**: Evaluator finding fixed immediately in iteration 2
- **premature-abstraction**: `validateDirectoryPath` kept as private method, not extracted to utility
- **acceptance-criteria**: All specified test scenarios covered

Note: The task index shows `lessons: [refactors-replace, fix-all-errors, premature-abstraction, acceptance-criteria]` -- these were populated post-execution. No violations of established lessons detected.

---

## Recommendation

**REQUEST_CHANGES**

### Required before approval

1. **H1**: Restore `site/web/app/themes/sage/.wce.yml.bak` back to `site/web/app/themes/sage/.wce.yml`. The development environment must not be left in a broken state by a committed file rename that was meant for browser testing.

### Recommended (non-blocking)

2. **M2**: Extend tilde validation to reject `~/` prefix paths
3. **L1**: Add `file_exists()` guard before writing `.wce.yml`
4. **M1**: Remove redundant null byte check (cosmetic, can be deferred)

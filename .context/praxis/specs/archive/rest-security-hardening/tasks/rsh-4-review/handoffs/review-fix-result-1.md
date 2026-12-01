---
step: review-fix
task: rsh-4-review
timestamp: 2026-09-25T00:00:00Z
---

# Review Fix Result — rsh-4-review (Phase 4: File-path hardening)

## Scope executed

Honoured the human-decision handoff exactly:

- **Decision 1 (code): REQUEST_CHANGES — L1 ONLY.** Added an explicit null-byte
  (`\0`) rejection to `ConfigFileManager::validatePath()` for parity with the
  sibling validator `SectionRenderer::containsDangerousToken()`. Pinned with a
  test.
- **Decision 2 (lessons): Approved — no edits.** No lesson-index changes made.
- **Decision 3 (templates): Approved — no edits.** No template-catalogue changes
  made. No template file added/renamed/removed, so `composition-diagram.md` was
  not touched.

No other finding was touched (there were no Critical/High/Medium findings).

## Change 1 — null-byte rejection (code)

`site/web/app/plugins/section-editor-kit/includes/ConfigFileManager.php`,
`validatePath()` (around line 314). Added as the **first** statement in the
method, before the extension whitelist / pathinfo / realpath processing so a
`\0` can never reach the filesystem boundary:

```php
if (str_contains($path, "\0")) {
    throw new \InvalidArgumentException('Null bytes are not allowed in paths: ' . $path);
}
```

Mirrors `SectionRenderer::containsDangerousToken()`, which already rejects `\0`
via `str_contains($path, "\0")`. Defense-in-depth: upstream `sanitize_text_field`
strips control octets, but the two sibling path-validators are now consistent —
which was the whole point of the L1 finding.

## Change 2 — pinning test (test)

`site/web/app/plugins/section-editor-kit/tests/ConfigFileManagerTest.php`, new
`test_validatePath_rejects_null_byte()` in the path-traversal-rejection section.
Uses a `.yaml` path (`"hero\0.yaml"`) so the valid extension does NOT short-
circuit and the null-byte check is what must fire; asserts on the specific
message (`'Null bytes'`) to pin that the new check — not the extension or
traversal check — is responsible for the rejection.

## Validation

- **`make test` — both suites GREEN.**
  - Free suite: `Tests: 662, Assertions: 3288, Skipped: 1` (was 661 pre-fix; +1
    is the new null-byte test; the 1 skip is the pre-existing symlink-env skip).
  - Premium suite: `OK (313 tests, 1647 assertions)`.
- **New test discovered by name via `--testdox`** (not merely an aggregate OK).
  Ran `--testdox --filter validatePath tests/ConfigFileManagerTest.php`:
  `✔ ValidatePath rejects null byte` appears alongside the pre-existing
  traversal/absolute/symlink assertions — `OK (8 tests, 8 assertions)`.
- Type-check / lint / build: N/A (A5 — server-only PHP, no TS, no build surface;
  no bundle rebuild, no agent-browser cycle — Phase 6 owns the end-to-end role
  matrix).

## Scope hygiene

Exactly 2 files changed, both free-plugin:
- `includes/ConfigFileManager.php` (1 guard clause)
- `tests/ConfigFileManagerTest.php` (1 test)

Zero `.ts`/`.tsx` edits (A5 preserved). Zero pro-plugin edits. No
`permission_callback` touched. No `spec.md` / AVL edits (A6 already Confirmed by
the implementation task). The classic-render path (`resolveTemplateFile` /
`includeClassicTemplate` / `callView`) was not touched.

## Re-review recommendation

**Re-review: not required (optional, low priority).** The change is a single
defense-in-depth guard clause plus its pinning test, entirely within
`ConfigFileManager::validatePath()`; it does not touch the render gate, the
classic branch, or any Sage path, and both suites are green with the new test
discovered by name. The one open L3 coordination note (Phase 5-owned
`sek_migrations_sweep_chunk_size` filter docs pointer) remains `(open)` for the
Phase 5 review sweep — not a Phase 4 concern.

Phase 4 is ready to be marked passed and advanced to Phase 5 (`rsh-5-1`).

---
session_number: 11
timestamp: 2026-09-25T00:00:00Z
task_id: rsh-4-review
task_title: Phase 4 review — file-path hardening
status: passed
type: review-fix
---

# Session 011: Phase 4 Review & Documentation

## Summary

Phase 4 review passed with REQUEST_CHANGES remediation applied. The review recommended APPROVE with one deferrable Low finding (L1 — null-byte consistency in `ConfigFileManager::validatePath()`). The human elected to fix the L1 finding immediately rather than defer to Phase 6, and the review-fix step applied the remedy: an explicit null-byte check added to `ConfigFileManager::validatePath()` with a pinning test. Both PHPUnit suites passed green (free 662/3288, premium 313/1647). Phase 4 is now complete and the spec is ready to proceed to Phase 5.

## Review Findings

**Critical / High / Medium**: None.

**Low (L1)**: `ConfigFileManager::validatePath()` lacked an explicit null-byte (`\0`) rejection whereas its sibling validator `SectionRenderer::containsDangerousToken()` already rejected it. Not currently reachable upstream (sanitize_text_field strips control octets; discovery-sourced paths only surface real files; realpath confinement backstops), but the defense-in-depth consistency asymmetry was worth closing immediately per the human's decision. **Fixed in review-fix.**

**Deferred / Skipped**: None. No Critical / High / Medium findings existed; L1 was the only issue flagged.

## Human Decisions

**Code Findings**: REQUEST_CHANGES, scope = L1 only. The human approved the null-byte consistency fix for immediate application rather than deferring to Phase 6's full-surface sweep.

**Lessons**: Approved with no changes. The review recommended no new lessons, no weight adjustments, and no deprecations/merges.

**Template Catalogue**: Approved with no changes. The review recommended no template updates.

## Remediation Applied

The review-fix step applied exactly one change in response to the L1 finding:

### Code Fix (L1): Null-byte Rejection Parity

File: `site/web/app/plugins/section-editor-kit/includes/ConfigFileManager.php`

Added an explicit null-byte check as the **first statement** in `ConfigFileManager::validatePath()` (around line 314), before extension whitelist and realpath processing. The guard clause mirrors the sibling check in `SectionRenderer::containsDangerousToken()`:

```php
if (str_contains($path, "\0")) {
    throw new \InvalidArgumentException('Null bytes are not allowed in paths: ' . $path);
}
```

This ensures `\0` cannot reach the filesystem boundary and makes both path-validators consistent in their defense-in-depth surface.

### Test (L1): Null-byte Pinning

File: `site/web/app/plugins/section-editor-kit/tests/ConfigFileManagerTest.php`

Added `test_validatePath_rejects_null_byte()` to the path-traversal-rejection test section. The test uses a valid-extension `.yaml` path (`"hero\0.yaml"`) so the whitelist does NOT short-circuit, ensuring the new null-byte check is what causes rejection. Assertion pins the specific error message (`'Null bytes'`) to verify the correct guard fires.

Discovered by name in `--testdox` output alongside the pre-existing traversal/absolute/symlink assertions.

## Deferrals

None. All findings were either fixed or pre-existing non-issues.

## Follow-on Tasks

**L3 Coordination Note (open, pre-existing)**: Session-008 (rsh-3-review documentation) flagged a forward pointer in the session notes concerning `sek_migrations_sweep_chunk_size` filter documentation home. The target surface belongs to Phase 5 (rsh-5-1, folder not yet created), and the `(open)` token was left in place for the Phase 5 review sweep per the standard coordination-note carry-forward pattern. Not a Phase 4 finding.

## Lessons Applied

The review-fix step did not apply any new lessons beyond those already attributed to rsh-4-1. No lesson-index edits were made.

## Validation

Both PHPUnit suites passed green after the remedy:

- **Free suite**: Tests: 662, Assertions: 3288, Skipped: 1. (Pre-fix: 661 tests; the +1 is the new null-byte test; the 1 skip is the pre-existing symlink-env skip.)
- **Premium suite**: OK (313 tests, 1647 assertions).

Type-check / lint / build: N/A (Phase 4 is PHP-only; no TypeScript touched; no bundle rebuild required per A5 constraint).

The new test was discovered by name via `--testdox --filter validatePath` (appeared as `✔ ValidatePath rejects null byte` alongside pre-existing assertions).

## Assumption Validation Log Audit

**Phase 4 owns A6** (Blade `view()` traversal exposure real vs pure defense-in-depth).

The rsh-4-1 implementation task's documentation step already confirmed A6. The AVL row in `spec.md` shows:

```
| A6 | ... | Confirmed | Phase 4 (rsh-4-1) | ... | The Blade view() traversal exposure was actually reachable via the fragments preview endpoint and is now closed; the fix is real, not purely theoretical. Both PreviewController::renderFragments() and SectionRenderService::renderSectionInstance() share the hardened isAllowedPath() gate. |
```

No re-flip needed in this review documentation step — A6 closure was correctly recorded by rsh-4-1's documentation and is confirmed to remain accurate after the review-fix's L1 remedy (which touched only `ConfigFileManager::validatePath()`, not the `view()` path or `SectionRenderer::isAllowedPath()`).

## Diagrams

The task's `diagrams` array is empty. Phase 4 is path-safety hardening (behavioural), not an architectural reshape. The review-fix touched only a defense-in-depth guard clause in `ConfigFileManager` and its test; no render paths or config-write paths were affected. No diagram updates needed.

## Process Notes

- Read the review report (`.context/praxis/specs/rest-security-hardening/reviews/phase-4-review.md`), human-decision handoff, and review-fix handoff sequentially to gather the complete verdict, decision scope, and remediation scope.
- Confirmed A6 was already Confirmed by rsh-4-1's documentation step, so no additional AVL audit action was needed.
- Updated tasks/index.yaml to mark rsh-4-review as `status: passed`, retain `current_phase: 4` (Phase 4 now complete), and set `next_task: rsh-5-1` (first Phase 5 task with dependencies satisfied).
- Updated progress/index.yaml to increment `total_sessions` to 11, `last_session` to 11, and append the session entry with `type: review-fix` (remediation ran).

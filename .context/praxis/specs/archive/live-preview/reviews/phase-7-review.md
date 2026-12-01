# Code Review: live-preview - Phase 7: Integration Testing and Polish

## Summary

Phase 7 is the final phase of the live-preview spec, covering end-to-end browser testing, edge case hardening, performance profiling, and cleanup. Four tasks (lp-7-1 through lp-7-4) completed this phase. Two bugs were discovered and fixed during e2e testing (navigation prevention and template path resolution), three edge cases were addressed (postId=0, visible error fragments, missing template placeholder in Blade), performance was instrumented and then cleaned up, and profiling confirmed sub-100ms server-side render times.

The net diff is compact at +329/-24 lines across 10 non-documentation files. The profiling instrumentation from lp-7-3 was correctly removed in lp-7-4, so the final codebase carries no debugging artifacts. This is a clean, well-structured final phase that leaves the live-preview feature complete and production-ready.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `src/preview/preview.ts` | +10 (click handler for nav prevention) | PASS |
| `src/preview/preview.test.ts` | +68 (4 new nav prevention tests) | PASS |
| `src/components/PreviewPanel.tsx` | +2/-2 (postId=0 guard fix) | PASS |
| `src/components/PreviewPanel.test.tsx` | +6 (postId=0 test) | PASS |
| `site/.../PreviewController.php` | +6/-6 (visible error fragments) | PASS |
| `site/.../PreviewControllerTest.php` | +6/-3 (updated error assertions) | PASS |
| `site/.../wce-sections.blade.php` | +4 (missing template else branch) | PASS |
| `site/.../blocks/hero.yaml` | +1/-1 (templatePath fix) | PASS |
| `site/.../blocks/cta.yaml` | +1/-1 (templatePath fix) | PASS |
| `.claude/specs/live-preview/spec.md` | +3/-3 (assumption validation updates) | PASS |

## Issues by Severity

### Critical

No critical issues found.

### High

No high-severity issues found.

### Medium

**M1: Exception messages exposed in error fragments.** The catch block in `PreviewController::renderFragments()` at line 226 outputs `htmlspecialchars($e->getMessage())` directly into the error fragment HTML. While XSS is prevented by the `htmlspecialchars` call, the raw exception message could leak internal implementation details (file paths, class names, database table names) to the preview iframe. This is mitigated by the fact that the preview endpoint requires both authentication and a valid nonce, so only logged-in editors with `edit_post` capability can trigger it. The risk is low but worth noting as a defense-in-depth concern. A sanitized message like "Template render failed" would be more conservative.

**M2: The `!postId` guard treats negative numbers as valid.** In `PreviewPanel.tsx`, the guard `if (!postId)` catches `undefined`, `null`, `0`, and `NaN` but would allow negative numbers through (e.g., `postId={-1}` would pass the truthy check). WordPress post IDs are always positive integers, so this is unlikely in practice, but the previous `postId === undefined` check was similarly incomplete in a different way. This is a cosmetic concern since the server-side handler already casts to `(int)` and validates the post exists.

### Low

**L1: Click handler type assertion.** In `preview.ts` line 193, `(event.target as Element).closest('a')` uses a type assertion. The `event.target` of a `MouseEvent` is typed as `EventTarget | null`, and while `Element` is correct for DOM click events, a defensive null check (`if (!event.target) return`) before the cast would be marginally safer. In practice, click events in a browser always have an `Element` target, so this is a style preference.

**L2: Test cleanup doesn't remove appended DOM elements.** The four new navigation prevention tests in `preview.test.ts` append anchor and button elements to `document.body` but rely on the `beforeEach` hook's `document.body.innerHTML = ''` to clean them up rather than explicitly removing them. This works correctly since the `beforeEach` runs before each test, but explicit cleanup within each test would be slightly more self-documenting. This is a minor style point since the existing test suite follows the same pattern throughout.

**L3: Blade template error div lacks styling.** The `wce-preview-error` class used in the Blade template's else branch (`wce-sections.blade.php` line 11) and in the PHP controller's error fragments doesn't appear to have any CSS rules defined. The error will render as unstyled plain text. This is acceptable for a developer-facing diagnostic, but a minimal inline style (red text, border) would make errors more immediately visible during development.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | Clean, no errors |
| Lint | PASS | Clean, no warnings |
| Tests | PASS | 1278/1278 passing (85 test files) |
| Build | PASS | Both entry points present; preview chunk 2.64 kB |
| PHP tests | PASS | 146 tests, 380 assertions |

## What's Good

The click handler implementation in `preview.ts` is well-designed. Using `closest('a')` with capture-phase registration is the correct approach for reliable navigation prevention, handling nested elements inside anchors and firing before other handlers that might call `stopPropagation`. The defense-in-depth approach of keeping `onbeforeunload` alongside the click handler covers both user-initiated and programmatic navigation.

The `postId=0` edge case fix in `PreviewPanel.tsx` is a clean, minimal change. The `!postId` idiom correctly handles the WordPress-specific semantics where valid post IDs are always positive integers, and the corresponding unit test is focused and clear.

The error fragment visibility improvement is a pragmatic deviation from the original plan. Rather than adding a redundant `View::exists()` check before the existing try/catch, the implementation improved the user-facing output format. The `data-section-id` attribute is correctly preserved on error fragments, ensuring the DOM replacement mechanism continues to work for subsequent updates.

The profiling add-then-remove cycle across lp-7-3 and lp-7-4 was executed cleanly. The instrumentation served its purpose (confirming ~31ms full-page and ~26ms fragment server-side rendering) and was fully removed without leaving any `console.log`, `performance.now()`, or `microtime` artifacts. The codebase sweep confirming no stray console output outside dev-gated paths was thorough.

Test coverage for the new navigation prevention behavior is thorough: direct anchor clicks, nested element clicks, non-anchor passthrough, and cleanup verification. The tests follow the established patterns in the rest of the test file.

The assumption validation log updates in `spec.md` are a good practice, confirming that A4 (fragment consistency), A6 (topology protocol), and A7 (reorder pattern) were validated with evidence from testing.

## Recommendations

The medium-severity items (M1 and M2) are both low-risk given the authentication requirements and WordPress integer post ID conventions. Neither requires immediate action, but M1 (exception message exposure) is worth considering as a follow-up if the preview feature is ever exposed to lower-privilege users.

No changes are needed before this phase can be approved.

## Recommendation: APPROVE

Phase 7 completes the live-preview spec with clean, well-tested code. The two bugs found during e2e testing (navigation prevention, template paths) were fixed properly with corresponding tests. The edge case hardening is sound. The profiling instrumentation cycle was executed responsibly. All five validation checks pass. The medium-severity findings are acceptable given the security context (authenticated users only) and WordPress conventions (positive integer IDs). This phase is ready to ship.

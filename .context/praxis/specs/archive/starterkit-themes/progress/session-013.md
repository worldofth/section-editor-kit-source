# Progress Session 013 — skt-3-review: Review-Fix (Phase 3 theme-agnostic live preview)

**Date:** 2026-09-01
**Task ID:** skt-3-review
**Task Title:** Review: Phase 3 (Theme-agnostic live preview) — review-fix step
**Status:** passed
**Type:** review-fix
**Iteration:** 1

## Summary

The Phase 3 review returned **REQUEST_CHANGES** with zero Critical/High findings, one Medium (M1), and one Low (L1) — both cheap, test/documentation-only fixes on the phase's designated security surface and its assumption-contract record. The human-decision gate (Tom, 2026-09-01T09:06:54Z) recorded:

- **Decision 1 (Code): REQUEST_CHANGES — fix all** — remediate both M1 and L1.
- **Decision 2 (Lessons): Approve (None)** — no-op; the review recommended no lesson changes.
- **Decision 3 (Templates): Approve (None)** — no-op; the review recommended no template-catalogue changes.

Both fixes are test/doc-only. No production code was changed (verified: `git diff` on the plugin `includes/` tree is empty), so no Sage-path re-verification was required. Inline path chosen (2 findings, 3 files, no architectural change).

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| M1: `resolveTemplateFile` realpath-under-base escape vector had no dedicated rejection test; session-010 over-claimed one exists | Medium | Fixed | Added `test_resolveTemplateFile_rejects_symlink_escaping_theme_base` to `SectionRendererTest.php`; corrected session-010's A2 audit wording |
| L1: spec.md AVL rows A1/A2 under-recorded the Phase-3 partial advancement | Low | Fixed | Annotated A1/A2 Validation Method/Outcome cells; kept `Current Status: Pending` |

### M1 — Escape-vector rejection test (test-only)

Added `test_resolveTemplateFile_rejects_symlink_escaping_theme_base` to `site/web/app/plugins/section-editor-kit/tests/SectionRendererTest.php`. The test:

- Creates a sibling dir named `{themeDir}-evil` (OUTSIDE the registered base, sharing its textual prefix) containing a real `hero.php`.
- Plants an in-theme symlink `{themeDir}/blocks/hero.php` whose `realpath()` escapes into that sibling.
- Asserts `resolveTemplateFile('blocks.hero')` returns `null`.

The design deliberately reaches **step 3** (the `str_starts_with($resolvedCandidate, $resolvedBase . DIRECTORY_SEPARATOR)` boundary) and nothing earlier or later:
- The `..` traversal test short-circuits at step 2 (`containsDangerousToken`) and never reaches step 3.
- The symlink target is a real `.php` file, so steps 4 (`is_file`) and 5 (`.php`-only) would both PASS on the resolved target — meaning only the step-3 separator refinement can produce the rejection.
- The sibling shares the base prefix (`{base}-evil`), so a bare `str_starts_with($resolved, $base)` (dropping `. DIRECTORY_SEPARATOR`) would MATCH and let the escape through. Only the separator refinement rejects it.

Also added a `resolveTemplateFileSiblingDir` fixture field cleaned unconditionally in `tearDownResolveTemplateFileFixture()` so the out-of-base sibling dir cannot leak on a mid-test assertion failure (per `fixture-isolation-for-round-trip-tests` discipline). A fixture-guard assertion (`assertStringStartsWith(realpath(sibling), realpath(symlink))`) proves the symlink really resolves outside the base before the negative assertion runs.

**Mutation-verified the test genuinely guards the boundary:** temporarily weakened step 3 to `str_starts_with($resolvedCandidate, $resolvedBase)` (dropping `. DIRECTORY_SEPARATOR`); the new test went red (`Failed asserting that '.../-evil/hero.php' is null`), confirming it exercises the escape branch and not step 4/5. Reverted the production line immediately — `git diff` on `includes/` is empty.

### M1 — session-010 audit correction (doc-only)

Corrected the `## Assumption Validation Log Audit` A2 bullet in `progress/session-010.md`. The prior wording claimed the boundary was "tested both for containment (correct base) and escape rejection (sibling traversal)" — which over-claimed, since as shipped by skt-3-1 no test reached step 3's escape branch. Replaced with an honest correction: containment (pass) branch exercised by happy-paths; the escape branch was NOT covered by skt-3-1 and is now covered by the test added in this review-fix.

### L1 — spec.md AVL A1/A2 (doc-only)

Annotated the `Validated When` / `Validation Method` / `Outcome` cells for rows A1 and A2 in `spec.md` with the Phase-3 partial advancement (primitives landed + unit-tested across skt-3-1/3-2/3-3; escape-vector rejection test added by this review-fix), while keeping `Current Status: Pending` — live closure is a genuine Phase-6 deferral, not a validated-but-unrecorded case.

## Lesson Changes Applied (Decision 2)

None. The review recommended no new lessons, weight adjustments, summary rewrites, deprecations, or merges. No-op.

## Template Catalogue Changes Applied (Decision 3)

None. The review recommended no template-catalogue changes. **Composition diagram sync:** reviewed, no changes needed — no template file was added, renamed, removed, or materially repurposed, so `templates/composition-diagram.md` requires no update.

## Validation

- **`make test` (both suites):** PASS.
  - Free suite: **514 tests / 1604 assertions / 1 skipped** (pre-existing skip) — one test more than the review's 513 baseline, the newly-added escape test. Exit 0.
  - Premium suite: **257 tests / 1342 assertions**. Unchanged. Exit 0.
- **Targeted `--testdox` (`--filter resolveTemplateFile`):** all 10 `resolveTemplateFile` tests green, including `✔ ResolveTemplateFile rejects symlink escaping theme base` (the new escape-vector test, confirmed by name).
- **Type-check / Lint / Build:** N/A — no TypeScript, JS/config, or bundle surface touched (test-only PHP + Markdown edits).
- **Production source:** unchanged — `git diff` on `site/web/app/plugins/section-editor-kit/includes/` is empty. The phase review's green-at-HEAD gate results for production code remain valid; no closure-gate re-run beyond `make test` is needed.

## Coordination Notes

None new. The skt-3-3 → skt-6-1 classic `page.php` obligations note stays `(open)`, correctly deferred to Phase 6 (unchanged by this review-fix).

## Next Task

**Re-review recommended.** This review-fix landed a new PHPUnit test plus the session-010 and spec.md documentation corrections that M1/L1 required. A short phase re-review should confirm the escape-vector rejection test closes M1 (test present, named, and boundary-proving) and the AVL/audit corrections close L1, then flip Phase 3 to APPROVE. No production logic changed, so the re-review is a verification pass, not a full re-audit. The orchestrator owns the commit of these edits.

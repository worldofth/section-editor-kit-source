# Session 2 — Phase 1 Review — 2026-09-24

## Task: rsh-1-review - Phase 1 review — authorization hardening

**Status**: passed  
**Review Type**: phase-review

## Summary

The Phase 1 review found the authorization hardening implementation sound and exactly on-scope. A single non-blocking Low finding was identified: two `manage_options` idioms coexisted in the pro `RestController.php`. The human approved remediation for this finding (REQUEST_CHANGES, scoped to L1) and approved both lesson confirmations and two template enhancements for later phases. The review-fix step consolidated all `manage_options` callbacks onto a shared seam, applied both template recommendations to `evaluator/prompt.md`, and validated the change with green test results. Phase 1 is now clean.

## Review Findings

**Critical findings**: None.

**High findings**: None.

**Medium findings**: None.

**Low findings**:

- **L1 (non-blocking, out of scope)**: The pro `RestController.php` carried two separate `manage_options` idioms—an inline `$manageOptionsPermission` closure in the migrations block (around line 266) and the new shared `manageOptionsPermission()` method (line 701, global-section writes). The L1 observation noted that unifying these two approaches was outside the task's edit surface (which scoped to the three global-section writes), but would be a good consolidation for Phase 3 or the Phase 6 full-surface review. Human approved remediation.

## Human Decisions

**Decision 1 — Code Findings**: REQUEST_CHANGES, scoped to L1. Verdict: consolidate all `manage_options` routes in the pro controller onto a single shared seam.

**Decision 2 — Lessons**: APPROVE (confirmations-only). The review confirmed that `premium-suite-default-test`, `acceptance-criteria`, and (unprescribed but correctly applied) `test-failures-never-out-of-scope` were applied and effective. No lesson index or file edits required.

**Decision 3 — Template Catalogue**: APPROVE (apply both). The two Section 3 recommendations for `.context/praxis/templates/evaluator/prompt.md` were approved:
1. Config-gate-closed-for-all-checkpoints recovery guidance (theme-switch → run → restore as the canonical move when all checkpoints are blocked)
2. Nonce-vs-capability 403 distinction guidance (for direct-fetch negative-role REST checks, obtain the nonce via `admin-ajax.php?action=rest-nonce` and assert `code === 'rest_forbidden'`)

## Review-Fix Scope and Remediation Applied

The review-fix step executed the human-decision-scoped remediation: the L1 code consolidation (Decision 1) plus both evaluator-template recommendations (Decision 3).

### L1 Code Consolidation

The review-fix step discovered—beyond the L1 finding which named two `manage_options` idioms—a third one: the `usage/rebuild` route (~line 169) also had its own separate inline closure. To fully meet the human's goal ("a single seam governs **all** `manage_options` routes in the pro controller"), all three had to be consolidated. This was a behaviour-preserving refactor; every touched callback previously returned `current_user_can('manage_options')` and still does.

**File changed**: `site/web/app/plugins/section-editor-kit-pro/includes/RestController.php`

**Changes applied**:
- `usage/rebuild` route (~line 169): inline closure → `[$this, 'manageOptionsPermission']` with a one-line marker comment
- Migrations block (~line 264): removed the static `$manageOptionsPermission` closure; updated the block comment to state that the three migrations routes gate via the shared seam
- Migrations `preview`, `apply`, `apply-all` callsites (three sites, ~lines 266-268): `$manageOptionsPermission` → `[$this, 'manageOptionsPermission']`
- `manageOptionsPermission()` docblock (~line 701): broadened from "the three global-section writes" to "every `manage_options`-gated route in this controller" (rebuild + 3 migrations + 3 global-section writes = 7 routes total), with rebuild/migrations/write rationales folded in and an `rsh-1-review` provenance note
- Class-level docblock: added one line stating every `manage_options` route is gated through the single shared `manageOptionsPermission()` seam

**Validation of consolidation**: Post-fix callback map verified by grep: 7 routes on `[$this, 'manageOptionsPermission']` (rebuild, migrations ×3, global writes ×3), 7 on `[$this, 'editPostsPermission']`; zero remaining inline permission closures. The `pa-6-4 — do not modify` marker applies to the `handleRebuild()` **handler** body, not the route registration, so the rebuild route's `permission_callback` edit was safe to apply.

### Evaluator-Template Edits

Both recommendations were applied inline to `.context/praxis/templates/evaluator/prompt.md`:

1. **Config-gate-closed-for-all-checkpoints recovery** — Added a paragraph + command block to the "Config-Gated Premium Screen — Resolve Gate State BEFORE Navigating" section. Names theme-switch → run → restore (record original theme, activate a config-shipping theme, run the full role matrix live, restore, `make isAccessible`) as the canonical recovery when the gate blocks all checkpoints. Distinguishes it from the existing negative-branch PHPUnit-proven guidance. Cites rsh-1-1 as the example.

2. **Nonce-vs-capability 403 distinction** — Added a new subsection "Direct-Fetch Negative-Role REST Check — Nonce-vs-Capability 403 Distinction" before "Section-Bearing Fixture Discovery". Prescribes obtaining the nonce via `admin-ajax.php?action=rest-nonce` (not `window.wpApiSettings`, which is not localized on all lower-role-reachable pages) and asserting body `code === 'rest_forbidden'`, so a `rest_cookie_invalid_nonce` 403 cannot masquerade as a capability pass. Includes a JS example and cites rsh-1-1 as the source.

**Template file impact**: Only the existing file `evaluator/prompt.md` was edited in place. No template files were added, renamed, or removed, so `templates/composition-diagram.md` required no update.

## Assumption Validation Log Audit

Read `spec.md` lines 49-60 (Assumption Validation Log). Two rows advanced during rsh-1-1 (the implementation task):

- **A4** (Raising global-section create/PATCH/DELETE to `manage_options` breaks no legitimate caller): Already transitioned Assumed → Confirmed in rsh-1-1's documentation. Current status confirmed; no further action.
- **A5** (No React/TypeScript changes are required — hardening is entirely server-side): Already transitioned Assumed → Confirmed in rsh-1-1's documentation. Current status confirmed; no further action.

The review-fix step's L1 consolidation is a behaviour-preserving refactor of PHP-only logic; the consolidation preserves the already-confirmed Authorization Surface Audit evidence (exactly three writes raised to `manage_options`, four reads untouched, all halves tested). The AVL rows require no further updates from the documentation step.

## Lessons Applied

The review confirmed the application of three lessons during rsh-1-1 (the implementation task):

- `premium-suite-default-test` (weight 2) — prescribed and confirmed applied by code evidence; test infrastructure improvements pinned new acceptance tests
- `acceptance-criteria` (weight 4) — prescribed and confirmed applied; the three reject/accept write pairs plus four positive-read tests deliver on the Authorization Surface Audit requirements
- `test-failures-never-out-of-scope` (weight 5) — unprescribed by the task, but correctly applied when the evaluator flagged an in-scope `tearDown()` fix during validation

No new lessons emerged from the review. The template recommendations (Section 3 of the review report) are enhancements for later phases (Phases 2, 5, 6) and do not add lesson entries to the index.

## Validation

Both PHPUnit suites ran green post-remediation:

- **Free suite**: 607 tests / 3190 assertions, 1 skipped (pre-existing)
- **Premium suite**: 291 tests / 1549 assertions

Test counts are identical to the pre-fix baseline recorded in the review, confirming the L1 consolidation preserved behaviour exactly. No new tests were required (pure mechanism refactor of behaviour that existing coverage already exercises; the ten capability tests from rsh-1-1 still pin the three global-section writes and four reads).

PHP linting was not performed locally (no host `php` binary); the Docker `make test` run exercises the edited file at request time and is the authoritative parse + behaviour gate.

No browser re-run was required. The change is PHP-only and behaviour-preserving; no capability logic that the browser role matrix pinned was altered.

## Phase Completion

Phase 1 (Authorization hardening) is complete. The review verdicts are: exactly three writes raised to `manage_options`, four reads/clipboard/render-content untouched, both halves tested with the Authorization Surface Audit confirmed. The L1 consolidation resolved the sole non-critical finding and unified the permission-callback wiring. The phase review now gates advancement to Phase 2.

## Next Steps

With rsh-1-review passing, the task priority order advances `next_task` to `rsh-2-1` (Build shared `SEK\SectionDataSanitizer` helper). Phase 2 depends on Phase 1 complete (rsh-1-1 passed) and introduces the highest regression risk: the save-time sanitizer for XSS hardening. The two evaluator-template enhancements applied by review-fix will smooth Phases 2/5/6 (config-gate-closed recovery and nonce-vs-capability guidance).

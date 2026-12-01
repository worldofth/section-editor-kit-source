# Human Decision Handoff — full-spec review (audit-remediation)

Recorded from the human's responses at the three-gate human-decision step. Consumed by the
review-fix step (code + lessons + templates remediation scope) and the documentation step.

## Decision 1 — Code Findings: REQUEST_CHANGES (fix all)

Scope: **all severities** (the human said "fix all" without narrowing).

- **M1** — Advance AVL row A4 in `spec.md` from `Current Status: Pending` to a terminal
  `Confirmed`. `boundary-safety-hardening` completed 2026-06-29; audit-remediation landed after it;
  the shared files (`MassMigrationPage.tsx`, `MassMigrationPreviewDialog.tsx`, `RestController.php`)
  carry no merge-conflict markers; all gates green. Set `Validated When:` to the closure
  (ar-review-full) / scheduling, and record the Outcome noting bsh completion + clean shared-file set.
  Documentation-only edit; no code change.
- **L1** — Correct the cosmetic annotation counts in
  `tasks/ar-5-1/handoffs/export-verdict-table.md` (the `admin (10)` header over an 11-item list,
  `src-hooks (9)` over a 7-item list, and the "20 files" figure vs the actual 24).
  NOTE: L1 was previously deferred by the human at ar-5-review (remediation scoped to R3 only).
  The human's "fix all" at this closure gate **supersedes** that earlier deferral — fix it now.
- **L2** — In `runner.test.ts`, type the optional `input.sectionPath?` via the named
  `SectionFailurePath` type rather than structurally. Informational item carried from the Phase 3
  review; low-risk typing tightening.

## Decision 2 — Lessons: Approve

No lesson edits recommended by the review (Section 2). The two spec-authored lessons
(`test-docker-exec-discipline` w1, `ts-export-visibility-discipline` w2) are endorsed as-is; the
`subprocess-injection-via-args-array` bump to w3 is confirmed; `refactors-replace` weight is left
unchanged (single-spec streak, re-evaluate on next clean cross-spec application). No action for
review-fix here.

## Decision 3 — Template Catalogue: Approve (T1, T2, T3)

Apply all three template-catalogue recommendations from Section 3:

- **T1** (medium) — `generator/audit-procedure.md` (and any future `generator/dual-build-export-audit`
  derived from it): name the exact finding-source files explicitly rather than globbing
  `areas/*/handoffs/verifier-dead-code.md` (only 5 of 10 areas carry one).
- **T2** (medium) — `generator/audit-procedure.md`: pre-name known predecessor overlaps (e.g. "N
  findings already removed by ar-4-1; expect an already-remediated bucket"). Complements
  `handoff-runtime-read`.
- **T3** (low) — add the exit-code capture note ("redirect to logfile + read `$?` directly; never
  `| tail` + PIPESTATUS") to `templates/review/phase-review.md` and
  `templates/review/full-spec-review.md` (currently only in `evaluator/prompt.md`).

## Validation context at decision time (human-requested cross-check)

The human asked whether the suite — including e2e — was fully green before deciding. Re-run at HEAD:

- type-check / lint / build: PASS
- Vitest: 116/116 PASS
- PHP `make test`: free 462 (1 skipped, 0 failed) + premium 255 (0 failed) — all pass. The 1 skip is
  the WPSEO_VERSION branch test in `AssetLoaderTest.php` (PHP-constant-can't-be-undefined structural
  skip), not a failure.
- e2e Playwright: 114 passed, 4 skipped, 0 failed. The 4 skips are intentional `test.skip` blocks
  (Chain 5 globals free-only/premium-fixture-gated; Layer-3 conditional readbacks), unrelated to this
  spec.

No red gate at HEAD. No new finding surfaced from the e2e cross-check.

## Routing

Decision 1 REQUEST_CHANGES → **review-fix runs**, scope = M1 + L1 + L2 (all severities) + T1 + T2 + T3.
Decision 2 has no applicable edits. After review-fix, proceed to documentation to record the pass.

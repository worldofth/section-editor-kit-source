# Handoff — sba-1-review (Phase 1 RE-REVIEW result, iteration 2)

## Verdict: REQUEST_CHANGES (light — additive rows only)

Full report: `.context/praxis/specs/sek-brand-application/reviews/phase-1-re-review.md`
Process reflection: `.context/praxis/specs/sek-brand-application/tasks/sba-1-review/handoffs/process-reflection-review.md`

This is a **re-review** (a prior `phase-1-review.md` exists), so the report was saved as `phase-1-re-review.md` per the base template, with a Re-Review Status section scoping the diff to the review-fix remediation.

## What was verified

The review-fix remediation of the first review's REQUEST_CHANGES (H1/M1/L1, all "fix all" + all lesson/template recs approved). The remediation is uncommitted in the working tree on top of phase commit `1b43c615`; all changed paths under `.context/` (ledger, lessons, progress, three templates, handoffs).

## Previous-finding verification

- **H1 (High) → PARTIALLY_RESOLVED.** 16 new rows added (101→117), each live-verified accurate against source; every form the original H1 named is now dispositioned. But my independent re-sweep (the re-review's defining check) still surfaces residual undispositioned production/infra forms of the same class — see the new M1.
- **M1 (Medium, BEM row) → RESOLVED.** Row broadened to name `-preview-dialog`/`-handle` siblings explicitly, states the literal-prefix replace, extends locations, carves out the separate `-admin` php-js row.
- **L1 (Low, headline label) → RESOLVED.** Hit count now labelled as `sum(rg -c)` matching lines with the occurrence count and "delta is not drift" note.
- **No regressions** from the remediation.

## New finding (why still REQUEST_CHANGES)

**M1 (Medium) — residual completeness tail of H1's class.** The inventory-independent enumeration reproducibly leaves three genuine `wce`-token forms with ZERO ledger disposition (confirmed by `rg -c` = 0 for each):
- `wce-global-sections-edit-form` — a php-js DOM-id pair (`AdminPages.php:401` echo ↔ `global-sections-edit.js:4` getElementById ↔ `AdminPagesTest.php:315`) on the SAME global-sections save form whose siblings (`wce_gs_action` trio, `wce-gs-save-error`) WERE rowed in iter-4. Prefix-covered by the existing `wce-global-sections-edit` slug row but distinct form in distinct files, unstated.
- `__wcePreviewCleanup` / `wceWindow` / `WceWindow` — production JS-internal window augmentation in `src/preview/preview.ts:39,44-47,242`, boundary none, NOT prefix-covered by any row.
- `wce_env_path` — `$wce_env_path` PHP local in `tests/e2e/mu-plugin/wce-e2e-fixtures.php:13-14`, boundary none, single-file.

Root cause: iter-4's sibling-family sub-sweeps were seeded from already-found families, so the `wce-global-sections-edit*` family and the preview.ts window-augmentation shape fell outside them — the reconcile's own "no further undispositioned siblings" claim is falsified by the full distinct-token enumeration.

Severity Medium, not High: none is uncovered-AND-silent-break (the php-js pair is prefix-covered; the other two are boundary-none), and all are backstopped by Phase 2's zero-grep gate. Fix is additive and cheap (2-3 rows + a re-run of enumerate-then-reconcile), mirroring iter-4.

## Lesson & template landing (all PASS)

- Lesson `enumerate-then-reconcile-for-completeness-contracts` added (index `total_lessons: 65`, weight 2, category process, matches approved rec); detail file well-authored and correctly distinguished from `spec-assumption-verification`.
- `evaluator/prompt-markdown-only.md` Phase E present (line 327); `generator/audit.md` reconcile-companion subsection present (line 74); `composition-diagram.md` synced (4 entries). No template regressions.

Note: the M1 residual is an incomplete APPLICATION of the just-added lesson, not a flaw in the lesson — no lesson change recommended. One optional low-priority template sharpening logged in Section 3 (reconcile against the FULL enumeration, not family-targeted sub-sweeps) — apply only if a future completeness-contract task recurs.

## Human decision required

Per this task's pipeline (`requires_human_review: true`), this REQUEST_CHANGES is a decision gate. Present the residual-M1 to the human and await APPROVE / REQUEST_CHANGES / REDO before dispatching another review-fix. Do not pre-apply fixes.

Two defensible paths (the report states both):
1. **Light review-fix** on `sba-1-1` to disposition the three residual forms, then a third re-review. Intellectually honest given the ledger is an exhaustiveness contract and this is the last gate before an ~18,600-occurrence rename.
2. **APPROVE with residuals logged** as awareness notes to sba-2-1/sba-2-2, if the human judges the zero-grep + suite backstops sufficient for a residual this small. Avoids another cycle for 2-3 rows.

next_step: human-decision

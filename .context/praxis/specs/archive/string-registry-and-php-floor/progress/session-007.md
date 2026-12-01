## Session 7 - 2026-09-23T00:00:00Z

### Task: srf-2-review - Phase 2 review — safety-net + getter scaffolding
**Status**: passed
**Review type**: phase-review (Phase 2)

---

## Summary

Phase 2 review examined the scaffolding work across three tasks (ArrayRegistry trait, make-pot tooling, and the string-key naming convention). The reviewer found the implementation to be high quality with correct contracts, genuine tool-produced baselines, and authentic examples. The verdict was REQUEST_CHANGES due to one Medium finding (M1) requiring a process fix before Phase 3 proceeds. Review-fix applied all approved remediation, and all validations passed. Phase 2 is now complete and unblocked.

---

## Review Findings

**Critical (C)**: None.

**High (H)**: None.

**Medium (M)**:

- **M1 — srf-2-2 audit warnings carried in prose but not as the greppable `COORDINATION-NOTE (open):` token**. The srf-2-2 task documentation recorded 23 make-pot audit warnings (15 free missing-translators-comment, 7 free unordered-placeholder, 1 pro missing-translators-comment) and named Phase 4/5/6 as the owning surface for the source fixes. However, no `COORDINATION-NOTE (open):` token was emitted to the progress session, meaning the base coordination-note sweep (the machine-greppable register the documentation prompt prescribes) would find nothing. The value of the coordination-note register is that deferred cross-phase concerns remain machine-discoverable at the phase that owns the fix; prose-only records defeat the automated sweep and re-introduce the silent-loss failure the register was built to prevent. **Severity**: Medium because the documentation prompt required the token and the base sweep is the only automated guard against cross-phase loss.

**Low (L)**:

- **L1 — The composer `scripts.make-pot` path does not normalize `POT-Creation-Date`; only the Makefile target does**. Both plugin `composer.json` files define `make-pot` as a bare `wp i18n make-pot ... --skip-audit` invocation with no timestamp normalization. Idempotence is guaranteed only via `make make-pot` (Makefile:125–140), which pipes the output through sed to normalize to the `1970-01-01T00:00:00+00:00` sentinel. A contributor running `composer make-pot` directly would emit a live `POT-Creation-Date`, producing a non-byte-identical diff. This is a latent false-positive-staleness trap for srf-6-1's `check-pot` freshness check (prescribed to regenerate via the composer script). **Severity**: Low because the Makefile is the documented regeneration path and the committed baselines are correct; this is a latent trap for one specific downstream consumer, not a defect in the shipped artefact.

---

## Human Decisions

**Decision 1 — Code Findings**: REQUEST_CHANGES — fix all (both M1 and L1).

**Decision 2 — Lessons**: Approve. No new lessons recommended. The prescribed lesson `schema-generation-invariant` (srf-2-2) was confirmed applied. No index edits.

**Decision 3 — Template Catalogue**: Approve both Section 3 recommendations and apply inline:
- Sharpening A: Make the `COORDINATION-NOTE (open):` token mandatory in the documentation template whenever session prose names a later phase as owning a follow-up fix.
- Sharpening B: Add a warning to convention-doc authoring guidance against embedding backticked task-id tokens in doc bodies (they trip the no-build-archaeology criterion).

---

## Remediation Applied

**M1 fix** — review-fix added a canonical `COORDINATION-NOTE (open):` token to `progress/session-005.md:70` under the `## Coordination Notes` section. The marker is tagged `[srf-2-2 → Phase 4/5 reshape or Phase 6 cleanup]` and names the 23 warnings with their breakdown (15 free missing-translators-comment, 7 free unordered-placeholder, 1 pro missing-translators-comment) and the Strings.php source-fix owner. Verified greppable: `rg 'COORDINATION-NOTE \(open\)' progress/` now returns the real marker (previously zero real markers spec-wide).

**L1 fix** — review-fix appended timestamp normalization to the `make-pot` script in **both** `site/web/app/plugins/section-editor-kit/composer.json` and `site/web/app/plugins/section-editor-kit-pro/composer.json`. The sed program is byte-for-byte identical to the Makefile's normalization, so `composer make-pot` and `make make-pot` now converge on the identical `1970-01-01T00:00:00+00:00` sentinel. This closes the srf-6-1 `check-pot` false-positive-staleness trap.

**Template sharpenings**:
- Sharpening A (`templates/documentation/deviation.md` § Step 3b): Added a "prose is not enough — the token is MANDATORY" paragraph making emitting `COORDINATION-NOTE (open):` a hard trigger whenever the session prose names a later phase/task as owner of a deferred fix (source correction, i18n-polish, schema change, or audit-warning follow-up).
- Sharpening B (`templates/generator/general.md` § How to Work): Added a "No build/process archaeology in spec-local convention/doc deliverables" authoring reminder, permitting phase-number framing but forbidding backticked task-id tokens (`` `srf-4-1` ``) which trip the evaluator's archaeology criterion.

**Lessons**: No lessons index edits. Prescribed lesson `schema-generation-invariant` (srf-2-2) remains unchanged.

---

## Deferrals

None. All findings routed to review-fix were approved for remediation.

---

## Coordination Notes

**Open coordination notes sweep**: `rg 'COORDINATION-NOTE \(open\)'` across the spec's `progress/` and `tasks/` returns only the single real marker at `progress/session-005.md:70` (plus prompt/template text), confirming that M1's fix added the required greppable token and no pre-existing open markers needed disposition.

---

## Validation

**PHP tests**: PASS — both suites:
- Free: 600 tests / 1911 assertions / 1 skipped; 0 failures
- Pro: 281 tests / 1382 assertions; 0 failures
- Matches the review's baseline exactly — the composer.json `scripts.make-pot` edit introduced no regression.

**make-pot idempotence** (L1 validation): PASS — ran `composer make-pot` inside `php-cli` for both plugins; `git status` on both `.pot` files empty afterward. Confirmed the newly-normalized composer path now produces byte-identical output (committed header line carries the `1970-01-01T00:00:00+00:00` sentinel, matching the sed output).

**M1 sweep**: PASS — `rg -n 'COORDINATION-NOTE \(open\)' progress/` returns the real marker at `session-005.md:70`.

**Type-check / Lint / Build**: N/A — no TypeScript or source-build surface touched (PHP tooling + markdown only).

---

## Lessons Applied

No lessons applied. Review-fix addressed documentation/process gaps and template sharpenings, not new pattern applications.

---

## Handoffs and Recommendations

All code findings (M1 + L1) are remediated, both approved template sharpenings are applied, and validations confirm the remediation is sound. Phase 2 is now unblocked for Phase 3 (srf-3-1: DocsLinks conversion, which depends on `srf-2-review`).

A re-review is recommended to confirm the M1 token is greppable at `session-005.md:70`, both composer `make-pot` scripts normalize the timestamp, and the two template edits landed as described.

---

# Verifier Handoff — lib-migrations / comments

**Audit:** 2026-06-11-1
**Area:** lib-migrations (`src/lib/migrations/`)
**Category:** comments
**Verifier dispatch:** 2026-06-11
**Finder file:** handoffs/finder-comments.md

---

## Pre-filter

Catalogue declares `none` — no deterministic pre-filter for this category. No command to re-run.

---

## Verification approach

The finder reported `findings: []`. Per template instructions for an empty-finding result, verification was performed by:

1. Reading all five source files the finder examined in full.
2. Spot-checking every specific cross-reference claim the finder made (cited file paths + line numbers) against the live source.
3. Paying particular attention to `migrateSections.ts`, which the recon pass flagged for unusually dense commenting.

---

## Cross-reference checks

**Claim: `migrateSections.ts` file header (lines 1–23) — "Called from `src/main.tsx` AFTER the top-level `migrateAfterReconcile` call."**
Verified against `src/main.tsx` lines 224–242. `migrateAfterReconcile` is called first (lines 224–229), then `migrateFieldsLevel` is called on the walker pass (lines 237–242). Claim accurate.

**Claim: `migrateSections.ts` tabs-prefix comment (line 117) — "mirrors reconcileFields' tabs branch."**
Verified against `src/lib/sectionsDataLayer.ts` lines 316–328. The prefix pattern `${field.handle}.${tabConfig.handle}.` is used identically in `sectionsDataLayer.ts` at lines 320 and 342. Claim accurate.

**Claim: `migrateSections.ts` tab lostValues propagation comment (lines 133–135) — "same prefix scheme reconcileFields uses."**
Verified against `src/lib/sectionsDataLayer.ts` line 342: `lostValues[\`${field.handle}.${tabConfig.handle}.${lostKey}\`]`. Identical to `migrateSections.ts` line 144. Claim accurate.

**Claim: `migrateSections.ts` ifm-7.5-review M5 comment (lines 82–89) — orphaned instances left untouched.**
Verified against `migrateSections.ts` line 90: `if (!matchingConfig) return sectionInstance`. Behaviour matches description. Claim accurate.

**Claim: `failures.ts` — `REASON_SOURCE_MISSING` is declared but never emitted; the trigger condition is `if (!lostResult.found && !valResult.found)` in `runner.ts`.**
Verified against `runner.ts` line 242: `if (!lostResult.found && !valResult.found)` — the arm continues without appending a failure. Claim accurate; `REASON_SOURCE_MISSING` is not used in any `appendFailure` call in `runner.ts`.

**Claim: `failures.ts` `drainFailures` splice(0) comment — StrictMode double-mount invariant.**
Verified against `failures.ts` lines 61–65. `buffer.splice(0)` returns and clears atomically. Comment accurately describes the invariant. Claim accurate.

**Claim: `migrateSections.ts` depth-guard discipline comment (lines 43–57) — descent driver is `configFields` (static array), no shared config references.**
Verified: `migrateFieldsLevel` iterates `configFields: SectionConfigField[]` (a parameter passed from static config), not post data. No shared config object references visible in `migrateSections.ts` or `migrateSectionInstance`. Both structural properties hold. Claim accurate.

**Claim: `path.ts` file header (lines 1–2) — handle-pattern constraint reserves `.` from handle names, so no escaping needed.**
Verified: `pathToDotted` uses `.join('.')` without escaping. The constraint is a cross-system invariant documented in the comment. Claim accurate.

**Claim: `pathOptions.ts` inline comments on `ARRAY_TYPES`, `TABS_TYPE`, `TAB_TYPE` and inside `walkFields` accurately describe the skipping and recursion logic.**
Verified: `ARRAY_TYPES` skips via `continue`; `TABS_TYPE` triggers recursion; `TAB_TYPE` guards the inner loop. All inline labels match the code's behaviour. Claims accurate.

**Claim: `runner.ts` FR-5 reference (line 75) — cross-reference to a spec section defining the dual-strategy lookup contract.**
Verified: the comment at lines 72–76 accurately describes the dual-strategy lookup (flat dotted key first, then nested traversal) that `getAtPathFromLostValues` implements. The claim about FR-5 being a formal feature requirement ID cannot be cross-checked against the spec from source files alone, but the comment's description of the runtime contract is accurate. No stale or misaligned content.

**Claim: `runner.ts` inline comments on move/delete rule branches (lines 251, 265, 273) are accurate.**
Verified: line 265 "Apply: write to destination, remove from source" — the code immediately sets `currentValues` via `setAtPath` and then deletes from `currentLostValues` or `currentValues`. Comment accurately labels the unified intent of the two-branch deletion. Claim accurate.

---

## Findings

```yaml
findings: []
verifier_notes: >
  The finder's empty-findings result was confirmed by re-reading all five source files in
  src/lib/migrations/ (failures.ts, migrateSections.ts, path.ts, pathOptions.ts, runner.ts)
  in full and spot-checking every specific cross-reference claim against the live source.
  All claims verified accurate:

  (a) The migrateSections.ts file-header claim about main.tsx call order was verified against
      main.tsx lines 224-242 — migrateAfterReconcile runs first, migrateFieldsLevel second.

  (b) The tabs-prefix mirroring claims (lines 117 and 133-135 of migrateSections.ts) were
      verified against sectionsDataLayer.ts lines 320 and 342 — identical prefix pattern.

  (c) The failures.ts REASON_SOURCE_MISSING trigger-condition claim was verified against
      runner.ts line 242 — the arm continues without emitting a failure, confirming the
      constant is declared-but-not-emitted as described.

  (d) The depth-guard discipline structural claims (configFields as descent driver; no shared
      references) hold in the live implementation.

  (e) All inline comments in pathOptions.ts accurately describe the skipping/recursion logic
      for ARRAY_TYPES, TABS_TYPE, and TAB_TYPE.

  The unusually dense commenting in migrateSections.ts (flagged by the recon pass) was
  specifically re-examined. Density is proportionate to the cross-language parity obligations
  and the non-obvious design decisions documented. No comment has outlived its context. The
  finder's empty-findings verdict is confirmed.
```

---

## Coverage gaps

none — the pre-filter is `none`; no deterministic output to cross-check. All five source files
in the area were read by the finder and re-checked by this verifier pass.

# Finder Handoff — lib-migrations / comments

**Audit:** 2026-06-11-1
**Area:** lib-migrations (`src/lib/migrations/`)
**Category:** comments
**Finder dispatch:** 2026-06-11

---

## Pre-filter

Catalogue declares `none` — no deterministic pre-filter for this category. The full source file set for the area was used as the candidate set.

**Files examined:**
- `src/lib/migrations/failures.ts`
- `src/lib/migrations/migrateSections.ts`
- `src/lib/migrations/path.ts`
- `src/lib/migrations/pathOptions.ts`
- `src/lib/migrations/runner.ts`

Test files (`migrateSections.test.ts`, `path.test.ts`, `pathOptions.test.ts`, `runner.test.ts`) are excluded from findings per the "Do NOT flag" catalogue rule: comments in test files that describe test intent or expected outcomes are out of scope.

---

## Judgment pass

Each file was read in full. All comments were evaluated against the three shapes (stale, redundant, misaligned) and cross-checked against the "Do NOT flag" list.

### failures.ts

The JSDoc block on the `REASON_*` closed enum (lines 4–39) is the densest comment in the area. It:
- Documents why `REASON_SOURCE_MISSING` is declared but never emitted (parity-anchoring for rg-F cross-source audits).
- Accurately references the trigger condition in `runner.ts` (`if (!lostResult.found && !valResult.found)` arm) — verified against runner.ts line 242.
- Documents the PHP cross-source alignment requirement (`Runner::REASON_*` constants).
- Notes the originating remediation (`ifm-7.6-review M2`).

All of this is load-bearing parity documentation under the "Do NOT flag" rule: "comments that explain a non-obvious WHY: constraints from the WordPress plugin contract." The `splice(0)` comment on `drainFailures` (lines 61–62) documents a React StrictMode double-mount invariant — also a non-obvious WHY, not flaggable.

### migrateSections.ts

**File header (lines 1–23):** Claims the walker is "Called from `src/main.tsx` AFTER the top-level `migrateAfterReconcile` call." Verified accurate: `main.tsx` lines 224–242 confirm `migrateAfterReconcile` runs first on `config.migrations`, then `migrateFieldsLevel` runs on the walker pass.

**Depth-guard discipline comment (lines 43–57):** Explains why no explicit max-depth guard is enforced and asserts two structural properties that make infinite loops impossible. Verified: (1) the descent driver is `configFields` (static array), not post data; (2) no shared config references. Both claims match the implementation. This is a non-obvious WHY for a parity constraint ("If reconcileFields ever adopts a max-depth guard, mirror it here") — not flaggable.

**ifm-7.5-review M5 comment (lines 82–89):** Explains why orphaned section instances (unrecognised handle) are left untouched on the migration walk. Verified: the `if (!matchingConfig) return sectionInstance` branch at line 90 matches the described behaviour. The comment correctly identifies the responsibility split between the migration walker (pure transform over recognised instances) and `reconcileFields` / `reconcileSections` (shape repair). Non-obvious design choice; not flaggable.

**Tabs prefix extraction comment (line 117):** "mirrors reconcileFields' tabs branch" — verified accurate against `sectionsDataLayer.ts` lines 316–328, which use the identical `${field.handle}.${tabConfig.handle}.` prefix pattern.

**Tab lostValues propagation comment (lines 133–135):** Claims propagation uses "the same prefix scheme reconcileFields uses." Verified accurate; `sectionsDataLayer.ts` line 342 uses `${field.handle}.${tabConfig.handle}.${lostKey}` — identical to migrateSections.ts line 144.

**Inline comment line 158:** `// All other field types are leaf-level: no section instances inside them.` — Accurate label for the implicit else branch of the for loop. Mildly informational but not redundant: it disambiguates the intentional omission of an else clause from a missing case.

### path.ts

**File header comment (lines 1–2):** States the handle-pattern constraint reserves `.` from handle names so no escaping is needed. This is a cross-system invariant (the pattern `^[a-zA-Z_][a-zA-Z0-9_-]*$` is enforced by the config schema and referenced from ifm-1-1). Load-bearing parity constraint; not flaggable.

**JSDoc on exported functions `pathToDotted` / `dottedToPath` (lines 6–23):** These are JSDoc on exported public-API functions. Excluded by catalogue rule.

### pathOptions.ts

Inline comments on `ARRAY_TYPES`, `TABS_TYPE`, `TAB_TYPE` constants and inside `walkFields` accurately describe the skipping and recursion logic. No redundant or misaligned shapes found.

### runner.ts

**FR-5 reference (line 75):** "The FR-5 path-traversal contract requires that `from` paths work against both." FR-5 is a formal feature requirement ID from the inactive-fields-and-migrations spec (`spec.md` § FR-5 — TS migration runner). The comment is a cross-reference to a spec section that remains active and defines the dual-strategy lookup contract. Load-bearing spec reference; not flaggable.

**JSDoc on `migrateAfterReconcile` `sectionPath` parameter (lines 222–227):** Inline JSDoc on a function parameter; excluded by the JSDoc rule for exported public-API functions.

**Inline comments on move/delete rule branches (lines 251, 265, 273):** Short inline labels for code branches. Accurate. The "Apply: write to destination, remove from source" label at line 265 adds a mental model summary over the conditional two-branch deletion that follows — borderline but not redundant given that the deletion has two branches (`inLost` vs not) that the label helpfully unifies.

---

## Findings

```yaml
findings: []
notes: >
  Pre-filter: none (category requires semantic judgment; no grep produces a useful
  candidate set). Full source read was performed across all five source files in
  src/lib/migrations/ (failures.ts, migrateSections.ts, path.ts, pathOptions.ts,
  runner.ts).

  No stale, redundant, or misaligned comments were found. The comment corpus in this
  area is uniformly load-bearing:

  (a) Cross-language parity constraints. The failures.ts REASON_* block and the
      runner.ts FR-5 reference document obligations that must stay aligned with the
      PHP runner in site/web/app/plugins/wp-component-editor-pro/includes/Migrations/.
      These comments are the primary mechanism by which a future maintainer knows what
      NOT to change unilaterally.

  (b) Non-obvious WHY explanations. The depth-guard discipline comment in
      migrateSections.ts, the StrictMode double-mount comment in failures.ts, and the
      ifm-7.5-review M5 orphaned-instance comment all explain invariants that are
      invisible from the code alone. All are accurate against the current
      implementation.

  (c) Parity-mirroring claims. Comments asserting that migrateSections.ts mirrors
      reconcileFields' tabs prefix scheme were verified accurate against
      sectionsDataLayer.ts lines 316-344.

  (d) JSDoc on exported API functions. path.ts and runner.ts carry JSDoc on exported
      functions; these are excluded by catalogue rule regardless of content.

  The recon pass observation — that migrateSections.ts carries unusually dense
  commentary — is confirmed. The density is commensurate with the cross-language
  parity obligations: every non-obvious design decision (Option B walker separation,
  depth-guard absence, orphaned-instance handling, tabs-prefix mirroring) has a
  corresponding comment that accurately describes why the code is structured as it is.
  No comment was found to have outlived its context.
```

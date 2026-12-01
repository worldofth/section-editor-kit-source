# Finder Handoff: lib-migrations / comments

**Audit run:** 2026-06-12-1
**Area:** lib-migrations (`src/lib/migrations/`)
**Category:** comments (stale / redundant / misaligned)
**Agent:** finder (Phase 3)
**Working-tree-at-start:** clean — no source changes since audit run 2026-06-11-1 (only framework template files changed in commit 788be87f)

---

## Pre-filter

Category `comments` declares `## Deterministic pre-filter: none` — stale/redundant/misaligned is a semantic judgement; no grep produces a reliable candidate set. Full-file read pass was performed on all five source files in the area boundary.

Files read:
- `src/lib/migrations/migrateSections.ts`
- `src/lib/migrations/runner.ts`
- `src/lib/migrations/failures.ts`
- `src/lib/migrations/path.ts`
- `src/lib/migrations/pathOptions.ts`

Test files (`migrateSections.test.ts`, `runner.test.ts`, `path.test.ts`, `pathOptions.test.ts`) were not audited — per catalogue "Do NOT flag" rule: "Don't flag comments in test files that describe test intent or expected outcomes."

---

## Summary

Two findings survive the judgment pass:

| ID | File | Line | Shape | Severity | Confidence |
|----|------|------|-------|----------|------------|
| lib-migrations-comments-1 | migrateSections.ts | 30 | misaligned | low | medium |
| lib-migrations-comments-2 | migrateSections.ts | 12 | misaligned | low | low |

The large comment blocks in `failures.ts` (REASON_SOURCE_MISSING future-use rationale), `runner.ts` (dual-strategy lookup, FR-5 path-traversal contract), and `migrateSections.ts` (depth-guard discipline, orphaned-instance skip, design choice rationale) are predominantly load-bearing WHY explanations for non-obvious invariants and are excluded per the catalogue.

---

## Findings

```yaml
- finding_id: lib-migrations-comments-1
  file: src/lib/migrations/migrateSections.ts
  line: "30"
  category: comments
  severity: low
  confidence: medium
  evidence:
    deterministic: []
    cited_code: |
      /**
       * Walk the top-level values/lostValues against the field config tree and invoke
       * `migrateAfterReconcile` at each section-instance boundary where the section
       * config has a non-empty `migrations` array. Mutates nothing — returns a new
       * values/lostValues pair with all section-level migrations applied.
       *                                                                              <- line 30
       ...
      ```
      Relevant implementation (lines 65–66, 96–98, 161–162):
      ```typescript
      let currentValues = values          // aliased, NOT copied
      let currentLostValues = lostValues  // aliased, NOT copied
      ...
      if (anyChanged) {
        currentValues = { ...currentValues, [field.handle]: migratedSections }
      }
      ...
      return { values: currentValues, lostValues: currentLostValues }
      // when nothing changed, currentValues === values (original reference)
    references:
      - "src/lib/migrations/migrateSections.ts:65-66 — values/lostValues aliased, not spread-copied on entry"
      - "src/lib/migrations/migrateSections.ts:96-98 — new object only created when anyChanged is true"
      - "src/lib/migrations/migrateSections.ts:206-208 — migrateSectionInstance uses reference equality to detect changes (migrated !== sectionInstance), confirming the identity-preservation design is intentional"
      - "lsp: findReferences src/lib/migrations/migrateSections.ts:59:17 (migrateFieldsLevel) — confirmed call at src/main.tsx:237 does not use reference-equality check on the return value, so the imprecision does not affect runtime behaviour"
  what: "JSDoc says 'returns a new values/lostValues pair' but the function returns the original input references when no migration changes are applied."
  why: "A reader relying on the documentation could incorrectly assume new objects are always returned; code that performs reference-equality checks on the output (a common React pattern) would misread the contract."
  suggested_direction: "Qualify the return-value claim to reflect that original references are returned when nothing changed (mirrors the reference-equality optimisation documented in migrateSectionInstance)."
  tags: [fix]
  verifier_status:
  verifier_notes:

- finding_id: lib-migrations-comments-2
  file: src/lib/migrations/migrateSections.ts
  line: "12"
  category: comments
  severity: low
  confidence: low
  evidence:
    deterministic: []
    cited_code: |
      /**
       * Design choice (Option B — sibling walker):
       * Keeps the "reconcile-then-migrate as external wrapper" separation that Phase 3   <- line 12
       * established. The walker is independently unit-testable and does not couple the
       * reconciler to migration concerns.
       */
    references:
      - "src/lib/migrations/migrateSections.ts:11-14 — full design-choice block"
      - "rg 'Option B' src/lib/migrations/ — zero hits (term does not appear again in the area; context for 'Option B' is not established locally)"
      - "rg 'Option A' src/lib/migrations/ — zero hits"
      - ".context/praxis/audit/2026-06-12-1/baseline/git-log-recent.txt — ifm spec Phase 7.5 committed migrateSections.ts; 'Phase 3' refers to ifm-3 (migrateAfterReconcile initial implementation)"
      - "All other phase-tagged comments in the area use the abbreviated ifm ref form: 'n-7.5-review M1', 'n-7.5-review M5', 'n-7.6-review remediation M2', 'n-7.6-4'"
  what: "The bare 'Phase 3' reference and 'Option B' label are opaque without knowledge of the ifm spec history — neither term is defined in the local file or linked to a spec artefact."
  why: "A reader unfamiliar with the ifm spec cannot determine which spec's Phase 3 is meant or what Option A (the rejected alternative) was; the rationale for the design choice is partially obscured."
  suggested_direction: "Qualify 'Phase 3' as 'ifm Phase 3' (or 'n Phase 3') and either inline a one-sentence description of Option A or remove the option-label if the distinction is no longer needed."
  tags: [fix]
  verifier_status:
  verifier_notes:
```

---

## Excluded Candidates (Do-Not-Flag Cases Honoured)

The following comment sites were examined and excluded:

**`failures.ts` lines 5–39 (REASON_SOURCE_MISSING block):** Dense multi-paragraph rationale explaining a future-use constant, the code arm that would need to change, and the closed-enum invariant. This is a non-obvious WHY explaining a hidden invariant (the constant is exported and participates in cross-source parity audits even though the runtime never emits it). The claims are accurate: only `REASON_TARGET_MISSING` and `REASON_TARGET_IS_ARRAY` are emitted by `migrateAfterReconcile` (confirmed via rg on runner.ts appendFailure calls). Not flagged.

**`failures.ts` line 62 (splice(0) / StrictMode):** Explains a non-obvious React StrictMode double-mount edge case. Not flagged.

**`runner.ts` lines 67–76 (dual-strategy lookup rationale):** Explains a non-obvious behavior imposed by the reconciler's flat-dotted-key lostValues format — a hidden invariant from the reconciler's design. Accurate. Not flagged.

**`migrateSections.ts` lines 44–57 (depth-guard discipline block):** `n-7.5-review M1` phase tag with structural proof for absence of max-depth guard. Design rationale for non-obvious omission. Accurate — two structural properties are still valid. Not flagged.

**`migrateSections.ts` lines 82–90 (orphaned instance skip):** `n-7.5-review M5` explains the intentional skip of orphaned section instances (reconciler vs. walker responsibility split). The code at line 90 (`if (!matchingConfig) return sectionInstance`) still does exactly what the comment describes. Not flagged.

**`runner.ts` lines 107–112 (deleteAtPathFromLostValues JSDoc):** Accurately mirrors the dual-strategy of getAtPathFromLostValues. Not flagged.

**`path.ts` line 1 (handle-pattern constraint):** Non-obvious constraint from the YAML-authoring contract reserving `.` from handle names. Accurate — multiple other files reference the same regex. Not flagged.

**`migrateSections.ts` line 117 (tabs lost-values prefix extraction):** Accurately describes the mirroring of reconcileFields' tabs branch. Confirmed accurate by reading sectionsDataLayer.ts lines 316–328. Not flagged.

**`migrateSections.ts` lines 133–145 (tab lostValues propagation):** Accurately describes the remove-then-re-add pattern for prefix-keyed lostValues. Not flagged.

**All JSDoc on exported functions** (`migrateFieldsLevel`, `migrateAfterReconcile`, `pathToDotted`, `dottedToPath`, `getPathOptions`, `appendFailure`, `drainFailures`, `peekFailures`): Intentional API documentation per the "Do NOT flag" list. Not flagged.

---

## Out-of-Scope Observations

**Context note from prior audit — phase-tagged comments:** The open question from the 2026-06-11-1 audit was whether phase-tagged rationale blocks in migrateSections.ts are still load-bearing. This pass finds they are: the `n-7.5-review M1` and `n-7.5-review M5` tags anchor design decisions whose invariants are still in force (absence of max-depth guard; orphaned-instance skip). The tags serve as audit trails for review-mandated design choices. They outlive their context only in the sense that the spec phase is closed; they do not outlive the design invariant they document.

**`failures.ts` comment density:** The JSDoc block for the failure-reason constants runs to 35 lines for three exported constants (lines 5–39). The density is high but every paragraph carries distinct load-bearing content (cross-source parity rationale, future-use trigger condition, closed-enum invariant). This is an observation, not a finding.

---

## LSP Evidence Summary

The TypeScript LSP server was used for two checks:

1. `findReferences src/lib/migrations/migrateSections.ts:59:17 (migrateFieldsLevel)` — confirmed 15 references across 3 files (migrateSections.ts, src/main.tsx, migrateSections.test.ts). The main.tsx call site (line 237) does not use reference-equality on the return, so finding lib-migrations-comments-1 (the imprecise return-value claim) has no runtime impact — but the documentation remains imprecise.

2. `hover src/lib/migrations/migrateSections.ts:59:17 (migrateFieldsLevel)` — confirmed the function signature and JSDoc text as it appears in editor tooling, confirming the "returns a new values/lostValues pair" language is what a reader of the hover tooltip would see.

---

## Git Status Confirmation

No source files modified. Deliverable written to `.context/praxis/audit/2026-06-12-1/areas/lib-migrations/handoffs/finder-comments.md`.

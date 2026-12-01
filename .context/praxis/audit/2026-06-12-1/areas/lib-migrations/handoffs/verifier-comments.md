# Verifier Handoff: lib-migrations / comments

**Audit run:** 2026-06-12-1
**Area:** lib-migrations (`src/lib/migrations/`)
**Category:** comments (stale / redundant / misaligned)
**Agent:** verifier (Phase 4)
**Finder file (read-only input):** `.context/praxis/audit/2026-06-12-1/areas/lib-migrations/handoffs/finder-comments.md`
**Working-tree-at-start:** clean — no source changes since finder pass

---

## Pre-filter

Category `comments` declares `## Deterministic pre-filter: none`. Pre-filter step skipped per template.

---

## Summary

| Finding | Status | Confidence (final) |
|---------|--------|--------------------|
| lib-migrations-comments-1 | verified | medium (unchanged) |
| lib-migrations-comments-2 | uncertain | low → low (unchanged; evidence error noted) |

Two findings survive. Zero contradicted. One evidence inaccuracy in finding 2 (cited rg result was wrong — the term _does_ appear in the area, but the core claim remains valid). Finding 2 remains `uncertain` with a downgrade note.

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
       *
       ...
    references:
      - "src/lib/migrations/migrateSections.ts:65-66 — values/lostValues aliased, not spread-copied on entry"
      - "src/lib/migrations/migrateSections.ts:96-98 — new object only created when anyChanged is true"
      - "src/lib/migrations/migrateSections.ts:206-208 — migrateSectionInstance uses reference equality to detect changes (migrated !== sectionInstance), confirming the identity-preservation design is intentional"
      - "lsp: findReferences src/lib/migrations/migrateSections.ts:59:17 (migrateFieldsLevel) — confirmed call at src/main.tsx:237 does not use reference-equality check on the return value, so the imprecision does not affect runtime behaviour"
  what: "JSDoc says 'returns a new values/lostValues pair' but the function returns the original input references when no migration changes are applied."
  why: "A reader relying on the documentation could incorrectly assume new objects are always returned; code that performs reference-equality checks on the output (a common React pattern) would misread the contract."
  suggested_direction: "Qualify the return-value claim to reflect that original references are returned when nothing changed (mirrors the reference-equality optimisation documented in migrateSectionInstance)."
  tags: [fix]
  verifier_status: verified
  verifier_notes: >
    LSP hover at migrateSections.ts:59:17 confirms the JSDoc text rendered in editor tooling
    reads exactly "Mutates nothing — returns a new values/lostValues pair with all section-level
    migrations applied." Live source at lines 65-66 (alias assignment) and 96-98 (conditional
    spread) confirms that when `anyChanged` is false throughout the loop the function returns
    `{ values: currentValues, lostValues: currentLostValues }` where both are the original
    input references. LSP findReferences confirms 15 references across 3 files; the sole
    production call site (src/main.tsx:237) destructures into new bindings and passes them to
    React rendering — no reference-equality check — so there is no runtime impact, but the
    JSDoc claim is factually imprecise.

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
  verifier_status: uncertain
  verifier_notes: >
    The finder's cited rg evidence contains a factual error: "rg 'Option B' src/lib/migrations/
    — zero hits" is incorrect. Live rg confirms two hits — the flagged line in migrateSections.ts:12
    and a second occurrence in failures.ts:37 ("Added during ifm-7.6-review remediation M2 (Option
    B: bring TS into parity with PHP's symbol-level closed-enum declaration)"). The failures.ts hit
    is an entirely different design choice (parity-mode selection for closed-enum declaration), not
    a definition or contextualisation of the sibling-walker Option B. So while the cited evidence
    is factually wrong, the finder's core claim survives: neither occurrence of "Option B" in the
    area defines or cross-references the other; a reader of migrateSections.ts:12 still cannot
    determine what Option A was or which spec's Phase 3 is meant. "Option A" remains absent from
    the area. The finding is retained as uncertain (confidence stays low) because the erroneous
    rg citation was the primary evidence and the remaining support is contextual (git-log
    derivation, phase-tag contrast). The core claim is plausible but the cited evidence was
    imprecise.
```

---

## Coverage Gaps

Pre-filter is `none` — no deterministic candidate set to compare against. No coverage gaps can be surfaced from a pre-filter comparison.

The verifier's own read pass against the full source file (required for finding verification) did not surface new comment candidates that the finder clearly missed. The finder's excluded-candidates list accounts for all substantive comment blocks in the file. No coverage gap is noted.

---

## LSP Operations Performed

1. `hover src/lib/migrations/migrateSections.ts:59:17 (migrateFieldsLevel)` — confirmed the JSDoc text as rendered in editor tooling matches the finder's citation exactly. The "returns a new values/lostValues pair" language is live and visible.

2. `findReferences src/lib/migrations/migrateSections.ts:59:17 (migrateFieldsLevel)` — confirmed 15 references across 3 files (migrateSections.ts ×3, src/main.tsx ×2, migrateSections.test.ts ×10). Matches the finder's reported count. The main.tsx call at line 237 was read ±10 lines: no reference-equality check on the return value. Finder's claim confirmed.

---

## Git Status Confirmation

No source files modified. Deliverable written to `.context/praxis/audit/2026-06-12-1/areas/lib-migrations/handoffs/verifier-comments.md`. Finder file byte-identical to its pre-verification state.

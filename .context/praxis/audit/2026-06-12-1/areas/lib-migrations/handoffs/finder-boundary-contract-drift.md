# Finder: boundary-contract-drift — lib-migrations

**Audit run:** 2026-06-12-1
**Area:** lib-migrations (`src/lib/migrations/`)
**Category:** boundary-contract-drift
**Finder dispatch date:** 2026-06-12
**Working tree at start:** clean (no source changes since baseline at e110c6d0)

---

## Pre-filter result

The category declares `## Deterministic pre-filter: none` — type-level drift is a legibility and coherence judgment that `tsc --noEmit` cannot perform. The baseline type-check (`baseline/type-check.txt`) is clean; there are no tsc errors to guide candidate narrowing. Full source file set enumerated and examined.

**Candidate files examined:**
- `src/lib/migrations/failures.ts` — exports `REASON_TARGET_MISSING`, `REASON_TARGET_IS_ARRAY`, `REASON_SOURCE_MISSING`, `FailureReason`, `MigrationFailure`, `appendFailure`, `drainFailures`, `peekFailures`
- `src/lib/migrations/pathOptions.ts` — exports `PathOption`, `getPathOptions`
- `src/lib/migrations/runner.ts` — exports `migrateAfterReconcile` (no type exports beyond the function signature)
- `src/lib/migrations/migrateSections.ts` — exports `migrateFieldsLevel` (no independent type exports)
- `src/lib/migrations/path.ts` — exports `pathToDotted`, `dottedToPath` (no type exports)
- `src/types/index.ts` — exports `MigrationRule` (the primary migration wire-format type, defined at line 1109)

Cross-language parity reference files read (outside area boundary, per dispatch instruction):
- `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php`
- `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/SectionDescent.php`
- `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` (lines 2090–2147)
- `tests/fixtures/migrations/parity-cases.json`

---

## Summary

| Finding ID | File | Type | Drift Classification | Severity | Confidence |
|---|---|---|---|---|---|
| lib-migrations-bcd-1 | `src/lib/migrations/failures.ts:49-53` | `MigrationFailure` | self-contradictory | medium | high |

**1 finding — medium severity.**

---

## Findings

```yaml
- finding_id: lib-migrations-bcd-1
  file: src/lib/migrations/failures.ts
  line: "49-53"
  category: boundary-contract-drift
  severity: medium
  confidence: high
  evidence:
    deterministic:
      - tool: lsp
        command: "findReferences src/lib/migrations/failures.ts:49:13 (MigrationFailure)"
        result: "9 references across 3 files: failures.ts (declaration + buffer types), hooks/useMigrationFailureDrain.ts (consumer), lib/migrations/runner.test.ts (test fixture)"
      - tool: lsp
        command: "findReferences src/lib/migrations/failures.ts:42:14 (REASON_SOURCE_MISSING)"
        result: "2 references — declaration site and FailureReason union only; no external consumer"
    cited_code: |
      # TS MigrationFailure shape (src/lib/migrations/failures.ts:49-53)
      export type MigrationFailure = {
        sectionPath: Path
        rule: MigrationRule
        reason: FailureReason
      }

      # TS sectionPath convention — documented in migrateSections.ts:17
      # "sectionPath shape: [sectionHandle, sectionId]"
      # Set at migrateSections.ts:183:
      const sectionPath: Path = [sectionInstance.handle, sectionInstance.id]

      # TS consumer expectation — useMigrationFailureDrain.ts:15-18
      const sectionContext =
        failure.sectionPath.length > 0
          ? ` in section \`${String(failure.sectionPath[0])}\``
          : ''
      # — reads [0] as the section HANDLE (human-readable name)

      # PHP failure construction — RestController.php:2112-2117
      # ifm-7.5-review M3: tag per-instance failures with sectionPath.
      foreach ($result['failures'] as $failure) {
          $allInstFailures[] = array_merge($failure, [
              'sectionPath' => $instance['path'],
          ]);
      }
      # $instance['path'] is a SectionDescent breadcrumb:
      # e.g. ['page_tabs', 'content_tab', 'content', 0]
      # — [0] is the FIELD handle of the containing sections/children field,
      #   NOT the section instance handle that the TS consumer expects.

      # Parity fixture (tests/fixtures/migrations/parity-cases.json)
      # All failure expected cases use "sectionPath": [] — empty path only.
      # Non-empty sectionPath parity is NOT covered by the fixture.
    references:
      - "src/lib/migrations/failures.ts:49-53 (type declaration)"
      - "src/lib/migrations/migrateSections.ts:17 (sectionPath contract comment)"
      - "src/lib/migrations/migrateSections.ts:183 ([handle, id] assignment)"
      - "src/hooks/useMigrationFailureDrain.ts:15-18 (sectionPath[0] as handle)"
      - "site/web/app/plugins/wp-component-editor-pro/includes/RestController.php:2112-2117 (sectionPath override)"
      - "site/web/app/plugins/wp-component-editor-pro/includes/Migrations/SectionDescent.php:172-173 (path = [..., handle, idx])"
      - "tests/fixtures/migrations/parity-cases.json (all failure cases use sectionPath: [])"
  what: >
    MigrationFailure.sectionPath has two incompatible population shapes that are not encoded in the type: the TS
    migrateFieldsLevel/migrateSectionInstance path sets it to [sectionHandle, sectionId], while the PHP
    RestController override sets it to the SectionDescent breadcrumb path [fieldHandle, tabHandle?, ..., idx],
    and the parity fixture only pins the empty-path case.
  why: >
    The useMigrationFailureDrain consumer reads sectionPath[0] as the section handle to produce a human-readable
    toast message; when the PHP-originated path is [fieldHandle, ..., idx] the first element is a containing
    field handle, not the section handle — operators see a misleading section name in failure toasts for
    PHP-side section-scoped migrations, and the mismatch is invisible to TypeScript because Path is
    (string | number)[] with no structural constraint on shape or length.
  suggested_direction: >
    Introduce a typed discriminated shape for sectionPath (e.g. { kind: 'ts', handle: string, id: string } vs
    { kind: 'php', breadcrumb: (string | number)[] }) or align the PHP caller to produce the same
    [sectionHandle, sectionId] convention the TS side uses, and extend the parity fixture to cover non-empty
    sectionPath cases.
  tags: [fix, lesson-candidate]
  verifier_status:
  verifier_notes:
```

---

## Types examined and cleared (no finding)

The following exported types from the area were examined and do not meet any of the three drift classifications:

| Type | File:Line | Required fields | Optional fields | Verdict |
|---|---|---|---|---|
| `MigrationRule` | `src/types/index.ts:1109` | 1–2 (discriminated union, 2 variants) | 0 | Clean discriminated union; variants are structurally distinct (move vs delete). Not drift. |
| `PathOption` | `src/lib/migrations/pathOptions.ts:4` | 2 (`value`, `label`) | 0 | Minimal, coherent 2-field type. Not drift. |
| `FailureReason` | `src/lib/migrations/failures.ts:44` | 3-variant string union | — | All 3 variants declared as const (closed enum). Documented rationale for each. Not drift. |
| `REASON_SOURCE_MISSING` exported const | `src/lib/migrations/failures.ts:42` | — | — | Export is a forward-compat reserved constant, explicitly documented as future-use. Matches "Don't flag types with @deprecated or documented default" exclusion. Not drift. |

**Note on scope boundary:** `MigrationRule` is defined in `src/types/index.ts`, which is outside the `src/lib/migrations/` area path. It is included in the review because it is the primary migration wire-format type that the migrations modules consume and the PHP Runner mirrors; the dispatch instructions and recon plan explicitly name it as a contract type for this area's boundary-contract-drift pass. `Section`, `Field`, `Path`, and `SectionConfig` types (also in `src/types/index.ts`) were consulted for cross-boundary evidence but are not the primary migration contract types; they are not assessed for drift here as that would exceed the area boundary.

---

## Out-of-scope observations

1. **Parity fixture gap — non-empty sectionPath not tested.** `tests/fixtures/migrations/parity-cases.json` covers all runner algorithm cases with `sectionPath: []`. No fixture case exercises a non-empty sectionPath, which means the PHP RestController's `array_merge($failure, ['sectionPath' => $instance['path']])` override path (RestController.php:2114-2116) has no cross-language parity assertion. This is not a type-level finding (it is a test-coverage gap) but is load-bearing context for the lib-migrations-bcd-1 finding above.

2. **`buffer` in `failures.ts` is module-level mutable state.** The module-level `const buffer: MigrationFailure[] = []` at `failures.ts:55` is shared across all render cycles in a single JS module instance. This architectural pattern is acknowledged in the `drainFailures` JSDoc ("StrictMode double-mount cannot drain twice") and is tested. This is not a boundary-contract-drift finding, but it is a notable API design choice that callers of `drainFailures` must be aware of.

---

## Git status confirmation

No source files were modified during this audit. The deliverable is the only new file created.
Expected: `git status` shows only `.context/praxis/audit/2026-06-12-1/areas/lib-migrations/handoffs/finder-boundary-contract-drift.md` as untracked.

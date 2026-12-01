# Finder Handoff: boundary-contract-drift — lib-migrations

audit: 2026-06-11-1
area: lib-migrations
category: boundary-contract-drift
finder_agent: generator
date: 2026-06-11

## Pre-filter

Category declares `## Deterministic pre-filter: none` — type-level drift requires
legibility and coherence judgment that `tsc --noEmit` cannot perform. The baseline
type-check (`baseline/type-check.txt`) is clean (zero errors). The full file set was
used as the candidate set.

## Files read

Primary area (src/lib/migrations/):
- failures.ts — exports FailureReason, MigrationFailure, REASON_* consts, appendFailure, drainFailures, peekFailures
- path.ts — exports pathToDotted, dottedToPath (functions only, no exported types)
- pathOptions.ts — exports PathOption, getPathOptions
- runner.ts — exports migrateAfterReconcile (function only, no exported types)
- migrateSections.ts — exports migrateFieldsLevel (function only, no exported types)

PHP counterpart (cross-cutting read per recon plan):
- site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php
- site/web/app/plugins/wp-component-editor-pro/includes/Migrations/SectionDescent.php

REST layer (for wire-contract verification):
- site/web/app/plugins/wp-component-editor-pro/includes/RestController.php (migrations section)
- src/admin/mass-migration/MassMigrationPage.tsx (PendingChange, PreviewFailure, response interfaces)

Supporting type surface:
- src/types/index.ts (MigrationRule, Path, Section, Field)
- src/hooks/useMigrationFailureDrain.ts (MigrationFailure consumer)

## Exported types enumerated

### failures.ts

| Type | Required fields | Optional fields | Optional:required ratio |
|------|----------------|-----------------|------------------------|
| FailureReason | 3-variant union (string literals) | — | n/a |
| MigrationFailure | 3 (sectionPath, rule, reason) | 0 | 0:3 |

FailureReason is a 3-variant discriminated union (target-missing, target-is-array,
source-missing). Not proliferation — 3 variants, structurally distinct.

MigrationFailure: 3 required fields, 0 optional. No sprawl. Legible contract.

### pathOptions.ts

| Type | Required fields | Optional fields | Optional:required ratio |
|------|----------------|-----------------|------------------------|
| PathOption | 2 (value, label) | 0 | 0:2 |

Clean. No drift.

### path.ts, runner.ts, migrateSections.ts

No exported types — only exported functions. Not candidates for this category.

## Prompt-fragment judgment

1. **Field-count check**: No exported interface in the area has optional fields
   outnumbering required fields. MigrationFailure (3 req, 0 opt) and PathOption
   (2 req, 0 opt) are both clean. PASS.

2. **Discriminated-union check**: FailureReason has 3 variants — well below the
   8+ threshold for proliferation concern. Variants are structurally distinct
   (string literals forming a closed enum). PASS.

3. **Self-contradictory check**: No optional fields in the area's exported types.
   No multi-site absence/presence patterns to check. PASS.

4. **Cross-language contract check (cross-cutting scope per recon plan)**:

   **FailureReason / REASON_* constants**: byte-identical across TS and PHP.
   - TS (failures.ts:40-42): 'target-missing', 'target-is-array', 'source-missing'
   - PHP (Runner.php:51-53): same three string values. ALIGNED.

   **MigrationFailure shape vs PHP failure record**:
   The PHP Runner::migrateAfterReconcile returns failures inline as
   `['sectionPath' => [], 'rule' => $rule, 'reason' => string]` (Runner.php:125-140).
   The TS MigrationFailure = `{ sectionPath: Path; rule: MigrationRule; reason: FailureReason }`.
   Keys are identical; PHP always emits `sectionPath: []`; TS emits whatever
   sectionPath is passed to migrateAfterReconcile (default `[]`). ALIGNED at the
   runner-output level.

   **migrateAfterReconcile signature asymmetry (FLAGGABLE)**:
   The TS `migrateAfterReconcile` (runner.ts:217-228) accepts a fifth parameter
   `sectionPath: Path = []` that the PHP `Runner::migrateAfterReconcile` does NOT
   have. The PHP runner always hardcodes `'sectionPath' => []` in every failure
   record it emits (Runner.php:126, 135). The TS runner threads the caller-supplied
   sectionPath into the failure buffer.

   The two sides consequently produce failures with different sectionPath semantics:
   - TS: migrateSectionInstance passes `[sectionHandle, sectionId]` as sectionPath;
     failure records carry this operator-readable pair.
   - PHP: Runner always emits `sectionPath: []`; RestController overlays a descent
     breadcrumb via array_merge (RestController.php:1743-1748) post-hoc.

   The PHP RestController note (Runner.php:79) acknowledges "structural difference
   in how failures are surfaced" but frames it as "known mapping, not parity
   deviation." However, the failure records the two sides produce are NOT
   byte-identical — TS failure records from migrateAfterReconcile can carry a
   non-empty `[handle, id]` path while PHP Runner always emits empty; the TS
   `useMigrationFailureDrain` reads `failure.sectionPath[0]` to identify the
   section handle, a field the PHP runner never populates. The cross-source parity
   fixture asserts runner OUTPUT identity, not the sectionPath enrichment that only
   happens on the TS side. This is a boundary-contract drift: the TS public function
   signature has a parameter with no counterpart in the PHP mirror.

   **MigrationRule wire format**:
   TS (src/types/index.ts:1109-1111): `{ from: string; to: string } | { from: string; delete: true }`.
   PHP (RestController.php:328-338): validates `from` + (`to` or `delete`). ALIGNED.

   **Runner output return shape**:
   TS returns `{ values, lostValues }` (failures via module-level buffer).
   PHP returns `{ values, lostValues, failures }` (failures inline).
   This is documented in Runner.php:79 as a known structural difference. Not flagged
   as drift — the "Do NOT flag" list does not exclude it, but the recon plan's
   reasoning and Runner.php's explicit note treat it as intentional. Confidence is
   LOW here — the mapping is acknowledged but the asymmetry is real. See finding 1
   for the flag on the sectionPath parameter, which is the sharpest signal.

## Findings

```yaml
findings:
  - finding_id: lib-migrations-boundary-contract-drift-1
    file: src/lib/migrations/runner.ts
    line: "217-228"
    category: boundary-contract-drift
    severity: medium
    confidence: medium
    evidence:
      deterministic:
        - tool: none
          command: "pre-filter: none per catalogue entry"
          result: "no deterministic pre-filter available for this category"
      cited_code: |
        # TS runner.ts lines 217-228:
        export function migrateAfterReconcile(
          values: Record<string, Field>,
          lostValues: Record<string, Field>,
          fieldConfigs: SectionConfigField[],
          migrations: MigrationRule[],
          /** Optional context path identifying the section instance whose migrations
           *  are being applied. Threaded into `appendFailure` so operators can tell
           *  which section produced a failure. Shape: [sectionHandle, sectionId].
           *  Defaults to [] for the top-level (PostTypeConfig) call where no section
           *  context exists. */
          sectionPath: Path = [],
        ): { values: Record<string, Field>; lostValues: Record<string, Field> } {

        # PHP Runner.php lines 87-92 (no sectionPath param):
        public function migrateAfterReconcile(
            array $values,
            array $lostValues,
            array $fieldConfigs,
            array $migrations
        ): array {

        # PHP Runner.php lines 125-140 (always hardcodes sectionPath: []):
        $failures[] = [
            'sectionPath' => [],
            'rule'        => $rule,
            'reason'      => self::REASON_TARGET_MISSING,
        ];
        ...
        $failures[] = [
            'sectionPath' => [],
            'rule'        => $rule,
            'reason'      => self::REASON_TARGET_IS_ARRAY,
        ];

        # TS migrateSectionInstance (migrateSections.ts:183):
        const sectionPath: Path = [sectionInstance.handle, sectionInstance.id]
        # ...then passes to migrateAfterReconcile as fifth arg.

        # TS useMigrationFailureDrain.ts:16-17 reads sectionPath[0]:
        const sectionContext =
          failure.sectionPath.length > 0
            ? ` in section \`${String(failure.sectionPath[0])}\``
            : ''
      references:
        - "src/lib/migrations/failures.ts:49-53 — MigrationFailure type with sectionPath: Path"
        - "src/lib/migrations/migrateSections.ts:183 — sectionPath built as [handle, id]"
        - "src/hooks/useMigrationFailureDrain.ts:15-17 — reads sectionPath[0] for operator message"
        - "site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php:79 — comment acknowledges structural diff but scopes it to failure-surfacing mechanism, not sectionPath content"
        - "site/web/app/plugins/wp-component-editor-pro/includes/RestController.php:1743-1748 — PHP overlays sectionPath post-hoc as descent breadcrumb, not [handle, id]"
    what: "TS migrateAfterReconcile has a sectionPath parameter absent from the PHP mirror, causing the two sides to produce failure records with different sectionPath semantics."
    why: "The cross-source parity contract requires failure records to be byte-identical; the TS side emits [handle, id] for section-scoped calls while the PHP Runner always emits [] and the RestController separately overlays a descent breadcrumb — the two sides' sectionPath values are never equivalent for section-scoped migration failures."
    suggested_direction: "Align the sectionPath enrichment strategy: either add a sectionPath parameter to the PHP Runner so it can produce non-empty sectionPath values that match the TS shape, or document the two-tier enrichment (runner emits [], caller enriches) as the canonical contract and update the parity fixture to assert the runner-level empty-sectionPath invariant explicitly."
    tags: [fix, lesson-candidate]
    verifier_status:
    verifier_notes:
```

## Do NOT flag review

Checked against catalogue "Do NOT flag" list:

- `FailureReason` union (3 variants) — not proliferation; not flagged.
- `PathOption` (2 required fields) — not sprawl; not flagged.
- `MigrationRule` (2-variant discriminated union in src/types/index.ts) — not in area; not flagged.
- TS runner returns `{values, lostValues}` while PHP returns `{values, lostValues, failures}` — documented in Runner.php:79 as intentional structural difference in surfacing mechanism; backwards-compatible growth (PHP adds inline failures without removing return values); not flagged per "backwards-compatible growth" exclusion.
- `REASON_SOURCE_MISSING` declared but not emitted — explicitly documented as reserved/future-use in both TS and PHP; not flagged per "field marked @deprecated with replacement" analogy (reserved constants are documented intentional migration shapes).

## Out-of-scope observations

- `PendingChange` (MassMigrationPage.tsx:62-81) and `PreviewFailure` (MassMigrationPage.tsx:83-91) are the REST wire-contract interfaces consumed by the admin layer. `PendingChange` has 10 fields (8 required, 2 optional) with growth annotated across ifm phases. `PreviewFailure` lacks `postId`, `postTitle`, and `editUrl` that the PHP RestController injects into failure records at line 1743-1748 — these fields are emitted by the PHP but absent from the TS type. These types live in `src/admin/mass-migration/MassMigrationPage.tsx`, outside the lib-migrations area boundary, so they are not findings here. The php-pro-plugin boundary-contract-drift finder should assess these on the PHP side; the admin area's inconsistent-patterns finder may surface the TS side gap.

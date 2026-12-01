# Finder Handoff: boundary-contract-drift — php-pro-plugin

audit: 2026-06-11-1
area: php-pro-plugin
category: boundary-contract-drift
finder_agent: generator
date: 2026-06-11

## Pre-filter

Category declares `## Deterministic pre-filter: none` — the category targets
TypeScript type legibility and coherence, which a type-checker cannot assess.
However, the recon plan context for this area extends the category to cover
cross-language contract drift (PHP side of the TS/PHP migrations contract,
REST response shapes vs TS consumer types, and contracts-package implementation
drift). No executable pre-filter was available; the full in-scope PHP file set
was used as the candidate set.

## Scope boundary

In-scope files (read during this pass):
- `site/web/app/plugins/wp-component-editor-pro/` — full plugin
  - `wp-component-editor-pro.php` — entry file
  - `includes/Migrations/Runner.php`
  - `includes/Migrations/SectionDescent.php`
  - `includes/RestController.php` (all 2383 lines)
  - `includes/Bootstrap.php`
  - `includes/GlobalSectionsTableContract.php`
  - `includes/UsageTableContract.php`
- `packages/wpce-core/src/Contracts/Table.php`
- `packages/wpce-core/src/Contracts/ExtensionRegistry.php`
- `packages/wpce-core/src/Contracts/FieldType.php`
- `packages/wpce-core/src/ValueObjects/FieldTypeImpl.php`

Cross-cutting reads (per recon plan cross_cutting: true):
- `src/lib/migrations/runner.ts` — TS counterpart for Runner parity check
- `src/lib/migrations/failures.ts` — FailureReason / MigrationFailure types
- `src/admin/mass-migration/MassMigrationPage.tsx` — PendingChange, PreviewFailure interfaces

Supporting:
- `.context/praxis/audit/2026-06-11-1/areas/lib-migrations/handoffs/finder-boundary-contract-drift.md`
  — sibling finder's findings (to avoid duplicating TS-anchored findings)

Excluded per canonical exclusion set: `dist/`, `vendor/`.

## Files examined by contract surface

### Migrations cross-language contract

**Runner.php `migrateAfterReconcile` vs TS runner.ts `migrateAfterReconcile`**

TS signature (runner.ts:217-228):
```typescript
export function migrateAfterReconcile(
  values: Record<string, Field>,
  lostValues: Record<string, Field>,
  fieldConfigs: SectionConfigField[],
  migrations: MigrationRule[],
  sectionPath: Path = [],   // ← fifth parameter, no PHP counterpart
): { values: Record<string, Field>; lostValues: Record<string, Field> }
```

PHP signature (Runner.php:87-92):
```php
public function migrateAfterReconcile(
    array $values,
    array $lostValues,
    array $fieldConfigs,
    array $migrations
): array {  // no sectionPath parameter
```

PHP failure record emission (Runner.php:125-140):
```php
$failures[] = [
    'sectionPath' => [],   // always hardcoded []
    'rule'        => $rule,
    'reason'      => self::REASON_TARGET_MISSING,
];
// ...
$failures[] = [
    'sectionPath' => [],   // always hardcoded []
    'rule'        => $rule,
    'reason'      => self::REASON_TARGET_IS_ARRAY,
];
```

The lib-migrations sibling finder flagged this from the TS side (finding
`lib-migrations-boundary-contract-drift-1`). The PHP-side anchor is in Runner.php
itself: the four-parameter PHP mirror lacks the `sectionPath` contract slot that the
TS version exposes as a public API surface.

**SectionDescent.php vs TS reconcileFields**

SectionDescent.php is explicitly documented as NOT required to be byte-symmetric
with the TS walker (comment at SectionDescent.php:24: "Parity note: the TS and PHP
walkers are each their own implementation. Parity is on the Runner contract
(migrateAfterReconcile), not on the walker."). Not in scope for drift assessment.

**REASON_* constants: aligned**
- TS (failures.ts:40-42): 'target-missing', 'target-is-array', 'source-missing'
- PHP (Runner.php:51-53): same three string values, same names.
- No drift.

### REST response shape contract

**Preview failures shape: PHP emits vs TS consumer declares**

PHP `collectPreviewEntriesForPost` (RestController.php:1742-1748) merges four
additional keys into each failure record before appending to `$allFailures`:
```php
foreach ($result['failures'] as $failure) {
    $allFailures[] = array_merge($failure, [
        'postId'      => $postId,
        'postTitle'   => $postTitle,
        'editUrl'     => $editUrl,
        'sectionPath' => $sectionPath,
    ]);
}
```

The preview response (RestController.php:1661-1664) sends these enriched records
under the `failures` key:
```php
return new \WP_REST_Response([
    'pending_changes' => $pendingChanges,
    'failures'        => $allFailures,
], 200);
```

Each failure item's wire shape is therefore:
`{ sectionPath, rule, reason, postId, postTitle, editUrl }`

The TS consumer type `PreviewFailure` (MassMigrationPage.tsx:83-91):
```typescript
export interface PreviewFailure {
  sectionPath: Array<string | number>
  rule: { from: string; to?: string }
  reason: string
}
```

`postId`, `postTitle`, and `editUrl` are absent from `PreviewFailure` even though
the PHP emits them in every failure record in the preview response. The TS code
that renders failures (MassMigrationPage.tsx:471-476) only accesses `f.rule.from`,
`f.rule.to`, and `f.reason` — consistent with the declared type — but the PHP
wire shape carries three extra fields that the type does not model. This is a
response-shape drift: the PHP produces a richer failure object than the TS type
contract describes, making the TS type an underspecified model of the actual wire.

Note: `ApplyResponse.failures: PreviewFailure[]` (MassMigrationPage.tsx:109) and
`ApplyAllResponse.results[].failures: PreviewFailure[]` (MassMigrationPage.tsx:122)
reuse the same `PreviewFailure` type. The apply and apply-all failure paths
(RestController.php:1968-1973) only add `sectionPath` (not postId/postTitle/editUrl),
so those paths are more closely aligned with the type. The preview path is the
primary drift site.

### Contracts package implementation check

**GlobalSectionsTableContract.php / UsageTableContract.php → Table interface**
Both implement `get_name()` and `get_handle()` as declared in `Table.php`. No drift.

**Bootstrap.php → ExtensionRegistry interface**
`onRegister()` calls `register_table()` and `register_field_type()` — the two
methods declared in `ExtensionRegistry.php`. No drift.

**FieldTypeImpl.php → FieldType interface**
Implements `get_handle(): string` and `is_lazy(): bool` as declared. No drift.

## Prompt-fragment application notes

The category's prompt fragment targets TypeScript exported types. This area is PHP.
The recon plan explicitly extends boundary-contract-drift to cover the PHP/TS
cross-language surface, so the prompt fragment is adapted:

1. **Field-count check (adapted for PHP response shapes)**: The PHP failure record
   has 6 keys (`sectionPath`, `rule`, `reason`, `postId`, `postTitle`, `editUrl`)
   while the TS consumer type has 3. The 3 absent keys (`postId`, `postTitle`,
   `editUrl`) are fields the PHP emits but the TS type does not declare. FLAGGABLE
   — see Finding 2.

2. **Parameter count / signature check (cross-language)**: PHP `migrateAfterReconcile`
   has 4 parameters; TS has 5. The absent parameter (`sectionPath`) governs which
   `sectionPath` value appears in failure records — a public contract surface.
   FLAGGABLE — see Finding 1 (PHP anchor for the lib-migrations-boundary-contract-drift-1
   sibling finding).

3. **Contracts package implementation**: All three interfaces (`Table`, `ExtensionRegistry`,
   `FieldType`) are correctly implemented. PASS.

## Findings

```yaml
findings:
  - finding_id: php-pro-plugin-boundary-contract-drift-1
    file: site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php
    line: "87-92"
    category: boundary-contract-drift
    severity: medium
    confidence: high
    evidence:
      deterministic:
        - tool: none
          command: "pre-filter: none per catalogue entry"
          result: "no deterministic pre-filter available for this category"
      cited_code: |
        # PHP Runner.php:87-92 — four-parameter signature, no sectionPath:
        public function migrateAfterReconcile(
            array $values,
            array $lostValues,
            array $fieldConfigs,
            array $migrations
        ): array {

        # PHP Runner.php:125-140 — sectionPath hardcoded [] in every failure:
        $failures[] = [
            'sectionPath' => [],
            'rule'        => $rule,
            'reason'      => self::REASON_TARGET_MISSING,
        ];
        # ...
        $failures[] = [
            'sectionPath' => [],
            'rule'        => $rule,
            'reason'      => self::REASON_TARGET_IS_ARRAY,
        ];

        # TS runner.ts:217-228 — fifth parameter absent from PHP mirror:
        export function migrateAfterReconcile(
          values: Record<string, Field>,
          lostValues: Record<string, Field>,
          fieldConfigs: SectionConfigField[],
          migrations: MigrationRule[],
          sectionPath: Path = [],
        ): { values: Record<string, Field>; lostValues: Record<string, Field> }
      references:
        - "src/lib/migrations/runner.ts:217-228 — TS five-parameter signature"
        - "src/lib/migrations/failures.ts:49-53 — MigrationFailure type with sectionPath: Path"
        - "site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php:79 — PHP note acknowledges structural difference in failure surfacing"
        - ".context/praxis/audit/2026-06-11-1/areas/lib-migrations/handoffs/finder-boundary-contract-drift.md — sibling finding lib-migrations-boundary-contract-drift-1 (TS-side anchor)"
    what: "PHP Runner::migrateAfterReconcile has no sectionPath parameter, so it always hardcodes 'sectionPath' => [] in failure records, diverging from the TS mirror which threads a caller-supplied sectionPath into failures."
    why: "The cross-source-schema-parity contract (lesson weight 5) requires the PHP runner to produce failure records structurally aligned with the TS MigrationFailure shape; the TS runner can emit non-empty sectionPath values for section-scoped calls while the PHP runner cannot, making failure records from the two sides non-equivalent for the same input."
    suggested_direction: "Add a $sectionPath parameter to PHP Runner::migrateAfterReconcile so it can thread caller-supplied context into failure records, mirroring the TS signature; the RestController's post-hoc sectionPath overlay (array_merge at line 1743) would then be redundant and removable."
    tags: [fix, lesson-candidate]
    verifier_status:
    verifier_notes:

  - finding_id: php-pro-plugin-boundary-contract-drift-2
    file: site/web/app/plugins/wp-component-editor-pro/includes/RestController.php
    line: "1742-1748"
    category: boundary-contract-drift
    severity: low
    confidence: high
    evidence:
      deterministic:
        - tool: none
          command: "pre-filter: none per catalogue entry"
          result: "no deterministic pre-filter available for this category"
      cited_code: |
        # RestController.php:1742-1748 — PHP preview failure record emission:
        foreach ($result['failures'] as $failure) {
            $allFailures[] = array_merge($failure, [
                'postId'      => $postId,
                'postTitle'   => $postTitle,
                'editUrl'     => $editUrl,
                'sectionPath' => $sectionPath,
            ]);
        }
        # Wire shape: { sectionPath, rule, reason, postId, postTitle, editUrl }

        # MassMigrationPage.tsx:83-91 — TS PreviewFailure type:
        export interface PreviewFailure {
          sectionPath: Array<string | number>
          rule: { from: string; to?: string }
          reason: string
          // postId, postTitle, editUrl absent — not declared
        }

        # MassMigrationPage.tsx:1661-1664 — preview response sends $allFailures:
        return new \WP_REST_Response([
            'pending_changes' => $pendingChanges,
            'failures'        => $allFailures,
        ], 200);
      references:
        - "src/admin/mass-migration/MassMigrationPage.tsx:83-91 — PreviewFailure type declaration"
        - "src/admin/mass-migration/MassMigrationPage.tsx:465-478 — consumer renders f.rule.from, f.rule.to, f.reason only"
        - "src/admin/mass-migration/MassMigrationPage.tsx:109 — ApplyResponse.failures: PreviewFailure[]"
        - "site/web/app/plugins/wp-component-editor-pro/includes/RestController.php:1661-1664 — preview response shape"
    what: "The PHP preview endpoint's failure records include postId, postTitle, and editUrl that the TS PreviewFailure interface does not declare, making the TS type an underspecification of the actual wire shape."
    why: "An underdeclared consumer type silently permits callers to miss fields that the API emits; if a future UI iteration needs postId or postTitle to link failure rows to the affected post, the type provides no signal that these fields are available."
    suggested_direction: "Extend the TS PreviewFailure interface to declare postId, postTitle, and editUrl as optional fields to match the PHP wire shape, enabling the consumer type to accurately model what the API sends."
    tags: [fix]
    verifier_status:
    verifier_notes:
```

## Do NOT flag review

Checked against catalogue "Do NOT flag" list:

- `REASON_*` constants (3-variant closed enum): aligned across PHP and TS; not flagged.
- `UsageTableContract` / `GlobalSectionsTableContract` implement `Table` contract
  fully — no drift; not flagged.
- `FieldTypeImpl` implements `FieldType` correctly — not flagged.
- `Bootstrap::onRegister` uses only the two `ExtensionRegistry` methods declared
  in the interface — not flagged.
- PHP `migrateAfterReconcile` return type adds `failures` key not in TS return
  (TS returns `{values, lostValues}`; PHP returns `{values, lostValues, failures}`):
  documented in Runner.php:79 as intentional structural difference in failure
  surfacing; TS uses a module-level buffer, PHP returns inline. The recon plan's
  reasoning and Runner.php's comment treat this as a known mapping, not drift.
  Not flagged.
- `SectionDescent.php` asymmetry with TS `reconcileFields`: explicitly documented
  at SectionDescent.php:24 as intentional — parity is on the Runner contract, not
  the walker. Not flagged.

## Out-of-scope observations

- The `resolveScopeResources` return-type docblock (RestController.php:1349) omits
  the `'loader'` key from its `@return array{...}` annotation, but the method does
  return it (line 1428) and all three callers (lines 1593, 1870, 2062) consume it.
  This is a PHP-internal documentation gap, not a cross-language contract issue, and
  the method is private — no external contract surface is affected. Noted here for
  completeness; not a finding for this category.

- The `writePostData` failure path (RestController.php:2269) can emit
  `['reason' => 'meta-write-failed', 'rule' => null]` — a reason string not in the
  TS `FailureReason` union (`target-missing | target-is-array | source-missing`).
  However, `PreviewFailure.reason` is typed as `string` (not the closed enum), so
  the TS consumer accepts any string value. This is not a type-level contract
  violation — noted here only because 'meta-write-failed' could be added to the
  TS `FailureReason` union for completeness if that union is ever tightened. This
  belongs to the error-handling-theater category rather than boundary-contract-drift.

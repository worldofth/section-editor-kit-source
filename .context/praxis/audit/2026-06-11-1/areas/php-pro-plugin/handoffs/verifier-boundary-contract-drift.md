# Verifier Handoff: boundary-contract-drift — php-pro-plugin

audit: 2026-06-11-1
area: php-pro-plugin
category: boundary-contract-drift
verifier_agent: generator
date: 2026-06-11

## Verification Summary

- Findings received from finder: 2
- Verified: 2
- Uncertain: 0
- Contradicted: 0 (dropped)

## Deterministic Pre-filter

Category declares `## Deterministic pre-filter: none` — no executable pre-filter command available. Verification proceeded by direct source-file inspection of every cited location.

## Verification Notes

### Finding 1 — php-pro-plugin-boundary-contract-drift-1

**PHP Runner.php:87-92**: Read confirmed. The method signature is exactly four parameters (`$values`, `$lostValues`, `$fieldConfigs`, `$migrations`) with no `$sectionPath` parameter, matching the cited snippet verbatim.

**PHP Runner.php:125-140 (failure emissions)**: Read confirmed. Both `$failures[]` push blocks at lines 125-129 and 133-138 hardcode `'sectionPath' => []` as cited.

**TS runner.ts:217-228**: Read confirmed. The fifth parameter `sectionPath: Path = []` is present at line 227 with JSDoc commentary explaining it threads into `appendFailure` for section-scoped calls.

**Runner.php:79 (known mapping comment)**: Confirmed — the comment explicitly states the PHP/TS structural difference (PHP returns failures inline; TS uses a module-level buffer) is a "known mapping, not a parity deviation," but this comment addresses return-type structure, not the absent `sectionPath` parameter. The drift claim (TS can thread non-empty `sectionPath` into failures; PHP always emits `[]`) is not acknowledged as intentional by the comment. The finding stands.

**failures.ts:49-53 (MigrationFailure type)**: Confirmed — `MigrationFailure` has `sectionPath: Path`, structurally confirming that the TS side records a real path value when one is provided.

### Finding 2 — php-pro-plugin-boundary-contract-drift-2

**RestController.php:1742-1748 (array_merge adding postId/postTitle/editUrl/sectionPath)**: Read confirmed. The `array_merge` block at lines 1743-1748 exactly matches the cited snippet: four keys (`postId`, `postTitle`, `editUrl`, `sectionPath`) are overlaid onto each failure record before appending to `$allFailures`.

**RestController.php:1661-1664 (preview response)**: Read confirmed. The `WP_REST_Response` at lines 1661-1664 sends `$allFailures` under the `failures` key, meaning the enriched records (with `postId`/`postTitle`/`editUrl`) flow to the wire.

**MassMigrationPage.tsx:83-91 (PreviewFailure interface)**: Read confirmed. `PreviewFailure` declares only `sectionPath`, `rule`, and `reason` — `postId`, `postTitle`, and `editUrl` are absent from the interface.

**MassMigrationPage.tsx:471-476 (consumer access pattern)**: Read confirmed. The render accesses only `f.rule.from`, `f.rule.to`, and `f.reason` — consistent with the declared type, and confirming the three extra fields from the PHP wire shape are silently ignored by the current consumer.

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
    verifier_status: verified
    verifier_notes: "PHP signature at lines 87-92 confirmed four-parameter (no sectionPath); failure emissions at lines 125-129 and 133-138 confirmed hardcoding 'sectionPath' => []; TS signature at runner.ts:217-228 confirmed five-parameter with sectionPath threading into appendFailure; drift is real and exact as cited."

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

        # RestController.php:1661-1664 — preview response sends $allFailures:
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
    verifier_status: verified
    verifier_notes: "array_merge block at RestController.php:1743-1748 confirmed exact match; PreviewFailure at MassMigrationPage.tsx:83-91 confirmed three-field declaration with postId/postTitle/editUrl absent; preview response at lines 1661-1664 confirmed sending $allFailures to wire; drift is real and exact as cited."
```

## Coverage Gaps

No executable pre-filter exists for this category. The finder's scope boundary covered all PHP files in the pro plugin (excluding dist/ and vendor/) plus the TS cross-language counterparts. The following surfaces were within scope but were assessed as non-drifting by the finder; verifier spot-checks did not surface gaps:

- `REASON_*` constant alignment (PHP:51-53 vs failures.ts:40-42) — confirmed aligned
- `Table` interface implementations (`GlobalSectionsTableContract.php`, `UsageTableContract.php`) — finder confirmed compliant; not re-read
- `ExtensionRegistry` interface (`Bootstrap.php`) — finder confirmed compliant; not re-read
- `FieldType` / `FieldTypeImpl` — finder confirmed compliant; not re-read

One surface the finder did not explicitly check: the `collectPreviewEntriesForPost` callers (lines 1593, 1870, 2062 per the out-of-scope observation) and whether any apply-path failure enrichment paths in RestController.php introduce additional wire fields beyond `sectionPath`. The finder noted apply and apply-all failure paths (RestController.php:1968-1973) add only `sectionPath` (not `postId`/`postTitle`/`editUrl`), making them closer to the `PreviewFailure` type — but these lines were not independently verified by this verifier. This is flagged as a minor coverage gap for the synthesis layer.

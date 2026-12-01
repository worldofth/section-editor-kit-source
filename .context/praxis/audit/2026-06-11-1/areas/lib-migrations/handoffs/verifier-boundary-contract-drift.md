# Verifier Handoff: boundary-contract-drift — lib-migrations

audit: 2026-06-11-1
area: lib-migrations
category: boundary-contract-drift
verifier_agent: generator
date: 2026-06-11

## Verification Summary

Pre-filter: none (category declares no deterministic pre-filter; confirmed in `.frameworks/praxis/routes/audit/categories/boundary-contract-drift.md`).

Finder reported 1 finding. All cited source locations were read at ±10 lines of context. All cited code snippets match the live files byte-for-byte.

Verdict counts: verified=1, uncertain=0, contradicted=0.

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
    verifier_status: verified
    verifier_notes: "All cited code confirmed in live files: TS runner.ts lines 217-228 match exactly (five-parameter signature with sectionPath: Path = []); PHP Runner.php lines 87-92 match exactly (four-parameter signature, no sectionPath); PHP lines 125-140 confirm hardcoded sectionPath: [] in both failure branches; migrateSections.ts:183 confirms [handle, id] passed as fifth arg; useMigrationFailureDrain.ts:15-17 confirms sectionPath[0] read for operator message; RestController.php:1743-1748 confirms post-hoc array_merge overlay of sectionPath as descent breadcrumb."
```

## Coverage Gaps

No deterministic pre-filter exists for this category, so no pre-filter candidates to compare against the finder's output. The finder's Do-NOT-flag review was also checked: the five exclusions listed are correctly applied (FailureReason union, PathOption, MigrationRule, return-shape difference, REASON_SOURCE_MISSING reserved constant). No unchecked contract surfaces were identified within the lib-migrations area boundary.

The finder's out-of-scope observation about `PreviewFailure` in `src/admin/mass-migration/MassMigrationPage.tsx` (missing `postId`, `postTitle`, `editUrl` fields that the PHP RestController injects at lines 1743-1748) is confirmed as a real gap visible in the live source, but it falls outside the lib-migrations area boundary and is correctly deferred to other finders.

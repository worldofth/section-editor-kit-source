# Process Reflection — finder-boundary-contract-drift (lib-migrations)

**Dispatch:** 2026-06-12-1 / lib-migrations / boundary-contract-drift
**Agent:** finder
**Date:** 2026-06-12

---

## Tool-call friction

**No retries or failed calls.** All Read, Bash, LSP, and Write calls succeeded on first attempt.

**LSP availability:** TypeScript LSP server was available and responsive throughout. `findReferences` on `MigrationFailure`, `MigrationRule`, `REASON_SOURCE_MISSING`, `REASON_TARGET_MISSING`, `REASON_TARGET_IS_ARRAY`, `migrateAfterReconcile`, `migrateFieldsLevel`, and `PathOption` all returned results. LSP was the primary evidence mechanism for all symbol-usage claims — no text-search fallback was needed for TS files.

**PHP file access:** The dispatch instructions explicitly directed reading PHP files (`Runner.php`, `SectionDescent.php`) outside the area boundary for cross-language contract cross-referencing. These were read directly; no LSP coverage on PHP.

**Path discovery:** All file paths were known from the recon plan, area path, and the baseline `file-inventory.txt` reference. No discovery loops were needed.

---

## Candidate set navigation

The pre-filter is `none`, so the full source file set within `src/lib/migrations/` was the starting candidate set (5 files: `failures.ts`, `path.ts`, `pathOptions.ts`, `runner.ts`, `migrateSections.ts`). The primary migration contract type `MigrationRule` lives in `src/types/index.ts` (outside the area path) — the dispatch instructions and recon plan explicitly include it as a contract type for this category pass, so it was assessed. Accessing `src/types/index.ts` required reading a large file (~1500 lines); only the migration-relevant section (lines 1083–1251) was the judgment target.

The cross-language parity investigation (PHP Runner + RestController + SectionDescent) was the most productive part of the pass. The structural divergence in `sectionPath` population convention between the TS walker and the PHP RestController override was not visible from TS type signatures alone — it required reading the PHP caller's override logic at RestController.php:2112-2117 and comparing it to the TS consumer's `sectionPath[0]` expectation in `useMigrationFailureDrain.ts:17`.

---

## What went smoothly

- The LSP `findReferences` calls efficiently mapped every consumer of the key types without grep guesswork.
- The parity fixture (`tests/fixtures/migrations/parity-cases.json`) was immediately informative: all failure cases use `sectionPath: []`, which flagged the non-empty-path case as uninspected by the parity net.
- Reading `SectionDescent.php:172-173` confirmed the breadcrumb path format (`array_merge($pathSoFar, [$handle, $idx])`) quickly.

---

## No deviations from procedure.

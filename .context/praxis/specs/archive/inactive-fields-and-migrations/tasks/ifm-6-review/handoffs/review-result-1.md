# Review Result — ifm-6-review (Phase 6)

**Verdict**: REQUEST_CHANGES

**Report**: `.context/praxis/specs/inactive-fields-and-migrations/reviews/phase-6-review.md`

## Summary

Phase 6 implementation is sound on the load-bearing axes (FR-13 three-step ordering, free/premium boundary, REST endpoint auth, save_post bypass, scale baseline). All validation gates green: Vitest 1904/1904, PHPUnit free 404/404 + premium 203/203, type-check, lint, premium build, free-build leak audit (zero hits across three greps), Vite gate verified, `wp_update_post` audit returns zero hits, `use WCEPro` in free plugin returns zero hits.

AC-8 ("Mass migration works end-to-end"), AC-11 ("Indexer refreshable + last-indexed badge"), and AC-12 ("Free build excludes premium code") are all met by evidence.

**No Critical or High findings.** Five Medium findings warrant a review-fix step:

- **M1** — React island `preview_only` branches are dead code under ifm-6-3's new `applied:true` contract; refactor-replace discipline not applied across the cross-task contract shift (`src/admin/mass-migration/MassMigrationPage.tsx` lines 87–98, 155, 280–282, 432–444, 523–530, and `MassMigrationPage.test.tsx`'s preview_only test).
- **M2** — Playwright Test 4's banner assertion (`tests/e2e/premium/mass-migration-admin.spec.ts` lines 238–242) targets the dead `.wce-mass-migration__preview-only-banner` element; silently no-ops via the empty-pending-changes fallback. Couples with M1's cleanup.
- **M3** — Assumption Validation Log A2 still recorded as `Pending` in `spec.md` line 60 despite Phase 6's validation. Should shift to `Confirmed` citing ifm-6-3's save_post bypass tests + 0.12 s scale baseline.
- **M4** — `tests/e2e/fixtures/sections/mass-migration-test.yaml` is committed but cannot be consumed by migration REST endpoints (Bootstrap.php line 65 bypasses the `wpce/theme_directory` filter). Decide between follow-on infrastructure task or fixture removal.
- **M5** — Apply handler docblock could clarify single-rule (apply) vs full-list (apply-all) scope.

L1–L3 are cosmetic; fold into M1/M2 cleanup.

## Lesson Recommendations

- **`mysql-temporary-table-reopen`** (weight 2): KEEP. Three-layered defence prevented the trap in Phase 6's canonical surface; no regression.
- **`bundle-rebuild-precondition-for-typescript-regressions`** (weight 5): CONFIRM at 5. ifm-6-2's evaluator observed the precondition cleanly.
- **`playwright-spec-multi-layer-assertion-shape`** (weight 4): SHARPEN with a "contract-shift refresh" sub-clause (M2 evidence — Layer 1 assertion structurally present but pointed at a dead UI surface after a successor task's contract change).
- **`refactors-replace`** (weight 3): STRENGTHEN at the cross-task contract-shift boundary (M1 evidence — predecessor scaffolding must be cleaned at the contract-shift commit, not just within-task).
- **NEW candidate `predecessor-scaffolding-cleanup-at-contract-shift`** (weight 2/3): if the pattern surfaces a third time, formalise. Pre-emption suggested given Phase 7's likely contract-shift shape.

No other new lessons recommended.

## Template Catalogue Recommendations

- **Add `generator/rest-endpoint-php.md`** as first-class catalogue entry — two confirmed use cases (pa-7-3 global-sections CRUD + ifm-6-1 migrations); Phase 7 may tip into mandatory. **Priority: medium.**
- **Add `templates/generator/integration-sites-multi-surface.md`** — ifm-6-2's TS + PHP + Vite + Playwright integration-sites was load-bearing and likely repeats in ifm-7-1 / ifm-7-2. **Priority: medium.**
- **Extend `templates/documentation/deviation.md`** with "Write-strategy / hook-bypass deviation shapes" section. **Priority: low-medium.**
- **`templates/evaluator/php-cross-source-parity.md`** Phase 5 placeholder: deprecate or formalise before Phase 7. Flagged for ifm-review-full.
- **Add `generator/scale-test-php.md`** — only one current use case (ifm-6-3). **Priority: low; revisit on second use case.**
- **Update `wp-cross-plugin-hook-contract.md`** lesson detail with constructor-injection sub-pattern (ifm-6-1's `?\WCE\ConfigLoader` parameter).

## Process Improvement Recommendations

- **(ifm-6-1 evaluator suggestion)** Replace fixed `rg -F` method-name strings in audit prompts with broader regex patterns (e.g., `'rejects_unauthenticated|rejects_editor_role'`) to avoid false negatives from suffix variance.
- **(ifm-6-2 evaluator suggestion)** Replace single-line greps for multi-line PHP calls (e.g., `wp_localize_script(…)`) with multi-line context greps (`rg -B 2 -A 8 …`).
- **(ifm-6-1 generator suggestion)** Add the Bootstrap REST-server-collision pattern (`remove_all_actions('rest_api_init')` + `$GLOBALS['wp_rest_server'] = null`) to the REST integration-sites template.
- **(ifm-6-2 generator suggestion)** Add the `script_loader_tag` filter closure pattern for premium ESM bundles to the multi-surface integration-sites template.
- **(ifm-6-3 generator suggestion)** Replace the save_post counter sketch in integration-sites with the post-ID exclusion shape (`assertNotContains($postId, $firedPostIds)`).
- **(meta)** Task-creation prompts for cross-phase contract changes should include an explicit "cleanup obligation" pointer for the predecessor's scaffolding code paths — see M1 / M2.

## Validation Results (this review)

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `npm run type-check` exit 0. |
| Lint | PASS | `npm run lint` exit 0. |
| Vitest | PASS | 120 files / 1904 tests passed. |
| PHPUnit (free) | PASS | 404 tests / 1313 assertions. |
| PHPUnit (premium) | PASS | 203 tests / 1016 assertions. Scale baseline 0.12 s. |
| Build (premium) | PASS | `massMigrationAdmin-DGeN4FxE.js` chunk emitted. |
| Build (free, leak audit) | PASS | `rg -F` for `massMigration`, `MassMigrationPage`, `wce-mass-migration` in free dist — zero hits across all three. |
| Premium build restored after free-build audit | PASS | `npm run build:premium` re-run. |
| `wp_update_post` audit | PASS | Zero hits in `RestController.php`. |
| `use WCEPro` audit | PASS | Zero hits in free plugin tree. |
| FR-13 three-step ordering | PASS | Lines 1715 → 1730 → 1748 in `applyMigrationToPost`. |
| Vite gate | PASS | `massMigrationAdmin` inside `!isFreeBuild()`. |
| Handle pattern | PASS | `^[a-zA-Z_][a-zA-Z0-9_-]*$` present in args validators. |

## Next Step

Run the review-fix step against the five Medium findings (M1–M5). All five are individually small; the cumulative cleanup brings Phase 6 to a clean close and pre-empts Phase 7 from inheriting M1/M2's dead code.

After review-fix lands, Phase 6 closes and ifm-7-1 / ifm-7-2 can dispatch.

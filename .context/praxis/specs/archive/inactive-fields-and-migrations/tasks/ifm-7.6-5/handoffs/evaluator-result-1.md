# Evaluator result — ifm-7.6-5

## Verdict: PASS

---

## Phase 1 — Mechanical Checks

| Gate | Result | Notes |
|------|--------|-------|
| type-check | PASS | `tsc -b --noEmit` — clean |
| lint | PASS | `eslint .` — clean |
| test (Vitest) | PASS | 1964 tests, 123 test files — all pass |
| build | PASS | Both free + premium bundles clean; no TS source changes |
| php-test (free suite) | PASS | 406 tests (baseline) |
| php-test (premium suite) | PASS | 235 tests, 1260 assertions — all pass |
| testdox discovery | PASS | All 5 new methods discovered and named correctly |
| browser (Playwright) | PASS | 11/11 tests pass, wall-clock 33 s |

### PHPUnit testdox — 5 new methods confirmed

```
Section Descent (WCEPro\Tests\Migrations\SectionDescent)
 ✔ Collect section instances silently skips orphaned instances
 ✔ Collect section instances with all orphans returns empty array
 ✔ Collect section instances skips orphans inside tabs wrapper

Rest Endpoints (WCEPro\Tests\Migrations\RestEndpoints)
 ✔ Preview section scope excludes orphan instances from pending changes
 ✔ Preview section scope with stale index and all orphans returns empty pending changes
```

---

## Phase 2 — Browser (Playwright)

**Project**: `spot-check-premium` (correct — `tests/e2e/premium/` maps to both `kitchen-sink-premium` and `spot-check-premium`).

**Pre-dispatch checks**:
- Permalink structure: `/%postname%/` — nominal
- `site/web/app/mu-plugins/` — clean (no wce-e2e leftover)
- Bundle freshness: no TS/PHP production changes → no rebuild required
- No container env-var gaps

**Playwright run** (`tests/e2e/premium/mass-migration-admin.spec.ts`, `spot-check-premium`):
- 11/11 pass
- New test passes: `Orphan section instance robustness (ifm-7.6-5) › Preview with orphan + configured instances: orphan absent from pending_changes (Layer 1 + Layer 2)` — 3.1 s

**Post-run cleanup**:
- `git status site/web/app/mu-plugins/` — clean
- `git diff tests/e2e/fixtures/` — no diff (no fixture changes made)
- No wce-e2e mu-plugins left behind

---

## Phase 3 — Qualitative Code Review

### 1. Cross-source behavioral symmetry

**Claim**: TS-side and PHP-side walkers both silently skip orphaned section instances.

**Verified**:
- TS (`migrateSections.ts` line 90): `if (!matchingConfig) return sectionInstance` — inside a `.map()`. Orphan is returned unchanged; no migration applied; `anyChanged` stays false; array structure preserved.
- PHP (`SectionDescent.php` lines 157-159): `if ($sectionConfig === null) { continue; }` — inside a `foreach` accumulator. Orphan is not added to `$results`; not collected for migration processing.

**Symmetry assessment**: Behaviorally symmetric — both walkers exclude orphans from migration processing. The exact code shape differs because the two walkers have different roles: the TS walker is a full in-memory migration engine using `.map()` (orphans pass through unchanged), while the PHP walker is a REST-serving collector using `foreach` accumulation (orphans are skipped on collection). Both result in the same contract: orphans are not processed by migration rules.

The generator described this as "byte-symmetry" which overstates the code-level similarity, but the behavioral parity is correct and the comment in the new PHPUnit test accurately describes the TS counterpart. No finding on asymmetry of implementation shape — the difference is intentional per the `SectionDescent.php` doc comment ("The TS and PHP walkers are each their own implementation. Parity is on the Runner contract, not on the walker").

**Lessons `cross-source-schema-parity` (weight 5) and `section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5)**: satisfied. No asymmetry finding.

### 2. No orphan enumeration as pending changes

- `test_preview_section_scope_excludes_orphan_instances_from_pending_changes`: asserts `assertNotContains($orphanInstanceId, $changeIds)` and `assertCount(1, $data['pending_changes'])`. Orphan correctly excluded.
- `test_preview_section_scope_with_stale_index_and_all_orphans_returns_empty_pending_changes`: asserts `assertEmpty($data['pending_changes'])`. Clean.

### 3. No new orphan-reporting surface

- `rg "orphan" src/` — all hits are pre-existing (global-section orphan reconciliation hook, `lostValues` docs). Zero new entries.
- `rg -F "orphan" site/web/app/plugins/wp-component-editor-pro/includes/` — all hits are pre-existing (Bootstrap.php comment, Runner.php comment, SectionWalker.php, UsageIndexer.php). Zero new entries from this task.
- No admin notices, logs, or UI surface added. Silent-skip preserved on both sides.

### 4. PHPUnit test discovery

Confirmed via `--testdox --filter 'orphan|Orphan'`: 5 new methods discovered and passing (2 RestEndpoints + 3 SectionDescent).

### 5. Multi-layer Playwright assertion completeness

Both layers present and **unconditional** in the new describe block:
- **Layer 1** (HTTP status): `expect(previewResp.status(), ...).toBe(200)` — unconditional, executes before any guard
- **Layer 2** (response body): `expect(previewBody.failures, ...).toHaveLength(0)`, `expect(postChanges.length, ...).toBeGreaterThan(0)`, `expect(orphanInChanges, ...).toBe(false)`, and loop asserting all change sectionIds match the configured instance — all unconditional

No finding.

### 6. No path-find-then-loop walker in fixes

No production code changed. The existing config-tree-driven descent in `SectionDescent.php` was not modified. No new enumeration helpers. No finding.

### 7. Fixture-isolation discipline

The new `test.describe('Orphan section instance robustness (ifm-7.6-5)', ...)` block:
- Creates a throwaway post via WP-CLI with `--porcelain`
- Inserts a usage-index row scoped to that post only
- Tears down post + usage-index row in `try/finally`
- No shared state with the existing serial `Mass Migration admin` describe block (the new block is not in serial mode and creates independent data)
- Teardown errors swallowed (consistent with existing patterns in the file)

No finding.

### Standard audits

- `git diff --stat src/` — empty (no TS source changes)
- `git diff --stat site/web/app/plugins/wp-component-editor-pro/includes/` — empty (no PHP production changes)
- No barrel exports introduced
- No `console.log` in shipped code
- Import paths: no new imports added (test files only)
- `tests/e2e/fixtures/` diff — clean (no fixture modifications)

---

## Findings

None. All task-specific and standard audits pass.

---

## Summary

Outcome A confirmed: `SectionDescent::collectSectionInstances` has had the `if ($sectionConfig === null) { continue; }` guard since its initial implementation. The generator's claim is verified at the source level (SectionDescent.php lines 157-159). No production fix was needed.

The 5 new PHPUnit methods are well-structured, pin both the unit (SectionDescentTest) and REST-integration (RestEndpointsTest) boundaries, and all pass. The new Playwright describe block is correctly isolated, uses try/finally teardown, and confirms Layer 1 + Layer 2 unconditionally. No shared-state contamination with the existing serial describe block.

All six validation gates pass. Verdict: **PASS**.

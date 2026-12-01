# Code Review: inactive-fields-and-migrations - Phase 6: Mass migration admin (premium)

## Summary

Phase 6 delivers the premium mass-migration admin page end-to-end. Three implementation tasks executed cleanly across three commits (one iteration each, three pre-approved deviations, three discovery deviations, one correction deviation):

- **ifm-6-1** (`d697f0e6`) — Three `/wce/v1/migrations/*` REST routes (preview, apply, apply-all) in `wce/v1` namespace, all guarded by `manage_options`; handle-pattern validated against the FR-4 regex; 13 PHPUnit tests added covering happy path, auth-rejection, and scope-discriminator edges. Apply / apply-all initially returned a `preview_only: true` envelope as a scope-boundary scaffold.
- **ifm-6-2** (`768b1cdf`) — New Mass Migration admin submenu under Config Editor; React island at `src/admin/mass-migration/` (plan-vs-convention override succeeded — no `src/premium/` directory exists); Vite entry gated by `!isFreeBuild()`; Playwright spec at `tests/e2e/premium/mass-migration-admin.spec.ts` with Layer 1 UI + Layer 2 REST assertions; free-build leak audit clean.
- **ifm-6-3** (`932a1649`) — Replaced the `preview_only` envelope with the FR-13 three-step write strategy (`wp_save_post_revision` → `update_post_meta` → `UsageIndexer::index_post`); 7 new write-path test methods + 1 N=100 scale baseline (0.12 s); apply / apply-all responses changed to `{ applied, post_id, revision_id, failures }`.

All validation gates green: PHPUnit free 404/404, PHPUnit premium 203/203, Vitest 1904/1904, type-check / lint / build / free-build leak audit clean. FR-13 three-step ordering, `wp_update_post` absent, and the `use WCEPro` cross-plugin import audit all pass.

The review's load-bearing audits are clean. Findings are concentrated in audit-trail and stale-state issues left over from the ifm-6-2 → ifm-6-3 contract shift, plus the unshifted A2 row in the Assumption Validation Log.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` | +870/-9 | PASS — FR-13 three-step in correct order, `wp_update_post` absent, all three routes use `manage_options`, handle pattern present, PendingChange shape matches spec. |
| `site/web/app/plugins/wp-component-editor-pro/includes/AdminPages.php` | +151 | PASS — submenu registered before the global-config gate; render method has double `manage_options` guard; asset enqueue hook checks correct hook suffix; Vite manifest read pattern matches `enqueueSectionUsageListScript`. |
| `site/web/app/plugins/wp-component-editor-pro/includes/Bootstrap.php` | +6/-5 | PASS — RestController gets fourth `$configLoader` constructor argument; admin_enqueue_scripts wired for the new admin page. |
| `site/web/app/plugins/wp-component-editor-pro/wp-component-editor-pro.php` | +8 | PASS — sixth `script_loader_tag` filter closure for `wcepro-mass-migration-admin`, mirroring established premium-bundle pattern. |
| `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php` | new (929 lines, 20 test methods) | PASS — auth-rejection on all three endpoints; happy path + Layer 2 readback on apply / apply-all; save_post bypass verified via post-ID exclusion. |
| `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsScaleTest.php` | new (255 lines) | PASS — N=100 fixture posts; microtime + `assertLessThan(60.0, …)`; fwrite STDERR baseline log; fixture cleanup in tearDown; runs unconditionally under `make test`. |
| `src/admin/mass-migration/main.tsx` | new | PASS — mounts island; creates `.cf-section-editor` portal container per `portal-container-radix`. |
| `src/admin/mass-migration/MassMigrationPage.tsx` | new (549 lines) | PARTIAL — see M1 below. Component still carries `preview_only` branches that are dead code under ifm-6-3's `applied:true` contract. |
| `src/admin/mass-migration/MassMigrationPage.test.tsx` | new (280 lines) | PARTIAL — see M1. Tests still exercise the `preview_only` branches via module-level mock; tests pass, but the branches under test are no longer reachable in production. |
| `tests/e2e/premium/mass-migration-admin.spec.ts` | new (252 lines) | PARTIAL — see M2 below. Test 4 still asserts on "Write integration pending — preview only" banner that never renders against the new server contract; silently no-ops via the empty-pending-changes fallback. |
| `tests/e2e/fixtures/sections/mass-migration-test.yaml` | new | PASS — committed as test-data anchor; not currently consumed (Bootstrap ConfigLoader bypass documented as ifm-6-2 deviation 2). |
| `vite.config.ts` | +6 | PASS — `massMigrationAdmin` entry inside `!isFreeBuild()` gate. |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `npm run type-check` exit 0. |
| Lint | PASS | `npm run lint` exit 0. |
| Tests (Vitest) | PASS | 120 files / 1904 tests passed. |
| PHPUnit (free + premium) | PASS | Free 404/404 (1313 assertions); Premium 203/203 (1016 assertions). |
| Build (premium) | PASS | ✓ built in 3.00s; manifest includes `massMigrationAdmin-DGeN4FxE.js`. |
| Build (free) | PASS | Free dist contains no `massMigration` / `MassMigrationPage` / `wce-mass-migration` symbols. AC-12 satisfied. |
| Premium build restored | PASS | `npm run build:premium` re-run after free-build audit. |
| Playwright (premium spec) | NOT RE-RUN | ifm-6-2's evaluator-result-1 confirmed all 9 results (4 tests × 2 projects + 1 setup) passed; bundle-rebuild precondition observed. See M2 for stale-assertion finding. |

## What's Good

- **FR-13 three-step in correct order.** `RestController::applyMigrationToPost` (lines 1703–1755) invokes `wp_save_post_revision` (1715) → `update_post_meta` (1730) → `$this->indexer->index_post` (1748). Comment at line 1747 documents the ordering invariant ("index_post reads `_wce_data` fresh from post meta"). Helper extraction puts the three steps in one auditable place; both `handleMigrationsApply` (1582) and `handleMigrationsApplyAll` (1655) delegate identically.
- **`wp_update_post` is absent.** `rg -F 'wp_update_post'` against `RestController.php` returns zero hits. The save_post bypass is structurally enforced.
- **REST endpoint auth uniformity.** All three migrations routes share a `$manageOptionsPermission` closure (line 242) with an inline comment ("⚠ MUST be manage_options — migrations write to post meta and bypass save_post"). PHPUnit covers unauthenticated rejection (401) and editor-role rejection (403) for each endpoint.
- **save_post bypass verified by test.** `test_apply_does_not_fire_save_post` (line 783) registers a `save_post` listener that tracks every fired post ID and asserts the original post ID is NOT in the list — correctly handling the WP-internal save_post that fires for the revision post. The integration-sites' suggested count=0 assertion was corrected to post-ID exclusion semantics during iter-1 — this is documented as ifm-6-3's only deviation.
- **Free-build leak audit clean.** Three greps against `site/web/app/plugins/wp-component-editor/dist/assets/` for `massMigration`, `MassMigrationPage`, and `wce-mass-migration` all return zero hits after a fresh free build. Vite entry gated correctly behind `!isFreeBuild()`. AC-12 satisfied.
- **`use WCEPro` audit clean.** Free plugin tree has zero `use WCEPro` hits. Cross-plugin direction (free→premium-imports-free) preserved.
- **Scale-test baseline captured.** N=100 fixture posts, `microtime(true)` start/stop, `assertLessThan(60.0, $elapsed)` threshold with `fwrite(STDERR, …)` baseline log. Observed elapsed: 0.12 s — three orders of magnitude under the loose threshold. Fixture cleanup via tearDown using `wp_delete_post($id, true)`.
- **Premium-suite-default-test discipline preserved.** Both `RestEndpointsTest` and `RestEndpointsScaleTest` discovered and run unconditionally under `make test` — no per-class env-var gates. Premium suite count increased from 195 (Phase 5 close) to 203 (Phase 6 close), consistent with the +8 expected from 7 write-path methods + 1 scale baseline.
- **Bundle-rebuild precondition observed in ifm-6-2 evaluator.** Evaluator handoff explicitly shows `npm run build:premium` between source edits and Playwright dispatch; content-hash transitions confirmed idempotency.
- **Playwright multi-layer assertion shape applied.** ifm-6-2's spec has Layer 1 UI assertions paired with Layer 2 `page.request.get` / `page.request.post` calls using the `wcpMassMigration.nonce` for direct REST readback.
- **Handle pattern uniformity.** All migration-related arg validators reuse `'/^[a-zA-Z_][a-zA-Z0-9_-]*$/'` (FR-4 invariant); scope arg uses the same pattern inside its `^(section|content-type):…$` envelope.
- **PendingChange shape parity.** `buildPendingChange` (line 1198) builds the response array with the spec's exact key order (`postId`, `postTitle`, `editUrl`, `rule`, `currentValue`, `proposedShape`, `pathFrom`) and conditionally appends `pathTo` only when `isset($rule['to'])` — matching the FR-11 omission contract.
- **Plan-vs-convention override succeeded.** `src/premium/` does not exist on disk; the React island lives at `src/admin/mass-migration/` matching the established `section-usage-list` / `global-sections-list` / `sections-list` convention. No half-implementation across two locations.
- **MySQL TEMPORARY-table trap avoided.** Phase 6's new code uses no UNION / self-JOIN / correlated subquery against any `wpdb` table that aliases it more than once. The pre-existing `handleGetSectionsRanked` UNION pattern (commented in detail at line 986) is unchanged. `rg "wp_posts AS|wp_postmeta AS|wce_section_usage AS"` against Phase 6's new files returns zero hits.

---

## Section 1: Code Findings

Issues found in the code changes. Findings are categorised by severity and numbered sequentially.

### Critical (C)

None. FR-13 three-step ordering holds; `wp_update_post` is absent; all three migrations routes use `manage_options`; free-build dist contains no premium symbols; Vite gate correctly placed.

### High (H)

None. PendingChange shape matches the spec; handle pattern matches FR-4; no MySQL TEMPORARY-table reopen trap in new code; save_post bypass test present and asserts correctly.

### Medium (M)

#### M1 — `preview_only` dead-code branches retained in React island and unit tests after ifm-6-3 contract change

`src/admin/mass-migration/MassMigrationPage.tsx` still declares `preview_only?: true` on `ApplyResponse` and `ApplyAllResponse` (lines 87, 98), models a `RowApplyStatus` of `{ status: 'preview_only'; response: ApplyResponse }` (line 155), branches on `resp.preview_only` in `handleApplyRow` (lines 280–282), and renders a "Write integration pending — preview only" banner via the `.wce-mass-migration__preview-only-banner` class (lines 523–530, 432–444). ifm-6-3 changed the server contract — apply and apply-all now always return `{ applied: true, … }`, never `preview_only: true`. The React branches and banner are therefore unreachable in production.

`MassMigrationPage.test.tsx` still has a test titled `'shows "Write integration pending" banner for preview_only apply response'` that exercises the dead branches by feeding `preview_only: true` into the mock. The test passes because the React code still has the branch — it does not test anything the server will produce after ifm-6-3.

**Impact**: dead code paths shipped to production; future readers reasonably infer the server may still emit `preview_only`; the Vitest test gives false confidence that a wire-level scenario is covered when it is not. Refactor-replace discipline (`refactors-replace` lesson, weight 3) was not applied at the ifm-6-3 boundary.

**Fix**: in `MassMigrationPage.tsx`, remove `preview_only` from `ApplyResponse` / `ApplyAllResponse`, drop the `preview_only` row state, fold the banner into a single `applied` success indicator, and align the rebuild-button + banner conditional rendering. In `MassMigrationPage.test.tsx`, remove the dead-branch test and (optionally) add a test for the new applied-true contract. Worth pinning the cleanup as a review-fix item.

#### M2 — Playwright Test 4 still asserts on "Write integration pending" banner that the new server contract no longer triggers

`tests/e2e/premium/mass-migration-admin.spec.ts` Test 4 (lines 185–251) asserts on `.wce-mass-migration__preview-only-banner` (line 238) and `.toContainText('Write integration pending — preview only')` (line 242). Per M1 above, ifm-6-3's contract change means this banner cannot render against the live server response. The assertion is dead-on-arrival after ifm-6-3.

The test does not fail because of the conditional structure: it only asserts on the banner when there are pending changes (`applyCount > 0`); the `hero` section used as fixture has no migration rules in the live theme, so `applyCount` is zero and the assertion path is skipped via the else branch. The Layer 2 REST assertion against `/migrations/apply` with `post_id: 99999` (line 202) is the only assertion actually exercised — and it accepts any of 200 / 400 / 404, which trivially passes.

**Impact**: Test 4 is a silent no-op for the apply-action UI path. The bundle-rebuild precondition + Playwright dispatch are both fine; the test simply asserts nothing useful against the new contract.

**Fix**: replace the banner assertion with one that matches the new contract — `expect(page.locator(/* the new "Applied" indicator */)).toBeVisible()` against `'.wce-mass-migration__applied'` (which would need adding to the component) or against the inline `"Applied"` text in the current row-status td (component line 532). Couple with M1's component cleanup so the assertion targets the production-reachable shape. Bundle rebuild is still required before re-dispatch.

#### M3 — Assumption Validation Log row A2 still `Pending` despite Phase 6's validation

`.context/praxis/specs/inactive-fields-and-migrations/spec.md` line 60 records A2 ("Bypassing `save_post` + `wp_save_post_revision()` per post is the correct mass-migration write strategy") as `Pending`. Phase 6 implemented the bypass, verified it does not fire `save_post` for the target post, captured a 0.12 s baseline across 100 posts, and exercised the path through real `wp_save_post_revision` / `update_post_meta` / `index_post` calls in the WP test harness. The empirical validation is in place; the spec's audit trail does not reflect it.

**Impact**: future readers (and ifm-7 / ifm-review-full) cannot tell from the spec whether the assumption was validated or whether it remains an open risk. The audit trail decouples from the implementation evidence.

**Fix**: update A2 to `Confirmed`, name the validation method (ifm-6-3's `test_apply_does_not_fire_save_post`, `test_apply_creates_revision_before_write`, `test_apply_refreshes_index_after_write`, and `RestEndpointsScaleTest::test_apply_all_scale_baseline_100_posts`), and quote the outcome (save_post bypass for the target post; revision created via `wp_save_post_revision`; index refreshed via explicit `index_post` call; 100-post baseline 0.12 s under a 60 s loose threshold). The ifm-6-3 progress session (session-019) already contains the supporting facts; the spec edit is a one-row update.

#### M4 — `tests/e2e/fixtures/sections/mass-migration-test.yaml` fixture committed but never wired to migration endpoints

ifm-6-2 deviation 2 documents that the e2e-fixtures mu-plugin's `wpce/theme_directory` filter is never invoked for migration REST endpoints because `Bootstrap.php` line 65 calls `new ConfigLoader(get_template_directory())` directly. The fixture YAML at `tests/e2e/fixtures/sections/mass-migration-test.yaml` is shipped (23 lines) but cannot be consumed by `/wce/v1/migrations/preview?section=mass-migration-test` against the Docker site. The Playwright spec falls back to the live theme's `hero` section.

**Impact**: dormant fixture file with no current consumer; future readers may attempt to use it and discover the Bootstrap gap mid-run. Not a regression introduced in this phase, but a flag for follow-on infrastructure work or fixture removal.

**Fix (one of two)**:
1. Open a follow-on infrastructure task to thread `apply_filters('wpce/theme_directory', get_template_directory())` through `Bootstrap.php` line 65 so the fixture becomes consumable. This unblocks future Phase 7 migration scenarios that want predictable test data.
2. Or remove the dormant fixture and add a one-line note in the integration-sites file for ifm-7-1 that migration REST tests rely on real theme sections.

The current state is workable but leaves an undocumented surprise.

#### M5 — Apply / apply-all do not run runner with the full migrations list when `value_override` is provided

In `handleMigrationsApply`, the request body's `rule` field is treated as the single rule to apply (line 1580 passes `[$rule]` to the runner). When `value_override` is supplied, only that single rule runs — the rest of the scope's migrations are not exercised. This is consistent with the FR-12 manually-edit shape (which is a Phase 7 surface) and is documented in the ifm-6-1 task-creation notes. No bug, but the helper's docblock could be clearer about the single-rule scope of the apply endpoint vs the full-list scope of apply-all.

**Impact**: minor — the contract is correctly implemented; the docstring could pre-empt the question.

**Fix**: add a one-line sentence to the apply handler's docblock — "When `value_override` is null, only the single rule from the request body is applied; the full migration list is exercised only by apply-all." Low-effort, raises code legibility.

### Low (L)

#### L1 — `error_log` rather than structured logging in `applyMigrationToPost`

Line 1718 calls `error_log(sprintf('[WCE] wp_save_post_revision(%d) returned WP_Error: %s', …))` when the revision step fails. The free / premium codebase does not have a structured logging facility (no `Monolog` or similar), so `error_log` is consistent with existing practice — but it's worth flagging that a future logging pass should adopt a consistent prefix across all premium code. The `[WCE]` prefix here matches existing precedent.

**Impact**: cosmetic.

**Fix**: none required this phase; flag for future logging review.

#### L2 — Duplicate comment in `enqueueMassMigrationAssets`

`AdminPages.php` lines 824–830 contain a duplicated three-line comment block ("Version must be null for ESM modules…"). The repetition is harmless but adds clutter.

**Impact**: cosmetic.

**Fix**: delete the duplicated block.

#### L3 — `RankedSection.identifier` / `RankedSection.handle` / `RankedSection.is_global` typed as optional in MassMigrationPage but always present in the server contract

The TS interface (lines 109–116) marks `identifier?`, `handle?`, and `is_global?` as optional, but the PHP `handleGetSectionsRanked` always emits both `handle` and `kind` per row. Tightening to required would shrink the consumer's null-check burden.

**Impact**: cosmetic; no runtime issue today.

**Fix**: align the TS shape with the server contract in a future cleanup task or as part of M1's React cleanup.

### Process Observations

#### Common Friction Points

Aggregating across the six process-reflection files in Phase 6:

1. **rg pattern strictness vs multi-line PHP / generator name suffixes.** Three reflections (ifm-6-1 evaluator, ifm-6-2 evaluator, ifm-6-1 evaluator's auth-rejection grep) flagged that prompt-prescribed `rg -F` patterns failed to match the generator's actual artefact shape — auth-rejection method names had suffix variants, `wp_localize_script(…wcpMassMigration…)` spans nine lines and a single-line pattern returned nothing, and `readPostEditorData` regex queries returned empty results. The pattern is robust: hard-coded grep strings in audit prompts go stale faster than the artefacts they target.
2. **REST server singleton collision in PHPUnit setUp.** ifm-6-1's generator reflection reports 3 iterations debugging the 404-from-stub-route problem because Bootstrap pre-registers the real RestController at `plugins_loaded`. The fix (`remove_all_actions('rest_api_init')` + `$GLOBALS['wp_rest_server'] = null`) is now documented as a deviation but should propagate to the integration-sites template.
3. **`wp_save_post_revision` internals surprise.** ifm-6-3's generator reflection reports the iter-1 save_post-counter test failed with `count=2` because `wp_save_post_revision` fires `save_post` for the revision post. The fix (post-ID exclusion) is correct and documented; the integration-sites' suggested count=0 assertion was the trigger for the iteration.
4. **`script_loader_tag` filter pattern discovery.** ifm-6-2's generator spent one iteration discovering that premium ESM bundles require a `script_loader_tag` filter closure (not `wp_script_add_data`). The pattern was not in the integration-sites file; the generator had to inspect the existing filter block in `wp-component-editor-pro.php` to discover the convention.

#### Effective Patterns

1. **Three-layered defence on FR-13 forbidden patterns.** Generator prompt directive + integration-sites quote + evaluator confirmatory grep collectively guaranteed zero `wp_update_post` hits across all three iterations and three tasks. The discipline is observable in the prompt design and held without regression.
2. **Bundle-rebuild precondition explicit in ifm-6-2 evaluator.** The lesson (weight 5) was named in the evaluator prompt and observed in the evaluator handoff. No false-negative regressions.
3. **Plan-vs-convention override at task-creation time.** ifm-6-2's task-creation explicitly overrode the plan's `src/premium/MassMigrationPage.tsx` to `src/admin/mass-migration/main.tsx`, citing existing precedent. The generator followed the override; no half-implementation. This is a clean example of the integration-sites file's authority over plan prose.
4. **Helper extraction in ifm-6-3.** `applyMigrationToPost` extraction kept the three-step write logic in one place for audit. Refactor-replace discipline applied correctly to the apply / apply-all handlers.
5. **`--testdox` discovery confirmation.** All three tasks ran `--testdox` to confirm test methods are discovered and named meaningfully. Verifies the premium-suite-default-test discipline at the evaluator level.

#### Prompt Improvement Recommendations

1. **(from ifm-6-1 evaluator)** Replace fixed `rg -F` test-method-name strings with broader pattern matches in audit grep commands — e.g., `rg -n 'rejects_unauthenticated|rejects_editor_role' …` instead of full method names. Avoid false negatives from suffix variation.
2. **(from ifm-6-2 evaluator)** Replace single-line `rg "wp_localize_script.*wcpMassMigration"` patterns with multi-line context greps — `rg -B 2 -A 8 'wcpMassMigration' …`. Multi-line PHP calls span boundaries that single-line patterns miss.
3. **(from ifm-6-1 generator)** Add a sub-section to `integration-sites.md` for premium REST endpoint tests documenting the Bootstrap-collision pattern: "When the test class registers a new REST route that the Bootstrap also registers, setUp must `remove_all_actions('rest_api_init')` and reset `$GLOBALS['wp_rest_server']` before registering the stub controller. The RestControllerTest pattern works only because global-sections routes are gated on globalConfig; unconditional routes need this fix."
4. **(from ifm-6-2 generator)** Add a sub-section to `integration-sites.md` documenting the `script_loader_tag` filter closure pattern for every new premium ESM bundle. The current convention is invisible to readers who haven't encountered it before.
5. **(from ifm-6-3 generator)** Replace the save_post-bypass counter example in integration-sites with the post-ID exclusion shape: `assertNotContains($postId, $firedPostIds)`. The count=0 assertion is incorrect because `wp_save_post_revision` fires `save_post` for the revision.
6. **(meta)** ifm-6-2's `preview_only` scaffolding survived ifm-6-3's contract change — see M1 / M2 in Section 1. The task-creation prompts for cross-phase contract changes should include an explicit "cleanup obligation" pointer for the predecessor's scaffolding code paths.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**ifm-6-1** (prescribed: `wp-cross-plugin-hook-contract`, `premium-suite-default-test`, `host-vs-container-path-discipline`):
- **`wp-cross-plugin-hook-contract`** (weight 3): Single `use WCE\ConfigLoader` import; no `use WCEPro\…` in free tree (audited zero hits). Direction preserved (free→premium-imports-free). Evidence: `rg -F 'use WCE\\ConfigLoader' RestController.php` returns 1 hit at the namespace import line. **Verdict: Effective.**
- **`premium-suite-default-test`** (weight 2): `RestEndpointsTest` discovered via `--testdox` (13 methods), no env-var gates. Evidence: ifm-6-1 evaluator handoff lists all 13 methods discovered. **Verdict: Effective.**
- **`host-vs-container-path-discipline`** (weight 3): stub ConfigLoader constructed with `/tmp` as `themeDir`; no host-relative or `/var/www/html` paths in test file. **Verdict: Effective.**

**ifm-6-2** (prescribed: `wp-cross-plugin-hook-contract`; applied: `bundle-rebuild-precondition-for-typescript-regressions`, `playwright-spec-multi-layer-assertion-shape`, `portal-container-radix`, `mock-referential-stability`):
- **`wp-cross-plugin-hook-contract`** (weight 3): submenu placed before global-sections gate; menu owner relationship preserved (premium adds submenus only); admin_menu hook chain unchanged. **Verdict: Effective.**
- **`bundle-rebuild-precondition-for-typescript-regressions`** (weight 5): explicit `npm run build:premium` between source edits and each Playwright dispatch; content-hash transitions verified. Evidence: ifm-6-2 evaluator handoff explicitly shows the rebuild. **Verdict: Effective.**
- **`playwright-spec-multi-layer-assertion-shape`** (weight 4): Layer 1 UI + Layer 2 REST pair present in Tests 2 and 4. Caveat: M2 above notes Test 4's Layer 1 assertion is now dead under ifm-6-3's contract — the discipline is applied but the assertion target needs refresh. **Verdict: Partially Effective.**
- **`portal-container-radix`** (weight 2): `cf-section-editor` portal container created on `document.body`; passed as prop even though no Radix Dialog is opened in ifm-6-2 (scaffolding for ifm-7-2). **Verdict: Effective.**
- **`mock-referential-stability`** (weight 2): `vi.stubGlobal('wp', { apiFetch: mockApiFetch })` at module scope; module-level response constants. **Verdict: Effective.**

**ifm-6-3** (prescribed: `mysql-temporary-table-reopen`; applied: `handoff-runtime-read`, `premium-suite-default-test`, `host-vs-container-path-discipline`, `test-failures-never-out-of-scope`):
- **`mysql-temporary-table-reopen`** (weight 2): zero UNION / self-JOIN / correlated subquery in ifm-6-3's new code. The trap surface was Phase 6's canonical risk; the three-layered defence (prompt + integration-sites + evaluator) held. **Verdict: Effective (prevented).**
- **`handoff-runtime-read`** (weight 5): ifm-6-3 generator's reflection explicitly lists ifm-6-1 + ifm-6-2 handoff reads before drafting; load-bearing for the `value_override` strategy, constructor injection of `$this->indexer`, and setUp pattern. **Verdict: Effective.**
- **`premium-suite-default-test`** (weight 2): `RestEndpointsScaleTest` runs unconditionally under `make test`; --testdox confirms the scale method by name. **Verdict: Effective.**
- **`host-vs-container-path-discipline`** (weight 3): scale-test stub ConfigLoader uses `/tmp`; no YAML fixture path. **Verdict: Effective.**
- **`test-failures-never-out-of-scope`** (weight 5): the iter-1 save_post-counter test failure was diagnosed and corrected in scope (post-ID exclusion semantics), not weakened or skipped. **Verdict: Effective.**

### Suggested Actions

- **`mysql-temporary-table-reopen` (weight 2) — KEEP weight.** Phase 6 was the canonical trap surface and the trap was prevented through the three-layered defence. Keeping the lesson at weight 2 is correct — it's a reproducible established trap, and it stays at 2 until/unless another reopening incident surfaces elsewhere. No change recommended.

- **`bundle-rebuild-precondition-for-typescript-regressions` (weight 5) — CONFIRM at 5.** ifm-6-2's evaluator dispatch observed the precondition cleanly; no regressions. The lesson's procedural codification (Step 2.5 in `playwright-deliberate-regression-audit.md`) held across all four Playwright tests. Keep weight 5.

- **`playwright-spec-multi-layer-assertion-shape` (weight 4) — SHARPEN with a contract-shift refresh sub-clause.** M2 above is a counterexample where Layer 1's assertion was structurally present but pointed at a banner the new server contract no longer triggers. The lesson should note: "When a predecessor task scaffolded the UI surface against an interim contract (e.g., `preview_only: true`) and a successor task changes the contract (e.g., to `applied: true`), the spec's Layer 1 assertion must be refreshed in lockstep with the contract change. A pass-by-fallthrough (e.g., zero pending changes → assertion path skipped) is not a passing layer." This is a concrete add for the lesson detail file.

- **`refactors-replace` (weight 3) — STRENGTHEN at the cross-task contract-shift boundary.** ifm-6-3 refactored the apply / apply-all handlers' return shape from `preview_only: true` to `applied: true`, but did not propagate the refactor to ifm-6-2's React island (the `preview_only` branch and banner are dead code in production). The lesson currently scopes to "refactors within a task"; M1 / M2 are evidence that the discipline needs to extend to "refactors at a cross-task contract boundary — predecessor scaffolding must be cleaned up at the contract-shift commit." Worth adding a paragraph to the lesson detail.

- **`wp-cross-plugin-hook-contract` (weight 3) — NO CHANGE.** ifm-6-1's RestController constructor injection of `ConfigLoader` is a constructor-injection pattern, not a hook-priority pattern. The lesson's hook-priority hierarchy (5/10/20) is unchanged across Phase 6.

- **NEW CANDIDATE — `predecessor-scaffolding-cleanup-at-contract-shift` (weight 2 / 3, suggested)**. Distilled from M1 + M2: when a task is part of a cross-phase pipeline where an earlier task ships a scaffolded contract (e.g., `preview_only: true` envelope) that a later task replaces (e.g., `applied: true`), the later task's prompt must include an explicit cleanup obligation for the predecessor's scaffolding code paths — both production code (component branches) and tests (assertions that target the scaffold). Two empirical applications (component dead branches; Playwright stale assertion); the lesson formalises the pattern so future cross-phase pipelines (e.g., Phase 7's `applied: true` → `manually_edited: true` extension) inherit the cleanup obligation by reference rather than by case-by-case review-fix discovery. Author whenever the pattern surfaces a third time, OR pre-empt now given the spec's per-change interactive surface (Phase 7) likely repeats the shape.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**ifm-6-1**: Prompt was effective. Static-context files (`predecessor-output.md`, `integration-sites.md`) carried the REST endpoint authoring conventions in usable form; the generator did not need to re-derive route registration patterns or the handle regex. Friction surfaced at the Bootstrap REST-server collision (resolved in iter-1) — the integration-sites' coverage of the test setUp pattern was incomplete. Validations array (`[php-test, build]`) was correct.

**ifm-6-2**: Prompt was effective despite multi-surface complexity (TypeScript + PHP + Vite + Playwright). The plan-vs-convention override (src/admin vs src/premium) succeeded — the generator followed the integration-sites authority rather than the project-plan prose. Two runtime discoveries (`script_loader_tag` closure pattern; `wpApiSettings` absent on bare admin pages) were absorbed via deviations 1 and 3 without scope expansion. Validations array (`[type-check, lint, test, browser, build]`) was correct. The most useful improvement would be adding the `script_loader_tag` pattern to integration-sites for future premium island tasks.

**ifm-6-3**: Prompt was effective. The two-layered audit defence (forbidden `wp_update_post` + required three-step sequence ordering) caught zero regressions; the generator self-checked and the evaluator confirmed. The integration-sites' save_post-counter sketch suggested count=0 — the actual semantics required post-ID exclusion. One iter-1 deviation captured this; the lesson should propagate to the integration-sites template. Validations array (`[php-test]`) was correct.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| ifm-6-1 | `templates/base/standard-pipeline.yaml` | Generator adapts `generator/general.md` for REST endpoint authoring with PHP type hints, route registration, args validation; evaluator strips type-check/lint/test/browser; documentation uses `deviation.md` (3 deviations expected). | None observed beyond expected per-task tuning. |
| ifm-6-2 | `templates/base/standard-pipeline.yaml` | Generator adapts `generator/react-component.md` for multi-surface (TS + PHP + Vite + Playwright); evaluator includes free-build leak audit, scope-boundary audit, Vite gate check, bundle-rebuild precondition; documentation uses `deviation.md` (3 deviations expected from two Shape A/B + one plan override). | Integration-sites covers more surface area than typical react-component (Vite, AdminPages, script_loader_tag, hook suffix) — see specific-recommendations below. |
| ifm-6-3 | `templates/base/standard-pipeline.yaml` | Generator adapts `generator/general.md` for write-strategy refactor (refactor-replace discipline); evaluator audits FR-13 ordering, forbidden `wp_update_post`, save_post bypass test, MySQL TEMPORARY-table reopen; documentation uses `deviation.md` (1–3 deviations expected). | None observed beyond expected per-task tuning. |

### Pattern Observations

- **Customisation candidates**: REST endpoint authoring patterns and scale-test patterns surface in three tasks (one each: ifm-1-4 for ConfigLoader REST adjacent, ifm-6-1 for migration routes, ifm-6-3 for write-path scale). The cumulative reuse hasn't yet justified a first-class generator template — but is approaching the threshold.
- **Context removal candidates**: none observed; the predecessor-output and integration-sites files were load-bearing across all three tasks.
- **Optional step candidates**: the bundle-rebuild precondition step is a Playwright-dispatch-only requirement; the evaluator template could codify it as a conditional inserted automatically when `browser` is in the validations array.
- **Handoff format candidates**: deviation documentation worked well — each task's deviation section carried the "why this matters for ifm-6-review" sub-clause, making this review faster to write.

### Specific Recommendations

- **Add `generator/rest-endpoint-php.md`** as a first-class generator template — ifm-6-1's prompt inlined a complete REST endpoint authoring pattern (route registration via `register_rest_route`, `permission_callback` closures with inline comments, args validation with sanitize/validate callbacks, handler return shape with `WP_REST_Response | WP_Error`, PHPUnit auth-rejection patterns with `wp_set_current_user(0)` for unauthenticated and editor-role factory for insufficient-role). Future REST tasks (Phase 7's manually-edit endpoint extension, possible future `/usage/last-indexed` dedicated endpoint per ifm-6-2 deviation suggestion) would benefit from a dedicated catalogue entry. **Priority: medium.** Two confirmed use cases (pa-7-3 global-sections CRUD, ifm-6-1 migrations) already exist; one more in Phase 7 would tip into mandatory.

- **Add `generator/scale-test-php.md`** — ifm-6-3's scale-test fixture pattern (`self::factory()->post->create()` + N=100 + `microtime(true)` + `assertLessThan` + `fwrite(STDERR, …)` baseline log + tearDown via `wp_delete_post`) is generalisable to any future scale baseline. **Priority: low.** Only one use case so far (ifm-6-3 itself); revisit when a second scale baseline surfaces.

- **Extend `templates/documentation/deviation.md`** with a "Write-strategy / hook-bypass deviation shapes" section — `wp_save_post_revision` return-value semantics (int|WP_Error|0|null with soft-handling), `wp_slash(wp_json_encode(...))` double-slashing edges, `save_post` bypass verification via post-ID exclusion (not count=0), per-post atomicity decisions vs transactional rollback. **Priority: low-medium.** ifm-6-3 generated three such deviations; the template extension would pre-empt future hook-bypass tasks' iteration costs.

- **Add `templates/generator/integration-sites-multi-surface.md`** — ifm-6-2's integration-sites file straddled TypeScript + PHP + Vite + Playwright. The cross-surface integration pattern (with explicit hooks for: Vite entry registration, AdminPages submenu registration block, render method shape, asset enqueue hook with manifest read + wp_localize_script, `script_loader_tag` filter closure, Playwright fixture authoring) is generalisable to any future cross-surface premium task. **Priority: medium.** ifm-7-1 and ifm-7-2 will likely re-tread the same surface — investing in the template now would shorten Phase 7's task-creation time.

- **Update `templates/generator/react-component.md`** to reference the `playwright-spec-multi-layer-assertion-shape` lesson's contract-shift refresh sub-clause (M2 above). When the spec's Layer 1 assertion targets a UI surface that a successor task may change, the assertion's contract dependency must be flagged in the spec authoring comments.

- **Update the `wp-cross-plugin-hook-contract` lesson detail** with a paragraph noting the constructor-injection pattern (not just plugins_loaded priority): when a premium class accepts a free-plugin dependency via constructor (ifm-6-1's `?\WCE\ConfigLoader` parameter), the dependency direction is still free→premium-imports-free; the constructor parameter is a typed-registry-via-action alternative when the dependency is per-instance rather than per-WordPress.

- **`templates/evaluator/php-cross-source-parity.md`** (referenced as a Phase 5 placeholder) — Phase 5 review's status confirmation: this placeholder did not solidify into a first-class template; Phase 6 used PHPUnit + manual auditing rather than a dedicated parity evaluator. Recommendation: deprecate the placeholder or formalise it before Phase 7. Out of scope for Phase 6 review; flagged for ifm-review-full.

---

## Phase 6-Specific Analyses

### Appendix A — Mass Migration Write-Path Audit

FR-13 three-step sequence verification:

| Check | Status | Evidence |
|-------|--------|----------|
| `wp_save_post_revision` invoked per post | PASS | `applyMigrationToPost` line 1715. |
| `update_post_meta($postId, '_wce_data', wp_slash(wp_json_encode(...)))` invoked per post | PASS | `applyMigrationToPost` line 1730–1734. |
| `UsageIndexer::index_post($postId)` invoked AFTER `update_post_meta` | PASS | `applyMigrationToPost` line 1748; preceded by line-1747 comment explicitly documenting ordering invariant. |
| `wp_update_post` NOT invoked (zero hits in RestController.php) | PASS | `rg -F 'wp_update_post' RestController.php` → 0 hits. |
| `save_post` bypass verified by a test method | PASS | `RestEndpointsTest::test_apply_does_not_fire_save_post` (line 783) uses post-ID exclusion semantics; passing test reflects the actual contract. |
| Per-post atomicity preserved (no transactional rollback) | PASS | `handleMigrationsApplyAll` (lines 1610–1676) processes posts in a loop, captures per-post results, and continues on per-post failure; no `$wpdb->query('START TRANSACTION')` block. |
| Scale-test elapsed-time baseline captured | PASS | `RestEndpointsScaleTest::test_apply_all_scale_baseline_100_posts` line 129 captures `microtime(true)` start, line 131 captures end, line 148 asserts `assertLessThan(60.0, $elapsed)`, line 155 logs via `fwrite(STDERR, …)`. Observed baseline 0.12 s. |

**Acceptance criterion AC-8 status: MET.** Mass migration writes correctly to post meta with one revision per post, the indexer is refreshed explicitly, and the save_post action chain is bypassed for target posts. Per-post atomicity preserved; per-post failures captured in the response without rolling back successful peers.

### Appendix B — REST Endpoint Contract Audit

Three `/wce/v1/migrations/*` routes (FR-11's preview is a single endpoint discriminated by `?section=` vs `?content-type=` query parameters per Shape A — task-creation's preferred shape):

| Route | Method | Auth | Args Validated | Response Shape Matches Spec |
|-------|--------|------|----------------|-----------------------------|
| `/migrations/preview` (section or content-type scope) | GET | `manage_options` (line 276) | `section` + `content-type` (mutually exclusive, both handle pattern) | `{ pending_changes: PendingChange[], failures: [] }` matches spec FR-11. |
| `/migrations/apply` | POST | `manage_options` (line 297) | `post_id` (integer, required), `rule` (object, validated), `scope` (string, validated), `value_override` (any, optional) | `{ applied, post_id, revision_id, failures }` (post-ifm-6-3). |
| `/migrations/apply-all` | POST | `manage_options` (line 340) | `scope` (string, validated) | `{ scope, processed, failed, results: [...] }` (post-ifm-6-3). |

Auth-rejection test coverage:

| Endpoint | Unauthenticated rejection (401) | Insufficient role rejection (403) |
|----------|---------------------------------|-----------------------------------|
| `/migrations/preview` (section discriminator) | PASS (`test_preview_section_rejects_unauthenticated`) | PASS (`test_preview_section_rejects_editor_role`) |
| `/migrations/preview` (content-type discriminator) | Shared (the auth callback is identical across discriminators) — covered by the section tests | Shared — covered by the section tests |
| `/migrations/apply` | PASS (`test_apply_rejects_unauthenticated`) | PASS (`test_apply_rejects_editor_role`) |
| `/migrations/apply-all` | PASS (`test_apply_all_rejects_unauthenticated`) | PASS (`test_apply_all_rejects_editor_role`) |

**Note on PendingChange key order.** `buildPendingChange` (line 1198) builds the response array with `postId`, `postTitle`, `editUrl`, `rule`, `currentValue`, `proposedShape`, `pathFrom` in spec order, conditionally appending `pathTo` only when the rule has a `to` field — matching FR-11's "omitted when proposedShape === 'delete'" contract. `test_preview_delete_rule_omits_path_to` (line 587) pins this invariant explicitly.

### Appendix C — Scale-Test Baseline Capture

| Check | Status | Evidence |
|-------|--------|----------|
| N≥100 fixture posts seeded | PASS | `createScaleFixturePosts(100)` loop on line 193; 100 calls to `self::factory()->post->create()`. |
| Elapsed time captured via microtime | PASS | `$start = microtime(true)` (line 129); `$elapsed = microtime(true) - $start` (line 131). |
| Loose threshold assertion (e.g., ≤60 s) | PASS | `assertLessThan(60.0, $elapsed, …)` (line 148). |
| Fixture cleanup in tearDown | PASS | `wp_delete_post($postId, true)` loop on line 102. |
| Baseline elapsed time logged for tracking | PASS | `fwrite(STDERR, sprintf("\n[scale-baseline] apply-all 100 posts: %.2fs\n", $elapsed))` (line 155). |
| Test runs as part of default `make test` | PASS | No env-var gate; `--testdox` discovery confirms the scale method by name. |

**Captured baseline: 0.12 s for 100 posts** (observed in this review's `make test` run; ifm-6-3 reported 0.08–0.13 s across two runs in session-019).

### Appendix D — Assumption Validation Log Updates

| Assumption | Pre-Phase-6 Status | Post-Phase-6 Status (recorded) | Post-Phase-6 Status (warranted by evidence) | Evidence |
|-----------|---------------------|----------------------------------|----------------------------------------------|----------|
| A2 — "Bypassing `save_post` + `wp_save_post_revision` is correct mass-migration write strategy" | Pending | Pending | **Confirmed** | ifm-6-3's `test_apply_does_not_fire_save_post` + `test_apply_creates_revision_before_write` + `test_apply_refreshes_index_after_write` + scale baseline. |
| A5 — "Per-change 'manually edit' action is used in practice" | Pending | Pending | Pending (Phase 7) | Out of scope for Phase 6. |

A2 is the audit-trail gap flagged as M3 in Section 1. The spec edit is a one-row update; the supporting evidence is already in session-019. Recommend including the A2 shift in the review-fix step.

### Appendix E — Free/Premium Boundary Audit

| Check | Status | Evidence |
|-------|--------|----------|
| No `use WCEPro` in free plugin tree | PASS | `rg -F 'use WCEPro' site/web/app/plugins/wp-component-editor/` → 0 hits. |
| Free-build dist excludes `massMigration` symbols | PASS | After `WCE_BUILD_PROFILE=build-profiles/free.yaml npm run build`, `rg -F 'massMigration' site/web/app/plugins/wp-component-editor/dist/assets/` → 0 hits. |
| Free-build dist excludes `MassMigrationPage` symbols | PASS | Same audit → 0 hits. |
| Free-build dist excludes `wce-mass-migration` symbols | PASS | Same audit → 0 hits. |
| Vite config gates `massMigrationAdmin` entry behind `!isFreeBuild()` | PASS | `vite.config.ts` lines 103–108 wrap the entry in `...(!isFreeBuild() && { … })`. |
| Bundle-rebuild precondition applied during ifm-6-2 Playwright dispatch | PASS | ifm-6-2 evaluator-result-1.md explicitly logs `npm run build:premium` before the dispatch step. |
| Free plugin's `wce-config` menu owner relationship preserved (premium adds submenus only) | PASS | `AdminPages.php` lines 58–67 register the new submenu under `wce-config` parent; no parent-menu mutation. |

**Acceptance criterion AC-12 status: MET.** Free build excludes premium mass-migration code; no symbol or class-name leaks; Vite gate enforces the boundary at build time; the free→premium-imports-free direction is preserved through static analysis.

**Acceptance criterion AC-11 status: MET.** The mass migration admin page surfaces the Rebuild Index button (using the existing usage-rebuild.js driver via Shape A); the last-indexed badge reads `max(updated_at)` from the existing `/wce/v1/usage/sections-ranked` endpoint (Shape A). ifm-6-3's explicit `UsageIndexer::index_post` per-post call keeps the index fresh after each apply.

---

## Recommendation: REQUEST_CHANGES

The implementation is sound — FR-13 three-step ordering holds, the free-build leak audit is clean, the save_post bypass is correctly tested via post-ID exclusion, the scale baseline is captured at 0.12 s, and all three acceptance criteria the phase targets (AC-8, AC-11, AC-12) are met by evidence. No Critical or High findings emerged in any of the load-bearing audits. The phase's risk profile (FR-13 correctness + free/premium boundary) held without regression.

However, five Medium findings warrant a review-fix step before Phase 6 closes:

1. **M1 — React island `preview_only` dead code.** Remove `preview_only` from `ApplyResponse` / `ApplyAllResponse` types, drop the `preview_only` row state and banner branch, refresh the success indicator to render the new `applied:true` shape; update `MassMigrationPage.test.tsx` to test the live contract rather than the dead branches.
2. **M2 — Playwright Test 4 stale assertion.** Replace the `.wce-mass-migration__preview-only-banner` Layer 1 assertion with one that targets the live `applied:true` UI shape (couple with M1's component cleanup); re-dispatch with bundle-rebuild precondition.
3. **M3 — A2 row not shifted.** Update `spec.md` row A2 to `Confirmed`, naming the validation tests and quoting the outcome (save_post bypass + revision creation + index refresh + 0.12 s baseline across 100 posts).
4. **M4 — Dormant fixture decision.** Either open a follow-on infrastructure task to wire `apply_filters('wpce/theme_directory', …)` through `Bootstrap.php` line 65, OR remove `tests/e2e/fixtures/sections/mass-migration-test.yaml` and note the dependency on real theme sections. State the decision in the review-fix output.
5. **M5 — Apply handler docblock clarity.** Add one sentence to `handleMigrationsApply`'s docblock distinguishing the single-rule scope (apply) from the full-list scope (apply-all).

L1–L3 are cosmetic and can be folded into M1 / M2 cleanup at no extra cost.

The five Mediums are individually small fixes; the cumulative cleanup brings the phase to a clean close and pre-empts Phase 7 from inheriting M1/M2's dead code. Phase 6's deliverables are functionally complete and validated — `REQUEST_CHANGES` rather than `BLOCK` reflects this; the review-fix step should be procedurally light.

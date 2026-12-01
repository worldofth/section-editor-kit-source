# Session 20 - 2026-05-15

## Task: ifm-6-review - Phase 6 review
**Status**: passed
**Complexity**: 1hr

## Summary

Phase 6 review APPROVED after REQUEST_CHANGES remediation. FR-13 three-step write strategy (wp_save_post_revision → update_post_meta → UsageIndexer::index_post) held end-to-end (Appendix A all checks PASS). Free/premium boundary preserved with zero free-build leak (Appendix E, AC-12 closed). Scale baseline at N=100 captured 0.12 s (Appendix C PASS). A2 Assumption Validation Log row shifted Pending → Confirmed via save_post bypass tests + scale baseline (Appendix D). AC-8 ("Mass migration works end-to-end"), AC-11 ("Indexer refreshable + last-indexed badge"), and AC-12 ("Free build excludes premium mass-migration code") all closed. Five Medium findings (M1–M5) were remediated in review-fix iteration. All validation gates green. Phase 6 complete; ifm-7-1 / ifm-7-2 ready to dispatch.

## Review Process

### Phase 6-Specific Analyses

The review evaluated five appendices targeting distinct risk dimensions of this multi-surface phase (PHP REST endpoints + TypeScript/React admin page + Playwright browser test + Vite build configuration):

#### Appendix A — Mass Migration Write-Path Audit
- **FR-13 three-step sequence verification**: wp_save_post_revision (line 1715) → update_post_meta (line 1730) → UsageIndexer::index_post (line 1748), with line-1747 comment explicitly documenting ordering invariant. Helper extraction (`applyMigrationToPost`) puts the three steps in one auditable place; both `handleMigrationsApply` and `handleMigrationsApplyAll` delegate identically.
- **`wp_update_post` audit**: `rg -F 'wp_update_post' RestController.php` returns zero hits. The save_post bypass is structurally enforced.
- **save_post bypass verification**: `test_apply_does_not_fire_save_post` uses post-ID exclusion semantics (not count=0); the integration-sites' suggested count=0 assertion was corrected during ifm-6-3 iteration to reflect actual `wp_save_post_revision` firing for the revision post itself.
- **Per-post atomicity**: `handleMigrationsApplyAll` processes posts in a loop, captures per-post results, continues on per-post failure; no transactional rollback block.
- **Scale-test baseline**: N=100 fixture posts, microtime start/stop, assertLessThan(60.0, $elapsed), fwrite(STDERR, …) logging. Observed: 0.12 s.
- **AC-8 status**: MET. Mass migration writes correctly to post meta with one revision per post; indexer refreshed explicitly; save_post action chain bypassed for target posts.

#### Appendix B — REST Endpoint Contract Audit
- **Three `/wce/v1/migrations/*` routes**: preview (section or content-type scope, GET), apply (POST), apply-all (POST). All guarded by `manage_options` permission callback (line 242, with inline comment "⚠ MUST be manage_options — migrations write to post meta and bypass save_post").
- **Auth-rejection coverage**: All three routes tested for unauthenticated (401) and insufficient-role (403) rejection. Tests: `test_preview_section_rejects_unauthenticated`, `test_preview_section_rejects_editor_role`, `test_apply_rejects_unauthenticated`, `test_apply_rejects_editor_role`, `test_apply_all_rejects_unauthenticated`, `test_apply_all_rejects_editor_role`.
- **Response shape parity with spec FR-11**: PendingChange array (`postId`, `postTitle`, `editUrl`, `rule`, `currentValue`, `proposedShape`, `pathFrom`, conditionally `pathTo`). Post-ifm-6-3 contract: apply / apply-all return `{ applied: true, post_id, revision_id, failures }` instead of `preview_only: true`.
- **Handle pattern uniformity**: All migration-related arg validators use `^[a-zA-Z_][a-zA-Z0-9_-]*$` (FR-4 invariant); scope args use the same pattern inside `^(section|content-type):…$` envelope.
- **AC-11 status**: MET. The mass migration admin page surfaces the Rebuild Index button; the last-indexed badge reads from `/wce/v1/usage/sections-ranked` endpoint; ifm-6-3's explicit `UsageIndexer::index_post` per-post call keeps the index fresh.

#### Appendix C — Scale-Test Baseline Capture
- **N≥100 fixture posts**: 100 calls to `self::factory()->post->create()` in `createScaleFixturePosts`.
- **Elapsed time captured**: `$start = microtime(true)` → `$elapsed = microtime(true) - $start`.
- **Loose threshold assertion**: `assertLessThan(60.0, $elapsed, …)`.
- **Fixture cleanup**: `wp_delete_post($postId, true)` loop in tearDown.
- **Baseline logging**: `fwrite(STDERR, sprintf("\n[scale-baseline] apply-all 100 posts: %.2fs\n", $elapsed))`.
- **Test discovery**: No env-var gate; `--testdox` confirms the scale method runs as part of default `make test`.
- **Captured baseline**: 0.12 s for 100 posts (ifm-6-3 reported 0.08–0.13 s across two runs; review re-run observed 0.12 s).

#### Appendix D — Assumption Validation Log Updates
- **A2 ("Bypassing save_post + wp_save_post_revision is the correct mass-migration write strategy")**: Pre-Phase-6 status was `Pending`. Evidence in Phase 6:
  - `test_apply_does_not_fire_save_post`: post-ID exclusion assertion (line 783); correctly handles WP-internal save_post for the revision post.
  - `test_apply_creates_revision_before_write`: verifies `wp_save_post_revision` called before meta write.
  - `test_apply_refreshes_index_after_write`: verifies explicit `index_post` call post-meta-write.
  - `RestEndpointsScaleTest::test_apply_all_scale_baseline_100_posts`: 100 posts at 0.12 s baseline, well under 60 s loose threshold.
  - Status shifted in review-fix: Pending → Confirmed, with `Validated When: Phase 6 (ifm-6-3)` and structured `Outcome` narrative.
- **A5 ("Per-change 'manually edit' action is used in practice")**: Remains Pending for Phase 7.

#### Appendix E — Free/Premium Boundary Audit
- **No `use WCEPro` in free plugin tree**: `rg -F 'use WCEPro' site/web/app/plugins/wp-component-editor/` → 0 hits.
- **Free-build dist excludes premium symbols**: After `WCE_BUILD_PROFILE=build-profiles/free.yaml npm run build`, three greps for `massMigration`, `MassMigrationPage`, and `wce-mass-migration` in `site/web/app/plugins/wp-component-editor/dist/assets/` all return 0 hits.
- **Vite gate correctly placed**: `massMigrationAdmin` entry inside `!isFreeBuild()` block (vite.config.ts lines 103–108).
- **Bundle-rebuild precondition applied**: ifm-6-2 evaluator explicitly shows `npm run build:premium` between source edits and Playwright dispatch; content-hash transitions confirmed idempotency.
- **Free→premium direction preserved**: `AdminPages.php` lines 58–67 register new submenu under `wce-config` parent; no parent-menu mutation.
- **AC-12 status**: MET. Free build excludes premium mass-migration code; no symbol or class-name leaks; Vite gate enforces boundary at build time.

### Code Findings Remediation

#### M1 — React island `preview_only` dead-code branches removed
**`src/admin/mass-migration/MassMigrationPage.tsx` and `MassMigrationPage.test.tsx`**
- Removed `preview_only?: true` from `ApplyResponse` and `ApplyAllResponse` interfaces.
- Tightened `applied: true` (was `applied?: true`); added `revision_id: number | null`.
- Dropped `RowApplyStatus` union member `{ status: 'preview_only'; response: ApplyResponse }`.
- Removed ternary branches in `handleApplyRow` that produced preview-only status; always sets `{ status: 'applied', response: resp }` on success.
- Removed `.wce-mass-migration__preview-only-banner` JSX and conditional `notice-warning`/`notice-success` rendering.
- Added `.wce-mass-migration__applied` class to the applied indicator for M2's Playwright assertion.
- Unit test file: replaced `APPLY_PREVIEW_ONLY_RESPONSE` with `APPLY_APPLIED_RESPONSE` (with `applied: true, revision_id: 4242`); renamed test method; assertion now checks for the `.wce-mass-migration__applied` class.
- Audit: `rg -F 'preview_only' src/admin/mass-migration/` and `rg -F 'wce-mass-migration__preview-only-banner' src/` both return zero hits.

#### M2 — Playwright Test 4 stale assertion refreshed
**`tests/e2e/premium/mass-migration-admin.spec.ts`**
- Test 4 renamed from `'apply action calls REST endpoint and shows preview-only banner'` to `'apply action calls REST endpoint and shows applied indicator'`.
- Layer 2 REST assertion refreshed: status must be 200 (real post) or 404 (missing post); response body must have `applied === true` and `failures: Array`.
- Layer 1 UI assertion refreshed: replaced `.wce-mass-migration__preview-only-banner` selector with `.wce-mass-migration__applied`; replaced `.toContainText('Write integration pending — preview only')` with `.toHaveText('Applied')`.
- **Fixture handle swap** (composition with M4): flipped all three handle references from `hero` to `mass-migration-test` to consume the committed fixture deterministically. Enabler: M4 fix wires the `wpce/theme_directory` filter so the fixture becomes consumable.
- Spec docstring updated: Coverage 4 description names the `applied: true` envelope; fixture-dependency paragraph names the M4 fix.
- Audit: `rg -F 'preview-only-banner' tests/e2e/` returns zero hits. Spec runs 9/9 PASS (4 tests × 2 projects + 1 setup) on post-fix run.

#### M3 — Assumption Validation Log A2 updated
**`.context/praxis/specs/inactive-fields-and-migrations/spec.md`, line 60**
- `Current Status`: Pending → Confirmed.
- `Validated When`: Phase 6 (ifm-6-3).
- `Validation Method`: names four PHPUnit tests (`test_apply_does_not_fire_save_post`, `test_apply_creates_revision_before_write`, `test_apply_refreshes_index_after_write`, `RestEndpointsScaleTest::test_apply_all_scale_baseline_100_posts`); includes post-ID exclusion semantics and microtime baseline-logging shape.
- `Outcome`: structured narrative confirming save_post bypass, one revision per post, index refresh, 100-post scale at 0.12 s.

#### M4 — `wpce/theme_directory` filter wired in premium Bootstrap.php
**`site/web/app/plugins/wp-component-editor-pro/includes/Bootstrap.php`, line 65**
- Before: `$configLoader = new \WCE\ConfigLoader(get_template_directory());`
- After: `$configLoader = new \WCE\ConfigLoader(apply_filters('wpce/theme_directory', get_template_directory()));` with six-line inline comment explaining (a) filter purpose, (b) e2e-fixtures mu-plugin role, (c) parity with free-side instantiations, (d) ifm-6-review M4 audit-trail reference.
- Makes the committed fixture at `tests/e2e/fixtures/sections/mass-migration-test.yaml` consumable by migration REST endpoints when `WCE_E2E_FIXTURES=1` is set in FPM container env.
- Enables M2's fixture handle swap from `hero` to `mass-migration-test`.

#### M5 — Apply handler docblock clarified
**`site/web/app/plugins/wp-component-editor-pro/includes/RestController.php`, `handleMigrationsApply` docblock**
- Added explicit "Scope" paragraph distinguishing single-rule scope (apply endpoint) from full-list scope (apply-all endpoint).
- Clarifies that `value_override` parameter substitutes the source value before Runner executes.
- Answers the pre-emption question without forcing reader to grep for `[$rule]` vs `$migrations`.

### Lesson Updates

**Index (`lessons/index.yaml`)**:
- `total_lessons: 49` → `total_lessons: 50`.
- **`refactors-replace`** (weight 3): summary extended with sentence naming ifm-6-review M1/M2 cross-task contract-shift extension.
- **`playwright-spec-multi-layer-assertion-shape`** (weight 4): summary extended with sentence naming contract-shift refresh sub-clause and M2 evidence.
- **`wp-cross-plugin-hook-contract`** (weight 3): summary extended with sentence naming constructor-injection sub-pattern and ifm-6-1 evidence.
- **New lesson appended**: `predecessor-scaffolding-cleanup-at-contract-shift` (weight 2, category: process) with summary distilling M1+M2 pattern and Phase 7 pre-emption rationale.

**Detail files**:
- **`refactors-replace.md`**: appended "Cross-task contract-shift boundary extension" section — names diagnostic shape, four discipline points, ifm-6-2 → ifm-6-3 → ifm-6-review worked example, Phase 7 pre-emption pointer.
- **`playwright-spec-multi-layer-assertion-shape.md`**: appended "Contract-shift refresh sub-clause" section — names diagnostic shape, ifm-6-2 → ifm-6-3 worked example, three discipline points, Validation extended with ifm-6-review M2 codification.
- **`wp-cross-plugin-hook-contract.md`**: appended "Constructor-injection sub-pattern" section — names per-instance vs per-WordPress distinction, ifm-6-1 evidence, four discipline points, composition with registry-via-action pattern.
- **New file `predecessor-scaffolding-cleanup-at-contract-shift.md`**: 4-section lesson (What we learned / Origin story / When it applies / Counter-examples / How to verify / Validation). Origin story walks ifm-6-1 → ifm-6-2 → ifm-6-3 → ifm-6-review. Companion cross-references to `refactors-replace`, `playwright-spec-multi-layer-assertion-shape`, `audit-procedure-as-template-deliverable`.

**Lessons confirmed at existing weight**:
- `mysql-temporary-table-reopen` (weight 2): KEPT. Three-layered defence prevented trap in Phase 6's canonical surface; no regression.
- `bundle-rebuild-precondition-for-typescript-regressions` (weight 5): CONFIRMED. ifm-6-2's evaluator observed precondition cleanly; no regressions.

### Template Updates

**New templates**:
- **`templates/generator/rest-endpoint-php.md`**: REST endpoint authoring template. Eight sections covering route registration, permission callback discipline, args validation, handler return shape, PHPUnit test patterns, HTTP error class discipline, premium-suite default-test discipline, acceptance gates. Composition pointers to multi-surface integration-sites, Playwright multi-layer, scale-test templates.
- **`templates/generator/scale-test-php.md`**: PHPUnit scale-test template. Eight sections covering fixture topology, tearDown cleanup, scale-test method canonical shape, threshold-selection discipline, premium-suite default-test, fixture isolation, multi-N variants, acceptance gates. Composition pointer to REST-endpoint template.
- **`templates/generator/integration-sites-multi-surface.md`**: multi-surface integration-sites template. Enumerates 10 canonical surfaces (Vite entry, AdminPages submenu, render double-guard, asset enqueue hook suffix, script_loader_tag filter, React island entry, component, unit tests, Playwright spec, e2e fixture YAML) with per-surface failure modes. Bundle-rebuild reminder, companion callouts inherited from base.

**Modified templates**:
- **`templates/documentation/deviation.md`**: appended "Write-strategy / hook-bypass deviation shapes" section. Five numbered shapes (wp_save_post_revision return-value semantics, wp_slash double-slashing edges, save_post bypass verification post-ID-exclusion, per-post atomicity vs rollback, explicit post-write index refresh). Each carries deviation framing; section concludes with shape-citation convention.
- **`templates/generator/react-component.md`**: inserted "Contract-shift refresh sub-clause" paragraph. Names discipline, four-step refresh procedure, ifm-6-review M2 worked example. Cross-references `playwright-spec-multi-layer-assertion-shape`, `refactors-replace`, `predecessor-scaffolding-cleanup-at-contract-shift`.
- **`templates/composition-diagram.md`**: added three new H3 subsections under Generator Templates (integration-sites-multi-surface, rest-endpoint-php, scale-test-php) plus three matching Template Reference list entries. Per-subsection convention (one-para "what it is", "What it contains", "Suited for" bullets, "Examples" bullets, "Selection guidance").

## Validation Results (Review + Review-Fix)

| Check | Review | Review-Fix | Notes |
|-------|--------|-----------|-------|
| Type-check | PASS | PASS | `npm run type-check` exit 0. |
| Lint | PASS | PASS | `npm run lint` exit 0. |
| Vitest | PASS (1904/1904) | PASS (1904/1904) | 120 files / 1904 tests passed (unchanged count). |
| PHPUnit Free | PASS (404/404) | PASS (404/404) | 1313 assertions. |
| PHPUnit Premium | PASS (203/203) | PASS (203/203) | 1016 assertions. Scale baseline review 0.12s / review-fix 0.17s (both under 60s). |
| Build (premium) | PASS | PASS | M1 diff caused hash change: review `massMigrationAdmin-DGeN4FxE.js` → review-fix `massMigrationAdmin-8bIIIoHh.js`. |
| Free-build leak audit | PASS (0 hits) | PASS (0 hits) | Three greps for massMigration symbols all zero. |
| Premium build restored | PASS | PASS | `npm run build:premium` re-run after free-build audit. |
| Playwright (mass-migration spec) | NOT RE-RUN | PASS (9/9) | Review did not re-dispatch; review-fix confirmed 4 tests × 2 projects + 1 setup, total wall-clock 10.5s. M4 + M2 handle swap resolved 404 failure mode. |

## Human Decisions Applied

**Decision 1 (Code Findings)**: REQUEST_CHANGES → fix all five Medium findings (M1–M5). All five remediated in single review-fix iteration.

**Decision 2 (Lessons)**: APPROVE ALL — apply every lesson recommendation in review report Section 2. All applied: mysql-temporary-table-reopen KEPT at weight 2, bundle-rebuild-precondition CONFIRMED at weight 5, playwright-spec-multi-layer-assertion-shape SHARPENED with contract-shift sub-clause, refactors-replace STRENGTHENED at cross-task boundary, wp-cross-plugin-hook-contract updated with constructor-injection sub-pattern, new lesson predecessor-scaffolding-cleanup-at-contract-shift authored at weight 2.

**Decision 3 (Template Catalogue)**: APPROVE ALL — apply every template recommendation in review report Section 3. All applied: added rest-endpoint-php.md and scale-test-php.md as first-class generators, added integration-sites-multi-surface.md, extended documentation/deviation.md with write-strategy shapes, updated react-component.md with contract-shift refresh, updated wp-cross-plugin-hook-contract.md with constructor-injection sub-pattern, updated composition-diagram.md with three new subsections.

## AC Closure Narratives

### AC-8: "Mass migration works end-to-end"
Closed via ifm-6-1's REST endpoints + ifm-6-2's admin page + ifm-6-3's write strategy. Evidence: the apply / apply-all handlers invoke the three-step FR-13 sequence (wp_save_post_revision at line 1715; update_post_meta at line 1730; UsageIndexer::index_post at line 1748) with explicit ordering comment at line 1747 ("index_post reads `_wce_data` fresh from post meta"). Helper extraction (`applyMigrationToPost`) keeps the three steps in one auditable place; both `handleMigrationsApply` and `handleMigrationsApplyAll` delegate identically. The React island consumes the endpoints via the apply-all button. The Playwright spec exercises the end-to-end flow against the fixture section. PHPUnit pins each layer: auth-rejection on all three endpoints (six test methods across `test_preview_section_rejects_unauthenticated`, `test_apply_rejects_unauthenticated`, `test_apply_all_rejects_unauthenticated` + role variants), per-post revision creation (`test_apply_creates_revision_before_write`), per-post atomicity and failure capture (apply-all loop continues on per-post failure), and scale baseline (`test_apply_all_scale_baseline_100_posts` at 0.12 s for 100 posts). No `wp_update_post` calls (`rg -F 'wp_update_post' RestController.php` → 0 hits). The save_post bypass is correctly tested via post-ID exclusion semantics in `test_apply_does_not_fire_save_post` (line 783).

### AC-11: "Indexer refreshable + last-indexed badge"
Closed via ifm-6-2's React island + ifm-6-3's explicit UsageIndexer::index_post call after each meta write. Evidence: the mass-migration admin page surfaces the "Rebuild Index" button wired to the existing usage-rebuild.js driver (ifm-6-2's integration). The last-indexed badge reads `max(updated_at)` from the existing `/wce/v1/usage/sections-ranked` endpoint (Shape A). ifm-6-3's write path calls `$this->indexer->index_post($postId)` explicitly at line 1748, AFTER the `update_post_meta` call (line 1730). PHPUnit validates this: `test_apply_refreshes_index_after_write` verifies the explicit `index_post` call; the scale-test fixture posts are created fresh for each run and indexed, so the baseline captures the real indexing cost.

### AC-12: "Free build excludes premium mass-migration code"
Closed via ifm-6-2's `!isFreeBuild()` Vite gate + the ongoing leak audit in review-fix. Evidence: `WCE_BUILD_PROFILE=build-profiles/free.yaml npm run build` produces a dist with zero `massMigration`, `MassMigrationPage`, and `wce-mass-migration` symbols (`rg -F` grepped against `site/web/app/plugins/wp-component-editor/dist/assets/` returns 0 hits on all three). The Vite entry is gated at lines 103–108 (`...(!isFreeBuild() && { … })`). The free plugin tree has zero `use WCEPro` hits (`rg -F 'use WCEPro' site/web/app/plugins/wp-component-editor/` → 0 hits). Cross-plugin import direction (free→premium-imports-free) preserved throughout. Bundle-rebuild precondition observed in ifm-6-2's evaluator (explicit `npm run build:premium` between source edits and Playwright dispatch; content-hash transitions confirmed idempotency).

### A2 Assumption Validation Log Shift
A2 ("Bypassing save_post + wp_save_post_revision is the correct mass-migration write strategy") shifts Pending → Confirmed via ifm-6-3's save_post bypass tests + scale-test baseline. Validation methods: `test_apply_does_not_fire_save_post` (line 783) uses post-ID exclusion semantics to verify the target post ID does not appear in the list of fired post IDs — correctly handling WP-internal save_post that fires for the revision post. `test_apply_creates_revision_before_write` verifies wp_save_post_revision is called before update_post_meta. `test_apply_refreshes_index_after_write` verifies explicit `index_post` call post-write. `RestEndpointsScaleTest::test_apply_all_scale_baseline_100_posts` (line 129–155) captures microtime start/stop across 100 fixture posts, asserts the elapsed time is less than 60 s, and logs the baseline (0.12 s observed) to STDERR for tracking. The three-step strategy is empirically validated in the test harness with real `wp_save_post_revision` / `update_post_meta` / `index_post` calls; the scale baseline demonstrates the strategy scales to 100 posts in 0.12 s, three orders of magnitude under the loose 60 s threshold.

## Deviations During Fix

**M2 fixture handle swap**: The M4 fix made the committed `mass-migration-test.yaml` fixture consumable via the `wpce/theme_directory` filter. However, the Playwright spec's hardcoded `hero` references would have continued to work against the live theme without the swap. After applying M4 alone, the Playwright re-run surfaced a 404 on the Layer-2 REST assertion because the e2e-fixtures mu-plugin redirected `wpce/theme_directory` to `WCE_E2E_FIXTURES_DIR`, where `hero.yaml` does not exist. The natural composition was to flip the hardcoded handles to the fixture's `mass-migration-test` handle as part of the M2 cleanup. The review report did not explicitly name this composition; I inferred it from the failure output. The fix is in the same review-fix commit and documented in this review-fix handoff's "Deviations During Fix" section.

## Lessons Applied

This review session applied the following lessons from the active lesson catalogue:

- **`refactors-replace`** (weight 3): Disciplined cross-task contract-shift cleanup (M1/M2). Predecessor scaffolding (`preview_only` branches) was removed when successor task (`ifm-6-3`) changed the server contract to `applied: true`. The lesson extended to cover cross-task boundaries, not just within-task refactors.
- **`playwright-spec-multi-layer-assertion-shape`** (weight 4): Layer 1 UI + Layer 2 REST pair applied across the review's Playwright spec evaluation (M2). Contract-shift refresh sub-clause added to handle the case where a successor task changes the contract that Layer 1 assertions target.
- **`wp-cross-plugin-hook-contract`** (weight 3): Constructor-injection sub-pattern codified from ifm-6-1 evidence. When a premium class accepts a free-plugin dependency via constructor, the import direction is still free→premium-imports-free.
- **`mysql-temporary-table-reopen`** (weight 2): Phase 6's scale-test surface avoided the reopen trap through structural discipline (no UNION queries in new code). The three-layered defence (prompt + integration-sites + evaluator) held without regression.
- **`bundle-rebuild-precondition-for-typescript-regressions`** (weight 5): Confirmed at 5. ifm-6-2's evaluator observed the precondition cleanly; no regressions.
- **`premium-suite-default-test`** (weight 2): RestEndpointsTest and RestEndpointsScaleTest discovered via `--testdox` and run unconditionally under `make test`. Premium suite count increased from 195 (Phase 5 close) to 203 (Phase 6 close).
- **`host-vs-container-path-discipline`** (weight 3): scale-test stub ConfigLoader uses `/tmp` as themeDir; no host-relative or `/var/www/html` paths.
- **`test-failures-never-out-of-scope`** (weight 5): The review-fix M4 change (wiring the `wpce/theme_directory` filter) triggered a Playwright 404 failure on the spec re-run. The failure was diagnosed and resolved in scope (fixture handle swap in M2 cleanup), not deferred or weakened.

## Deferred Items

- **L1** (error_log in `applyMigrationToPost`): Cosmetic; review report explicitly flagged as "none required this phase". No action taken.
- **L2** (duplicate comment in `enqueueMassMigrationAssets`): Cosmetic; not included in M1's cleanup scope. Deferred to future cleanup task.
- **L3** (`RankedSection` optional typing): Cosmetic; human-decision scope was specifically M1–M5. Optional types left as-is to avoid scope expansion; deferred to future cleanup task.
- **`templates/evaluator/php-cross-source-parity.md`** placeholder: Flagged in review for deprecation-or-formalisation, but explicitly out of scope per human decision ("flagged for ifm-review-full").

## Next action

Phase 6 closes. Phase 7 (Per-change interactive surface — premium) can dispatch via ifm-7-1 / ifm-7-2 per the spec's Implementation Phases table. The new lesson `predecessor-scaffolding-cleanup-at-contract-shift` (weight 2) and the contract-shift refresh sub-clause on `playwright-spec-multi-layer-assertion-shape` should be loaded by Phase 7's task-creation prompts so the per-change contract-shift inherits the cleanup obligation by reference. The committed fixture `tests/e2e/fixtures/sections/mass-migration-test.yaml` is now consumable by migration REST endpoints (M4 fix wired the `wpce/theme_directory` filter), eliminating the ifm-6-review M4 dormant-fixture finding.

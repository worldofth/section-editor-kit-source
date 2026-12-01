# Review-Fix Result — ifm-6-review (Phase 6) — Iteration 1

**Verdict**: All five Medium findings remediated; all lesson recommendations applied; all template recommendations applied. All validation gates green.

## Summary

The human-decision handoff scoped:

- **Decision 1**: REQUEST_CHANGES — fix all five Medium findings (M1, M2, M3, M4 option 1, M5).
- **Decision 2**: APPROVE ALL — apply every lesson recommendation in Section 2 of the review report.
- **Decision 3**: APPROVE ALL — apply every template recommendation in Section 3 of the review report.

This review-fix applied all three decisions in a single pass. The five code fixes are individually small; the cumulative cleanup brings Phase 6 to a clean close as the review report anticipated. The lesson and template work formalises the patterns surfaced during Phase 6 so Phase 7 can inherit them by reference.

## Code Fixes Applied

### M1 — React island `preview_only` dead-code branches removed

`src/admin/mass-migration/MassMigrationPage.tsx` and `src/admin/mass-migration/MassMigrationPage.test.tsx`.

- **`ApplyResponse` interface** (lines 81-92): removed `preview_only?: true` field; tightened `applied: true` (was `applied?: true`); added `revision_id: number | null`; dropped `transformed?` (not part of the post-ifm-6-3 contract); kept `failures: PreviewFailure[]`. Comment updated to name the FR-13 three-step write strategy contract.
- **`ApplyAllResponse` interface** (lines 94-106): removed `preview_only?: true` field; refined `results` to a typed array shape (`{ post_id, applied: boolean, revision_id: number | null, failures: PreviewFailure[] }[]`) matching the apply-all PHP response. Comment updated for the post-ifm-6-3 contract.
- **`RowApplyStatus`** (lines 138-142): dropped the `{ status: 'preview_only'; response: ApplyResponse }` union member.
- **`handleApplyRow`** (lines 247-264): removed the `resp.preview_only ? { status: 'preview_only' ... } : { status: 'applied' ... }` ternary; always sets `{ status: 'applied', response: resp }` on success.
- **Apply-All status JSX**: removed the `applyAllStatus.response.preview_only ? ... : ...` ternary and the conditional `notice-warning`/`notice-success` class; renders a single `notice-success` block with `.wce-mass-migration__apply-all-done` class.
- **Per-row status table cell**: removed the `rowState.status === 'preview_only'` branch and the `.wce-mass-migration__preview-only-banner` `<span>`. The Apply button's `disabled` predicate no longer includes `rowState.status === 'preview_only'`. The applied indicator gains `wce-mass-migration__applied` class for the M2 Playwright assertion.
- **Unit test file**: replaced `APPLY_PREVIEW_ONLY_RESPONSE` constant with `APPLY_APPLIED_RESPONSE` (with `applied: true, revision_id: 4242`); renamed the corresponding test method from `'shows "Write integration pending" banner for preview_only apply response'` to `'shows "Applied" indicator after a successful apply (post-ifm-6-3 contract)'`; the assertion now checks for the `wce-mass-migration__applied` class on the "Applied" indicator. Top-of-file docblock updated to note the M1 refresh and the `refactors-replace` cross-task contract-shift discipline.

**Audit**: `rg -F 'preview_only' src/admin/mass-migration/` returns zero hits. `rg -F 'wce-mass-migration__preview-only-banner' src/` returns zero hits.

### M2 — Playwright Test 4 stale assertion refreshed

`tests/e2e/premium/mass-migration-admin.spec.ts`.

- **Test 4 renamed** from `'apply action calls REST endpoint and shows preview-only banner'` to `'apply action calls REST endpoint and shows applied indicator'`.
- **Layer 2 REST assertion** refreshed to assert the post-ifm-6-3 contract: status must be 200 (real post) or 404 (missing post); the previous 200/400/404 wide range removed because the post-ifm-6-3 handler removed the 400 fall-through. When the status is 200, the response body must have `applied === true` (the contract's literal value, not a truthy check) and `failures: Array`. The 404 path is still accepted as the documented graceful-failure for missing posts (`rest_migrations_post_no_data`).
- **Layer 1 UI assertion** refreshed: replaced `page.locator('.wce-mass-migration__preview-only-banner')` with `page.locator('.wce-mass-migration__applied')`; replaced the `.toContainText('Write integration pending — preview only')` matcher with `.toHaveText('Applied')`. The else branch (no pending changes on the fixture site) now annotates with the M2-codified note that "a pass-by-fallthrough is not a passing layer" per the contract-shift refresh sub-clause.
- **Fixture handle swap**: alongside the M4 fix (which makes the committed fixture consumable), all three handle references in the spec (`section=hero`, `scope: 'section:hero'`, `await handleInput.fill('hero')`) flipped to `mass-migration-test` so the spec consumes the committed fixture deterministically. The previous `hero` references were a workaround for the M4 gap and are no longer needed.
- **Docstring at top of spec file**: refreshed Coverage 4 description to name the `applied: true` envelope; refreshed the fixture-dependency paragraph to name the M4 fix as the enabler.

**Audit**: `rg -F 'preview-only-banner' tests/e2e/` returns zero hits. The spec runs 9/9 PASS (4 tests × 2 projects + 1 setup) on the post-fix run; see Validation Results below.

### M3 — Assumption Validation Log A2 updated

`.context/praxis/specs/inactive-fields-and-migrations/spec.md`, line 60 (the A2 row in the Assumption Validation Log table).

- **`Current Status`**: `Pending` → `Confirmed`.
- **`Validated When`**: `Phase 6 (ifm-6-3)`.
- **`Validation Method`**: names the four PHPUnit tests that exercise the bypass and verify the three-step strategy (`test_apply_does_not_fire_save_post`, `test_apply_creates_revision_before_write`, `test_apply_refreshes_index_after_write`, `RestEndpointsScaleTest::test_apply_all_scale_baseline_100_posts`); includes the post-ID exclusion semantics for save_post-bypass verification and the `microtime` baseline-logging shape.
- **`Outcome`**: structured narrative confirming all three contracts (save_post bypass for target post; one revision per applied post via `wp_save_post_revision`; index refresh via explicit `index_post`; 100-post scale at 0.12 s under 60 s threshold).

### M4 — `wpce/theme_directory` filter wired in premium Bootstrap.php

`site/web/app/plugins/wp-component-editor-pro/includes/Bootstrap.php`, line 65.

- **Before**: `$configLoader = new \WCE\ConfigLoader(get_template_directory());`
- **After**: `$configLoader = new \WCE\ConfigLoader(apply_filters('wpce/theme_directory', get_template_directory()));` with a six-line inline comment explaining (a) the filter's purpose, (b) the e2e-fixtures mu-plugin's role, (c) the parity with the free plugin's entry-file ConfigLoader / ConfigFileManager instantiations, and (d) the ifm-6-review M4 audit-trail reference.

This change makes the committed fixture at `tests/e2e/fixtures/sections/mass-migration-test.yaml` consumable by the migration REST endpoints when `WCE_E2E_FIXTURES=1` is set in the FPM container env (the mu-plugin then routes `wpce/theme_directory` → `WCE_E2E_FIXTURES_DIR`). The Playwright spec's M2 handle swap (`hero` → `mass-migration-test`) depends on this fix; without M4, the spec would 404 against the new handle.

### M5 — Apply handler docblock clarified

`site/web/app/plugins/wp-component-editor-pro/includes/RestController.php`, the `handleMigrationsApply` docblock (lines ~1505-1530).

Added an explicit "Scope" paragraph distinguishing the single-rule scope of the apply endpoint from the full-list scope of apply-all: "this endpoint runs the Runner against a SINGLE rule (`[$rule]`) — the rule passed in the request body — not the scope's full migration list. The `value_override` parameter, when non-null, substitutes the source value at the rule's `from` path before Runner executes. The full-list scope ... belongs to apply-all (`handleMigrationsApplyAll`); use that endpoint for the bulk path."

The docblock now answers M5's pre-emption question without forcing the reader to grep for `[$rule]` vs `$migrations`.

## Lesson Updates

### Index changes (`.context/praxis/lessons/index.yaml`)

- `total_lessons: 49` → `total_lessons: 50` (one new lesson added).
- **`refactors-replace`** (weight 3, unchanged): summary extended with a sentence naming the ifm-6-review M1/M2 cross-task contract-shift extension.
- **`playwright-spec-multi-layer-assertion-shape`** (weight 4, unchanged): summary extended with a sentence naming the contract-shift refresh sub-clause and the M2 evidence.
- **`wp-cross-plugin-hook-contract`** (weight 3, unchanged): summary extended with a sentence naming the constructor-injection sub-pattern and the ifm-6-1 evidence.
- **New lesson appended**: `predecessor-scaffolding-cleanup-at-contract-shift` (weight 2, category: process) with a summary distilling the M1+M2 pattern and the Phase 7 pre-emption rationale.

### Detail-file changes

- **`refactors-replace.md`**: appended a substantial "Cross-task contract-shift boundary extension" section after the Counter-examples block — names the diagnostic shape, four discipline points, the ifm-6-2 → ifm-6-3 → ifm-6-review worked example, and the Phase 7 pre-emption pointer. Validation paragraph updated.
- **`playwright-spec-multi-layer-assertion-shape.md`**: appended a "Contract-shift refresh sub-clause" section before the Validation block — names the diagnostic shape, the ifm-6-2 → ifm-6-3 worked example, three discipline points (cleanup-obligation pointer at task-creation time, prefer Layer-2 unconditional contract assertions, grep for the old discriminator's string value), and the Validation paragraph extended with ifm-6-review M2 codification.
- **`wp-cross-plugin-hook-contract.md`**: appended a "Constructor-injection sub-pattern" section after the Validation block — names the per-instance vs per-WordPress distinction, the ifm-6-1 `RestController` evidence (`?\WCE\ConfigLoader` parameter), four discipline points (constructor parameter typing, Bootstrap-instantiation pattern, inline comment at the parameter site, version-compat guard still required), and the composition with the registry-via-action pattern.
- **New file `predecessor-scaffolding-cleanup-at-contract-shift.md`**: 4-section lesson detail (What we learned, Origin story, When it applies, Counter-examples, How to verify, Validation). Origin story walks ifm-6-1 → ifm-6-2 → ifm-6-3 → ifm-6-review. Companion lesson cross-references to `refactors-replace`, `playwright-spec-multi-layer-assertion-shape`, and `audit-procedure-as-template-deliverable` named.

### Mass-migration kept lessons (no detail-file changes; index summary unchanged)

- `mysql-temporary-table-reopen` (weight 2): KEPT at 2. No regression.
- `bundle-rebuild-precondition-for-typescript-regressions` (weight 5): CONFIRMED at 5. No regression.

## Template Updates

### New template files

- **`templates/generator/rest-endpoint-php.md`**: REST endpoint authoring template inheriting from `generator/general.md`. Eight sections: route registration pattern, permission callback discipline (three canonical shapes), args validation (handle + scope + structured-object closures), handler return shape (status codes + FR-11 conditional omission), PHPUnit test patterns (auth-rejection + happy-path + Bootstrap REST-server-collision setUp), HTTP error class discipline, premium-suite default-test discipline, acceptance gates. Includes composition pointers to `integration-sites-multi-surface.md`, `playwright-spec-multi-layer.md`, and `scale-test-php.md`.

- **`templates/generator/scale-test-php.md`**: PHPUnit scale-test template inheriting from `generator/general.md`. Eight sections: fixture topology (`createScaleFixturePosts`, `wp_slash(wp_json_encode(...))`), tearDown cleanup, the scale-test method's canonical shape (microtime + assertLessThan + fwrite STDERR), threshold-selection discipline (loose-threshold rationale), premium-suite default-test discipline, fixture isolation, multi-N variants via data providers, acceptance gates. Includes composition pointer to `rest-endpoint-php.md`.

- **`templates/generator/integration-sites-multi-surface.md`**: multi-surface integration-sites template extending `integration-sites.md`. Enumerates 10 canonical surfaces (Vite entry, AdminPages submenu, render double-guard, asset enqueue hook suffix, script_loader_tag filter, React island entry, component, unit tests, Playwright spec, e2e fixture YAML) with per-surface callouts naming the failure modes. Includes the bundle-rebuild precondition reminder and inherits the base template's companion callouts (React-editor-context, Playwright readiness-guard, two-branch parity).

### Modified template files

- **`templates/documentation/deviation.md`**: appended a "Write-strategy / hook-bypass deviation shapes" section after the cross-language encoding edge cases section. Five numbered shapes: `wp_save_post_revision` return-value semantics, `wp_slash(wp_json_encode(...))` double-slashing edges, save_post bypass verification via post-ID exclusion (not count=0), per-post atomicity vs transactional rollback, explicit post-write index refresh. Each shape carries a deviation framing paragraph; the section concludes with a shape-citation convention for the description field.

- **`templates/generator/react-component.md`**: inserted a "Contract-shift refresh sub-clause" paragraph (between the bundle-rebuild precondition and the spot-check serial-mode prohibition) — names the discipline, the four-step refresh procedure, and the ifm-6-review M2 worked example. Cross-references `playwright-spec-multi-layer-assertion-shape`, `refactors-replace`, and `predecessor-scaffolding-cleanup-at-contract-shift`.

- **`.context/praxis/lessons/wp-cross-plugin-hook-contract.md`**: covered under Lesson Updates above.

- **`templates/composition-diagram.md`**: added three new H3 subsections under Generator Templates (integration-sites-multi-surface, rest-endpoint-php, scale-test-php) plus three matching list entries under the Template Reference list. Each subsection follows the per-subsection shape convention (one-paragraph "what it is", "What it contains" paragraph, "Suited for" bullet list, "Examples" bullet list, "Selection guidance" paragraph).

## Validation Results

All gates green after the review-fix.

| Check | Status | Notes |
|-------|--------|-------|
| Type-check (`npm run type-check`) | PASS | exit 0; no output. |
| Lint (`npm run lint`) | PASS | exit 0; no output. |
| Vitest (`npm test`) | PASS | 120 files / 1904 tests passed (unchanged count from review baseline). |
| PHPUnit Free (`make test` free suite) | PASS | 404 tests / 1313 assertions. |
| PHPUnit Premium (`make test` premium suite) | PASS | 203 tests / 1016 assertions. Scale baseline 0.17 s observed (vs review's 0.12 s; both well under 60 s threshold). |
| Premium build (`npm run build:premium`) | PASS | `massMigrationAdmin-8bIIIoHh.js` chunk emitted (hash changed from review's `DGeN4FxE` due to M1 source diff). |
| Free-build leak audit | PASS | `rg -F 'massMigration|MassMigrationPage|wce-mass-migration' site/web/app/plugins/wp-component-editor/dist/assets/` — zero hits. Free build was 2.71s. |
| Premium build restored after free-build audit | PASS | `npm run build:premium` re-run (2.63s). |
| Playwright (`npx playwright test tests/e2e/premium/mass-migration-admin.spec.ts`) | PASS | 9 results pass (4 tests × 2 projects + 1 setup). Total wall-clock 10.5s. The M4 fix + spec handle-swap resolved the failure mode the review report did not exercise (the review did not re-dispatch Playwright; only PHPUnit + Vitest). |

## Anything Deferred or Out-of-Scope

- **L1 (error_log in `applyMigrationToPost`)**: cosmetic; the review report explicitly flagged it as "none required this phase". No action taken.
- **L2 (duplicate comment in `enqueueMassMigrationAssets`)**: cosmetic; the review report did not include L2 in M1's cleanup. No action taken.
- **L3 (`RankedSection.identifier?` optional typing)**: cosmetic; the review report's M1-cleanup recommendation listed L3 as "fold in" but the human-decision scope was specifically M1-M5. The optional types were left as-is to avoid expanding scope; a future cleanup task can tighten the typing.
- **`templates/evaluator/php-cross-source-parity.md`**: flagged in the review report as needing deprecation-or-formalisation, but explicitly out of scope per the human decision ("flagged for ifm-review-full per the review report").

## Deviations During Fix

- **M2 fixture handle swap**: the M4 fix made the committed `mass-migration-test.yaml` fixture consumable, but the Playwright spec's hardcoded `hero` references would have continued to work (against the live theme) without the swap. The Playwright re-run after applying only M4 surfaced a 404 on the Layer-2 REST assertion because the e2e-fixtures mu-plugin redirected `wpce/theme_directory` to `WCE_E2E_FIXTURES_DIR`, where `hero.yaml` does not exist. The natural composition was to flip the hardcoded handles to the fixture's `mass-migration-test` handle as part of the M2 cleanup. The review report did not explicitly name this composition; I inferred it from the failure output. The fix is in the same review-fix commit. See process-reflection-review-fix.md for the friction note.

## Files Changed

- `src/admin/mass-migration/MassMigrationPage.tsx` — M1: dead `preview_only` branches removed; types tightened; new `.wce-mass-migration__applied` class on the indicator
- `src/admin/mass-migration/MassMigrationPage.test.tsx` — M1: unit test refreshed for the post-ifm-6-3 contract
- `tests/e2e/premium/mass-migration-admin.spec.ts` — M2: Test 4 refreshed; Layer-2 REST contract assertion strengthened; fixture handle swap to `mass-migration-test`
- `.context/praxis/specs/inactive-fields-and-migrations/spec.md` — M3: A2 row Pending → Confirmed
- `site/web/app/plugins/wp-component-editor-pro/includes/Bootstrap.php` — M4: `wpce/theme_directory` filter wired through to premium-side ConfigLoader
- `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` — M5: `handleMigrationsApply` docblock clarified
- `.context/praxis/lessons/index.yaml` — Decision 2: total_lessons 49→50; three existing summaries extended; new lesson entry appended
- `.context/praxis/lessons/refactors-replace.md` — Decision 2: cross-task contract-shift boundary extension section appended
- `.context/praxis/lessons/playwright-spec-multi-layer-assertion-shape.md` — Decision 2: contract-shift refresh sub-clause section appended
- `.context/praxis/lessons/wp-cross-plugin-hook-contract.md` — Decision 2: constructor-injection sub-pattern section appended
- `.context/praxis/lessons/predecessor-scaffolding-cleanup-at-contract-shift.md` — Decision 2: new lesson detail file (NEW)
- `.context/praxis/templates/generator/rest-endpoint-php.md` — Decision 3: new template (NEW)
- `.context/praxis/templates/generator/scale-test-php.md` — Decision 3: new template (NEW)
- `.context/praxis/templates/generator/integration-sites-multi-surface.md` — Decision 3: new template (NEW)
- `.context/praxis/templates/documentation/deviation.md` — Decision 3: write-strategy / hook-bypass deviation shapes section appended
- `.context/praxis/templates/generator/react-component.md` — Decision 3: contract-shift refresh sub-clause paragraph inserted
- `.context/praxis/templates/composition-diagram.md` — Decision 3: three new H3 subsections + three Template Reference list entries
- `.context/praxis/specs/inactive-fields-and-migrations/tasks/ifm-6-review/handoffs/review-fix-result-1.md` — this handoff (NEW)
- `.context/praxis/specs/inactive-fields-and-migrations/tasks/ifm-6-review/handoffs/process-reflection-review-fix.md` — process reflection (NEW)

## Next Step

Phase 6 closes after this review-fix lands. Phase 7 (Per-change interactive surface — premium) can dispatch via `ifm-7-1` / `ifm-7-2` per the spec's Implementation Phases table. The new lesson `predecessor-scaffolding-cleanup-at-contract-shift` (weight 2) and the contract-shift refresh sub-clause on `playwright-spec-multi-layer-assertion-shape` should be loaded by Phase 7's task-creation prompts so the per-change contract-shift inherits the cleanup obligation by reference.

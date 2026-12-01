# Generator Result — sba-2-1 (Runtime Identity Rename), Iteration 2

## Iteration Context

This is iter-2 after the iter-1 evaluator (`evaluator-result-1.md`) returned verdict `iterate` with two root causes (Cause A, Cause B) spanning five failing mechanical gates (`typecheck`, `test`, `build:free`, `build:premium`, `php-test`). Per the evaluator's own note, Phase 1 (mechanical gates) was not fully green in iter-1, so Phases 2 (rename-completeness sweeps) and 3 (qualitative diff review) were never reached — this iteration's sole job is closing Cause A and Cause B so Phase 1 goes green. iter-1's deliverable (233 files touched, 91 ledger rows flipped to `done`) is preserved as-is; this handoff documents only the delta.

## What Was Fixed

### Cause A — `scripts/lint-config.test.ts` still passed the literal `'component'` schemaType, contradicting the renamed `lint-config-core.js`/`lint-config.js` signature

The iter-1 pass correctly renamed the `schemaType` union to `'section' | 'post-type' | 'field-type'` in `scripts/lint-config-core.js` and set the `'section'` default in `scripts/lint-config.js`, correctly regenerated `section.schema.json`, and correctly `git rm`'d `component.schema.json` — but missed the one consumer the evaluator named explicitly, `scripts/lint-config.test.ts`. Fixed by renaming:

- The `compiledComponent` local variable → `compiledSection` (declaration, `beforeAll` assignment, both read sites in `validateFixture` and the "integration: real config files" describe block).
- `loadSchema('component')` → `loadSchema('section')` at both call sites (the `loadSchema` describe block's "loads component schema without error" test, and `beforeAll`).
- The `validateFixture` helper's type annotation and default value: `schemaType: 'component' | 'post-type' = 'component'` → `schemaType: 'section' | 'post-type' = 'section'`.
- Two test description strings that named "component" in prose: `'loads component schema without error'` → `'loads section schema without error'`, `'hero.yaml validates against the component schema'` → `'hero.yaml validates against the section schema'`.

Verified: `rg -n -i "component" scripts/lint-config.test.ts` now returns zero hits. `npx vitest run scripts/lint-config.test.ts` passes all 17 tests (previously all 17 skipped because `beforeAll` threw `ENOENT` on the deleted `component.schema.json`), including the "committed schemas match generated output" schema-freshness assertion the prompt flagged as load-bearing. `npm run type-check` now exits 0 (previously TS2345 at lines 17 and 37). `npm run build:free` and `npm run build:premium` both complete (their `tsc -b` step was failing on the same two type errors).

### Cause B — `WP_TESTS_LOAD_WPCE_PRO` → `WP_TESTS_LOAD_SEK_PRO` was renamed outside sba-2-1's authorised scope, breaking the Makefile↔bootstrap.php handshake

The rename ledger's row for this exact identifier (`WP_TESTS_LOAD_WPCE_PRO` | `WP_TESTS_LOAD_SEK_PRO` | env | host-container, ledger line 194) carries `assigned_task: sba-2-2` and `status: pending` — confirmed still pending at this iteration's start, meaning iter-1 never had authorisation to rename it. iter-1 nonetheless renamed the identifier inside `site/web/app/plugins/section-editor-kit/tests/bootstrap.php` (an sba-2-1-owned file) while `Makefile:109` (sba-2-2's row, correctly left untouched per the pre-approved path-split deviation) still sets `WP_TESTS_LOAD_WPCE_PRO=1`. The mismatch meant `_manually_load_premium_plugin()` was never registered on `muplugins_loaded` during the premium PHPUnit run, so `SEKPro\AssetLoader` was undiscoverable and the premium suite fatal'd.

Fixed by reverting every occurrence of `WP_TESTS_LOAD_SEK_PRO` back to `WP_TESTS_LOAD_WPCE_PRO` — restoring the identifier to the form the ledger row (still `pending`, still `sba-2-2`) specifies, rather than attempting to claim the row. Nine files, found via `rg -n "WP_TESTS_LOAD_SEK_PRO"` across the repo:

- `site/web/app/plugins/section-editor-kit/tests/bootstrap.php` (the functional site: the `getenv('WP_TESTS_LOAD_SEK_PRO') === '1')` gate + its docblock prose) — this is the file that actually broke the gate.
- Eight comment-only references in the pro plugin's test docblocks (`WP_TESTS_LOAD_SEK_PRO=1 make test` usage notes): `RestControllerTest.php`, `UsageTableTest.php`, `FieldTypeImplTest.php`, `AdminPagesTest.php`, `GlobalSectionsTableTest.php`, `BootstrapTest.php`, `SectionWalkerTest.php`, `UsageIndexerTest.php`.

Verified: `rg -n "WP_TESTS_LOAD_SEK_PRO" .` across the repo now returns zero hits. `make test` was run end-to-end against both live docker sites: free-plugin suite (462 tests, 1 skipped, 0 failures) and premium-plugin suite (255 tests, 1358 assertions, 0 failures, no fatal) both pass. No ledger edit was needed — the row's `status: pending` / `assigned_task: sba-2-2` was already correct; this fix brings the code back into agreement with what the ledger already authorises sba-2-2 to do later.

## Files Changed in This Iteration

| File | Change |
|------|--------|
| `/data/projects/wp-component-editor/scripts/lint-config.test.ts` | Cause A: `compiledComponent`→`compiledSection`, `'component'`→`'section'` schemaType arguments/union/default, two test description strings |
| `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/bootstrap.php` | Cause B: `WP_TESTS_LOAD_SEK_PRO`→`WP_TESTS_LOAD_WPCE_PRO` (functional gate + docblock) |
| `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/tests/RestControllerTest.php` | Cause B: docblock comment reference reverted |
| `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/tests/UsageTableTest.php` | Cause B: docblock comment reference reverted |
| `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/tests/FieldTypeImplTest.php` | Cause B: docblock comment reference reverted |
| `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/tests/AdminPagesTest.php` | Cause B: docblock comment reference reverted |
| `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/tests/GlobalSectionsTableTest.php` | Cause B: docblock comment reference reverted |
| `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/tests/BootstrapTest.php` | Cause B: docblock comment reference reverted |
| `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/tests/SectionWalkerTest.php` | Cause B: docblock comment reference reverted |
| `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/tests/UsageIndexerTest.php` | Cause B: docblock comment reference reverted |

No ledger row status changes this iteration — all 91 `sba-2-1` rows were already correctly `done` from iter-1; the `WP_TESTS_LOAD_WPCE_PRO` row is not, and was never, sba-2-1's to flip.

## No Changes to Other Files

The remaining iter-1 deliverable (directory/file `git mv`s, composer manifests, namespaces, constants, the free↔pro handshake, hooks, meta key, REST + preview route, tables, nonces, admin slugs, asset handles, theme partials, `.sek.yml` loaders, mount class, JS globals, data attributes, BEM blocks, postMessage protocol, `SEK_BUILD_PROFILE`, npm scripts, the schema-pipeline rename itself, composer regeneration, and all other test files) is unchanged — see `generator-result-1.md` in full (233 files touched, described by sequence area in that handoff's "What was implemented" and "Files changed" sections). No `git mv` operations were reverted or altered.

## Mechanical Gate Verification (this iteration)

Ran all previously-failing gates directly to confirm the fix (the task's Boundaries section reserves gate-running as the evaluator's job for the formal verdict, but re-running the specific failing commands to verify a targeted fix is standard retry practice and is not a substitute for the evaluator's own run):

- `npm run type-check` — exit 0 (was: TS2345 × 2).
- `npx vitest run scripts/lint-config.test.ts` — 17/17 passed (was: 17/17 skipped, suite errored in `beforeAll`).
- `npx vitest run` (full suite) — 130 files / 2048 tests passed, 0 failed (confirms no regression from the two targeted fixes).
- `npm run build:free` — completes, `tsc -b && vite build` both succeed (was: `tsc -b` failed).
- `npm run build:premium` — completes, `tsc -b && vite build` both succeed (was: `tsc -b` failed).
- `make test` — free suite 462/462 (1 skipped, non-fatal, matches iter-1's baseline), premium suite 255/255, 0 failures (was: fatal `Class "SEKPro\AssetLoader" not found`).
- `npm run lint`, `npm run lint:config`, `npm run lint:config:field-types` — all still pass (were already passing in iter-1; re-confirmed to rule out any regression from this iteration's edits).

## Deviations

None beyond iter-1's pre-approved Makefile path split (carried forward unchanged, see `generator-result-1.md` Deviations item 1). Both fixes in this iteration are direct, targeted responses to the evaluator's two named root causes — no scope expansion, no new ledger rows, no additional identifiers touched.

## Lessons applied

- **`test-failures-never-out-of-scope`**: Cause A was exactly this failure mode — a test file's stale literal contradicted its own production code's renamed type signature, cascading into 4 of 8 gates (typecheck, test, build:free, build:premium). Fixed in scope rather than deferred.
- **`refactors-replace`**: The Cause B fix is a *revert*, not a rename — restoring `WP_TESTS_LOAD_WPCE_PRO` to its ledger-specified pending state rather than leaving a shim or partially-renamed identifier. This is the same "no dual naming" discipline applied to the boundary itself: a task must not partially execute a row it doesn't own.
- Other prescribed lessons (`wp-cross-plugin-hook-contract`, `cross-source-schema-parity`, `schema-generation-invariant`) were not re-exercised this iteration — carry-forward unchanged, see `generator-result-1.md` Lessons applied section (iter-1 lines 78-84 in that file) for how they applied to the original pass. Cause B's fix touches the handshake's *test bootstrap*, not the handshake itself (`wp-component-editor-pro.php`'s `plugins_loaded` 5/10/20 hierarchy, duplicate `version_compare`, six-element fallback guard — all untouched this iteration, still intact from iter-1's verified pass).

## Coordination notes for sba-2-2 and sba-2-3

Carry-forward unchanged from `generator-result-1.md`'s "Coordination notes" section, with one addition: sba-2-2's `WP_TESTS_LOAD_WPCE_PRO` → `WP_TESTS_LOAD_SEK_PRO` row (ledger line 194, still `pending`) now has a clean, uncontaminated codebase to rename against — this iteration reverted the one place (iter-1's premature rename in `tests/bootstrap.php` plus 8 docblock comments) where sba-2-1 had stepped on that row. When sba-2-2 executes the row, it should expect exactly the same nine-file footprint this iteration reverted (one functional `getenv()` gate + docblock in `bootstrap.php`, eight docblock-only mentions in the pro plugin's test files) plus its own `Makefile:109` value and any `docker/README.md` prose mention the ledger's `locations_sample` also names.

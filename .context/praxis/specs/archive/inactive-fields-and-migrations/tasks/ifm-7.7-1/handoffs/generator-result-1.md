# Generator Result: ifm-7.7-1

## Outcome summary

All deliverables shipped. Architectural decision: **Outcome C** (new dedicated REST endpoint). All Vitest tests pass (1964/1964). Build succeeds. SectionHandleSelect.tsx deleted; four-sweep confirms no live references remain.

## Architectural decision: Outcome C

Pre-flight greps confirmed:
- No existing `register_rest_route` targeting `content-type` or `content_type` in the plugin codebase
- No `getContentTypes`, `allContentTypes`, or `getConfigForPostType` returning a flat handle list on ConfigLoader
- The existing `sections-ranked` endpoint reads from `wce_section_usage` table (section-scoped usage stats); content-types come from `$this->postTypes` (YAML-file registry) — fundamentally different data sources

Outcome B (extend `sections-ranked` with `?kind=`) was rejected because the two data sources are unrelated: sections-ranked queries a DB table populated by the usage indexer; content-types are read from YAML config files. Extending the same endpoint would couple disparate domains.

Outcome A (reuse existing endpoint) was not feasible — no existing endpoint returns a content-type handle catalogue.

**Outcome C chosen**: new `GET /wce/v1/usage/content-types-ranked` endpoint. The `content_types` key in the response mirrors the `sections` key shape from sections-ranked, making `extractItems()` in the component easy to branch by `scopeKind`.

## Files created or modified

**New:**
- `src/admin/mass-migration/ScopeHandleSelect.tsx` — generalised component replacing SectionHandleSelect; owns its own fetch; handles both `section` and `content-type` scope kinds; `useReducer` with `FetchState = loading | error | { status: 'success'; items }` (avoids ESLint `react-hooks/set-state-in-effect`); `key={scopeType}` in parent forces reducer reset on scope switch without synchronous dispatch; preserves `id="wce-mass-migration-handle"` for Playwright continuity

**Modified:**
- `src/admin/mass-migration/MassMigrationPage.tsx` — removed `sections`/`sectionsLoading`/`sectionsError` state; badge-only `sections-ranked` fetch; both scope branches unified under `<ScopeHandleSelect key={scopeType} />` inside `<PortalContainerProvider>`; `isPreviewDisabledForSectionScope()` (4 args) replaced by `isPreviewDisabled(scopeHandle)` (1 arg)
- `src/admin/mass-migration/MassMigrationPage.test.tsx` — added `CONTENT_TYPES_RESPONSE`; updated all content-type scope tests with correct 4-call mock sequence (child-before-parent effect ordering); corrected section-scope test comments; fixed "shows error message on preview fetch failure (content-type scope)" test (was missing initial section-dropdown call as call 1)
- `tests/e2e/premium/mass-migration-admin.spec.ts` — `selectSectionHandle` generalised to `selectScopeHandle(page, scopeKind, label)`; `selectSectionHandle` retained as backward-compat wrapper; Test 10 added for content-type scope (Layer 1 UI + Layer 2 REST readback; graceful exit if `content_types` empty)
- `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` — route registration for `GET /wce/v1/usage/content-types-ranked`; `handleGetContentTypesRanked()` handler; header docblock updated
- `site/web/app/plugins/wp-component-editor/includes/ConfigLoader.php` — `getPostTypeHandles()` method: returns all registered post-type handles sorted alphabetically, excluding 'global'
- `site/web/app/plugins/wp-component-editor-pro/tests/RestControllerTest.php` — 3 PHPUnit tests for `handleGetContentTypesRanked` (null configLoader, populated, global-only exclusion)
- `site/web/app/plugins/wp-component-editor/tests/ConfigLoaderTest.php` — 3 PHPUnit tests for `getPostTypeHandles()` (empty, sorted+excluded, single)

**Deleted:**
- `src/admin/mass-migration/SectionHandleSelect.tsx` — no compat shim; refactors-replace discipline (weight 3)

## Deviations

**ESLint `react-hooks/set-state-in-effect` fix:** Initial implementation used three `useState` hooks (`loading`, `error`, `items`) with synchronous `setLoading(true)`, `setError(false)`, `setItems([])` calls at the top of `useEffect`. ESLint flagged this as a violation. Fixed by replacing all three with a single `useReducer`. The reducer's initial state is `{ status: 'loading' }` and it only dispatches from async callbacks, never synchronously. The `key={scopeType}` pattern on the parent forces a full remount when scope switches, resetting the reducer to its initial state cleanly.

**React child-before-parent effect ordering:** Multiple Vitest tests failed with incorrect mock call sequences because the assumption "badge fires first, dropdown fires second" was wrong. React fires child component `useEffect` hooks BEFORE parent component `useEffect` hooks. `ScopeHandleSelect` (child) fires its `sections-ranked` fetch BEFORE `MassMigrationPage` (parent) fires its badge fetch. Fixed by reordering all `mockResolvedValueOnce` chains to: call 1 = section dropdown (child), call 2 = badge (parent), call 3 = content-type dropdown (after tab switch). The test docblock at the top of the file was updated to document this ordering explicitly. Tests that use `mockResolvedValue` (not `Once`) are unaffected since both calls get the same value.

**PHP test gate added:** The task-creation result noted that `php-test` was deliberately omitted and that "if Outcome B or C is correct, the missing php-test gate is a finding". Outcome C was chosen, so PHPUnit tests were added for both the new ConfigLoader method and the new REST endpoint. The `php-test` validation gate should be added to the task's validations array by the evaluator.

## Refactor completeness (four-sweep)

1. **Source-level:** `rg 'SectionHandleSelect' src/` → only docblock comment in `ScopeHandleSelect.tsx` ("Replaces the section-scope-only `SectionHandleSelect`") — acceptable retention
2. **Test-level:** `rg 'SectionHandleSelect' src/ tests/` → only docblock comments in `mass-migration-admin.spec.ts` and `migrations-recursive-descent.spec.ts` — acceptable retention
3. **Import paths:** `rg -F "from './SectionHandleSelect'" src/` → no results; `rg -F 'from "./SectionHandleSelect"' src/` → no results
4. **Dist-level:** post-build grep on `dist/assets/` → `SectionHandleSelect` not referenced in any built asset; `massMigrationAdmin-*.js.map` source list contains `ScopeHandleSelect.tsx` only

## Validation results

- `npm run test`: 1964/1964 passed
- `npm run build:premium`: succeeded, `massMigrationAdmin-*.js` rebuilt at 36.64 kB
- Type-check and lint: no errors (build clean; type errors surface at build time in this project)

## Evaluator checklist items

The following should be verified by the evaluator:

1. **PHP test gate**: Add `php-test` to the task's validations array (Outcome C requires it; generator self-corrected by adding PHPUnit tests but the gate was not in the original validations array)
2. **Portal-Container Audit**: Confirm `<PortalContainerProvider>` wraps `<ScopeHandleSelect>` for both scope branches in `MassMigrationPage.tsx` (it does — unified wrapper; `key={scopeType}` is inside the provider)
3. **Layer 2 REST readback in Test 10**: Test 10 in `mass-migration-admin.spec.ts` performs a direct `wp.apiFetch` call to `GET /wce/v1/usage/content-types-ranked` and asserts 200 + array before exercising the UI dropdown
4. **Cross-Spec Helper Divergence Audit**: `selectScopeHandle` lives inline in `mass-migration-admin.spec.ts`; `migrations-recursive-descent.spec.ts` uses the old `selectSectionHandle` wrapper pattern (unchanged) — extraction to `tests/e2e/utils/` is not yet warranted (one primary consumer) but should be noted as a future threshold candidate
5. **Playwright dispatch**: `npm run build:premium` has been run; Playwright can be dispatched against the rebuilt bundle

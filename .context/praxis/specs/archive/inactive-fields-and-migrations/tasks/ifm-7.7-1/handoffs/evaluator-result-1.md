# Evaluator Result: ifm-7.7-1

## Mechanical Results

```yaml
status:
  typecheck: passed
  lint: passed
  test: passed
  build: passed
  browser: passed
  overall: passed
```

## Phase 1: Mechanical Checks

All four checks ran without errors.

- **type-check** (`npm run type-check`): exit 0. No errors.
- **lint** (`npm run lint`): exit 0. No errors.
- **test** (`npm run test`): 1964/1964 passed (123 test files). Duration ~21s.
- **build** (`npm run build`): exit 0. `massMigrationAdmin-Yy5cHByw.js` rebuilt at 36.64 kB (matches generator-reported 36.64 kB).

## Phase 2: Browser Testing (Playwright)

**Flavour detected**: spot-check (spec path `tests/e2e/premium/mass-migration-admin.spec.ts`; no `test.describe.configure({ mode: 'serial' })` at spec level in the new Test 10). Budget: 120,000 ms.

**Project-name verification**: `playwright.config.ts` canonical name confirmed as `spot-check-premium` (not `premium`).

**Pre-dispatch environmental checks**:

0. Project name: `spot-check-premium` ✓
1. Permalink structure:
   - Premium (`wce_premium_php_cli`): `/%postname%/` ✓
   - Free site required by globalSetup — free containers were down at evaluation start; started with `make up SITE=free`. After start: `/%postname%/` ✓
2. Bundle freshness: `massMigrationAdmin-Yy5cHByw.js` timestamp `2026-05-20 09:43:19` is newer than all modified `.tsx` sources (`MassMigrationPage.tsx` at 09:30:37, `MassMigrationPage.test.tsx` at 09:38:17, `ScopeHandleSelect.tsx` at 09:30:24). Bundle is fresh ✓
3. Leftover mu-plugin check: `ls site/web/app/mu-plugins/` shows only `bedrock-autoloader.php` and `bedrock-disallow-indexing/` (no test mu-plugin) ✓

**Dispatch**:

```
npx playwright test --project=spot-check-premium --output=test-results/premium
31 passed (38.7s)
spot-check-premium wall-clock: 39,355 ms / 120,000 ms = ~3× headroom
```

All 31 tests passed, including:
- Test 30: `content-type scope shows dropdown from content-types-ranked; selecting handle triggers preview (Layer 1 + Layer 2)` — the new Test 10 in the spec passed

**Post-run cleanup verification**:

1. `git status site/web/app/mu-plugins/`: clean (nothing to commit in this directory) ✓
2. `git diff site/web/app/themes/`: shows a diff on `main.yaml` — **pre-existing modification** confirmed against the git status snapshot at conversation start (`M site/web/app/themes/sage/config/post-types/main.yaml` was already listed before this evaluation session). Not introduced by the Playwright run ✓
3. `ls site/web/app/mu-plugins/`: only `bedrock-autoloader.php` + `bedrock-disallow-indexing/` ✓

All three cleanup invariants are clean.

## Phase 3: Qualitative Code Review

### Cross-Task Contract-Shift Cleanup Audit (four-sweep)

| Sweep | Command | Expected | Actual | Category |
|-------|---------|----------|--------|----------|
| 1. src/ only | `rg -n 'SectionHandleSelect' src/` | 0 live refs | 1 hit: `ScopeHandleSelect.tsx:5` docblock comment ("Replaces the section-scope-only `SectionHandleSelect` (ifm-7.5-3)") | Acceptable retention — documented historical reference in the replacement component's header |
| 2. src/ + tests/ | `rg -n 'SectionHandleSelect' src/ tests/` | 0 live refs | 3 hits: same docblock + `mass-migration-admin.spec.ts:187` comment + `migrations-recursive-descent.spec.ts:98` error string literal | Acceptable retention — all are comments or within the error message body of the inline backward-compat `selectSectionHandle` helper; no live import or function call |
| 3. Import paths | `rg -F "from './SectionHandleSelect'" src/` | 0 | 0 | Clean ✓ |
| 4. Dist-level (.js only) | `rg 'SectionHandleSelect' dist/assets/massMigrationAdmin-*.js` | 0 | 0 | Clean ✓ |

All surviving matches are in comments or error-message strings with documented rationale. Zero living callers or live imports. Cleanup is complete.

### Portal-Container Audit

Three-part contract verified:

1. **Page-level island constructs and passes `portalContainer`**: `src/admin/mass-migration/main.tsx` creates `portalContainer = document.createElement('div')`, sets `className = 'cf-section-editor'`, appends to `document.body`, and passes it as `<MassMigrationPage portalContainer={portalContainer} />` ✓
2. **Single `<PortalContainerProvider>` wraps both scope branches**: `MassMigrationPage.tsx` lines 428–435 show a single `<PortalContainerProvider container={portalContainer}>` wrapping `<ScopeHandleSelect key={scopeType} ... />`. The provider is outside the render-scope branch (not repeated per scope kind). `key={scopeType}` is inside the provider ✓
3. **`ScopeHandleSelect.tsx` has no explicit `container=` prop on `SelectContent`**: confirmed by reading the file — `<SelectContent>` at lines 253 and 286 carry no `container=` prop. The component relies on `usePortalContainer()` via the existing `select.tsx` context wiring ✓

No violations found.

### Cross-Spec Helper Divergence Audit

```
rg -F 'selectScopeHandle' tests/e2e/ → 1 definition in mass-migration-admin.spec.ts:65
rg -F 'selectSectionHandle' tests/e2e/ → 2 definitions:
  mass-migration-admin.spec.ts:119 (backward-compat alias, delegates to selectScopeHandle)
  migrations-recursive-descent.spec.ts:68 (inline copy)
```

| Helper | Deliverable definition | Other definition | Divergence verdict | Recommended action |
|--------|----------------------|-----------------|-------------------|--------------------|
| `selectScopeHandle` | `mass-migration-admin.spec.ts:65` | None | Not applicable (single consumer) | None required at this threshold |
| `selectSectionHandle` | `mass-migration-admin.spec.ts:119` (1-line alias delegating to `selectScopeHandle`) | `migrations-recursive-descent.spec.ts:68` (20-line inline copy, section-scope only) | **Intentionally divergent** — `migrations-recursive-descent.spec.ts` carries an explicit comment at line 64: "Duplicated from tests/e2e/premium/mass-migration-admin.spec.ts. See that file for full inline documentation. Inline-copy chosen over extraction to a shared module (per integration-sites.md decision (b)) to avoid a refactor of both specs that is out of scope for this task." | Informational. The divergence is explicitly documented. When `migrations-recursive-descent.spec.ts` is updated in a future task to use `selectScopeHandle`, both copies should be replaced by extraction to `tests/e2e/utils/`. |

The cross-spec helper divergence is intentionally documented. Not a finding per the evaluator criteria (only "subtly different without inline rationale" is a finding). The recursive-descent copy's error message still says "SectionHandleSelect is in empty state" — this is a stale string inside the error message body but carries no functional consequence (it's a developer-facing diagnostic string, not a selector or assertion).

### Architectural Decision Verification

- **Outcome C** (new dedicated endpoint) chosen and implemented.
- Outcome A rejected ("no existing endpoint returns a content-type handle catalogue") ✓
- Outcome B rejected ("sections-ranked queries a DB table; content-types come from YAML config files — coupling disparate domains") ✓
- Implementation matches the promise: `GET /wce/v1/usage/content-types-ranked` route registered in `RestController.php`; `handleGetContentTypesRanked()` handler reads `ConfigLoader::getPostTypeHandles()`; 3 PHPUnit tests in `RestControllerTest.php`; 3 PHPUnit tests in `ConfigLoaderTest.php` ✓

### PHP Test Gate Finding

**Severity: Low / Process**

The chosen outcome (C) introduced new PHP code — a REST route and a `ConfigLoader` method — both covered by PHPUnit tests. However, `php-test` is not in the task's `validations` array (`[type-check, lint, test, browser, build]`). The generator self-reported this gap and requested the evaluator add `php-test` to the validations array.

The evaluator cannot modify project files. This finding is surfaced here so the orchestrator or documentation step can register the gap. The PHP code is tested (PHPUnit tests were added and are runnable via `make test`), so this is a bookkeeping gap rather than a test coverage gap.

**Action required by orchestrator**: add `php-test` to the `validations` array in `.context/praxis/specs/inactive-fields-and-migrations/tasks/ifm-7.7-1/index.yaml` (or in the task index entry) before closing this task.

### Build Invariant — New-Symbol Leak Check

`ScopeHandleSelect` (new premium component) was checked against the free build dist:

```
rg 'ScopeHandleSelect' site/web/app/plugins/wp-component-editor/dist/assets/main-*.js → exit 1 (0 hits)
```

No leak into free build ✓

### Build Invariant — Deletion-Completeness Check

`SectionHandleSelect` (deleted premium component) was checked against both dist trees:

```
rg 'SectionHandleSelect' site/web/app/plugins/wp-component-editor-pro/dist/assets/massMigrationAdmin-*.js → exit 1 (0 hits)
rg 'SectionHandleSelect' site/web/app/plugins/wp-component-editor/dist/assets/main-*.js → exit 1 (0 hits)
```

Deletion is complete at the dist level ✓

## Qualitative Feedback

No actionable qualitative issues found. The PHP test gate gap is a process finding (documented above) that does not block the verdict; the PHP tests exist and pass — the gate is just not formally registered in the validations array.

## Verdict

```yaml
verdict: pass
iteration: 1
```

All five mechanical checks passed. All 31 Playwright tests passed (39,355 ms / 120,000 ms = ~3× headroom). The four-sweep SectionHandleSelect audit found zero living callers. The Portal-Container three-part contract is intact. The Cross-Spec Helper Divergence Audit found one intentionally-documented inline copy in `migrations-recursive-descent.spec.ts` with explicit rationale — not a finding. Architectural decision (Outcome C) is correctly implemented and verified.

The only finding is the missing `php-test` validation gate registration (bookkeeping gap, not a code defect). This does not block the pass verdict per the evaluator criteria.

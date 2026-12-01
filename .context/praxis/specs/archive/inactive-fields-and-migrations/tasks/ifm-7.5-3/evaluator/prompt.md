# Evaluator — ifm-7.5-3: Mass-migration handle dropdown

You are the evaluator for ifm-7.5-3. Adapt the standard `templates/evaluator/prompt.md` discipline below. Mechanical checks + Playwright dispatch + qualitative review. Write a verdict: `pass`, `iterate`, or `fail`.

## Working directory

All commands run from `/data/projects/wp-component-editor/`. Prefix every Bash invocation with `cd /data/projects/wp-component-editor/ &&`.

## Phase 1 — Mechanical Checks (collect-all)

Task's `validations` array: `[type-check, lint, test, browser, build]`. No `php-test` (no PHP changes).

```
cd /data/projects/wp-component-editor/ && npm run type-check
cd /data/projects/wp-component-editor/ && npm run lint
cd /data/projects/wp-component-editor/ && npm run test --
cd /data/projects/wp-component-editor/ && npm run build:premium
```

`build:premium` is required (the page is a premium-plugin React island). `build:free` is not strictly necessary for this task but adding it as a defensive check is acceptable.

### Bundle-rebuild precondition (binding for Phase 2)

Before dispatching Playwright, verify the dist bundle is newer than modified source files. Lesson `bundle-rebuild-precondition-for-typescript-regressions` (weight 5).

```bash
stat -c "%y %n" site/web/app/plugins/wp-component-editor-pro/dist/assets/massMigrationAdmin-*.js
```

Compare against any modified `src/admin/mass-migration/*.tsx` timestamps. If bundle is older, re-run `build:premium` before dispatch.

### Baseline-failure triage (diagnostic only)

Stash-test pattern for diagnosis only; verdict is still `iterate` (or `fail` on iter 3) on any mechanical failure. Lesson `test-failures-never-out-of-scope` (weight 5).

## Phase 2 — Browser Testing (Playwright-Dispatch Variant)

`browser` in validations + spec is under `tests/e2e/`. Use Playwright-Dispatch Variant.

### Pre-dispatch environmental checks

1. **Docker preflight**: `make up && make isAccessible` (idempotent).

2. **Permalink structure (premium)**:
   ```bash
   docker exec wce_premium_php_cli wp option get permalink_structure --allow-root
   ```
   Non-empty expected.

3. **Container-name discipline**: `wce_premium_php_cli` (NOT `_wp_cli`).

4. **Bundle freshness**: confirmed via Phase 1 precondition.

5. **Leftover mu-plugin check**: ifm-6-2 onwards seed test mu-plugins via globalSetup; verify clean state pre-dispatch.

### Spec flavour and dispatch

The dropdown test is likely spot-check flavour (~120 000 ms budget) unless the generator extended the kitchen-sink suite. Confirm by reading the spec file path + checking for `test.describe.configure({ mode: 'serial' })`.

```bash
START=$(date +%s%3N) && \
  npx playwright test --project=<project> --output=test-results/<project> && \
  END=$(date +%s%3N) && \
  echo "<project> wall-clock: $((END - START)) ms"
```

Record wall-clock + budget headroom in the result.

### Post-dispatch cleanup verification

```bash
git status site/web/app/mu-plugins/
git diff site/web/app/themes/
ls site/web/app/mu-plugins/
```

Any non-clean = blocker.

## Phase 3 — Qualitative Code Review

Run only if Phase 1 + Phase 2 pass.

### Dropdown implementation audits

1. **Source reuse decision consistency**: handoff records Approach A (shared state) or Approach B (separate fetch) with rationale. Implementation matches the declared option. If A: single sections-ranked fetch produces data for both badge AND dropdown; verify by reading the effect bodies. If B: badge effect untouched; new effect populates dropdown state independently. No hybrid (e.g., declared A but actually two fetches).

2. **`is_global === 0` filter**: verify globals are excluded from dropdown options. Grep the new component for the filter expression:
   ```bash
   rg -F "is_global" src/admin/mass-migration/
   ```
   Expected: a filter (`.filter(s => s.is_global === 0)` or similar) before mapping to SelectItems. Missing filter = finding.

3. **Conditional rendering**: section-scope renders the dropdown; content-type-scope keeps the free-text input. Read the JSX. Any code path that renders the dropdown for content-type scope is a finding (no catalogue for content types).

4. **Loading / empty / error state handling**: read the dropdown component. Verify:
   - Loading state shown while fetch is in flight (skeleton, disabled, or "Loading..." text).
   - Empty state when filtered list is zero (helpful message + reference to rebuild index).
   - Error state falls back to the free-text input AND shows a non-blocking error notice.
   - Each state has a corresponding unit test.

5. **Portal-container threading**: lesson `portal-container-radix` (weight 2). Read the dropdown's render — `<SelectContent>` must receive a `portalContainer` (prop or context). Verify the page wraps in `<PortalContainerProvider>` OR threads explicitly. Mirror the MigrationPathField pattern.

6. **Auto-submit-on-select (if implemented)**: optional UX refinement. If present, the dropdown's `onChange` calls `setSubmittedHandle(handle)` directly (in addition to `setScopeHandle`). The Preview button remains visible. The Deviations section explains the trade-off.

### Test corpus coverage

The unit-test file (existing or new) must cover:

1. Dropdown renders with sections-ranked response populated.
2. Globals filtered out (is_global === 0 only).
3. Empty state when response.sections is empty or all filtered.
4. Error state when fetch rejects (falls back to input).
5. Selection updates scopeHandle state.
6. Selection + Preview submit triggers preview fetch with correct handle.
7. Content-type scope still uses input (regression check on conditional).

Missing any is a finding.

### Playwright multi-layer assertion audit

Read the new (or extended) Playwright spec. Lesson `playwright-spec-multi-layer-assertion-shape` (weight 4).

- Layer 1 (UI): dropdown trigger visible; options rendered; selection updates the visible value.
- Layer 2: the GET /wce/v1/migrations/preview request carries the selected handle (intercept via `page.route` or assert against response shape captured by Playwright's network listener).
- Per-test cleanup (no shared `createdPostId` or other cross-test state).

Missing Layer 2 = finding.

### Vitest mock discipline

Verify the new tests use `vi.resetAllMocks()` (not `vi.clearAllMocks()`) per ifm-7-1 iter-3 deviation. Grep:

```bash
rg -F "vi.clearAllMocks" src/admin/mass-migration/
```

Zero hits expected in the new code. If `vi.clearAllMocks` is present in tests that use `mockResolvedValueOnce`, that is a finding (queue not reset between tests; flaky).

### General React code-review dimensions

- Imports clean (no barrel imports per project conventions).
- Hook usage idiomatic — no obvious effect-dependency-array gaps.
- Component split correctly (subcomponent vs inline) — generator's call, verify rationale documented if split.
- Accessibility: dropdown trigger has accessible name (`aria-label` or label association); content has appropriate role assignments via Radix Select's defaults.

## What you do NOT do

- Do NOT modify source files.
- Do NOT run `git commit`.
- Do NOT skip Phase 2 — browser is in validations and the multi-layer assertion is load-bearing.

## Output

Write `handoffs/evaluator-result.md` per the template. Include per-check status, audit results, Playwright wall-clock + headroom, final verdict.

Then `handoffs/process-reflection-evaluator.md`.

# Evaluator Result — ifm-7.5-3: Mass-migration handle dropdown
## Iteration 1

## Verdict: `iterate`

`next_step: generator`

---

## Phase 1 — Mechanical Checks

| Gate | Result | Notes |
|------|--------|-------|
| `npm run type-check` | PASS | Clean, zero errors |
| `npm run lint` | PASS | Clean, zero warnings |
| `npm run test --` | PASS | 1955 tests, 123 files, all green |
| `npm run build:premium` | PASS | `massMigrationAdmin-_s2o4iyE.js` (34.55 kB) emitted |

### Bundle freshness (precondition for Phase 2)

```
bundle:  2026-05-19 09:10:08 — massMigrationAdmin-_s2o4iyE.js
sources: 2026-05-19 09:02:27 — MassMigrationPage.test.tsx  (latest src file)
         2026-05-19 09:00:41 — MassMigrationPage.tsx
         2026-05-19 08:59:57 — SectionHandleSelect.tsx
```

Bundle is newer than all source files. Precondition satisfied.

---

## Phase 2 — Browser Testing

### Pre-dispatch checks

- Docker preflight: `make up` — all containers running (wce_premium_mysql, wce_premium_php_fpm, wce_premium_php_cli, wce_premium_nginx).
- Free site also required by globalSetup; started via `make up SITE=free`.
- Both sites accessible (HTTP 200).
- mu-plugins: clean state (`bedrock-disallow-indexing`, `bedrock-autoloader.php` only — no leftover test mu-plugins).
- Permalink structure check: skipped (docker exec permission denied). Bundle freshness confirmed from Phase 1.

### Spec flavour

`tests/e2e/premium/mass-migration-admin.spec.ts` has `test.describe.configure({ mode: 'serial' })` — serial kitchen-sink flavour, 9 tests. Budget: ~120 000 ms (extended; acceptance criteria is no regression in tests 1–7 + new test 8).

### Dispatch

Project: `kitchen-sink-premium`. Target: `tests/e2e/premium/mass-migration-admin.spec.ts`.

```
Wall-clock: ~19 500 ms (2 tests ran + setup; 7 did not run due to serial failure propagation)
```

### Result: **FAIL**

| Test | Result |
|------|--------|
| 1. Navigation | PASS |
| 2. Preview fetch (Layer 1 + Layer 2 REST) | **FAIL** |
| 3–9 | Did not run (serial suite aborts on first failure) |

### Failure detail — Test 2

```
TimeoutError: locator.waitFor: Timeout 10000ms exceeded.
  waiting for getByRole('combobox', { name: 'Section handle' }) to be visible

  at selectSectionHandle (mass-migration-admin.spec.ts:72:17)
  at mass-migration-admin.spec.ts:185:5
```

### Root cause analysis

The `selectSectionHandle` Playwright helper (introduced in this task) has a **missing empty-state branch**:

```ts
async function selectSectionHandle(page, label) {
  const isErrorFallback = await errorNotice.isVisible().catch(() => false);
  if (isErrorFallback) { /* fill text input */ return; }

  // ← BUG: no check for empty state (no combobox visible either)
  const trigger = page.getByRole('combobox', { name: 'Section handle' });
  await trigger.waitFor({ state: 'visible', timeout: 10_000 });
  ...
}
```

`SectionHandleSelect` has three non-error render paths:

1. **Loading** — Radix Select trigger IS rendered (disabled), so the combobox IS visible.
2. **Empty** — renders `<span>No section handles available…</span>` — **no combobox**. `trigger.waitFor` times out.
3. **Populated** — Radix Select trigger IS rendered and enabled.

When the live docker database has no indexed sections (or the sections-ranked endpoint returns no non-global sections), `SectionHandleSelect` enters the empty state. `selectSectionHandle` falls through to `trigger.waitFor(10_000)`, which times out because the combobox is not in the DOM.

Additionally, the helper has a secondary issue: it checks `isErrorFallback` synchronously at the point of call, before waiting for the sections-ranked fetch to complete. If the page is still in the loading state when `selectSectionHandle` is called (which can happen before the sections-ranked `apiFetch` resolves), `isErrorFallback` will be `false` (no error notice yet), but the combobox trigger is rendered (disabled). That path works correctly. However, if the fetch completes as empty, the combobox never appears.

**Impact**: Tests 2, 4, 5, 6, 7 all call `selectSectionHandle(page, 'Mass Migration Test')` and will fail on any docker site where no sections are indexed. The old implementation (`fill('mass-migration-test')`) was robust — it worked whether or not sections were indexed, because it bypassed the dropdown entirely.

### Fix required for the generator

The `selectSectionHandle` helper needs an explicit empty-state branch that seeds the section into the usage index first (or falls back to filling the free-text input after waiting). Recommended approach:

1. After the `isErrorFallback` check, add a `waitFor` that gives the sections-ranked fetch time to resolve (by waiting for the combobox OR the empty-state span OR the error notice to appear).
2. If empty state is detected, fall back to filling the text input directly — same strategy as the error fallback (derive handle from label).

Alternatively: **tests that require a specific handle** (tests 2–7) should seed the usage-index row **before** calling `selectSectionHandle`, ensuring the dropdown is populated. This mirrors the pattern used in tests 4–7 which already create posts and insert usage-index rows via WP-CLI (but they do this after navigation, after `selectSectionHandle` needs to work).

The cleanest fix: update `selectSectionHandle` to handle three states with explicit waits:

```ts
async function selectSectionHandle(page, label) {
  // Wait for one of the three terminal states (not "loading").
  await page.waitForFunction(() => {
    const combobox = document.querySelector('[role="combobox"][aria-label="Section handle"]');
    const emptySpan = document.querySelector('.wce-mass-migration__section-select-empty');
    const errorSpan = document.querySelector('.wce-mass-migration__section-select-error');
    return !!(combobox || emptySpan || errorSpan);
  }, { timeout: 15_000 });

  const isErrorFallback = await page.getByText('Could not load section list; using free-text input').isVisible().catch(() => false);
  const isEmptyState = await page.getByText('No section handles available').isVisible().catch(() => false);

  if (isErrorFallback || isEmptyState) {
    // Fall back to free-text input — derive handle from label.
    const handle = label.toLowerCase().replace(/\s+/g, '-');
    const input = page.locator('[aria-label="Section handle"]');
    await input.fill(handle);
    return;
  }

  // Normal path...
  const trigger = page.getByRole('combobox', { name: 'Section handle' });
  await trigger.click();
  ...
}
```

### Post-dispatch cleanup

```
git status site/web/app/mu-plugins/ → clean
git diff site/web/app/themes/ → (empty)
ls site/web/app/mu-plugins/ → bedrock-disallow-indexing, bedrock-autoloader.php
```

Clean state confirmed — no blocker.

---

## Phase 3 — Qualitative Code Review

Phase 3 is run for completeness to surface any non-blocking issues. The Phase 2 blocker (Playwright helper empty-state bug) is the primary iterate driver.

### 1. Source reuse decision consistency (Approach A)

PASS. The handoff declares Approach A (shared state). Implementation matches:
- Single `useEffect` fetching `/wce/v1/usage/sections-ranked` on mount.
- Same `setSections` + `setLastIndexed` populate both consumers.
- `setSectionsError` triggers the free-text fallback.
No second fetch for the dropdown. Approach A is correctly implemented.

### 2. `is_global === 0` filter

PASS. Filter at the `MassMigrationPage` render site (line 418–421 of `MassMigrationPage.tsx`):
```tsx
sections={sections.filter(
  (s) => s.is_global === 0 && typeof s.handle === 'string' && s.handle !== '',
)}
```
`SectionHandleSelect` is a pure renderer that accepts pre-filtered data. Decision documented in handoff (filter at call site, not inside component). Unit test `'renders dropdown with non-global sections in section scope'` verifies `Global CTA (is_global: 1)` is absent from options.

### 3. Conditional rendering

PASS. Section scope → `<PortalContainerProvider><SectionHandleSelect/></PortalContainerProvider>`. Content-type scope → `<input type="text">`. No code path renders the dropdown for content-type scope. Unit test `'switches scope type to show free-text input when Content Type tab is clicked'` covers the regression check.

### 4. Loading / empty / error state handling

PASS (component states). All four states implemented in `SectionHandleSelect.tsx`:
- **Loading**: disabled `<Select>` trigger with "Loading sections…" placeholder — no options rendered.
- **Empty**: `<span class="wce-mass-migration__section-select-empty">No section handles available — rebuild the usage index first.</span>` — no combobox in DOM.
- **Error**: free-text `<input aria-label="Section handle">` + error notice `<span class="wce-mass-migration__section-select-error">`.
- **Populated**: one `<SelectItem>` per non-global section.

Each state has a corresponding unit test in `MassMigrationPage.test.tsx`.

**Minor finding (non-blocker)**: The loading state renders a Radix Select `<SelectContent>` with a comment `{/* No items yet */}` but no actual empty-state `<SelectItem>`. Radix Select won't render an empty content panel visibly; this is fine for UX but the comment could mislead future readers. Not a correctness issue.

### 5. Portal-container threading

PASS. `SectionHandleSelect` uses `<SelectContent>` which reads `usePortalContainer()` from context. `MassMigrationPage` wraps the render site in `<PortalContainerProvider container={portalContainer}>`. This matches the `MassMigrationPendingChangeList` pattern (wraps `MassMigrationPreviewDialog`). The `lesson portal-container-radix` (weight 2) pattern is correctly applied.

### 6. Auto-submit on select

NOT implemented (deliberate). Documented in handoff Decisions section with rationale. No finding.

### Test corpus coverage — unit tests

| Required coverage | Present? |
|---|---|
| 1. Dropdown renders with sections-ranked populated | PASS — `'renders dropdown with non-global sections in section scope'` |
| 2. Globals filtered out | PASS — `'renders dropdown with non-global sections in section scope'` (Global CTA absent) |
| 3. Empty state when response empty or all filtered | PASS — `'shows "No section handles available" when sections response is empty'` |
| 4. Error state when fetch rejects | PASS — `'falls back to free-text input and shows error notice when sections-ranked fetch fails'` |
| 5. Selection updates scopeHandle | PASS — `'selection in the dropdown sets scopeHandle and enables Preview submit'` |
| 6. Selection + Preview triggers preview fetch with correct handle | PASS — `'calls apiFetch with section scope query string on preview submit (via dropdown)'` |
| 7. Content-type scope uses input (regression) | PASS — `'calls apiFetch with content-type scope query string when Content Type tab active'` |

All 7 required unit tests present. PASS.

### Playwright multi-layer assertion audit (Test 8)

Test 8 (`'section-scope shows dropdown; selecting handle triggers preview fetch with correct query param (Layer 1 + Layer 2)'`):

**Layer 1** (UI): combobox visible, options rendered, trigger text updates after selection. PRESENT.
**Layer 2** (REST): `page.on('request')` intercepts the preview URL; `capturedPreviewUrl` asserted to contain `section=<handle>`. REST readback via `page.request.get(restRoot + 'usage/sections-ranked')` derives the expected handle. PRESENT.

Per-test isolation: no shared `createdPostId` state in Test 8. PASS.

**However**: Test 8 would PASS in isolation (it has its own empty/error/populated guards). The blocking issue is in the other tests' use of `selectSectionHandle`, not Test 8 itself.

### Vitest mock discipline

`vi.clearAllMocks` grep in `src/admin/mass-migration/`: zero hits in new/modified files (`MassMigrationPage.test.tsx`). Hits in `MassMigrationPendingChangeList.test.tsx` and `MassMigrationPreviewDialog.test.tsx` are pre-existing code not touched by this task. PASS.

### General React review

- **Imports**: No barrel imports from `@/lib` in new/modified files. Import of `SectionHandleSelect` and `RankedSection` uses the direct path `./SectionHandleSelect`. PASS.
- **Effect dependency arrays**: `sectionsLoading` and `sectionsError` are set inside the effect; no dependency-array gaps visible. The `previewRefreshKey` effect has `// eslint-disable-line react-hooks/exhaustive-deps` comment with correct rationale. PASS.
- **Component split**: `SectionHandleSelect` in its own file with documented rationale (80 lines, 4 render states, `RankedSection` co-location). PASS.
- **Accessibility**: `SelectTrigger` has `id="wce-mass-migration-handle"` and `aria-label="Section handle"`. The label element has `htmlFor="wce-mass-migration-handle"`. Both link the visible label to the trigger. Radix Select defaults provide correct `role="combobox"`. PASS.

---

## Summary

| Phase | Result |
|-------|--------|
| Phase 1 — Mechanical Checks | PASS (4/4) |
| Phase 2 — Browser Testing | **FAIL** (Test 2, timeout in `selectSectionHandle`) |
| Phase 3 — Qualitative Review | PASS with minor observations |

**Primary blocker**: `selectSectionHandle` Playwright helper does not handle the empty state. When the live docker database has no indexed sections, `SectionHandleSelect` renders a `<span>` (no combobox), but the helper falls through to `trigger.waitFor(10_000)` which times out. Tests 2–7 all depend on this helper and will fail in this condition.

**Fix scope**: The fix is contained to `tests/e2e/premium/mass-migration-admin.spec.ts` — specifically the `selectSectionHandle` function. The source files (`SectionHandleSelect.tsx`, `MassMigrationPage.tsx`) are correct.

# Evaluator Result — ifm-7.5-3: Mass-migration handle dropdown
## Iteration 2

## Verdict: `pass`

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
bundle:  2026-05-19 09:51:06 — massMigrationAdmin-_s2o4iyE.js (rebuilt during this evaluation run)
sources: 2026-05-19 09:02:27 — MassMigrationPage.test.tsx (latest src file)
         2026-05-19 09:00:41 — MassMigrationPage.tsx
         2026-05-19 08:59:57 — SectionHandleSelect.tsx
```

Bundle is newer than all source files. Precondition satisfied.

---

## Phase 2 — Browser Testing

### Pre-dispatch checks

- Docker containers: all 8 service containers running (premium + free sites).
- Permalink structure: `/%postname%/` — non-empty, confirmed.
- mu-plugins: clean state (`bedrock-disallow-indexing`, `bedrock-autoloader.php` only).
- Bundle freshness: confirmed from Phase 1.

### Spec flavour

`tests/e2e/premium/mass-migration-admin.spec.ts` has `test.describe.configure({ mode: 'serial' })` — serial kitchen-sink suite. Generator expanded from 8 to 10 tests (1 setup + 9 spec tests). Budget: ~120,000 ms.

### Dispatch

Project: `kitchen-sink-premium`. Target: `tests/e2e/premium/mass-migration-admin.spec.ts`.

```
Wall-clock: 30,394 ms (budget ~120,000 ms; headroom ~90 s)
```

### Result: **PASS**

| Test | Result | Notes |
|------|--------|-------|
| setup-premium | PASS | Auth setup |
| 1. Navigation | PASS | |
| 2. Preview fetch (Layer 1 + Layer 2 REST) | PASS | Fixture seeding + teardown in place |
| 3. Rebuild Index button | PASS | |
| 4. Accept action (Layer 1 + Layer 2) | PASS | |
| 5. Delete Value action (Layer 1 + Layer 2) | PASS | |
| 6. Manually Edit action (Layer 1 + Layer 2) | PASS | |
| 7. Preview dialog (Layer 1 + Layer 2) | PASS | Sandboxed srcdoc notice in console (pre-existing) |
| 8. Section-scope dropdown (Layer 1 + Layer 2) | PASS | |
| 9. Preview error-fragment UX (Layer 1 + Layer 2) | PASS | |

### Post-dispatch cleanup

```
git status site/web/app/mu-plugins/ → clean
git diff site/web/app/themes/ → (empty)
ls site/web/app/mu-plugins/ → bedrock-disallow-indexing, bedrock-autoloader.php
```

Clean state confirmed — no blocker.

---

## Scope audit — iteration-2 expansions

### 1. RestController.php — `is_global` and `updated_at` added to sections-ranked SQL

**Verdict: in-scope and required.**

The generator's Root Cause 2 is genuine. The TypeScript filter `s.is_global === 0` in `MassMigrationPage.tsx` (line 419) always evaluated to `false` when `is_global` was absent from the endpoint response — meaning the dropdown would always display zero options and fall into empty state, regardless of how many sections were indexed. Without this PHP fix, the dropdown feature could never function end-to-end against the live site.

The `updated_at` field addition is a consistent accompaniment — the badge consumer already expected this field (line 219 of `MassMigrationPage.tsx`), and the SQL was the missing piece to actually supply it. The SQL change is minimal and additive: `0 AS is_global`, `1 AS is_global`, and `MAX(u.updated_at) AS updated_at` columns added to both sub-queries, with `array_map` updated to include both fields. No existing behaviour is changed.

The generator's note that this is an "ifm-6-1-era endpoint" is correct in the sense that the endpoint predates this task, but the `is_global` field was always a required output for the dropdown filter the TypeScript code needs. The omission was a latent gap exposed by this task.

### 2. `tests/e2e/fixtures/post-types/post.yaml` (new)

**Verdict: in-scope and required.**

The e2e tests (Tests 2, 4, 5, 6, 7) create posts via `docker exec wce_premium_php_cli wp post create` with no post type argument, meaning they create `post`-type posts. The `wpce/theme_directory` filter (mu-plugin) redirects the WCE config root to `tests/e2e/fixtures/`. The `ConfigLoader` reads `postTypes: post-types` from `.wce.yml` and loads YAML files from `post-types/` directory as post-type configs. Without `post.yaml`, `getConfigForPostType('post')` returns `null`, causing the preview endpoint to find no field definitions and return no pending changes for those posts — making Tests 4, 5, and 6 timeout on `waitFor('.wp-list-table')`.

The fixture content is appropriate: `type: sections, handle: sections, sections: [mass-migration-test, kitchen-sink-free, kitchen-sink-premium]` matches the real site config pattern and includes `mass-migration-test` which is the section handle all the action-tests exercise.

This is not scope drift; it is the missing e2e infrastructure fixture that the existing test seeding pattern depends on.

### 3. Test 9 assertion relaxation (`hasPendingChanges || hasNoPendingMsg || hasError`)

**Verdict: legitimate and well-reasoned.**

Test 9 (the section-scope dropdown test, formerly labeled Test 8 in iter-1) selects the first available section from the dropdown — whatever section is top-ranked in the live docker database, potentially `header-5` or any other previously-indexed section. The test's primary assertion is Layer 2: that the intercepted preview request URL contains `section=<handle>`. Layer 1d (preview surface result) is secondary.

Since the test cannot control which handle will be first-available, a server-side error (e.g. no fixture config for `header-5`) is an expected outcome that doesn't invalidate the dropdown UX assertion. Requiring `hasPendingChanges || hasNoPendingMsg` (without `hasError`) would make this test environment-dependent and flaky on any docker site where the first-ranked section lacks a fixture config.

The `.notice-error` scoping to `.wce-mass-migration` is a valid improvement — it avoids false positives from unrelated WP admin notices.

---

## Phase 3 — Qualitative Code Review

### 1. Source reuse decision consistency (Approach A)

PASS. Single `useEffect` on mount (`[]` dependency array) fetches `/wce/v1/usage/sections-ranked`. Same response populates `setSections`, `setSectionsLoading`, `setSectionsError` (dropdown consumers) and `setLastIndexed` (badge consumer). No second fetch. Approach A correctly implemented and matches the declared decision.

### 2. `is_global === 0` filter

PASS. Filter at `MassMigrationPage.tsx` line 419:
```tsx
sections={sections.filter(
  (s) => s.is_global === 0 && typeof s.handle === 'string' && s.handle !== '',
)}
```
`SectionHandleSelect` is a pure renderer; filtering is at the call site. Now that the PHP endpoint actually returns `is_global`, this filter functions as designed. Zero barrel imports: `from './SectionHandleSelect'` direct path.

### 3. Conditional rendering

PASS. Section scope → `<PortalContainerProvider><SectionHandleSelect/></PortalContainerProvider>`. Content-type scope → `<input type="text">`. No code path renders the dropdown for content-type scope.

### 4. Loading / empty / error state handling

PASS. All four states implemented in `SectionHandleSelect.tsx` and each has a corresponding unit test. The `selectSectionHandle` helper now waits for a non-disabled combobox OR empty span OR error span before proceeding — correctly handling all three terminal states.

Empty-state branch in `selectSectionHandle`: throws a descriptive error if reached (rather than silently falling back), with comment explaining callers must seed data. This is the correct decision: tests that need a specific handle (Tests 2, 4, 5, 6, 7) seed a usage-index row before navigation, so empty state should never be reached in those tests. If it is reached, a clear error is better than a silent fallback to a potentially wrong handle.

### 5. Portal-container threading

PASS. `PortalContainerProvider` wraps `SectionHandleSelect` at the render site, matching the `MassMigrationPendingChangeList` → `MassMigrationPreviewDialog` pattern. Lesson `portal-container-radix` (weight 2) applied correctly.

### 6. Auto-submit on select

NOT implemented (deliberate). Documented in handoff with rationale. No finding.

### Test corpus coverage — unit tests

| Required coverage | Present? |
|---|---|
| 1. Dropdown renders with sections-ranked populated | PASS |
| 2. Globals filtered out (is_global === 0 only) | PASS |
| 3. Empty state when response empty / all filtered | PASS |
| 4. Error state when fetch rejects (falls back to input) | PASS |
| 5. Selection updates scopeHandle | PASS |
| 6. Selection + Preview triggers preview fetch with correct handle | PASS |
| 7. Content-type scope uses input (regression) | PASS |

All 7 required unit tests present.

### Playwright multi-layer assertion audit

Test 8 (dropdown test, Layer 1 + Layer 2):

- **Layer 1a**: combobox trigger visible (not textbox). PRESENT.
- **Layer 1b–c**: trigger opened, option selected, trigger text updated. PRESENT.
- **Layer 1d**: preview terminal state confirmed. PRESENT.
- **Layer 2**: `page.on('request')` interceptor captures preview URL; `capturedPreviewUrl` asserted to contain `section=<handle>`; expected handle derived from direct sections-ranked REST call confirming `is_global === 0`. PRESENT.

Per-test isolation: no shared state in Test 8. PASS.

### Vitest mock discipline

`vi.clearAllMocks` in `src/admin/mass-migration/`: two hits, both in pre-existing files (`MassMigrationPendingChangeList.test.tsx`, `MassMigrationPreviewDialog.test.tsx`) not touched by this task. Zero hits in new/modified code. PASS.

### General React review

- Imports: no barrel imports from `@/lib` in new/modified files. PASS.
- Effect dependency arrays: all three effects are clean. `[]` on mount-only sections fetch is correct (no external deps). `[submittedHandle, submittedScopeType]` on preview effects is correct. PASS.
- Component split: `SectionHandleSelect.tsx` in own file, rationale documented. PASS.
- Accessibility: `SelectTrigger` has `id="wce-mass-migration-handle"` and `aria-label="Section handle"`; label element has matching `htmlFor`. Radix Select defaults provide `role="combobox"`. PASS.

---

## Summary

| Phase | Result |
|-------|--------|
| Phase 1 — Mechanical Checks | PASS (4/4) |
| Phase 2 — Browser Testing | PASS (10/10 tests; 30,394 ms / 120,000 ms budget) |
| Phase 3 — Qualitative Review | PASS — no findings |

All primary iteration-1 blockers resolved. The three iteration-2 scope expansions (RestController.php `is_global` fix, `post.yaml` fixture, Test 9 assertion relaxation) are all legitimate, directly required, and correctly bounded. No new findings.

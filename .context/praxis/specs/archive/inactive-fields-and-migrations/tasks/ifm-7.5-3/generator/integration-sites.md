# Integration sites — ifm-7.5-3

Files touched, the Radix Select primitive's location, the portal-container threading, the test fixture pattern.

## Files in scope

**Must read first:**
- `src/admin/mass-migration/MassMigrationPage.tsx` — read in full (503 lines). The component you're modifying.
- `src/components/MigrationPathField.tsx` — the ifm-4-1 canonical Radix Select usage. Mirror its shape.
- `src/components/ui/select.tsx` — the primitive. Verify exports.

**Must touch:**
- `src/admin/mass-migration/MassMigrationPage.tsx` — conditional rendering for the section-scope form input. Possibly hoist the sections-ranked response into shared state (Approach A).
- A new component file (optional) — e.g., `src/admin/mass-migration/SectionHandleSelect.tsx`. The dropdown subcomponent. If you keep it inline in MassMigrationPage, no new file. Generator's choice; either is acceptable.
- `src/admin/mass-migration/MassMigrationPage.test.tsx` — extend with new tests for the dropdown.
- New file (if you split): `src/admin/mass-migration/SectionHandleSelect.test.tsx` — co-located unit tests.

**Playwright:**
- Extend `tests/e2e/premium/mass-migration-admin.spec.ts` with a new test that exercises the dropdown selection + preview submit. Or add a focused new spec file under `tests/e2e/premium/`.

## The Radix Select primitive — `src/components/ui/select.tsx`

Already in use (ifm-4-1 Plan B Deviation). Standard shadcn shape. Expected exports: `Select`, `SelectTrigger`, `SelectValue`, `SelectContent`, `SelectItem`, possibly `SelectGroup`/`SelectLabel`. Read the file to confirm.

The Plan A → Plan B decision in ifm-4-1 was driven by primitive availability:
- Plan A (`combobox-select`) lacked `disabled` and `aria-label` props.
- Plan B (Radix `Select`) had both natively.

For ifm-7.5-3, the same primitive applies. Type-to-filter UX (which combobox-select offered) is NOT needed for the section-handle dropdown at typical scales (10-40 sections per site).

## The portal-container threading

Lesson `portal-container-radix` (weight 2): Radix overlays (Dialog, Select, Popover) portal their floating content into the DOM root by default. The MassMigrationPage's scoped Tailwind CSS context lives inside the admin-page mount node; without portal-container threading, the Select's dropdown content renders outside that scope and styling breaks (font sizes, colours, padding).

MassMigrationPage already accepts `portalContainer?: HTMLElement` and wraps the page in a `<PortalContainerProvider>` (read the existing render to confirm). Your new dropdown either:

- Reads `portalContainer` from context (preferred — matches MigrationPathField's pattern).
- Receives `portalContainer` as a prop (acceptable if the new dropdown is a subcomponent).

`<SelectContent portalContainer={portalContainer}>` (or whatever the prop is named in the local primitive) threads it into the Radix Select.

## Test fixture patterns

### Vitest unit tests

`MassMigrationPage.test.tsx` uses `vi.stubGlobal('wp', { apiFetch: mockApiFetch })` at module level. New tests follow the same setup. Mock order matters:

```ts
// Approach A: sections-ranked is the same mock for badge + dropdown (single fetch).
mockApiFetch.mockResolvedValueOnce(RANKED_RESPONSE)  // sections-ranked
mockApiFetch.mockResolvedValueOnce(PREVIEW_RESPONSE) // preview fetch on submit

// Approach B: two sections-ranked mocks (badge effect + dropdown effect).
mockApiFetch.mockResolvedValueOnce(RANKED_RESPONSE)  // badge
mockApiFetch.mockResolvedValueOnce(RANKED_RESPONSE)  // dropdown
mockApiFetch.mockResolvedValueOnce(PREVIEW_RESPONSE) // preview
```

Use `vi.resetAllMocks()` in `beforeEach` (NOT `vi.clearAllMocks()` — ifm-7-1 iter-3 deviation; clearAllMocks does not reset the `mockResolvedValueOnce` queue).

Fixture data: a `RANKED_RESPONSE` with at least 2 regular sections (`is_global: 0`) plus 1 global section (`is_global: 1`) to exercise the filter. Sample:

```ts
const RANKED_RESPONSE: RankedResponse = {
  sections: [
    { handle: 'hero', label: 'Hero', is_global: 0, usage_count: 12, updated_at: '2026-05-18T10:00:00Z' },
    { handle: 'header-5', label: 'Header 5', is_global: 0, usage_count: 8, updated_at: '2026-05-18T11:00:00Z' },
    { handle: 'global-cta', label: 'Global CTA', is_global: 1, usage_count: 3, updated_at: '2026-05-17T09:00:00Z' },
  ],
}
```

Assert: dropdown renders 2 options ('Hero', 'Header 5'); 'Global CTA' is filtered out.

### Playwright spec

The existing `tests/e2e/premium/mass-migration-admin.spec.ts` (7 tests at HEAD) has the structure. Each test runs against the premium docker site, navigates to the admin page, and exercises a specific flow.

New test for ifm-7.5-3:

1. Navigate to `wp-admin/admin.php?page=wce-mass-migration` (the existing page slug).
2. Layer 1: assert the dropdown trigger is visible; assert at least one option exists; select a known handle.
3. Click "Preview".
4. Layer 1: assert the preview pane renders pending changes (or empty state).
5. Layer 2 (REST readback): inspect the captured REST request via Playwright's `request.url()` listener — confirm the request was `/wce/v1/migrations/preview?section=<selected-handle>`. OR fetch `_wce_data` for a known affected post via WP-CLI and assert the migration target shape.
6. Cleanup in `afterEach` per the spot-check pattern (no shared state across tests).

The existing spec uses `hero` as a real-theme section (ifm-6-2 deviation: bootstrap's ConfigLoader bypasses the e2e-fixtures filter, so seeded fixtures don't activate; real theme sections are the substitute). Use the same approach — pick `hero` or any other handle the docker premium site indexes.

## Conditional rendering shape

The simpler approach:

```tsx
{scopeType === 'section' ? (
  <SectionHandleSelect
    value={scopeHandle}
    onChange={setScopeHandle}
    sections={sections.filter(s => s.is_global === 0)}  // or pass full + filter inside
    loading={sectionsLoading}
    error={sectionsError}
    portalContainer={portalContainer}
  />
) : (
  <input
    id="wce-mass-migration-handle"
    type="text"
    value={scopeHandle}
    onChange={(e) => setScopeHandle(e.target.value)}
    placeholder="e.g. main"
  />
)}
```

The `<label>` and "Preview" button stay outside the conditional. The form's submit behaviour is unchanged.

## State variables to add (or reuse)

If Approach A (shared state):
- `const [sections, setSections] = useState<RankedSection[]>([])`
- `const [sectionsLoading, setSectionsLoading] = useState(true)`
- `const [sectionsError, setSectionsError] = useState(false)`

The badge effect (existing) sets these as a side effect of its fetch. The dropdown consumes them.

If Approach B (separate fetch):
- A new `useEffect` populates these state variables. The badge effect stays as-is.

## Lessons embedded in this task

Per the task's `lessons` array in the global tasks index:

- `portal-container-radix` (weight 2) — Radix overlays need portal-container threading.
- `playwright-spec-multi-layer-assertion-shape` (weight 4) — Layer 1 + Layer 2 assertion discipline.
- `bundle-rebuild-precondition-for-typescript-regressions` (weight 5) — rebuild before Playwright dispatch.

Additional lessons relevant but not pre-pinned in the task index:

- `mock-referential-stability` (weight 2) — mock setup at module level; resetAllMocks not clearAllMocks.
- `wp-apifetch-parse-false-rejects` (weight 2) — only if using `parse: false` (you shouldn't need to; the dropdown's fetch uses default `parse: true`).
- `test-failures-never-out-of-scope` (weight 5) — fix all validation gate failures.

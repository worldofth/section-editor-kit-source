# Predecessor output — current state ifm-7.5-3 builds on

This file freezes the API surface and current code state ifm-7.5-3 modifies. Read the cited source files at runtime to confirm — codebase claims here are hypotheses per lesson `handoff-runtime-read` (weight 5).

## The existing free-text input — what's being replaced

In `src/admin/mass-migration/MassMigrationPage.tsx` around lines 386-420 (line numbers may have drifted slightly at HEAD — confirm at runtime):

```tsx
<form onSubmit={handlePreviewSubmit} style={{ display: 'flex', gap: '0.5em', alignItems: 'center' }}>
  <label htmlFor="wce-mass-migration-handle" style={{ fontWeight: 500 }}>
    {scopeType === 'section' ? 'Section handle:' : 'Content type handle:'}
  </label>
  <input
    id="wce-mass-migration-handle"
    type="text"
    value={scopeHandle}
    onChange={(e) => setScopeHandle(e.target.value)}
    placeholder="e.g. hero"
    style={{ flex: '0 1 200px' }}
  />
  <button type="submit" /* ... */>Preview</button>
  ...
</form>
```

The input is shared between section-scope and content-type-scope modes. For ifm-7.5-3, replace ONLY the section-scope rendering with a dropdown; keep the input for content-type scope.

## The sections-ranked types (RankedSection / RankedResponse)

Around lines 117-132:

```ts
interface RankedSection {
  identifier?: string
  handle?: string
  is_global?: number       // 1 for global sections, 0 for regular
  label: string
  usage_count: number
  updated_at: string
}

interface RankedResponse {
  sections: RankedSection[]
}
```

Note `handle?` is optional in the type — the type was authored for the badge use case where `handle` isn't load-bearing. For the dropdown, `handle` IS load-bearing — filter entries with missing or empty handle before rendering.

## The existing sections-ranked fetch (the source-reuse target)

Around lines 195-220:

```tsx
// ── Fetch last-indexed on mount (Shape A) ──────────────────────────────────
useEffect(() => {
  let cancelled = false

  wp.apiFetch<RankedResponse>({ path: '/wce/v1/usage/sections-ranked' })
    .then((resp: RankedResponse) => {
      if (cancelled) return
      if (!resp.sections || resp.sections.length === 0) return

      // Shape A: derive max(updated_at) client-side.
      const first = resp.sections[0].updated_at
      const maxUpdatedAt = resp.sections.reduce<string>(
        (max: string, s: RankedSection) => (s.updated_at > max ? s.updated_at : max),
        first,
      )

      setLastIndexed(maxUpdatedAt)
    })
    .catch(() => {
      // Badge is informational; swallow errors silently.
    })

  return () => { cancelled = true }
}, [])
```

For **Approach A** (shared state): lift the response into `const [sections, setSections] = useState<RankedSection[]>([])` (or similar), populate it in this effect, derive both `lastIndexed` and the dropdown options from the same state. The badge's silent-error-swallow stays for the badge derivation; the dropdown's error fallback is separate (see the prompt's "States the dropdown must handle").

For **Approach B** (separate fetch): leave this effect untouched, add a second `useEffect` dedicated to dropdown population.

The endpoint response shape is fixed (no server-side changes in this task); both approaches produce the same data.

## The scope tab toggle and scopeHandle state

```tsx
const [scopeType, setScopeType] = useState<ScopeType>('section')
const [scopeHandle, setScopeHandle] = useState<string>('')

// scope type 'section' | 'content-type' tabs render above the form
// scopeHandle is the input/dropdown value, submitted via handlePreviewSubmit
```

The dropdown sets `scopeHandle` on selection. The "Preview" button reads `scopeHandle` and dispatches the preview fetch via `setSubmittedHandle(scopeHandle.trim())`.

If you implement auto-submit-on-select (the optional UX refinement), call `setSubmittedHandle(handle)` directly from the dropdown's `onChange` handler — but only when `scopeType === 'section'` (auto-submit makes sense for picking from a known list; less so for typed content-type input). Document the trade-off if you implement it.

## The Radix Select primitive — reference usage

`src/components/MigrationPathField.tsx` (ifm-4-1 Plan B Deviation) is the canonical example of Radix Select usage with portal-container threading in this codebase. Read it in full to see:

- How `SelectTrigger`, `SelectValue`, `SelectContent`, `SelectItem` compose.
- How `portalContainer` is threaded (likely via context or prop).
- How `disabled` and `aria-label` props are applied to the trigger (these were the Plan A→B deviation drivers).
- How loading / empty states are rendered.

Mirror this shape. The primitive is at `src/components/ui/select.tsx`; both files together describe the canonical pattern.

## The portalContainer prop

`MassMigrationPageProps` accepts `portalContainer?: HTMLElement`. The page wraps content in `<PortalContainerProvider value={portalContainer}>` (read the existing render around line 326+). Your new dropdown either threads `portalContainer` explicitly as a prop OR reads it from context — pick whichever matches MigrationPathField's pattern.

## wcpMassMigration.nonce — NOT needed here

ifm-6-2 deviation: bare admin pages don't load full REST discovery; `wpApiSettings.nonce` is absent. Raw `fetch` calls on bare admin pages must read nonce from `wcpMassMigration.nonce` (injected via `wp_localize_script` in `AdminPages.php`). This applied to ifm-7-2's `<iframe srcdoc>` flow which used raw fetch to `/wce-preview/`.

For ifm-7.5-3, you do NOT need this. The dropdown uses `wp.apiFetch` to hit `/wce/v1/usage/sections-ranked`, which is on the WordPress REST root and consumes the nonce that `wp.apiFetch` reads from `wpApiSettings.nonce` (or wherever wp.apiFetch reads it from — Bootstrap wires this). The existing badge fetch uses `wp.apiFetch` successfully; your dropdown fetch will too.

## Existing test patterns

`MassMigrationPage.test.tsx` (~570 lines) sets up `vi.stubGlobal('wp', { apiFetch: mockApiFetch })` at module level. Each test calls `vi.resetAllMocks()` in `beforeEach` (or uses the pattern at the top of the file). The mocking order:

1. `mockResolvedValueOnce(RANKED_RESPONSE)` — sections-ranked badge fetch.
2. `mockResolvedValueOnce(PREVIEW_RESPONSE)` — preview fetch (on submit).
3. Subsequent calls — apply/apply-all responses.

For Approach A (shared state): the sections-ranked mock is consumed by BOTH the badge effect and the dropdown population — but only one fetch fires; the mock is still consumed once. Both consumers read from the resolved `sections` state synchronously after the fetch settles.

For Approach B (separate fetch): two `mockResolvedValueOnce(RANKED_RESPONSE)` calls in order — one for badge, one for dropdown. The mock queue matters.

## Test reference patterns from ifm-7-1

ifm-7-1's `MassMigrationPendingChangeList.test.tsx` (569 lines) added the `vi.resetAllMocks()` discipline. Use the same pattern — `vi.clearAllMocks()` does NOT reset `mockResolvedValueOnce` queue, leading to corrupt mock chains across tests (ifm-7-1 iter-3 deviation: leftover mock from one test corrupted the next test's call sequence).

## Cross-task awareness

ifm-7.5-1 (TS edit-time recursive descent) and ifm-7.5-2 (PHP mass-migration recursive descent) both land BEFORE this task (per task index dependencies: `ifm-7.5-3.dependencies: [ifm-7.5-2]`). The fix in 7.5-2 makes the mass-migration page actually return PendingChanges for nested sections; the dropdown in 7.5-3 then lets the operator pick the right handle to feed in. The dropdown is meaningful only if 7.5-2's fix is in place — the lesson "the dropdown task gets its content surface from whatever the corrected mass-migration endpoint returns" (per human-decision-result-1.md routing for MT-3) is the framing.

Your dropdown does not directly invoke `/wce/v1/migrations/preview` — that's the existing flow. You only populate the dropdown from `/wce/v1/usage/sections-ranked` (unchanged by 7.5-1 and 7.5-2). But the dropdown's UX value depends on 7.5-2 having landed; document this dependency in the handoff so the reviewer sees the chain.

# Generator — ifm-7.5-3: Mass-migration handle dropdown

You are a generator implementing the Phase 7.5 MT-3 UX fix: the Mass Migration admin page's section-handle input is currently a free-text `<input>`, which the user reported as friction-prone (no signal about which handles exist; typos lead directly to the "no migrations" output that surfaced MT-4). Replace the free-text input with a section-catalogue Select dropdown when the scope is `'section'`. Keep the existing input for `'content-type'` scope (no equivalent ranked catalogue exists for content types in this codebase).

## Working directory

All commands run from `/data/projects/wp-component-editor/`. Prefix every Bash invocation with `cd /data/projects/wp-component-editor/ &&`.

## What you are fixing — the symptom

From the Phase 7 review's human-decision routing for MT-3:

> Mass Migration page uses a free-text input for the section handle. Replace with a dropdown of available section handles (sourced from the existing section catalogue surface). Free-text leads directly to MT-4 below since operators have no signal about what handles even exist. Discrete React task with browser-test coverage.

The user types a handle into the input; if the handle doesn't match any indexed section, the preview comes back empty and the operator can't tell whether the bug is "no migrations for this handle" or "this handle doesn't exist in the catalogue." The dropdown solves both — the operator picks from a known list, and absence-from-list signals the handle doesn't exist.

## The source — already fetched

The MassMigrationPage component already calls `GET /wce/v1/usage/sections-ranked` on mount for the last-indexed badge (lines 195-220 of `src/admin/mass-migration/MassMigrationPage.tsx`). The response shape:

```ts
interface RankedSection {
  identifier?: string
  handle?: string
  is_global?: number
  label: string
  usage_count: number
  updated_at: string
}

interface RankedResponse {
  sections: RankedSection[]
}
```

Each entry has `handle` (the section identifier), `label` (human-readable name), `usage_count` (how many posts use it), and `is_global` (1 for global sections, 0 for regular). For the dropdown:

- **Filter `is_global === 0`** — global sections store data differently and the existing migration handler scopes section-handle queries to `is_global = 0` already (see `findAffectedPagesByHandle` SQL at `GlobalSectionsRepository.php:438`). The dropdown should match that scope.
- **Render**: show `label` as the visible option text; use `handle` as the option value (the existing form expects a handle).
- **Order**: the response is already ordered by some criterion (read the endpoint's response to confirm — usage_count or updated_at, both are plausible). Preserve the API order or sort alphabetically by label — your choice with rationale.

## Source reuse vs separate fetch

The badge effect already fetches sections-ranked. Two valid approaches:

- **Approach A** — Lift the response into shared state (e.g., a `sections` state variable), so the badge effect AND the dropdown both read from it. Single fetch, two consumers.
- **Approach B** — Run a separate fetch in a new effect dedicated to the dropdown. Two fetches but cleaner separation of concerns.

The lesson `mock-referential-stability` (weight 2) suggests Approach A is preferable when the data is the same — both consumers use the same response and mocking it once in tests is cleaner. The lesson `wp-apifetch-parse-false-rejects` (weight 2) is relevant if you go with Approach B and use `parse: false` (rejection-shape handling required); the existing badge fetch uses default `parse: true`, so neither approach changes the rejection shape.

Pick one with rationale, record in the Deviations section of your generator-result handoff.

## The Radix Select primitive — already in use

The codebase has `src/components/ui/select.tsx` — a Radix-based Select primitive (shadcn-style). It is used in MigrationPathField (`ifm-4-1` Plan B Deviation: Plan A combobox-select lacked the `disabled` and `aria-label` props the field needed; Plan B / Radix Select had both natively). Reuse the same primitive — confirmation already established by ifm-4-1.

**Confirm primitive availability before prescribing a Radix shape** (per `react-component.md` post-ifm-2-review): inspect `src/components/ui/select.tsx` and verify it's installed and exporting the components you expect (`Select`, `SelectTrigger`, `SelectValue`, `SelectContent`, `SelectItem`). If it's not the standard shadcn shape, adapt accordingly.

## Two-mode UX consideration

The MassMigrationPage has a scope tab toggle: `'section'` vs `'content-type'`. The dropdown applies ONLY when `scopeType === 'section'`. For `'content-type'`, KEEP the existing free-text input — there is no equivalent catalogue endpoint for content types, and content-type handles are configured per-site (not indexed). Conditional rendering:

```tsx
{scopeType === 'section' ? (
  <SectionHandleSelect ... />
) : (
  <input ... />  // existing free-text input
)}
```

OR a single combined control that flips between modes. Generator's choice with rationale; the simpler conditional is preferred.

## States the dropdown must handle

- **Loading** (initial fetch in flight): disable the dropdown or show a skeleton; the Preview button stays disabled until a selection exists.
- **Empty** (response.sections is empty or all filtered out by `is_global === 0`): show an empty-state message ("No section handles available — rebuild the usage index?") with a link or button to the existing Rebuild Index control on the same page.
- **Error** (fetch rejects): the existing badge effect swallows errors silently. For the dropdown, fall back to the free-text input (UX: don't block the operator) AND show a small error notice ("Could not load section list; using free-text input"). The operator can still proceed.
- **Populated**: render the Select with one `<SelectItem value={s.handle}>{s.label}</SelectItem>` per entry.

## Portal-container threading

Radix Select uses a portal for its dropdown content. Per lesson `portal-container-radix` (weight 2), the dropdown content must render inside the scoped Tailwind CSS context. The page already accepts `portalContainer?: HTMLElement` as a prop (see `MassMigrationPageProps`); thread it to the new dropdown component, which passes it to `<SelectContent portalContainer={portalContainer}>` (or wraps in `<PortalContainerProvider>` — read the existing usage in MigrationPathField for the canonical pattern).

## Submit-form interaction preserved

The existing `handlePreviewSubmit` reads `scopeHandle` state and calls `setSubmittedHandle(trimmed)`. The dropdown sets the same `scopeHandle` state on selection; the "Preview" button submits as before. Don't replace the submit shape — the form still has Preview + Apply All buttons, the dropdown just feeds `scopeHandle`.

A reasonable UX refinement: on dropdown selection, automatically submit (skip the explicit Preview button click). This is OPTIONAL; if you implement it, document the trade-off (vs preserving the explicit submit which matches the content-type-scope flow).

## Read these files first

1. `predecessor-output.md` (this folder) — verbatim slices of MassMigrationPage.tsx and the related types.
2. `integration-sites.md` (this folder) — file paths, the Radix Select primitive location, the portal-container threading reference.
3. `src/admin/mass-migration/MassMigrationPage.tsx` — read the full file (503 lines). Particularly the existing input form (~lines 386-420), the sections-ranked fetch (~lines 195-220), the scope tab toggle, and the apply-all flow.
4. `src/components/ui/select.tsx` — confirm the primitive's exports.
5. `src/components/MigrationPathField.tsx` — the ifm-4-1 canonical example of Radix Select usage with portal-container threading. Mirror its shape.
6. `src/admin/mass-migration/MassMigrationPage.test.tsx` — existing unit tests; the new dropdown adds tests here.

## What you must deliver

1. **A new SectionHandleSelect component** (or inline JSX inside MassMigrationPage — your choice). Renders the Radix Select primitive sourced from sections-ranked, filtered to `is_global === 0`. Accepts `value`, `onChange`, `portalContainer?`, `disabled?` props. Handles loading / empty / error / populated states.

2. **Source-reuse decision (A vs B)** with rationale. If A: lift sections-ranked response into shared state; both badge and dropdown consume it. If B: separate fetch for the dropdown.

3. **MassMigrationPage.tsx integration**. Conditional rendering: section scope → dropdown; content-type scope → existing input. `handlePreviewSubmit` unchanged; `scopeHandle` state shared between modes.

4. **Unit tests** in `MassMigrationPage.test.tsx` (or a new co-located `.test.tsx` for the new component). Cover: populated dropdown rendering; empty state; error fallback to input; selection triggers preview submit (existing flow); is_global filter excludes globals.

5. **Playwright spec** (extend the existing `tests/e2e/premium/mass-migration-admin.spec.ts` or add a focused new test). Multi-layer assertion shape (lesson `playwright-spec-multi-layer-assertion-shape` weight 4):
   - **Layer 1 (UI)**: open mass-migration admin page; verify the dropdown renders with at least one option; verify selecting an option triggers the preview fetch.
   - **Layer 2 (REST readback)**: after selection + preview submit, the GET /wce/v1/migrations/preview call carries the selected handle in the `section` query parameter (intercept via Playwright's request route OR assert against the response shape).
   - Cleanup: per-test, NOT shared state. Lesson `playwright-spec-multi-layer-assertion-shape` (contract-shift refresh sub-clause).

6. **Bundle rebuild before Playwright dispatch** (lesson `bundle-rebuild-precondition-for-typescript-regressions` weight 5). The evaluator will verify.

7. **Generator-result handoff** + process reflection per the templates.

## What you do NOT do

- Do NOT add a new REST endpoint. The sections-ranked endpoint is the source; reuse it.
- Do NOT replace the content-type-scope input with a dropdown (no catalogue exists for content types).
- Do NOT touch the PHP side. The mass-migration handlers are out of scope.
- Do NOT remove the existing badge functionality. The badge effect must continue to compute `lastIndexed` from sections-ranked.
- Do NOT add `wcpMassMigration.nonce` reads — `wp.apiFetch` handles nonce automatically; the bare-admin-page nonce pattern (ifm-6-2 deviation) is for raw `fetch` calls, which you should not need here.
- Do NOT run `git commit`. Orchestrator owns commits (lesson `agent-git-discipline` weight 3).
- Do NOT mark any baseline test failure as out-of-scope (lesson `test-failures-never-out-of-scope` weight 5).

## Validation gates this task must clear

```
cd /data/projects/wp-component-editor/ && npm run type-check
cd /data/projects/wp-component-editor/ && npm run lint
cd /data/projects/wp-component-editor/ && npm run test --
cd /data/projects/wp-component-editor/ && npm run build:premium
```

Plus the Playwright dispatch via the evaluator's Phase 2. Bundle rebuild before dispatch.

## Vitest mock discipline

`MassMigrationPage.test.tsx` uses `vi.stubGlobal('wp', { apiFetch: mockApiFetch })` at module level. New tests must use `vi.resetAllMocks()` instead of `vi.clearAllMocks()` to reset the `mockResolvedValueOnce` queue (ifm-7-1 iter-3 deviation; lesson related to `mock-referential-stability`). The existing setup at the top of the test file is the reference.

For the dropdown's tests, the sections-ranked response must be mocked at the right call order:
1. Mock #1: sections-ranked fetch (consumed by both badge effect AND dropdown if Approach A; only badge effect if B + the dropdown's separate fetch).
2. Mock #2: preview fetch (consumed when the operator submits).

`mockResolvedValueOnce` per-call ordering must match. `vi.resetAllMocks` between tests clears the queue cleanly.

## Output format

After completing all work, write the generator-result handoff per the schema, then the process reflection. Iteration number appended by the orchestrator.

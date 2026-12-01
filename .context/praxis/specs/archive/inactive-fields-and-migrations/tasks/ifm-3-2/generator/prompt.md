# Generator — ifm-3-2: Wire `migrateAfterReconcile` into main.tsx + post-mount toast drain

You are a generator implementing the wiring half of Phase 3. You take the
pure `migrateAfterReconcile` function and the module-level failures buffer
from ifm-3-1 and integrate them into the editor's load path: the migrate
call runs synchronously between `reconcileValues` and the `<App>` mount;
a post-mount React effect drains the failures buffer and surfaces toasts.
You also author a Playwright spec covering both the happy-path migration
and the target-missing failure path.

Working directory: `/data/projects/wp-component-editor/`

## What you produce

Five files touched / created:

1. `src/main.tsx` — insert the `migrateAfterReconcile` call after the
   `initialLostValues` merge; pass the post-migrate values to `<App>`.
2. `src/hooks/useMigrationFailureDrain.ts` — new hook. Drains the
   failures buffer once at mount; emits one sonner toast per failure.
3. `src/hooks/useMigrationFailureDrain.test.ts` — Vitest coverage
   using `renderHook`.
4. `src/App.tsx` — add `useMigrationFailureDrain()` inside `AppContent`,
   immediately after the existing `useGlobalSectionOrphanReconciliation`
   call.
5. `tests/e2e/free/migrations-per-page.spec.ts` — new Playwright spec,
   spot-check flavour, two scenarios (happy-path move + target-missing
   failure).

Read `generator/predecessor-output.md` and `generator/wiring-sites.md`
before writing any code. The wiring-sites file frames the architectural
decisions and the load-bearing details (call-site location, hook shape,
StrictMode discipline, toast message format).

## Spec references

The behavioural contract is FR-5 + FR-6 in
`.context/praxis/specs/inactive-fields-and-migrations/spec.md`. The
relevant Acceptance Criteria are AC-3 (move rule applies) and AC-4
(failure toast surfaces). Read these before authoring.

## Lesson context

The prescribed lesson for this task is **`post-mount-async-reconciliation`**
(full detail loaded into the harness). The load-bearing rule:

> When new reconciliation logic needs a network call (orphan detection,
> server-side identity resolution, dependency lookup), it does NOT
> belong as an `async` branch inside the synchronous `reconcileFields` /
> `reconcileSections` data-layer functions in `src/lib/sectionsDataLayer.ts`.
> It belongs in a post-mount async effect.

ifm-3-2's drain effect is the editor-mount analogue. It is post-mount
because the failures buffer is populated pre-mount (during
`migrateAfterReconcile` in main.tsx); the drain reads + clears the
buffer after React mounts and the sonner toast container is alive.
The migrate call itself is synchronous — it does NOT belong in
`reconcileValues` or anywhere inside `sectionsDataLayer.ts`. The
external-wrapper shape from the spec's Architecture Overview is the
correct pattern.

## Required behaviour

### `src/main.tsx` change

Insert the migrate call immediately after the existing
`initialLostValues` merge (currently main.tsx:163-167). The recommended
shape:

```typescript
// existing merge (rename suggested for clarity but not required):
const mergedLostValues: Record<string, Field> = {
  ...parsedLostValues,
  ...reconciledLostValues,
}

// new migrate step:
const migrations = config.migrations ?? []
const { values: migratedValues, lostValues: migratedLostValues } = migrateAfterReconcile(
  initialValues,
  mergedLostValues,
  config.fields,
  migrations,
)
```

Then update the `<App>` props to pass `migratedValues` and
`migratedLostValues` (currently passes `initialValues` and
`initialLostValues`). The variable names are yours to pick; the rename
to `migratedValues` / `migratedLostValues` is recommended because it
makes the data-flow obvious to a future reader.

Read `wiring-sites.md` before editing main.tsx — particularly the
"What does NOT change" section, which lists what to leave untouched
(wrapper-shape detection block, the existing comments above the merge,
the wrapper config merge for `__global_wrapper__`).

### `src/hooks/useMigrationFailureDrain.ts` shape

Mirror `useGlobalSectionOrphanReconciliation`'s post-mount shape
exactly (`src/hooks/useGlobalSectionOrphanReconciliation.ts:180-244`).
The drain is single-shot per mount; cleanup sets `mountedRef.current
= false`; the effect runs once with an empty dependency array. The
canonical implementation skeleton:

```typescript
import { useEffect } from 'react'
import { toast } from 'sonner'
import { drainFailures } from '@/lib/migrations/failures'
import type { MigrationFailure } from '@/lib/migrations/failures'

function formatFailure(failure: MigrationFailure): string {
  // see wiring-sites.md "Toast message format" — three branches
}

export function useMigrationFailureDrain() {
  useEffect(() => {
    const mountedRef = { current: true }
    const failures = drainFailures()
    for (const failure of failures) {
      if (mountedRef.current) {
        toast.error(formatFailure(failure))
      }
    }
    return () => {
      mountedRef.current = false
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps -- runs once at mount
  }, [])
}
```

StrictMode discipline: `mountedRef = { current: true }` set at effect
start, NOT `useRef(true)`. The `useRef(true)` form only initialises
on first render; StrictMode's unmount+remount sequence would leave
`mountedRef.current` as `false` (after the first cleanup) for the
second mount, suppressing the second drain — which is wrong if the
first drain already emptied the buffer atomically. The `{ current:
true }` plain-object form re-initialises every effect run, which is
what we want.

Toast format function: see `wiring-sites.md` "Toast message format"
for the three branches (`target-missing` with quoted destination,
`target-is-array` with explanatory note, defensive fall-through for
`source-missing` — the v1 runner does not emit this but the type
permits it).

Use `toast.error(...)` (not `toast(...)`) so failures are visually
distinct from informational toasts.

### `src/hooks/useMigrationFailureDrain.test.ts`

Use `renderHook` from `@testing-library/react`. Required cases:

1. **Empty buffer** — no toasts emitted. Mock `toast` from sonner;
   assert it was not called.
2. **Single failure (`target-missing` with `to`)** — one toast.error
   call with the verbatim FR-6 message format.
3. **Single failure (`target-is-array` with `to`)** — one toast.error
   call with the verbatim formatted message.
4. **Multiple failures** — one toast.error call per failure, in
   order.
5. **StrictMode double-mount** — render twice (mimicking StrictMode);
   total toast.error calls equals the failure count, not 2× the
   count. This case is the load-bearing test for the atomic drain
   semantics ifm-3-1 implemented.
6. **`source-missing` defensive fall-through** — append a
   `source-missing` failure manually via `appendFailure` to test the
   format function's fall-through branch. Even though the v1 runner
   doesn't emit this, the hook should not crash on it.

Reset the failures buffer between tests with `beforeEach(() =>
drainFailures())`.

Mock `toast` from sonner via Vitest's `vi.mock('sonner', () => ({ toast:
{ error: vi.fn() } }))` — module-level mock (not inline per test) per
`mock-referential-stability` (weight 2).

### `src/App.tsx` change

Add `useMigrationFailureDrain()` to `AppContent`, immediately after the
existing `useGlobalSectionOrphanReconciliation(config.fields)` call
(`src/App.tsx:66-69` as of HEAD). No feature-flag gate is needed —
migrations are a free-tier feature. The import goes alongside the
existing `useGlobalSectionOrphanReconciliation` import.

### `tests/e2e/free/migrations-per-page.spec.ts`

Spot-check flavour. Each test creates and cleans up its own fixture in
try/finally (NO shared `createdPostId`, NO `test.describe.configure({
mode: 'serial' })`). The
`templates/generator/playwright-spec.md` "Playwright Specs Authored
Alongside React Components" section codifies this discipline.

Look at `tests/e2e/free/inactive-fields.spec.ts` for the canonical
worked example of the pattern in this codebase — independent specs,
hidden-input readback for Layer 2, attribute-precise locators for
DnD-kit-adjacent UI.

**Test 1 — happy-path move:**

- Setup: create a page-type config (or use an existing fixture) with
  a `migrations:` block declaring `{ from: 'oldHandle', to:
  'newHandle' }`, where `newHandle` is a real field in the config and
  `oldHandle` is not (or no longer is).
- Setup: create a post whose stored `_wce_data` has a value at
  `oldHandle` and nothing at `newHandle`.
- Action: open the post in the editor.
- Layer 1 (UI): the field rendered at `newHandle` shows the moved
  value; the InactiveFieldsPanel from ifm-2-1 does not list
  `oldHandle`; no `toast` surfaces.
- Layer 2 (readback): parse the hidden-input value as JSON;
  discriminate on wrapper shape; assert `parsed.values.newHandle`
  equals the moved value AND `parsed.lostValues` does not contain
  `oldHandle`. (Or, equivalently, if the wrapper shape is absent
  because lostValues is empty after migration, assert the flat
  payload contains `newHandle`.)
- Implicit Layer 3: no flash of the pre-migration state. If the spec
  asserts on the rendered field value immediately after mount and
  sees the moved value, the synchronous reconcile-then-migrate
  invariant held.

**Test 2 — target-missing failure:**

- Setup: same fixture as test 1, but declare the migration's `to`
  pointing at a path that does not exist in the config (e.g.,
  `to: 'nonexistent.path'`).
- Setup: create a post whose stored `_wce_data` has a value at
  `oldHandle`.
- Action: open the post in the editor.
- Layer 1: a `toast` surfaces with the FR-6 formatted message
  ("Migration failed: target path \`nonexistent.path\` does not exist
  in the current config."). The InactiveFieldsPanel lists `oldHandle`
  (no data was destroyed). The field at `nonexistent.path` is not
  rendered (because the config has no such path).
- Layer 2: parse the hidden-input value; assert `parsed.lostValues`
  still contains `oldHandle` (not destroyed) and no `nonexistent.path`
  exists in `parsed.values`.

For both tests, use the WordPress login flow described in
`.context/praxis/config/commands.json`. The free site's URLs are under
`wordpress.free.*`.

DnD-kit accessible-name hazard reminder (from ifm-2-1's iteration-2
deviation): when locating section-card UI, use `data-slot` or
`aria-controls` scoping rather than `getByRole('button', { name: /.../
})`. See `tests/e2e/free/inactive-fields.spec.ts` for the worked
locator strategies if your spec interacts with section UI directly.

## What you do NOT do

- You do not modify `src/lib/migrations/runner.ts` or
  `src/lib/migrations/failures.ts`. Those are ifm-3-1's deliverables.
- You do not modify the wrapper-shape detection block in `main.tsx`
  (lines 62-101). That is ifm-1-3's deliverable and is correctly
  tested by ifm-1-3's regression tests.
- You do not modify `EditorStateContext.tsx`, `HiddenInput.tsx`, or
  `sectionsDataLayer.ts`. The runner is upstream of the React /
  data-layer surfaces; ifm-3-2 wires it in but does not extend either.
- You do not change the `<App>` prop interface beyond what swapping
  `initialValues` / `initialLostValues` to the migrated names
  requires — the prop names on `AppProps` may stay or rename to match
  the variable names; either is acceptable, but pick one and apply
  consistently.
- You do not add a feature flag for migrations. The feature is
  free-tier; no `__FEATURE_*__` gate needed.

## Style / conventions

- Imports — `import type { ... }` for type-only imports per
  verbatim-module-syntax. `import { toast } from 'sonner'` is the
  canonical sonner shape (see existing usages in the codebase).
- No barrel imports. Direct paths only: `@/lib/migrations/failures`,
  `@/hooks/useMigrationFailureDrain`, `@/lib/migrations/path`.
- Comments — default to none. The non-obvious WHY here is the
  StrictMode `mountedRef` shape choice; one short line referencing
  the lesson is fine.
- No `console.log`, no debug prints, no TODO markers.

## Walk the tree before threading

Before editing `App.tsx`, confirm:

1. `useGlobalSectionOrphanReconciliation(config.fields)` is called
   from `AppContent` at the lines indicated in
   `generator/predecessor-output.md`. Update your call-site
   coordinates if the file has shifted.
2. The `<Toaster />` is mounted at the `App` root (not `AppContent`).
3. `useEditorState` is consumed by `useGlobalSectionOrphanReconciliation`,
   confirming `AppContent` is inside `EditorStateProvider`.

These are the load-bearing facts the wiring depends on. If any has
shifted from what `wiring-sites.md` describes, update the wiring
accordingly and record the deviation.

## Bundle rebuild precondition

The Playwright dispatch reads compiled JS from `dist/assets/`. Before
declaring the task complete, rebuild both profiles:

```
cd /data/projects/wp-component-editor/
npm run build:free
npm run build:premium
```

If you skip the rebuild after a `.tsx` edit, the Playwright dispatch
runs against a stale bundle and the regression-net is broken
(`bundle-rebuild-precondition-for-typescript-regressions`, weight 5).

## Validation loop

Run all four mechanical checks in order, fix everything that fails,
re-run until clean. Treat any failure — including ones that name
files outside your diff — as in-scope
(`test-failures-never-out-of-scope` is load-bearing).

```
cd /data/projects/wp-component-editor/
npm run type-check
npm run lint
npm run test --
npm run build:free
npm run build:premium
```

Then dispatch the Playwright spec:

```
cd /data/projects/wp-component-editor/
make up && make isAccessible
npx playwright test tests/e2e/free/migrations-per-page.spec.ts --output test-results/migrations-per-page
```

Read `playwright.config.ts` for the project topology; if `spot-check-free`
is the relevant project, dispatch with `--project=spot-check-free`.

## Output format

After completing implementation:

1. Write a brief process reflection to
   `handoffs/process-reflection-generator.md` using the format defined
   in `.context/praxis/templates/handoff/process-reflection.md`.
2. Write the generator result handoff to `handoffs/generator-result.md`
   using the format defined in
   `.context/praxis/templates/handoff/generator-result.md`. The
   Deviations section is required; if no deviation occurred, write
   "None" explicitly.

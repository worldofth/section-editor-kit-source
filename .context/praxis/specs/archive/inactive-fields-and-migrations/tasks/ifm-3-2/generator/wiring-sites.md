# Wiring Sites — Where ifm-3-2's Code Lives

This file frames the architectural decisions for ifm-3-2's wiring before
the generator touches any source. It exists because the project plan
names integration points at a coarse grain ("wire into main.tsx, add
post-mount effect to App.tsx"), and the actual code paths have shape
that requires explicit guidance — particularly around the lostValues
merge that ifm-1-3 introduced and the AppContent vs App split that
gates access to the editor-state hook.

Working directory: `/data/projects/wp-component-editor/`.

## Why this file exists

Two natural-instinct choices would be wrong:

1. **Inserting `migrateAfterReconcile` at the top of main.tsx, before
   `reconcileValues`.** The runner depends on the reconciled
   `fieldConfigs` shape and on `reconcileValues`' return values to
   know which keys are in `values` vs `lostValues`. Running it before
   reconcile means it would operate on pre-reconcile data — orphans
   that the runner could have moved are still in `parsedValues`
   wearing the old handle name. The runner finds nothing because the
   handle doesn't match.

2. **Putting the drain effect in `App` (the outer component) rather
   than `AppContent` (the inner one).** `App` does not call
   `useEditorState` (that's the EditorStateProvider boundary).
   `AppContent` does. The drain effect needs to be inside the
   provider tree because it must call `toast(...)` from sonner — the
   `<Toaster />` is mounted at the App root, but sonner's `toast`
   import is a free function that works regardless of provider
   nesting, so technically either site would compile. The reason to
   prefer `AppContent` is precedent and mirror-symmetry:
   `useGlobalSectionOrphanReconciliation` is already called from
   `AppContent` (lines 66-69 of App.tsx as of HEAD), and matching
   that location keeps the post-mount-async surface in one place.

## Recommended architecture

### Wiring `migrateAfterReconcile` into main.tsx

Insert the migrate call IMMEDIATELY AFTER the `initialLostValues`
merge — i.e., feed both the persisted-and-newly-reconciled merged
lostValues object AND the reconciled `initialValues` into the runner,
and let the runner produce the new pair:

```typescript
// existing code (do not modify):
const { values: initialValues, lostValues: reconciledLostValues } = reconcileValues(
  parsedValues,
  config.fields,
  true,
  enrichedSectionLists,
)

const mergedLostValues: Record<string, Field> = {
  ...parsedLostValues,
  ...reconciledLostValues,
}

// new code (ifm-3-2 adds):
const migrations = config.migrations ?? []
const { values: migratedValues, lostValues: migratedLostValues } = migrateAfterReconcile(
  initialValues,
  mergedLostValues,
  config.fields,
  migrations,
)

// pass migratedValues / migratedLostValues to <App ... />
```

The variable rename from `initialLostValues` → `mergedLostValues` is
recommended for clarity, but not required — what matters is that the
runner's input is the merge result and its output is what flows into
the `<App>` props. The existing comments above the merge (main.tsx:
~163-167) should be revised to note that the merge is now an input
to the runner, not the final answer.

The `config.migrations` field is optional (per ifm-1-1's
`PostTypeConfig.migrations?: MigrationRule[]`). The `?? []` fallback
handles configs with no migrations declared; the runner accepts an
empty migrations array and returns its inputs unchanged.

### The post-mount drain effect

Two acceptable shapes:

**Shape A — Dedicated hook (recommended).** Create
`src/hooks/useMigrationFailureDrain.ts` mirroring
`src/hooks/useGlobalSectionOrphanReconciliation.ts`:

```typescript
// src/hooks/useMigrationFailureDrain.ts
import { useEffect } from 'react'
import { toast } from 'sonner'
import { drainFailures } from '@/lib/migrations/failures'
import type { MigrationFailure } from '@/lib/migrations/failures'
import { pathToDotted } from '@/lib/migrations/path'

function formatFailure(failure: MigrationFailure): string {
  // ... see "Toast message format" below
}

export function useMigrationFailureDrain() {
  useEffect(() => {
    const mountedRef = { current: true }
    const failures = drainFailures()
    if (failures.length === 0) return
    // emit one toast per failure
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

Then in `App.tsx` `AppContent`, immediately after the existing
`useGlobalSectionOrphanReconciliation(config.fields)` call:

```typescript
useMigrationFailureDrain()
```

**Shape B — Inline useEffect in AppContent.** Same logic without the
hook wrapper. Acceptable but less testable — the hook can be tested
via `renderHook` without mounting the full App provider tree.

Either shape is fine. The hook shape is recommended for testability
and mirror-symmetry with the orphan-reconciliation precedent. The
generator may pick either; either resolution is recordable as a
deviation in the documentation step.

### StrictMode discipline

The `mountedRef = { current: true }` pattern (NOT `useRef(true)`) is
load-bearing for StrictMode. See
`useGlobalSectionOrphanReconciliation.ts:187-244` for the exact
shape. Quoting from `strict-mode-mounted-ref` lesson summary:
"mountedRef pattern must set `mountedRef.current = true` at effect
start — StrictMode unmounts/remounts but `useRef(true)` only sets
initial value on first render."

The drain itself is single-shot per mount (`drainFailures()` clears
the buffer atomically), so even in StrictMode's double-mount
sequence:

1. First mount: drain returns `[failure1, failure2]`; emits two
   toasts; buffer is now empty.
2. StrictMode unmounts first mount: cleanup sets `mountedRef.current
   = false`.
3. StrictMode remounts: drain returns `[]`; emits zero toasts.

The `mountedRef` check inside the loop guards against an unlikely
edge where the cleanup fires mid-emission. It is defensive but
inexpensive.

### Toast message format

Per spec FR-6:

> A post-mount `useEffect` in `App.tsx` drains the module-level
> migration-failures buffer and emits user-facing toasts with messages
> like "Migration failed: target path `tabs.seo.description` does
> not exist in the current config." One toast per failure; the buffer
> is consumed (cleared on drain).

Format function:

```typescript
function formatFailure(failure: MigrationFailure): string {
  if (failure.reason === 'target-missing' && 'to' in failure.rule) {
    return `Migration failed: target path \`${failure.rule.to}\` does not exist in the current config.`
  }
  if (failure.reason === 'target-is-array' && 'to' in failure.rule) {
    return `Migration failed: target path \`${failure.rule.to}\` is an array field; migrations only target primitives or tabs branches.`
  }
  // 'source-missing' is reserved for future runner versions; the v1 runner
  // does not emit this reason. Defensive fall-through for forward compat.
  return `Migration failed: rule ${JSON.stringify(failure.rule)} could not be applied (${failure.reason}).`
}
```

Use `toast.error(...)` rather than `toast(...)` so the failure is
visually distinct from informational toasts. The `<Toaster />` is
already mounted at the App root (`src/App.tsx:183`).

## Where the new code lives

| File | Change |
|------|--------|
| `src/main.tsx` | Add `migrateAfterReconcile` call after the merge; rename `initialLostValues` → `mergedLostValues` (optional but recommended); pass `migratedValues` / `migratedLostValues` to `<App>`. |
| `src/hooks/useMigrationFailureDrain.ts` | New file (Shape A). Hook mirroring `useGlobalSectionOrphanReconciliation` shape. |
| `src/hooks/useMigrationFailureDrain.test.ts` | New file. `renderHook` tests covering: empty buffer (no toasts), single failure (one toast with formatted message), multiple failures (one toast each), StrictMode double-mount (one toast per failure, not two). |
| `src/App.tsx` | Add `useMigrationFailureDrain()` call inside `AppContent` after the existing orphan-reconciliation hook. |
| `tests/e2e/free/migrations-per-page.spec.ts` | New Playwright spec covering happy-path migration and target-missing failure. |

## What does NOT change

- `src/contexts/EditorStateContext.tsx` — no new mutation methods.
  The runner's output goes through `initialLostValues` prop at mount,
  not through a context mutation post-mount.
- `src/components/HiddenInput.tsx` — the wrapper-shape serialiser
  already handles the post-migrate `lostValues` shape; no changes.
- `src/lib/sectionsDataLayer.ts` — no changes. The runner is an
  external wrapper around `reconcileValues`, not an internal step.
- `src/lib/migrations/runner.ts` and `failures.ts` — written by
  ifm-3-1; ifm-3-2 imports from them but does not modify them.

## Playwright spec scope

File: `tests/e2e/free/migrations-per-page.spec.ts`. Spot-check
flavour, independent tests, try/finally cleanup. Two scenarios
minimum:

1. **Happy-path move**: create a post with `parsedValues` containing
   an orphan key the YAML migration declares as `from`, with a valid
   destination. On editor mount, the orphan does not appear; the
   destination field renders the moved value; the hidden-input
   wrapper-shape readback confirms the post-migrate state. No toast.

2. **Target-missing failure**: create a post with the same orphan
   key, but the YAML migration declares a destination that does not
   exist in the config. On editor mount, the orphan remains in
   `lostValues` (visible in the InactiveFieldsPanel from ifm-2-1, or
   in the hidden-input wrapper-shape readback); a toast surfaces with
   the formatted message; no data is destroyed.

Both scenarios assert Layer 1 (UI), Layer 2 (hidden-input readback),
and an implicit Layer 3 (no flash of pre-migration state during
initial render — covered by the synchronous reconcile-then-migrate
invariant; if the spec sees the pre-migration state at any frame, the
sync invariant is broken).

For Layer 2, parse the hidden-input value via `JSON.parse` and
discriminate on the wrapper shape (per ifm-1-3's discriminator
documented at main.tsx:62-101):

```typescript
const parsed = JSON.parse(hiddenInputValue) as
  | { values: Record<string, unknown>; lostValues: Record<string, unknown> }
  | Record<string, unknown>
const isWrapperShape =
  parsed && typeof parsed === 'object' && !Array.isArray(parsed)
  && 'values' in parsed && 'lostValues' in parsed
const lostValues = isWrapperShape ? parsed.lostValues : {}
const values = isWrapperShape ? parsed.values : parsed
```

This pattern is the canonical Layer-2 shape and is repeated from
ifm-2-1's spec authoring — see
`tests/e2e/free/inactive-fields.spec.ts` for a worked example to
mirror.

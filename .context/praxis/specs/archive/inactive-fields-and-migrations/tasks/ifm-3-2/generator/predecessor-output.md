# Predecessor Output — ifm-3-1 (engine), ifm-1-3 (wrapper-shape), ifm-2-1 (locator hazard)

This file captures the **actual** output of the predecessor tasks and the
load-bearing details ifm-3-2's wiring must respect. Read this before
editing main.tsx, App.tsx, or authoring the Playwright spec. Do not
assume the spec's prose or the project plan's prose matches reality.

All paths are absolute from the repo root.

---

## ifm-3-1 — `migrateAfterReconcile` + failures buffer

**Files produced (direct dependency for this task):**

- `/data/projects/wp-component-editor/src/lib/migrations/runner.ts` —
  the `migrateAfterReconcile` pure function.
- `/data/projects/wp-component-editor/src/lib/migrations/failures.ts` —
  `MigrationFailure` type + module-level buffer + accessor functions.

**API surface — `migrateAfterReconcile`** (`src/lib/migrations/runner.ts`):

```typescript
export function migrateAfterReconcile(
  values: Record<string, Field>,
  lostValues: Record<string, Field>,
  fieldConfigs: SectionConfigField[],
  migrations: MigrationRule[],
): { values: Record<string, Field>; lostValues: Record<string, Field> }
```

Return shape is byte-aligned with `reconcileValues`' return shape so the
call-site wiring stays straight-line.

Side effect: failures are appended to the module-level buffer via
`appendFailure`. The runner does NOT throw on failure; it returns the
inputs structurally unchanged for the failed rule and continues to the
next rule.

**API surface — failures buffer** (`src/lib/migrations/failures.ts`):

```typescript
export type MigrationFailure = {
  sectionPath: Path
  rule: MigrationRule
  reason: 'target-missing' | 'target-is-array' | 'source-missing'
}

export function appendFailure(failure: MigrationFailure): void
export function drainFailures(): MigrationFailure[]   // returns + clears atomically
export function peekFailures(): readonly MigrationFailure[]
```

`drainFailures` is atomic — internally `const out = buffer.splice(0);
return out` (or equivalent). A StrictMode double-mount that calls
`drainFailures` from inside the effect will get the failures on the
first run and an empty array on the second run. This is the point of
the atomic shape: it guarantees one toast per failure, not two.

The v1 runner does NOT emit `'source-missing'` — the slot exists in the
type for forward compatibility. Toast surfacing in ifm-3-2 may safely
assume only `'target-missing'` and `'target-is-array'` reasons occur in
practice, but the switch / format function should still handle
`'source-missing'` defensively (fall-through to a generic message) since
the type permits it.

---

## ifm-1-3 — Main.tsx wrapper-shape detection (must not regress)

**File:** `/data/projects/wp-component-editor/src/main.tsx`

The current shape parses the hidden-input JSON, detects whether it is
the new wrapper shape `{values, lostValues}` or the legacy flat shape,
destructures both `parsedValues` and `parsedLostValues`, then calls
`reconcileValues(parsedValues, config.fields, true, enrichedSectionLists)`
to produce `{ values: initialValues, lostValues: reconciledLostValues }`,
and finally merges:

```typescript
const initialLostValues: Record<string, Field> = {
  ...parsedLostValues,
  ...reconciledLostValues,
}
```

The merge order matters: `parsedLostValues` (already-persisted orphans
from prior saves) is the base; `reconciledLostValues` (newly-detected
orphans from this reconciliation) overlays it. Existing persisted
orphans take precedence per the existing comment at main.tsx:163-167.

**Load-bearing for ifm-3-2:** insert `migrateAfterReconcile` between
the `reconcileValues` call and the `initialLostValues` merge — OR
restructure so the merge feeds into `migrateAfterReconcile` and the
merge result is replaced by the runner's output. Read
`wiring-sites.md` for the recommended structure.

The wrapper-shape DETECTION block (currently main.tsx:62-101) must
NOT be modified by ifm-3-2. That logic is ifm-1-3's deliverable and is
correctly tested by ifm-1-3's regression tests in
`src/lib/sectionsDataLayer.test.ts`. Any structural change there is
a regression.

**Deviations from plan for ifm-1-3** (quoted verbatim):

> The `App.tsx` 4th-file edit was not in the original 3-file plan
> (main.tsx, EditorStateContext.tsx, HiddenInput.tsx). The bridge prop
> `initialLostValues` required threading through App.tsx →
> EditorStateProvider, not directly main.tsx → EditorStateProvider as
> the plan implied. Pure pass-through; mirrors the existing
> `initialValues` pattern.

This deviation is informational for ifm-3-2 — the App.tsx prop chain
already carries `initialLostValues`, so the runner's output feeds
straight into the existing `initialLostValues` prop without further
plumbing.

---

## ifm-2-1 — DnD-kit accessible-name locator hazard (Playwright)

This is **load-bearing for the Playwright spec ifm-3-2 will author**,
not for the React wiring.

**Quoted verbatim from ifm-2-1's deviations:**

> DnD-kit accessible-name scope hazard — sortable wrapper's inherited
> descendant text shadows nested button in Playwright role-based
> locators. Resolved with data-slot attribute + aria-controls linking.

What this means in practice for ifm-3-2's spec:

- If the spec interacts with any per-section UI (clicking a section
  card, asserting on a section's body content), `getByRole('button',
  { name: /.../ })` may resolve to the DnD-kit sortable wrapper
  instead of the intended target.
- Use `data-slot` attribute selectors (e.g.,
  `locator('button[data-slot="accordion-trigger"]')`) or
  `aria-controls` scoping (`locator('#${controlsId}')` after reading
  the `aria-controls` attribute from the trigger element).
- The first action in any test should be a snapshot: `agent-browser`
  semantics translate to Playwright's `page.locator(...)` discipline.
  Always assert visibility before clicking — DnD-kit transitions are
  async and a stale reference click results in a fail-noise that is
  hard to diagnose post-hoc.

ifm-3-2's spec scenarios are simpler than ifm-2-1's (they exercise the
migrate-then-toast path, not section UI directly), so the hazard is
less likely to bite. But the lesson stands: prefer attribute-precise
locators over role-and-text locators in spec files that touch any
component inside the section card tree.

---

## Summary for ifm-3-2

Three things the wiring author cares about:

1. **`migrateAfterReconcile`** runs synchronously between
   `reconcileValues` and the `initialLostValues` merge in main.tsx.
   Both arguments (parsedLostValues + reconciledLostValues) feed the
   runner; the runner's output replaces the merge result.
2. **The drain effect** mirrors `useGlobalSectionOrphanReconciliation`'s
   shape: live inside `AppContent`, snapshot at mount, mountedRef
   `{ current: true }` set at effect start (not via `useRef(true)`),
   atomic `drainFailures()` to consume failures, sonner `toast()` for
   each failure. The v1 runner emits only `target-missing` and
   `target-is-array` reasons in practice; format the toast messages
   per spec FR-6 ("Migration failed: target path `<to>` does not
   exist in the current config.").
3. **The Playwright spec** is spot-check flavour, independent tests,
   try/finally cleanup, and DnD-kit-aware locators. Two scenarios
   minimum: a happy-path move (no toast, migrated value visible) and
   a target-missing failure (toast surfaces, no data destroyed).

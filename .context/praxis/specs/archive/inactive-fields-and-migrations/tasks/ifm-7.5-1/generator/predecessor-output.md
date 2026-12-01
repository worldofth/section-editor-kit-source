# Predecessor output — current state ifm-7.5-1 builds on

This file freezes the API surface and wiring that Phase 3, Phase 4, and Phase 7 produced. It is a starting point — read the cited source files at runtime to confirm. Codebase claims here are hypotheses at authoring time per lesson `handoff-runtime-read` (weight 5).

## `migrateAfterReconcile` — the runner contract (ifm-3-1)

Exported from `src/lib/migrations/runner.ts`. Stable signature since ifm-3-1, validated by 31 Vitest cases + 30 PHPUnit cases against the shared parity-cases fixture.

```ts
export function migrateAfterReconcile(
  values: Record<string, Field>,
  lostValues: Record<string, Field>,
  fieldConfigs: SectionConfigField[],
  migrations: MigrationRule[],
): { values: Record<string, Field>; lostValues: Record<string, Field> }
```

Algorithm:
- Source lookup: `currentLostValues` first, then `currentValues`. If neither has the path, no-op (this is the normal steady state after a successful migration — not a failure).
- Move rule (`'to' in rule`): resolve destination field config; if `null` → append `target-missing` failure and continue; if config type is in `ARRAY_FIELD_TYPES` (`'repeater' | 'sections' | 'children'`) → append `target-is-array` failure and continue; else write source value to destination and delete from source.
- Delete rule (`'delete' in rule`): remove source, no destination validation.
- Inputs are NOT mutated — fresh records are constructed at each path-update step.
- Failures are appended to the module-level buffer in `src/lib/migrations/failures.ts`; the function does not return them.

## Failures buffer (ifm-3-1, ifm-3-2)

Exported from `src/lib/migrations/failures.ts`:

```ts
export type MigrationFailure = {
  sectionPath: Path
  rule: MigrationRule
  reason: 'target-missing' | 'target-is-array' | 'source-missing'
}

export function appendFailure(failure: MigrationFailure): void
export function drainFailures(): MigrationFailure[]  // splice(0) — atomic, StrictMode-safe
export function peekFailures(): readonly MigrationFailure[]
```

The buffer is module-level (no React state) because reconciliation runs pre-mount. `drainFailures` uses `splice(0)` so a StrictMode double-mount cannot drain twice.

Today every `appendFailure` call passes `sectionPath: []` because the top-level runner has no section context. **Your recursive walker has section context at each boundary; thread a meaningful path so operators know WHICH section failed.**

## `useMigrationFailureDrain` and toast surfacing (ifm-3-2)

In `src/hooks/useMigrationFailureDrain.ts`. Drains the buffer once at post-mount via a plain-object mountedRef (`const mountedRef = { current: true }` inside the effect body, per lesson `strict-mode-mounted-ref` weight 3). Emits one `toast.error(formatFailure(f))` per failure.

Called from `AppContent` in `src/App.tsx` (line ~71 at HEAD; confirm at runtime).

**Load-bearing constraint**: `<Toaster>` is the FIRST child of `<PortalContainerProvider>` so Sonner's subscribe effect fires before `AppContent`'s drain effect publishes (lesson `module-store-subscribe-before-publish-effect-ordering` weight 2). Do not reorder. Do not move the drain hook out of `AppContent`.

If you extend the failure-message format to surface section context (e.g., `Migration failed in {sectionHandle} at {sectionPath}: target-missing for rule {from → to}`), update `src/hooks/useMigrationFailureDrain.test.ts` to match — the StrictMode double-mount test asserts the toast count and message content. Lesson `test-failures-never-out-of-scope` (weight 5) requires the test stays green.

## Current top-level migrate wiring — `src/main.tsx:155-195` (ifm-3-2)

```tsx
// Reconcile before mount to avoid an extra render cycle.
const { values: initialValues, lostValues: reconciledLostValues } = reconcileValues(
  parsedValues,
  config.fields,
  true,
  enrichedSectionLists,
)

// Merge any lostValues that were already persisted in the payload with
// newly-detected orphans from this reconciliation.
const mergedLostValues: Record<string, Field> = { ...parsedLostValues, ...reconciledLostValues }

// Apply any declarative migration rules from config.migrations. Runs
// synchronously here so the initial state passed to <App> is already
// post-migration. Failures are buffered in migrations/failures.ts and
// drained post-mount by useMigrationFailureDrain in AppContent.
const migrations = config.migrations ?? []
const { values: migratedValues, lostValues: migratedLostValues } = migrateAfterReconcile(
  initialValues,
  mergedLostValues,
  config.fields,
  migrations,
)

createRoot(rootElement).render(
  <StrictMode>
    <App
      config={config}
      initialValues={migratedValues}
      initialLostValues={migratedLostValues}
      hiddenInput={hiddenInput}
      cmsData={cmsData}
      sectionLists={sectionLists}
    />
  </StrictMode>,
)
```

**Note what this wiring DOES NOT do**: it runs migrations against the **page-type config's** `migrations` array only. It does not walk the reconciled tree and run each section's `sectionConfig.migrations` against the section instance's `(values, lostValues)`. That gap is what MT-4 fixed on the spec side and what this task fixes on the implementation side.

## `reconcileFields` descent shape — `src/lib/sectionsDataLayer.ts:245-389`

This is the canonical descent your walker must mirror. Read the full body of the function at runtime; the structure below is a summary, not a substitute for reading the source.

Function signature:

```ts
function reconcileFields(
  currentValues: Record<string, Field> | undefined,
  currentLostValues: Record<string, Field> | undefined,
  configFields: SectionConfigField[],
  preserveLostValues: boolean,
  sectionLists: SectionLists = {}
): { values: Record<string, Field>; lostValues: Record<string, Field> }
```

Descent pattern (Step 1 of the function body, per the discriminator at each level):

- `field.type === 'sections'`: resolve section configs via `resolveSections(field.sections, sectionLists)`; delegate to `reconcileSections(currentArray, resolvedSections, preserveLostValues, sectionLists)`. `reconcileSections` then calls `reconcileSection` per item, which in turn calls `reconcileFields` with the section's own `config.fields`.
- `field.type === 'children'`: similar to `sections` — resolve, iterate the current array, for each item find its matching config by handle and call `reconcileSection(item, matchingConfig, preserveLostValues, sectionLists)`.
- `field.type === 'tabs'` (when `field.fields && field.fields.length > 0`): for each `tabConfig` in `field.fields`, recurse `reconcileFields(storedTabFields, tabLostValues, tabConfig.fields, preserveLostValues, sectionLists)`. Dotted-prefix lost-value keys are stripped before the recursive call and re-prefixed on return.
- All other field types (primitive, compound, multi-value): no recursion — leaf-level handling.

**For your walker**: every recursive entry that lands on a section instance carries access to (a) the section config (which has `migrations` and `fields`), and (b) the section instance's `values` and `lostValues`. That is exactly what `migrateAfterReconcile` needs.

`reconcileSection` (sibling helper in the same file) is the function called for each section instance during `sections` / `children` descent. It returns a reconciled `Section` with `values` and `lostValues`. If you go with Option A, the cleanest place to invoke `migrateAfterReconcile` is at the return point of `reconcileSection` (or its callers): once `reconcileSection` has built the section's `(values, lostValues)`, run the section's migrations against them and return the migrated pair.

## Section migrations live on `SectionConfig.migrations` (ifm-1-1)

`src/types/index.ts` added `migrations?: MigrationRule[]` to BOTH `PostTypeConfig` and `SectionConfig` per ifm-1-1. The top-level call already reads `PostTypeConfig.migrations` (page-type config). Your walker reads `sectionConfig.migrations` at each section boundary.

PHP ConfigLoader explicitly copies `migrations` in `assemblePostType()` per ifm-3-2's deviation. Confirm at runtime that the same propagation exists for `assembleSection()` (it should, but the lesson `handoff-runtime-read` weight 5 says verify, don't assume).

`MigrationRule` shape (from `src/types/index.ts`):

```ts
type MigrationRule =
  | { from: string; to: string }     // move
  | { from: string; delete: true }   // delete
```

## Live regression fixture (Phase 7 manual testing)

`live-fixture.md` in this folder is the authoritative reproduction. Two key bindings:

- DO NOT revert the user's manual edits to `site/web/app/themes/sage/resources/views/blocks/header-5.yaml`.
- DO NOT delete posts 222 / 224 on the premium docker site.

Both are preserved as the regression test bed until your fix lands and the panels go empty after page reload.

## Failure shapes (from ifm-3-1)

- `target-missing` — move rule's `to` path does not resolve to any field config. Common cause: typo in the rule's `to` field.
- `target-is-array` — move rule's `to` path resolves to a `'repeater' | 'sections' | 'children'` field (per `ARRAY_FIELD_TYPES`). Migrations cannot target array fields.
- `source-missing` — declared but never emitted by the current runner (treated as no-op since the steady-state-post-migration condition). Closed enum membership is preserved for future use.

## Cross-task contract awareness

The companion task ifm-7.5-2 (PHP mass-migration recursive descent) will land separately and fix the symmetric problem on the PHP side. ifm-7.5-1 does NOT block ifm-7.5-2 (PHP is purely server-side), but the two should produce semantically aligned behaviour against the same fixture. If you discover something during your walk that would benefit ifm-7.5-2 — e.g., a clarification about ConfigLoader's `assembleSection()` propagation, or a finding about how `reconcileSections` handles missing matching configs — flag it in your generator-result handoff so ifm-7.5-2's authoring step picks it up.

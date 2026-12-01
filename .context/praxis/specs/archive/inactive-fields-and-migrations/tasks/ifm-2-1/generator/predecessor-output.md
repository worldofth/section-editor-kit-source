# Predecessor Output (verbatim API surface from Phase 1)

This file contains verbatim API surface from the four Phase 1 tasks (ifm-1-1, ifm-1-2, ifm-1-3, ifm-1-4). All file paths below are absolute. Read each cited file in full at runtime before relying on its API — do not assume the line numbers below are still correct (`handoff-runtime-read`).

## ifm-1-3 — Top-level lostValues persistence (DIRECT DEPENDENCY)

This is the predecessor whose output ifm-2-1 builds directly on. ifm-1-3 threaded `lostValues` through state and serialisation but stopped short of the UI surface. Your job is to build that UI surface and wire its actions back into the same state.

### EditorStateContext additions

File: `/data/projects/wp-component-editor/src/contexts/EditorStateContext.tsx`

Quoted from the `EditorStateContextValue` interface (lines 51–103):

```typescript
interface EditorStateContextValue {
  /** Current values record (the source of truth for all runtime data). */
  values: ValuesRecord
  /**
   * Top-level orphaned field values from the most recent reconciliation.
   * Populated when a fields-based content type's saved payload contains
   * keys that no longer match any fieldConfig handle. Persisted through
   * save → reload cycles via the HiddenInput serialiser so they survive
   * config changes without data loss. Phase 2 will surface these in an
   * InactiveFieldsPanel; Phase 1 only threads the value through state.
   */
  lostValues: ValuesRecord
  // … existing methods …
  /** Replace the entire values record. */
  setValues: (values: ValuesRecord) => void
  /**
   * Replace the top-level lostValues record.
   * The setter mirrors the setValues pattern: it replaces the entire record
   * atomically. Phase 2's delete action (removing an inactive-field entry)
   * will call this to remove the deleted key from lostValues state; the
   * HiddenInput serialiser reads lostValues from context and writes the
   * updated record to the hidden input on the next render cycle.
   */
  setLostValues: (lostValues: ValuesRecord) => void
  // … existing methods …
}
```

Implementation (around lines 139–143, 273–275):

```typescript
export function EditorStateProvider({ initialValues = {}, initialLostValues = {}, children }: EditorStateProviderProps) {
  // …
  const [values, setValuesInternal] = useState<ValuesRecord>(initialValues)
  const [lostValues, setLostValuesInternal] = useState<ValuesRecord>(initialLostValues)
  // …

  const setLostValues = useCallback((newLostValues: ValuesRecord) => {
    setLostValuesInternal(newLostValues)
  }, [])
```

**Important — what `setLostValues` does and does NOT do:**

- It is a plain `useState` replace. It does **not** go through `updateFieldWithPatches` or any other Immer-patch-producing path.
- It does **not** invoke `onMutationRef.current` (which is how `addSection`, `updateField`, etc. notify the history provider).
- It does **not** fire subscription callbacks (`subscribe` consumers are not notified).
- It does **not** clear history.

This is intentional for the top-level case as designed by ifm-1-3, but it has a direct consequence for your work: if you use `setLostValues` to remove a top-level inactive-field entry, that removal is **not** observable via undo/redo. See the `data-layer-context-flow` lesson and the discussion in `generator/integration-sites.md` for how to handle this in scope.

### HiddenInput auto-serialisation

File: `/data/projects/wp-component-editor/src/components/HiddenInput.tsx`

Quoted from the serialisation block (around lines 149–165):

```typescript
const { values, lostValues } = useEditorState()
// …
const hasTopLevelLostValues = Object.keys(lostValues).length > 0
const currentJson = hasTopLevelLostValues
  ? JSON.stringify({ values, lostValues })
  : JSON.stringify(values)
```

**Important — what this means for delete:**

When you remove a key from `lostValues` (via whatever mechanism you choose), the next render will serialise the updated record automatically. You do not need to call any save / sync action. The hidden input is written on every change to `values` or `lostValues` (and the effect dependency array includes both).

### App.tsx provider tree

File: `/data/projects/wp-component-editor/src/App.tsx`

The provider tree (lines 165–187 region):

```typescript
<PortalContainerProvider container={portalContainer ?? undefined}>
  <WordPressProvider cmsData={cmsData}>
    <FeatureFlagsProvider featureFlagsUrl={cmsData.featureFlagsUrl}>
      <FieldTypesProvider sectionLists={enrichedSectionLists}>
        <ConfigProvider config={config} sectionLists={enrichedSectionLists}>
          <EditorStateProvider initialValues={initialValues} initialLostValues={initialLostValues}>
            <HistoryProvider>
              <ValidationProvider>
                <AppContent … />
              </ValidationProvider>
            </HistoryProvider>
          </EditorStateProvider>
        </ConfigProvider>
      </FieldTypesProvider>
    </FeatureFlagsProvider>
  </WordPressProvider>
  <Toaster />
</PortalContainerProvider>
```

`<Toaster />` is mounted **inside** `PortalContainerProvider` already — use sonner `toast()` for copy-success feedback; no portal-container wiring required for the toast itself. Confirm dialogs you mount (Radix `AlertDialog` for delete confirmation) **do** need `PortalContainerProvider`, but you are already inside it.

### Section type — per-section lostValues

File: `/data/projects/wp-component-editor/src/types/index.ts`

The `Section` interface already carries `lostValues` (no Phase 1 change needed for this side; the per-section reconciler has always populated it):

```typescript
/** Section runtime data. */
interface Section {
  // …
  /**  Orphaned values that no longer match any field in the config.
   *  Reconciliation moves unmatched values here so they can be recovered if
   *  the config is restored later. Same key-value shape as `values`. */
  lostValues?: Record<string, Field>
}
```

This means per-section `lostValues` is already in state and reaches the renderer via the existing section tree — you just need to read it in `ComponentBody`.

### ifm-1-3 deviations (quoted verbatim from generator-result-1.md)

> One structural deviation from the three-edit plan: `App.tsx` required a fourth edit to bridge the `initialLostValues` prop through the provider composition. The prompt described the chain as main.tsx → EditorStateProvider, but App.tsx sits between them in the real component tree. The edit is a pure pass-through prop addition with no logic; it follows the same pattern as `initialValues` already uses.

The pattern that bit ifm-1-3 (plan-named-chain ≠ real-tree-chain) is the same pattern that will bite ifm-2-1 if you trust the plan's `ComponentCard.tsx` reference. See `generator/integration-sites.md`.

## ifm-1-1 — MigrationRule type + handle pattern + schema regen

File: `/data/projects/wp-component-editor/src/types/index.ts`

Around lines 1105–1107:

```typescript
export type MigrationRule =
  | { from: string; to: string }
  | { from: string; delete: true }
```

`SectionConfig` and `PostTypeConfig` each gained an optional `migrations?: MigrationRule[]`. **Phase 2 does not consume `MigrationRule` directly** — migrations enter the UI in Phase 4 (config-editor migrations UI). Listed here for context only.

ifm-1-1 deviations: None.

## ifm-1-2 — Path ↔ dotted-string utility (TS + PHP)

Files:
- `/data/projects/wp-component-editor/src/lib/migrations/path.ts`
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/includes/Migrations/Path.php`

Exported TS API: `pathToDotted(path: Path): string`, `dottedToPath(dotted: string): Path`.

Not required for Phase 2 — listed for context.

ifm-1-2 deviations: None (the iter-1 → iter-2 fix was a `verbatimModuleSyntax` import-type adjustment, not a behavioural change).

## ifm-1-4 — ConfigTransformer migrations round-trip + ConfigLoader conflict validation

Files:
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php`
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/includes/ConfigLoader.php`

PHP-side migrations round-trip — not required for Phase 2.

ifm-1-4 deviations (quoted verbatim from generator-result-1.md):

> **Content-type path wired for migrations.** The task prompt focused on the section config path, but `PostTypeConfig` also carries `migrations?: MigrationRule[]` (confirmed in the ifm-1-1 handoff — both `SectionConfig` and `PostTypeConfig` gained the field). The `content-type` path in `editorToConfig` and `configToEditor` has an early return, so it was explicitly wired for migrations in both directions.

Not directly relevant to Phase 2; listed for completeness.

## Runtime-read directive

The line numbers above were correct at task-creation time. Read the current state of each file you intend to touch (or whose API you intend to consume) before making changes. The `handoff-runtime-read` lesson (weight 5) is universal: predecessor line references go stale across sequential edits; the current file is authoritative.

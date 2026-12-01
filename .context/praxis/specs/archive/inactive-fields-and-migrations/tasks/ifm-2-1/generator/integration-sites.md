# Integration sites — architectural decision context for InactiveFieldsPanel

## Why this file exists

The project plan (project-plan.md, Phase 2, task 1) names two integration sites for InactiveFieldsPanel:

> update `src/components/ComponentCard.tsx` to render the panel for the section's lostValues; update `src/App.tsx` (or root composition) to render the panel for top-level lostValues

Both of these are **wrong** as stated, and your natural pattern-matching will land you in the wrong place if you follow them literally. This file exists to redirect you to the correct sites, with explicit reasoning so you don't re-derive the constraint at runtime.

Additionally, the plan implies that `setLostValues` (a `useState` replace) is sufficient for delete actions. It is sufficient for **top-level** delete, but per-section delete needs to flow through the existing patch / history pipeline so undo/redo observes it (the `data-layer-context-flow` lesson, weight 5, codifies this). This file frames that scope question with the recommended resolution.

## Recommended architecture

### Per-section integration

**Render site:** `src/components/ComponentBody.tsx`, NOT `src/components/ComponentCard.tsx`.

`ComponentCard.tsx` is the card shell — it owns the collapse/expand chrome, drag handles, the title strip, and the duplicate/remove buttons. It does **not** own the field-list rendering. `ComponentBody.tsx` (mounted inside the card) is what renders the section's fields (and the Content/Options tabs when common-option handles are present). The inactive-fields panel belongs alongside the fields, after them, inside the same body container — so it appears at the bottom of the expanded card, visually grouped with the section's other data.

Walk the tree at runtime to confirm: `ComponentCard` → `ComponentBody` → field list. Read `ComponentCard.tsx` in full to see the mounting pattern; the body is rendered via something like `<ComponentBody config={config} section={section} basePath={basePath} />`.

The per-section `lostValues` is already on the `Section` object (typed at `src/types/index.ts:1372` as `lostValues?: Record<string, Field>`). It is populated by the existing reconciler — no data-flow plumbing required. `ComponentBody` receives `section: Section` as a prop; just read `section.lostValues`.

### Top-level integration

**Render site:** `src/components/TopLevelFields.tsx`, NOT `src/App.tsx`.

`App.tsx` is the provider composition root. The actual top-level field-list renderer is `TopLevelFields` (mounted inside `<main>` in `AppContent`, around `App.tsx:113`). The inactive-fields panel belongs in `TopLevelFields` — after the existing field list, before the closing wrapper — so it appears at the bottom of the editor's main area when the top-level `lostValues` is non-empty.

Read `TopLevelFields.tsx` in full to see the existing field-list rendering pattern (Content/Options tabs when common-option handles are present). The inactive-fields panel sits **outside** those tabs: it is not a field, it is a sibling surface.

The top-level `lostValues` is read from context: `const { lostValues } = useEditorState()`.

### Delete-action mutation flow

**Top-level delete** (panel rendered in `TopLevelFields`):

Use `setLostValues` from `useEditorState()`. The setter is a plain `useState` replace — it is NOT observable via undo/redo, and it does NOT clear history. This is acceptable for top-level: the operation is "remove an entry from a recovery surface", history is not the natural recovery path (the YAML config restore is).

```typescript
const { lostValues, setLostValues } = useEditorState()
function handleDelete(key: string) {
  const { [key]: _removed, ...rest } = lostValues
  setLostValues(rest)
}
```

**Per-section delete** (panel rendered in `ComponentBody`):

The plan does not name a context method for this. You have two options:

**Option A (recommended): add a new context method `removeSectionLostValue(path: Path, key: string)`** that flows through `updateField` or the patch pipeline so undo/redo observes it. The per-section data lives inside `values` (it is part of the `Section` object stored at `values.<sections-field>[i]`). Treat the lostValues map on a section like any other field-level mutation: produce an Immer patch via the existing mutation mechanism so the history provider records it.

Look at `EditorStateContext.tsx`'s existing `updateField` for the pattern: it uses `updateFieldWithPatches` from `sectionsDataLayer`, captures Immer patches, and notifies `onMutationRef.current`. You will need to:
1. Add a new pure data-layer function in `src/lib/sectionsDataLayer.ts` (e.g., `removeSectionLostValueWithPatches`) that takes `(values, path, key)` and returns `[newValues, patches, inversePatches]`. The function walks the path through sections-arrays (numeric segments addressing `Section[]`, descending through `.values`) just like the existing recipes; at the terminal Section, it removes `lostValues[key]` (and removes `lostValues` entirely if it becomes empty).
2. Add a `removeSectionLostValue: (path: Path, key: string) => void` callback to `EditorStateContextValue` in `EditorStateContext.tsx`.
3. Implement it with `setValuesInternal((current) => { … })`, calling the new data-layer function, applying the patch-capture + `onMutationRef.current` notification pattern that `updateField` uses.
4. Include it in the `useMemo` value object and the dep array.

Why this is in-scope: the `data-layer-context-flow` lesson (weight 5) explicitly states that every data-layer mutation entry point must flow through the existing dispatch so undo/redo, live-preview, and unsaved-changes observe it. A per-section delete that bypasses the patch pipeline silently breaks undo. Fixing this within the same task that introduces the delete UI is the discovery-first scope-expansion pattern (`discovery-first-scope-expansion-vs-phase-boundary-deferral`, weight 3) — fix it in scope, record it as a deviation.

**Option B (rejected — listed so you don't pick it accidentally):** Use `setValues` with a deep-cloned values record that removes the key by walking the path manually. This works mechanically but mirrors the wrong precedent — `setValues` is a "replace the whole record" escape hatch, and using it for what should be a targeted mutation skips the patch/history pipeline. Same failure mode as the previous bullet, dressed differently.

Pick Option A. Record the new context method in the generator-result handoff under Deviations.

### Component shape

`InactiveFieldsPanel` is a **single** component used in both contexts. Its props:

```typescript
interface InactiveFieldsPanelProps {
  entries: Record<string, Field>
  onDelete: (key: string) => void
}
```

The two render sites supply different `entries` and different `onDelete`:
- `TopLevelFields`: `entries={lostValues}`, `onDelete={key => setLostValues({...rest})}`
- `ComponentBody`: `entries={section.lostValues ?? {}}`, `onDelete={key => removeSectionLostValue(basePath, key)}`

Hidden when `Object.keys(entries).length === 0` (return `null`). Visible-and-collapsed when non-empty (use a shadcn primitive — `Accordion` or `Collapsible` — read the existing shadcn primitives under `src/components/ui/` and follow the existing usage pattern in another component to confirm shape).

Per-entry actions:
- **Copy** — `navigator.clipboard.writeText(JSON.stringify(value))` (the value can be any shape — string, number, object, array; serialise for portability) wrapped in a try/catch with a sonner `toast.success('Copied to clipboard')` on success and `toast.error(...)` on failure. The browser exposes `navigator.clipboard` only on secure contexts (HTTPS or localhost) — the WordPress site runs HTTPS, so this is fine in production, but unit tests will need to mock it.
- **Delete** — confirm via a Radix `AlertDialog` (the existing confirm-delete pattern in `RepeaterField` is the precedent — read it for the shape). On confirm, call `props.onDelete(key)`. The panel re-renders with the entry removed because the parent's `entries` prop changes by reference.

Vocabulary: "Inactive Fields" (the panel title), informational tone — no error iconography, no red text. A small `<Info />` lucide icon and neutral text styling is appropriate. The spec says "tone informational, not error" explicitly.

## Where the new code lives

| File | Purpose | Status |
|---|---|---|
| `src/components/InactiveFieldsPanel.tsx` | New component | Create |
| `src/components/InactiveFieldsPanel.test.tsx` | Vitest tests | Create |
| `src/components/TopLevelFields.tsx` | Mount panel after field list | Modify |
| `src/components/ComponentBody.tsx` | Mount panel after field list, inside the body container | Modify |
| `src/lib/sectionsDataLayer.ts` | Add `removeSectionLostValueWithPatches` recipe | Modify |
| `src/lib/sectionsDataLayer.test.ts` | Add unit test for the recipe | Modify |
| `src/contexts/EditorStateContext.tsx` | Add `removeSectionLostValue` context method | Modify |
| `src/contexts/EditorStateContext.test.tsx` (if it exists; otherwise extend the closest provider test) | Add test for the new method | Modify |
| `tests/e2e/specs/inactive-fields.spec.ts` | New Playwright spec | Create |

If a file in the "Modify" list does not exist or has been renamed since the plan was written, read what is there and decide where the equivalent change lands — do not create empty files. The `handoff-runtime-read` discipline applies.

## What does NOT change

- `App.tsx` — the provider composition stays as ifm-1-3 left it. No InactiveFieldsPanel mounting here.
- `ComponentCard.tsx` — the card shell stays as is. No InactiveFieldsPanel mounting here.
- `main.tsx` — the reconcile-and-mount path is settled. No changes.
- `HiddenInput.tsx` — the serialiser already handles the wrapper shape. No changes.
- `EditorStateContext.tsx`'s existing methods — `setLostValues`, `setValues`, `updateField`, etc. stay as they are. The new `removeSectionLostValue` is additive.
- `useGlobalSectionOrphanReconciliation` — unrelated; this hook handles a different orphan category (global-section references), not lostValues.

## Render-branch behaviour in existing components

`TopLevelFields.tsx` currently has two render branches: a flat list (when no common-option handles) and a Content/Options tabs split (when common-option handles exist). The InactiveFieldsPanel must appear in **both** branches — at the bottom of the flat-list wrapper, and at the bottom of the tabs wrapper (NOT inside either tab — it is a sibling surface to the tabs themselves, not a tab content).

`ComponentBody.tsx` mirrors the same two-branch structure. Same rule: the panel appears at the bottom of both branches.

The cleanest way to handle this is to render the panel once at the bottom of the outermost wrapper (the function's outer `<div>` or fragment), after the existing return-content. Read the current structure of each file before writing the integration — the render shape may have evolved since this guidance was written.

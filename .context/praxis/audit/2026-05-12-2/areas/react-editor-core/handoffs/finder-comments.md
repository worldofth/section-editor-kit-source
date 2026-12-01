# Finder: react-editor-core / comments

Area: react-editor-core
Category: comments
Audit: 2026-05-12-2
Phase: 3 (finder wave)

## Pre-filter

No deterministic pre-filter for this category. Sampled comments in high-signal files: `sectionsDataLayer.ts`, `main.tsx`, `App.tsx`, `WordPressProvider.tsx`, `contexts/EditorStateContext.tsx`.

## Judgment pass

**main.tsx line 42:**
```typescript
// All editors (section and content-type) now use the same data-config path.
```
Reads the `data-config` script tag. The comment accurately describes the current code (single path for all editor types). Not stale.

**sectionsDataLayer.ts** — all JSDoc comments read were accurate relative to the current function implementations. The `reconcileValues`, `reconcileSections`, `COMPOUND_OBJECT_TYPES`, `COMPOUND_ARRAY_TYPES`, `MULTI_VALUE_ARRAY_TYPES` exports have accurate JSDoc descriptions verified against their implementations.

**WordPressProvider.tsx line 116:**
```typescript
// Frame may already be disposed
```
Accurate — a defensive catch for `mediaFrameRef.current.dispose()`.

**WordPressProvider.tsx line 141:**
```typescript
// Frame may already be disposed or stale
```
Same — accurate defensive catch.

**ComponentSelectorModal.tsx line 174:**
```typescript
// showPopover may not be available in test environments
```
Accurate description of the catch rationale.

**src/lib/sectionsDataLayer.ts line 89:**
> "Children fields are reconciled recursively."
Matches the actual implementation (line 285-295 loops children).

**src/lib/sectionsDataLayer.ts line 37:**
> "The reconciler and FieldRenderer use additional config inspection at runtime to confirm whether a specific instance is multi-value."
Accurate based on FieldRenderer.tsx usage.

No stale, redundant, or misaligned comments found in the sampled files.

```yaml
findings: []
notes: >
  Sampled comments across the 5 highest-signal files in react-editor-core
  (sectionsDataLayer.ts, main.tsx, App.tsx, WordPressProvider.tsx,
  EditorStateContext.tsx). All sampled comments accurately describe the
  current code behavior. JSDoc on exported functions matches their
  implementations. Defensive-catch comments accurately explain the try/catch
  intent. No stale, redundant, or misaligned comments found.
```

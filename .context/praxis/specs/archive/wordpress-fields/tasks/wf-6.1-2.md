---
id: wf-6.1-2
title: Fix WysiwygField lint, accessibility, and isDirty issues (H2, M1, M2)
phase: 6.1
status: passed
complexity: 30min
dependencies: [wf-6.1-1]
validations: [type-check, test]
requires_human_review: false
failure_count: 0
last_failure_reason: 
---

Three medium issues from the Phase 6 review need fixing in WysiwygField. These should be done after wf-6.1-1 since that task restructures the component significantly.

### H2 — ESLint ref violations

The render-phase ref syncs (`onChangeRef.current = onChange`, `onBlurRef.current = onBlur`, `valueRef.current = value`) violate `react-hooks/refs`. After wf-6.1-1 simplifies the component (removing the `setup` callback and moving to `onContentChange`), some of these refs may no longer be needed. For any that remain, wrap in a `useEffect` for the sync:

```typescript
useEffect(() => {
  onChangeRef.current = onChange
}, [onChange])
```

Or if the ref pattern is no longer needed after the restructure, simply remove it.

### M1 — Missing `htmlFor` on Label

Add `htmlFor={id}` to the Label element. While TinyMCE replaces the textarea with its own chrome, the `htmlFor` association still helps screen readers before initialization completes.

### M2 — Missing `isDirty` error gating

Add the standard `isDirty` pattern used by every other field:

```typescript
const [isDirty, setIsDirty] = useState(false)
const visibleErrors = isDirty ? errors : []
```

Set `isDirty = true` when the debounced content change fires (alongside the existing `onBlur` call). Pass `visibleErrors` to `FieldErrors` instead of `errors`.

### Files to examine
- `src/components/fields/WysiwygField.tsx` (after wf-6.1-1 changes)
- `src/components/fields/UrlField.tsx` (reference for isDirty pattern)
- `src/components/fields/OEmbedField.tsx` (reference for isDirty pattern)

### Testing considerations
- Verify ESLint passes cleanly (`npm run lint` if available, otherwise check no ref violations)
- Add/update test for isDirty: errors should not show before user interaction
- Verify Label has htmlFor in tests

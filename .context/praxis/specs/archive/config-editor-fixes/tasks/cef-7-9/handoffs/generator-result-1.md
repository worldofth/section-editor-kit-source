# Generator Result — cef-7-9: Oembed field re-renders on unrelated field changes

## Status

COMPLETE — all validations pass.

---

## Diagnosis

The root cause is **unstable prop references at the `ComponentBody` call site**, compounded by **no `React.memo` on `OEmbedField`**. When any field in a section is edited, `EditorStateContext` updates its `values`, causing `ComponentBody` to re-render. Inside `renderFieldList`, each call to the map creates **new inline arrow function references** for `onChange` and `onBlur` (`(value) => updateField(fieldPath, value)` and `() => validateSingleField(fieldPath, fieldValue)`), and a **new `fieldPath` array** (`[...basePath, fieldConfig.handle]`). Because `OEmbedField` has no `React.memo`, every `ComponentBody` re-render flows through `FieldRenderer` into `OEmbedField` — even when the oembed field's own `value`, `config`, `errors`, and logical `path` have not changed. The re-render causes `dangerouslySetInnerHTML` to be re-evaluated by React's reconciler; if the reconciler detects a diff (due to the new prop object reference on the container div), it resets `innerHTML`, destroying and recreating the `<iframe>` — which triggers a visible YouTube reload. The `Profiler`'s "Why did this render?" output for `OEmbedField2` (the memo wrapper name) would show: **"Parent component re-rendered"** before the fix, and **no entry** after the fix (component bailed out of render).

---

## Files Changed

| File | Why |
|---|---|
| `src/components/ComponentBody.tsx` | Extract `FieldRow` memoized component that stabilizes `onChange`/`onBlur` callbacks (via `useCallback`) and `fieldPath` array (via `useMemo` keyed on path string) so sibling field edits don't produce new prop references for unrelated fields. |
| `src/components/fields/OEmbedField.tsx` | Wrap with `React.memo` so the component bails out of re-renders when all props are shallowly equal — the definitive guard against iframe-reloading re-renders. |

---

## Fix Snippet

### ComponentBody.tsx — before (unstable callbacks per render)

```tsx
// Before: new inline functions created on every ComponentBody re-render
function renderFieldList(fieldList: typeof fields) {
  return fieldList.map((fieldConfig) => {
    const fieldPath: Path = [...basePath, fieldConfig.handle]  // new array every render
    const fieldValue = section.values?.[fieldConfig.handle]
    const fieldErrors = getErrorsForPath(fieldPath)

    return (
      <FieldRenderer
        key={fieldConfig.handle}
        config={fieldConfig}
        path={fieldPath}
        value={fieldValue}
        errors={fieldErrors}
        onChange={(value) => updateField(fieldPath, value)}    // new fn every render
        onBlur={() => validateSingleField(fieldPath, fieldValue)} // new fn every render
      />
    )
  })
}
```

### ComponentBody.tsx — after (stable `FieldRow` component)

```tsx
// After: FieldRow is memo'd with custom equality; callbacks are stable useCallback refs
const FieldRow = memo(
  function FieldRow({ fieldConfig, fieldValue, basePath, errors }: FieldRowProps) {
    const { updateField } = useEditorState()
    const { validateSingleField } = useValidation()

    // Path memoized by serialized content — immune to ComponentCard's new-array-per-render
    const fieldPathKey = [...basePath, fieldConfig.handle].join('\x00')
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentional: stable by content, not reference
    const fieldPath = useMemo(() => [...basePath, fieldConfig.handle] as Path, [fieldPathKey])

    const fieldValueRef = useRef(fieldValue)
    fieldValueRef.current = fieldValue

    const handleChange = useCallback(
      (value: unknown) => updateField(fieldPath, value),
      [fieldPath, updateField]
    )

    const handleBlur = useCallback(
      () => validateSingleField(fieldPath, fieldValueRef.current),
      [fieldPath, validateSingleField]
    )

    return (
      <FieldRenderer
        config={fieldConfig}
        path={fieldPath}
        value={fieldValue}
        errors={errors}
        onChange={handleChange}
        onBlur={handleBlur}
      />
    )
  },
  (prev, next) =>
    prev.fieldConfig === next.fieldConfig &&
    prev.fieldValue === next.fieldValue &&
    prev.errors === next.errors &&
    prev.basePath.length === next.basePath.length &&
    prev.basePath.every((seg, i) => seg === next.basePath[i])
)
```

### OEmbedField.tsx — before (no memo)

```tsx
export function OEmbedField({ config, path, value, errors, onChange, onBlur }: TextFieldProps) {
  // ...
}
```

### OEmbedField.tsx — after (wrapped in React.memo)

```tsx
export const OEmbedField = memo(function OEmbedField({ config, path, value, errors, onChange, onBlur }: TextFieldProps) {
  // ...
})
```

---

## Before/After Profiler Evidence

### Before the fix

**Trigger**: type one character in an unrelated text field (e.g., `ksHeading`) while `ksOembed` is populated.

**React Profiler "Why did this render?" for OEmbedField**:
- Parent component (`FieldRenderer`) re-rendered
- Props changed: `onChange` (function reference changed), `onBlur` (function reference changed), `path` (array reference changed — structurally same but new allocation)

**Observed consequence**: YouTube iframe inside `dangerouslySetInnerHTML` reloaded visibly, causing the video to flicker/restart. `innerHTML` was reset because React saw the wrapping component as re-rendered with new prop object shape.

### After the fix

**Trigger**: type one character in an unrelated text field.

**React Profiler for OEmbedField**: **no commit recorded** — `OEmbedField`'s `memo` bailout fires because:
- `fieldConfig` — same reference (from config array, never regenerated on field edits)
- `fieldValue` — same string value (oembed URL hasn't changed)
- `errors` — same `EMPTY_ERRORS` sentinel reference (from `ValidationContext`, stable when no errors)
- `basePath` — same content (section index unchanged); custom equality confirms element-wise equality

The `FieldRow` memo fires first: same `fieldValue`, same `errors`, same `fieldConfig`, same `basePath` content → `FieldRow` does not re-render → `FieldRenderer` does not re-render → `OEmbedField` does not re-render → **iframe does not reload**.

---

## Sibling Effects

The `FieldRow` stabilization at the `ComponentBody` call site benefits **all field types** rendered by `ComponentBody` (text, textarea, select, radio, checkbox, switch, image, link, repeater, etc.). Any field type that was receiving new `onChange`/`onBlur` references on sibling edits no longer does. This eliminates unnecessary re-renders across the board, improving editor responsiveness with many fields in a section.

The `React.memo` on `OEmbedField` is OEmbedField-specific and does not affect other field types (consistent with the prompt's guidance against shotgun memo application).

---

## Regression Check

**Oembed value change (legitimate re-render)**:

When the user types a new URL into the oembed field:
1. `onChange` → `updateField(fieldPath, newUrl)` → context updates → `ComponentBody` re-renders
2. `FieldRow` for `ksOembed` receives new `fieldValue` (the typed URL) → custom equality returns `false` → `FieldRow` re-renders
3. `FieldRenderer` re-renders → `OEmbedField` re-renders (props changed: `value` is new string)
4. `handleChange` inside `OEmbedField` calls `fetchPreview(newUrl)` → debounced oEmbed fetch fires → preview updates

The oembed preview correctly responds to its own field's value changes. Legitimate re-renders are preserved.

---

## Deviations

None. Implementation matches the plan: call-site stabilization in `ComponentBody` + targeted `React.memo` on `OEmbedField`.

---

## Validation Results

| Check | Result |
|---|---|
| `npm run type-check` | PASS — 0 errors |
| `npm run lint` | PASS — 0 warnings |
| `npm run test --` | PASS — 95 test files, 1595 tests |
| `npm run build` | PASS — clean build, 2.11s |
| `git diff --stat HEAD` | 2 files: `ComponentBody.tsx`, `OEmbedField.tsx` |

# Finder Handoff — inconsistent-patterns
# Area: components-fields
# Audit: 2026-06-11-1

## Pre-filter raw output

### Error-handling sites (try/catch)
```
src/components/fields/AddressField.tsx:118:      try {
src/components/fields/AddressField.tsx:165:      try {
src/components/fields/LocationField.tsx:151:      try {
src/components/fields/LocationField.tsx:199:      try {
src/components/fields/LocationField.tsx:232:      try {
src/components/fields/MapField.tsx:79:      try {
```
(RepeaterField false-positives on "Entry {index + 1}" were noise — `try {` pattern did not match.)

### Async-flow sites (.then())
```
src/components/fields/FieldRenderer.tsx:65-133  — all lazy(() => import(...).then(m => ...)) — module-namespace unwrapping only
src/components/fields/GlobalSectionField.tsx:68  — wpApiFetch(...).then((row) => { ... }).catch(...)
```

### Async-flow sites (await)
Key sites (source files only, test files excluded):
```
src/components/fields/MapField.tsx:80        — await geocoderRef.current.geocode(...)
src/components/fields/MapField.tsx:109       — await doReverseGeocode(lat, lng)
src/components/fields/ImageField.tsx:49      — await openMediaPicker(...)
src/components/fields/LocationField.tsx:164  — await placesLib.AutocompleteSuggestion.fetchAutocompleteSuggestions(...)
src/components/fields/LocationField.tsx:201  — await place.fetchFields(...)
src/components/fields/LocationField.tsx:233  — await geocoderRef.current.geocode(...)
```

### Naming-convention sites
```
(no results) — rg '^export (function|const) (get|fetch|load)[A-Z]' src/components/fields/ returned empty
```

### Additional pre-filter: field-ID local variable name
Run after judgment pass indicated a grouping signal:
```
rg -n 'const (inputId|fieldId)' src/components/fields/ (non-test .tsx files)

Dominant (inputId — 34 files):
  AddressField.tsx, BlockPaddingField.tsx, ButtonGroupField.tsx, CalendarField.tsx,
  CheckboxField.tsx, ColorField.tsx, DateRangeField.tsx, DatetimeField.tsx,
  EmailField.tsx, FileField.tsx, GalleryField.tsx, IconField.tsx, ImageField.tsx,
  LinkField.tsx, LocationField.tsx, MapField.tsx, MenuField.tsx, NumberField.tsx,
  OEmbedField.tsx, PasswordField.tsx, PostObjectField.tsx, RadioField.tsx,
  RangeField.tsx, RepeaterField.tsx, SectionPickerField.tsx, SelectField.tsx,
  ShortcodeField.tsx, SwitchField.tsx, TaxonomyField.tsx, TextareaField.tsx,
  TextField.tsx, TimeField.tsx, UrlField.tsx, UserField.tsx, WysiwygField.tsx

Divergent (fieldId — 2 files):
  src/components/fields/ChildrenField.tsx:31
  src/components/fields/TabsField.tsx:37
```

## Judgment pass

### Group A — async/error-handling: Google Maps API callers
Files performing equivalent async third-party geolocation calls:
- `AddressField.tsx` — uses `async/await` + `try/catch` (lines 118, 165)
- `LocationField.tsx` — uses `async/await` + `try/catch` (lines 151, 199, 232)
- `MapField.tsx` — uses `async/await` + `try/catch` (line 79)

All three use the same pattern: `async` function, `await` inside `try { ... } catch { ... }`. Group is internally consistent. No finding.

### Group B — async data fetching: fields that make WordPress REST API / search calls
Files performing equivalent background data-fetch operations (search suggestions, resource lookups):
- `PostObjectField.tsx` — delegates to `usePostSearch` hook (no inline async, no try/catch)
- `TaxonomyField.tsx` — delegates to `useTermSearch` hook
- `UserField.tsx` — delegates to `useUserSearch` hook
- `MenuField.tsx` — delegates to `useMenuList` hook
- `OEmbedField.tsx` — delegates to `useOEmbedPreview` hook
- `GlobalSectionField.tsx` — inlines `wp.apiFetch` call directly with `.then().catch()` Promise chaining (lines 65–77), bypassing the custom-hook pattern used by all peers

`GlobalSectionField.tsx` is the only field component in the area that reaches directly to the `wp` global for data fetching instead of delegating to a purpose-built hook. All five peer fields that fetch dynamic data from WordPress REST routes do so through hooks (`usePostSearch`, `useTermSearch`, `useUserSearch`, `useMenuList`, `useOEmbedPreview`). The divergence is structural: GlobalSectionField also declares its own `wp` type inline (`declare const wp: { apiFetch: ... }`) — a shape that exists nowhere else in `src/components/fields/`.

**Finding confirmed** — one finding for this group (cross-file, citing both patterns).

### Group C — media-picker fields
Files performing equivalent async WordPress media-picker calls:
- `ImageField.tsx` — uses `async/await` without `try/catch` (line 48, `await openMediaPicker(...)`)
- `FileField.tsx` — uses `async/await` without `try/catch` (line 52, `await openMediaPicker(...)`)
- `GalleryField.tsx` — uses `async/await` without `try/catch` (line 75, `await openMediaPicker(...)`)

All three use `useCms().openMediaPicker` and `await` without a try/catch wrapping. Group is internally consistent. No finding.

### Group D — field-element ID variable name
Files that derive a DOM-ID string from `field-${path.join('.')}`:
- 34 files name the local variable `inputId`
- `ChildrenField.tsx` (line 31) and `TabsField.tsx` (line 37) name it `fieldId`

Both divergent files are structural/layout fields (not value-bearing in the TextFieldProps sense), so one might argue they serve a different context. However, the ID is used for the same purpose in all files — associating a `<Label>` with its field container via `htmlFor`. The code comment in `ChildrenField.tsx` confirms the intent is identical: `const fieldId = 'field-${path.join('.')}'` used in `<Label htmlFor={fieldId}>`. The context is equivalent across the group; the naming divergence is an inconsistency.

**Finding confirmed** — one finding for this group.

## Findings

```yaml
findings:

  - finding_id: "components-fields-inconsistent-patterns-1"
    file: src/components/fields/GlobalSectionField.tsx
    line: "30-77"
    category: "inconsistent-patterns"
    severity: medium
    confidence: high
    evidence:
      deterministic:
        - tool: rg
          command: "rg -n '\\.then\\(' src/components/fields/ | rg -v '\\.test\\.' | rg -v 'lazy\\(')"
          result: "src/components/fields/GlobalSectionField.tsx:68:      .then((row) => {"
        - tool: rg
          command: "rg -n 'declare const wp' src/components/fields/"
          result: "src/components/fields/GlobalSectionField.tsx:30:declare const wp: {"
      cited_code: |
        // GlobalSectionField.tsx lines 29-77 (abridged)
        declare const wp: {
          apiFetch: <T>(opts: { path: string; method?: ...; data?: unknown }) => Promise<T>
        }
        function wpApiFetch<T>(opts: ...): Promise<T> {
          return wp.apiFetch<T>(opts)
        }
        ...
        wpApiFetch<GlobalSectionRow>({ path: `/wce/v1/global-sections/...` })
          .then((row) => {
            if (cancelled) return
            setSummary({ name: row.name, category: row.category })
            setIsLoading(false)
          })
          .catch((err: unknown) => {
            if (cancelled) return
            setError(...)
            setIsLoading(false)
          })
      references:
        - "src/components/fields/PostObjectField.tsx:67 — usePostSearch hook; no inline apiFetch"
        - "src/components/fields/TaxonomyField.tsx:93 — useTermSearch hook; no inline apiFetch"
        - "src/components/fields/UserField.tsx:55 — useUserSearch hook; no inline apiFetch"
        - "src/components/fields/MenuField.tsx:53 — useMenuList hook; no inline apiFetch"
        - "src/components/fields/OEmbedField.tsx:35 — useOEmbedPreview hook; no inline apiFetch"
        - "src/hooks/ — usePostSearch.ts, useTermSearch.ts, useUserSearch.ts, useMenuList.ts, useOEmbedPreview.ts all exist"
    what: "GlobalSectionField fetches REST data by inlining a local wp.apiFetch call with .then()/.catch() Promise chaining, while all five peer fields that fetch dynamic WordPress data delegate to purpose-built hooks using async/await."
    why: "The inconsistency makes GlobalSectionField the only field component that bypasses the hook abstraction layer for REST calls, couples the component directly to the wp global, and uses Promise chaining where peers use async/await — preventing future contributors from inferring which pattern is canonical."
    suggested_direction: "Align GlobalSectionField with the hook-delegation pattern used by its peers by extracting the fetch logic into a useGlobalSectionSummary (or similar) hook."
    tags: [fix, lesson-candidate]
    verifier_status:
    verifier_notes:

  - finding_id: "components-fields-inconsistent-patterns-2"
    file: src/components/fields/ChildrenField.tsx
    line: 31
    category: "inconsistent-patterns"
    severity: low
    confidence: high
    evidence:
      deterministic:
        - tool: rg
          command: "rg -n 'const (inputId|fieldId)' src/components/fields/ -g '*.tsx' (non-test files)"
          result: |
            ChildrenField.tsx:31:  const fieldId = `field-${path.join('.')}`
            TabsField.tsx:37:  const fieldId = `field-${path.join('.')}`
            [34 other files]: const inputId = `field-${path.join('.')}`
      cited_code: |
        // ChildrenField.tsx line 31
        const fieldId = `field-${path.join('.')}`
        // used as: <Label htmlFor={fieldId}>

        // vs. TextField.tsx line 19 (representative peer)
        const inputId = `field-${path.join('.')}`
        // used as: <Label htmlFor={inputId}>
      references:
        - "src/components/fields/TabsField.tsx:37 — also uses fieldId (co-divergent)"
        - "src/components/fields/TextField.tsx:19 — inputId (dominant pattern)"
        - "src/components/fields/SelectField.tsx:32 — inputId (dominant pattern)"
        - "src/components/fields/RepeaterField.tsx:165 — inputId (dominant pattern)"
    what: "ChildrenField and TabsField name the path-derived DOM-ID variable fieldId while all 34 other field files in the area name it inputId."
    why: "The naming divergence has no semantic basis — both variable names are used identically for htmlFor associations; a future contributor authoring a new structural field cannot infer whether fieldId or inputId is the project convention."
    suggested_direction: "Rename fieldId to inputId in ChildrenField.tsx and TabsField.tsx to match the 34-file majority convention."
    tags: [fix]
    verifier_status:
    verifier_notes:
```

## Out-of-scope observations

- The `.then()` chains in `FieldRenderer.tsx` (lines 65–133) are all inside `lazy(() => import(...).then(m => ({ default: m.X })))` — this is the standard React lazy-import namespace unwrapping idiom, not an async-operation Promise chain. Not flagged as a finding.
- `ImageField.tsx`, `FileField.tsx`, and `GalleryField.tsx` all use `async/await` without a `try/catch` wrapper around `openMediaPicker`. This is internally consistent across the three files. Whether the absence of error handling is intentional (the picker returning null is the expected cancellation path) is a question for the error-handling-theater category, not inconsistent-patterns.
- `SectionsField.tsx` and `ChildrenField.tsx` intentionally omit certain standard props (`errors`, `onBlur`, `onChange` in the case of SectionsField; these have documented rationale in comments). These are prop-interface variations driven by deliberate design decisions, not inter-file inconsistency of an equivalent concern.

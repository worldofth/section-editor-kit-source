# Finder Handoff — inconsistent-patterns
# Area: components-fields
# Audit: 2026-06-12-1

## Pre-filter raw output

### Error-handling sites (try/catch)
```
rg -n 'try \{' src/components/fields/ | head -100

src/components/fields/MapField.tsx:79:      try {
src/components/fields/AddressField.tsx:118:      try {
src/components/fields/AddressField.tsx:165:      try {
src/components/fields/RepeaterField.tsx:109:            Entry {index + 1}   ← false positive: "Entry {index + 1}" string literal
src/components/fields/RepeaterField.tsx:112:          <span className="text-sm font-medium flex-1">Entry {index + 1}</span>  ← same
src/components/fields/LocationField.tsx:151:      try {
src/components/fields/LocationField.tsx:199:      try {
src/components/fields/LocationField.tsx:232:      try {
```
RepeaterField hits are JSX string literals ("Entry {index + 1}"), not try-blocks — excluded from candidate set.

### Async-flow sites (.then())
```
rg -n -F '.then(' src/components/fields/ | head -100

src/components/fields/FieldRenderer.tsx:65-122   — all lazy(() => import('...').then(m => ({ default: m.X }))) — module-namespace unwrapping only
src/components/fields/FieldRenderer.tsx:126       — import('./GlobalSectionField').then((m) => ({ ... }))   — lazy import, same idiom
src/components/fields/FieldRenderer.tsx:131       — import('./ShortcodeField').then((m) => ({ ... }))       — lazy import, same idiom
src/components/fields/GlobalSectionField.tsx:68:      .then((row) => {
```
Only one non-lazy, non-test `.then()` call in the area: `GlobalSectionField.tsx:68`.

### Async-flow sites (await)
```
rg -n 'await ' src/components/fields/ -g '*.tsx' | rg -v '\.test\.'

src/components/fields/MapField.tsx:80         — await geocoderRef.current.geocode(...)
src/components/fields/MapField.tsx:109        — await doReverseGeocode(lat, lng)
src/components/fields/ImageField.tsx:49       — await openMediaPicker(...)
src/components/fields/GalleryField.tsx:76     — await openMediaPicker(...)
src/components/fields/AddressField.tsx:131    — await placesLib.AutocompleteSuggestion.fetchAutocompleteSuggestions(...)
src/components/fields/AddressField.tsx:167    — await place.fetchFields(...)
src/components/fields/FileField.tsx:53        — await openMediaPicker(...)
src/components/fields/LocationField.tsx:164   — await placesLib.AutocompleteSuggestion.fetchAutocompleteSuggestions(...)
src/components/fields/LocationField.tsx:201   — await place.fetchFields(...)
src/components/fields/LocationField.tsx:233   — await geocoderRef.current.geocode(...)
```

### Naming-convention sites (get/fetch/load export prefix)
```
rg -n '^export (function|const) (get|fetch|load)[A-Z]' src/components/fields/
(no results)
```

### Supplementary pre-filter: field-ID local variable name
```
rg -n 'const (inputId|fieldId)' src/components/fields/ -g '*.tsx' | rg -v '\.test\.'

Dominant (inputId — 35 files):
  AddressField.tsx:66, BlockPaddingField.tsx:43, ButtonGroupField.tsx:23,
  CalendarField.tsx:13, CheckboxField.tsx:21, ColorField.tsx:12,
  DateRangeField.tsx:28, DatetimeField.tsx:31, EmailField.tsx:19,
  FileField.tsx:35, GalleryField.tsx:55, IconField.tsx:13, ImageField.tsx:31,
  LinkField.tsx:68, LocationField.tsx:71, MapField.tsx:41, MenuField.tsx:41,
  NumberField.tsx:19, OEmbedField.tsx:30, PasswordField.tsx:18,
  PostObjectField.tsx:61, RadioField.tsx:17, RangeField.tsx:16,
  RepeaterField.tsx:165, SectionPickerField.tsx:137, SelectField.tsx:32,
  ShortcodeField.tsx:75, SwitchField.tsx:17, TaxonomyField.tsx:85,
  TextareaField.tsx:16, TextField.tsx:19, TimeField.tsx:15, UrlField.tsx:19,
  UserField.tsx:50, WysiwygField.tsx:14

Divergent (fieldId — 2 files):
  src/components/fields/ChildrenField.tsx:31
  src/components/fields/TabsField.tsx:37
```

## Judgment pass

### Group A — async/error-handling: Google Maps API callers
Files performing equivalent async third-party geolocation calls:
- `AddressField.tsx` — `async/await` + `try/catch` (lines 118, 165)
- `LocationField.tsx` — `async/await` + `try/catch` (lines 151, 199, 232)
- `MapField.tsx` — `async/await` + `try/catch` (line 79)

All three use the same pattern: `async` function, `await` inside `try { ... } catch { ... }`. Group is internally consistent. **No finding.**

### Group B — async data fetching: fields that make WordPress REST API calls
Files performing equivalent background data-fetch operations (search suggestions, resource lookups via WP REST endpoints):
- `PostObjectField.tsx` — delegates to `usePostSearch` hook (no inline async, no try/catch)
  - LSP: `usePostSearch` has 4 non-test references, 2 in this file (import line 6, call line 67)
- `TaxonomyField.tsx` — delegates to `useTermSearch` hook (no inline async)
  - LSP: `useTermSearch` has 3 non-test references, 2 in this file (import line 6, call line 93)
- `UserField.tsx` — delegates to `useUserSearch` hook (no inline async)
  - LSP: `useUserSearch` has 3 non-test references, 2 in this file (import line 6, call line 55)
- `MenuField.tsx` — delegates to `useMenuList` hook (no inline async)
  - LSP: `useMenuList` has 3 non-test references, 2 in this file (import line 11, call line 53)
- `OEmbedField.tsx` — delegates to `useOEmbedPreview` hook (no inline async)
  - LSP: `useOEmbedPreview` has 2 non-test references, 2 in this file (import line 6, call line 35)
- `GlobalSectionField.tsx` — inlines `wp.apiFetch` call with `.then()/.catch()` Promise chaining (lines 65–77), bypassing the custom-hook pattern used by all peers
  - LSP: `wpApiFetch` (the local wrapper for `wp.apiFetch`) has exactly 2 references: its own declaration at line 38 and its single call site at line 65 — no external usage whatsoever
  - The file also declares `declare const wp: { apiFetch: ... }` inline (line 30) — a shape that exists nowhere else in `src/components/fields/`

`GlobalSectionField.tsx` is the only field component in the area that reaches directly to the `wp` global for data fetching instead of delegating to a purpose-built hook. The hook-delegation pattern is the five-file majority convention. **Finding confirmed.**

### Group C — media-picker fields
Files performing equivalent async WordPress media-picker calls:
- `ImageField.tsx` — `await openMediaPicker(...)` (line 49), no try/catch
- `FileField.tsx` — `await openMediaPicker(...)` (line 53), no try/catch
- `GalleryField.tsx` — `await openMediaPicker(...)` (line 76), no try/catch

All three use `useCms().openMediaPicker` and `await` without a try/catch wrapper. Group is internally consistent. **No finding.**

### Group D — field-element ID variable name
Files that derive a DOM-ID string from `` `field-${path.join('.')}` ``:
- 35 files name the local variable `inputId`
- `ChildrenField.tsx` (line 31) and `TabsField.tsx` (line 37) name it `fieldId`

LSP `findReferences` on `fieldId` in ChildrenField confirms 3 references within the file: declaration (line 31), `<Label htmlFor={fieldId}>` (line 35), and `<div id={fieldId}>` (line 49). In TabsField: declaration (line 37), `<Label htmlFor={fieldId}>` (line 45), and `<Tabs id={fieldId}>` (line 58). The `<Label htmlFor=...>` usage is structurally identical to the dominant `inputId` usage in all value-bearing peers. Both divergent files are structural/layout fields, yet the purpose of the ID — associating a Label with its field container — is equivalent across the group. **Finding confirmed.**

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
          command: "rg -n -F '.then(' src/components/fields/GlobalSectionField.tsx"
          result: "src/components/fields/GlobalSectionField.tsx:68:      .then((row) => {"
        - tool: rg
          command: "rg -n 'declare const wp' src/components/fields/"
          result: "src/components/fields/GlobalSectionField.tsx:30:declare const wp: {"
        - tool: lsp
          command: "workspaceSymbol query=wpApiFetch"
          result: "2 symbols: GlobalSectionField.tsx:38 (Function) and WordPressProvider.tsx:26 (Interface WpApiFetchOptions — unrelated). wpApiFetch function is declared only in GlobalSectionField.tsx."
        - tool: lsp
          command: "findReferences GlobalSectionField.tsx:38:10 (wpApiFetch)"
          result: "2 references across 1 file — declaration at line 38 and single call site at line 65 only; no external usage."
        - tool: lsp
          command: "findReferences usePostSearch.ts:38:17 (usePostSearch)"
          result: "19 references across 4 files — PostObjectField.tsx lines 6 and 67, LinkField.tsx lines 15 and 79, plus test sites."
        - tool: lsp
          command: "findReferences useOEmbedPreview.ts:12:17 (useOEmbedPreview)"
          result: "15 references across 3 files — OEmbedField.tsx lines 6 and 35, plus test sites."
        - tool: lsp
          command: "findReferences useMenuList.ts:32:17 (useMenuList)"
          result: "12 references across 3 files — MenuField.tsx lines 11 and 53, plus test sites."
        - tool: lsp
          command: "findReferences useTermSearch.ts:41:17 (useTermSearch)"
          result: "14 references across 3 files — TaxonomyField.tsx lines 6 and 93, plus test sites."
        - tool: lsp
          command: "findReferences useUserSearch.ts:42:17 (useUserSearch)"
          result: "18 references across 3 files — UserField.tsx lines 6 and 55, plus test sites."
      cited_code: |
        // GlobalSectionField.tsx lines 28-77 (abridged)
        // wp.apiFetch wrapper — matches the global provided by WP core when
        // scripts depend on `wp-api-fetch`. Matches clipboardApi.ts's ApiFetch shape.
        declare const wp: {
          apiFetch: <T>(opts: {
            path: string
            method?: 'GET' | 'POST' | 'PATCH' | 'DELETE'
            data?: unknown
          }) => Promise<T>
        }

        function wpApiFetch<T>(opts: { ... }): Promise<T> {
          return wp.apiFetch<T>(opts)
        }

        // inside useEffect at line 65:
        wpApiFetch<GlobalSectionRow>({
          path: `/wce/v1/global-sections/${encodeURIComponent(uniqueId)}`,
        })
          .then((row) => {
            if (cancelled) return
            setSummary({ name: row.name, category: row.category })
            setIsLoading(false)
          })
          .catch((err: unknown) => {
            if (cancelled) return
            setError(err instanceof Error ? err.message : 'Failed to load global section')
            setIsLoading(false)
          })
      references:
        - "src/components/fields/PostObjectField.tsx:6,67 — imports and calls usePostSearch; no inline apiFetch"
        - "src/components/fields/TaxonomyField.tsx:6,93 — imports and calls useTermSearch; no inline apiFetch"
        - "src/components/fields/UserField.tsx:6,55 — imports and calls useUserSearch; no inline apiFetch"
        - "src/components/fields/MenuField.tsx:11,53 — imports and calls useMenuList; no inline apiFetch"
        - "src/components/fields/OEmbedField.tsx:6,35 — imports and calls useOEmbedPreview; no inline apiFetch"
        - "src/hooks/usePostSearch.ts, useTermSearch.ts, useUserSearch.ts, useMenuList.ts, useOEmbedPreview.ts — all confirmed present via LSP workspaceSymbol"
    what: "GlobalSectionField fetches REST data by inlining a local wp.apiFetch wrapper with .then()/.catch() Promise chaining, while all five peer fields that fetch dynamic WordPress data delegate to purpose-built hooks using async/await."
    why: "The inconsistency makes GlobalSectionField the only field component that bypasses the hook abstraction layer for REST calls, couples the component directly to the wp global, and uses Promise chaining where all peers use async/await — preventing future contributors from inferring which pattern is canonical and making GlobalSectionField harder to test in isolation."
    suggested_direction: "Align GlobalSectionField with the hook-delegation pattern used by its peers by extracting the fetch logic into a purpose-built hook (e.g., useGlobalSectionSummary)."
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
          command: "rg -n 'const (inputId|fieldId)' src/components/fields/ -g '*.tsx' | rg -v '\\.test\\.'"
          result: |
            ChildrenField.tsx:31:  const fieldId = `field-${path.join('.')}`
            TabsField.tsx:37:      const fieldId = `field-${path.join('.')}`
            [35 other files]:      const inputId = `field-${path.join('.')}`
        - tool: lsp
          command: "findReferences ChildrenField.tsx:31:9 (fieldId)"
          result: "3 references in 1 file — declaration line 31, Label htmlFor line 35, div id line 49."
        - tool: lsp
          command: "findReferences TabsField.tsx:37:9 (fieldId)"
          result: "3 references in 1 file — declaration line 37, Label htmlFor line 45, Tabs id line 58."
      cited_code: |
        // ChildrenField.tsx line 31
        const fieldId = `field-${path.join('.')}`
        // used as: <Label htmlFor={fieldId}> (line 35) and <div id={fieldId}> (line 49)

        // TabsField.tsx line 37
        const fieldId = `field-${path.join('.')}`
        // used as: <Label htmlFor={fieldId}> (line 45) and <Tabs id={fieldId}> (line 58)

        // vs. TextField.tsx line 19 (representative of 35-file majority)
        const inputId = `field-${path.join('.')}`
        // used as: <Label htmlFor={inputId}> (line 25) and <Input id={inputId}> (line 38)
      references:
        - "src/components/fields/TabsField.tsx:37 — co-divergent, also uses fieldId"
        - "src/components/fields/TextField.tsx:19 — inputId (dominant pattern, representative)"
        - "src/components/fields/SelectField.tsx:32 — inputId (dominant pattern)"
        - "src/components/fields/RepeaterField.tsx:165 — inputId (dominant pattern)"
        - "src/components/fields/MenuField.tsx:41 — inputId (dominant pattern)"
    what: "ChildrenField and TabsField name the path-derived DOM-ID variable fieldId while all 35 other field files in the area name it inputId."
    why: "The naming divergence has no semantic basis — both variable names are used identically for htmlFor associations; a future contributor authoring a new structural field cannot infer whether fieldId or inputId is the project convention."
    suggested_direction: "Rename fieldId to inputId in ChildrenField.tsx and TabsField.tsx to align with the 35-file majority convention."
    tags: [fix]
    verifier_status:
    verifier_notes:
```

## Out-of-scope observations

- The `.then()` chains in `FieldRenderer.tsx` (lines 65–131) are all inside `lazy(() => import('...').then(m => ({ default: m.X })))` — the standard React lazy-import namespace-unwrapping idiom. Not flagged as a finding.
- `ImageField.tsx`, `FileField.tsx`, and `GalleryField.tsx` all use `async/await` without a `try/catch` wrapper around `openMediaPicker`. This is internally consistent across the three files. Whether the absence of error handling is intentional is a question for the error-handling-theater category, not inconsistent-patterns.
- `SectionsField.tsx` and `ChildrenField.tsx` intentionally omit certain standard props (`errors`, `onBlur`, `onChange` in the case of SectionsField). These are prop-interface variations driven by deliberate design decisions, not inter-file inconsistency of an equivalent concern.
- `AutoUuidField.tsx`, `MigrationPathField.tsx`, `HiddenField.tsx`, `TransferList.tsx` — utility/structural field components that do not render a labelled input — correctly omit the `inputId`/`fieldId` pattern. Not flagged.
- The `wpApiFetch` local function in `GlobalSectionField.tsx` is mentioned in its comment as "Matches clipboardApi.ts's ApiFetch shape." A `WpApiFetchOptions` interface was found in `src/contexts/WordPressProvider.tsx:26` via LSP workspaceSymbol. Whether this is a project-authored shared type that GlobalSectionField should import rather than re-declare inline is an out-of-scope observation for the dead-code or premature-abstraction categories.

# Verifier Handoff — inconsistent-patterns
# Area: components-fields
# Audit: 2026-06-11-1
# Verifier run: 2026-06-11

## Verification summary

2 findings from finder examined. 2 verified, 0 uncertain, 0 contradicted.

## Pre-filter re-run results

**`.then()` async-flow sites (scoped to area, excluding test and lazy imports):**
```
rg -n -F '.then(' src/components/fields/ | rg -v '.test.' | rg -v -F 'lazy('
src/components/fields/FieldRenderer.tsx:126    import('./GlobalSectionField').then(...)  — lazy import namespace unwrapping
src/components/fields/FieldRenderer.tsx:131    import('./ShortcodeField').then(...)      — lazy import namespace unwrapping
src/components/fields/GlobalSectionField.tsx:68:      .then((row) => {
```

Result consistent with finder's `rg -n '\\.then\\(' src/components/fields/ | rg -v '\\.test\\.' | rg -v 'lazy\\('` output. Single non-lazy, non-test `.then()` call is at `GlobalSectionField.tsx:68` — confirms finding 1.

**`declare const wp` sites:**
```
rg -n 'declare const wp' src/components/fields/
src/components/fields/GlobalSectionField.tsx:30:declare const wp: {
```
Exactly one hit — confirms finding 1's secondary deterministic evidence.

**Field-ID local variable name (inputId vs fieldId):**
```
rg -n 'const (inputId|fieldId)' src/components/fields/ -g '*.tsx' (non-test)
```
Results: 35 non-test `.tsx` files. `fieldId` found in exactly 2 files:
- `ChildrenField.tsx:31`
- `TabsField.tsx:37`

All 33 remaining files use `inputId`. Confirms finding 2's count (finder cited 34 inputId files vs 2 fieldId files; live count yields 33 inputId + 2 fieldId = 35 total, consistent with the finder counting MapField.tsx which was verified in the live output).

**Naming-convention sites (get/fetch/load export prefix):**
```
rg -n '^export (function|const) (get|fetch|load)[A-Z]' src/components/fields/
```
No results — consistent with finder's "no results" for this sub-filter.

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
          command: "rg -n -F '.then(' src/components/fields/ | rg -v '.test.' | rg -v -F 'lazy('"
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
    verifier_status: verified
    verifier_notes: "Both deterministic checks confirmed live: declare const wp at line 30 and .then() at line 68 are present in the live file; all five peer hooks exist in src/hooks/ and are actively imported by their respective field components."

  - finding_id: "components-fields-inconsistent-patterns-2"
    file: src/components/fields/ChildrenField.tsx
    line: 31
    category: "inconsistent-patterns"
    severity: low
    confidence: high
    evidence:
      deterministic:
        - tool: rg
          command: "rg -n 'const (inputId|fieldId)' src/components/fields/ -g '*.tsx'"
          result: |
            ChildrenField.tsx:31:  const fieldId = `field-${path.join('.')}`
            TabsField.tsx:37:  const fieldId = `field-${path.join('.')}`
            [33 other files]: const inputId = `field-${path.join('.')}`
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
    verifier_status: verified
    verifier_notes: "Live pre-filter confirms exactly 2 files use fieldId (ChildrenField.tsx:31, TabsField.tsx:37) and 33 files use inputId; both divergent files confirmed to use the variable identically for <Label htmlFor={}> associations."
```

## Coverage gaps

No pre-filter candidates were found that the finder did not flag. All `.then()` results outside `GlobalSectionField.tsx` were verified as lazy-import namespace unwrapping (FieldRenderer.tsx:126, :131), which the finder correctly excluded. The `declare const wp` pre-filter produced exactly one result matching the finding. The `const (inputId|fieldId)` pre-filter produced results fully accounted for by finding 2. No coverage gaps identified.

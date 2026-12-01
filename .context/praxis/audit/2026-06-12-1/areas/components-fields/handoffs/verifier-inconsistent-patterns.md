# Verifier Handoff — inconsistent-patterns
# Area: components-fields
# Audit: 2026-06-12-1

## Verification Summary

- Total findings received from finder: 2
- Verified: 2
- Contradicted: 0 (dropped)
- Uncertain: 0
- Coverage gaps: none

All deterministic pre-filter commands were re-run and produced output matching the finder's cited results. All LSP `findReferences` operations were re-executed at the cited identifier positions and matched the finder's tool evidence.

---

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
    verifier_status: verified
    verifier_notes: "Re-ran both rg pre-filter commands (results match exactly), re-ran LSP findReferences on wpApiFetch at GlobalSectionField.tsx:38:10 (2 refs in 1 file — confirmed) and on usePostSearch at usePostSearch.ts:38:17 (19 refs across 4 files — confirmed), and re-ran LSP findReferences on useOEmbedPreview at useOEmbedPreview.ts:12:17 (15 refs across 3 files — confirmed); live source at lines 30–77 matches the cited_code snippet exactly."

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
    verifier_status: verified
    verifier_notes: "Re-ran the rg pre-filter command; result is 37 total occurrences — exactly 2 with fieldId (ChildrenField.tsx:31, TabsField.tsx:37) and 35 with inputId — matching the finder's count. Re-ran LSP findReferences on fieldId at ChildrenField.tsx:31:9 (3 refs in 1 file: lines 31, 35, 49 — confirmed) and at TabsField.tsx:37:9 (3 refs in 1 file: lines 37, 45, 58 — confirmed); live source matches cited_code snippets exactly at all cited line numbers."
```

---

## Coverage Gaps

None. The re-run pre-filter output (rg for `.then()`, `declare const wp`, and `const (inputId|fieldId)`) produced candidates identical to those enumerated by the finder. No unaddressed candidates were found.

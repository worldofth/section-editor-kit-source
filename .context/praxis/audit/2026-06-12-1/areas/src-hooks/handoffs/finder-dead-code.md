# Finder Handoff: src-hooks / dead-code

**Audit run:** 2026-06-12-1
**Area:** src-hooks
**Area path:** src/hooks/
**Category:** dead-code
**Agent:** finder (Phase 3)
**Date:** 2026-06-12
**Working-tree-at-start:** clean (git status confirmed no uncommitted changes; zero src/ changes since audit commit e110c6d0)

---

## Pre-filter Results

### Command 1 — Exported symbol enumeration + text-count narrowing

```
rg -n --type ts '^export (const|function|async function|class|abstract class|interface|type|enum) ' src/hooks/
```

Raw output produced 30 exported declarations across 13 source files. Symbols with total workspace-wide occurrence count ≤ 2 (the cheap narrowing pass before semantic check):

| Symbol | Count | File |
|---|---|---|
| UsePostSearchOptions | 2 | usePostSearch.ts:16 |
| UseMenuListOptions | 2 | useMenuList.ts:21 |
| WCE_QUERY_NAMESPACE | 2 | useRegisteredShortcodes.ts:39 |
| UseRegisteredShortcodesOptions | 2 | useRegisteredShortcodes.ts:49 |
| UseUserSearchOptions | 2 | useUserSearch.ts:20 |
| UseTermSearchOptions | 2 | useTermSearch.ts:19 |
| UsePreviewReturn | 2 | usePreview.ts:18 |

Text counts were re-run over the full project (not just src/) — all 7 remained at 2. No `window[name]` or `globalThis[name]` dynamic usage patterns observed in ±10 lines for any candidate.

LSP `findReferences` was then run on each. All 7 confirmed: declaration site + one within-file usage (parameter/return type annotation), zero external callers. Results recorded verbatim in each finding.

Supplementary LSP sweep on symbols that scored > 2 in the text count but warranted a semantic check (due to context note about wpi spec cycle and possible test-only usage):

| Symbol | Count | LSP result |
|---|---|---|
| GlobalSectionRef | 14 | 4 refs in file + 10 refs in test only |
| collectFromValues | 14 | 5 refs in file + 8 refs in test only |
| collectFromSections | 7 | 2 refs in file + 3 refs in test only |
| PostSearchResult | 12 | 2 refs in file + 6 refs in test files only |
| MenuResult | 5 | 2 refs in file + 3 refs in test file only |
| UserSearchResult | 7 | 2 refs in file + 3 refs in test file only |
| TermSearchResult | 8 | 2 refs in file + 4 refs in test files only |
| RegisteredShortcode | 3 | 3 refs in file only |
| UsePreviewOptions | 4 | 2 refs in file + 2 refs in test file only |

These 9 additional candidates are dead exports by production-graph criteria. Test-only usage is noted explicitly in each finding (per dispatch note: "a hook referenced ONLY by its own test file is still a dead-code candidate — cite that distinction explicitly").

### Command 2 — Unused locals/parameters (tsc)

```
node_modules/.bin/tsc --noEmit --noUnusedLocals --noUnusedParameters --project tsconfig.json 2>&1 | rg 'src/hooks/'
```

Output: (no output for src/hooks/)

Zero unused-local or unused-parameter findings from tsc in src/hooks/. Baseline type-check is also clean (baseline/type-check.txt).

---

## Findings

```yaml
findings:

  - finding_id: src-hooks-dead-code-1
    file: src/hooks/usePostSearch.ts
    line: 16
    category: dead-code
    severity: medium
    confidence: high
    evidence:
      deterministic:
        - tool: lsp
          command: "findReferences src/hooks/usePostSearch.ts:16:18 (UsePostSearchOptions)"
          result: "2 references across 1 file — declaration site (line 16) and function-parameter type annotation (line 38), both within usePostSearch.ts; no external callers"
      cited_code: |
        export interface UsePostSearchOptions {
          search: string
          postType?: string | string[]
          perPage?: number
          enabled?: boolean
        }
      references:
        - "src/hooks/usePostSearch.ts:16 (declaration)"
        - "src/hooks/usePostSearch.ts:38 (function parameter type annotation, same file)"
    what: "UsePostSearchOptions is exported but never imported outside its declaring file"
    why: "PostObjectField.tsx and LinkField.tsx import usePostSearch (the function) directly, passing an inline object literal — the options interface export accumulates as maintenance baggage without serving any external type contract"
    suggested_direction: "Remove the export keyword; the interface can remain as an internal parameter type unless callers need to declare typed options objects outside the hook file"
    tags: [fix]
    verifier_status:
    verifier_notes:

  - finding_id: src-hooks-dead-code-2
    file: src/hooks/usePostSearch.ts
    line: 23
    category: dead-code
    severity: low
    confidence: high
    evidence:
      deterministic:
        - tool: lsp
          command: "findReferences src/hooks/usePostSearch.ts:23:18 (PostSearchResult)"
          result: "8 references across 3 files — 2 within usePostSearch.ts (declaration + internal use), 3 in LinkField.test.tsx, 3 in PostObjectField.test.tsx; no production-code callers"
      cited_code: |
        export interface PostSearchResult {
          id: number
          title: string
          subtype: string
          url: string
        }
      references:
        - "src/hooks/usePostSearch.ts:23 (declaration)"
        - "src/hooks/usePostSearch.ts:31 (internal use in PostSearchPage)"
        - "src/components/fields/LinkField.test.tsx:7,15,191 (test-only import)"
        - "src/components/fields/PostObjectField.test.tsx:7,33,78 (test-only import)"
    what: "PostSearchResult is exported but consumed only by test files, not by any production component"
    why: "Both PostObjectField.tsx and LinkField.tsx import only the usePostSearch function; they destructure results inline and map to their own SearchResult shape — the exported PostSearchResult type serves no production type-contract and persists only as test infrastructure"
    suggested_direction: "Remove the export keyword; test files that need the type can use the return type of usePostSearch via ReturnType inference, or the interface can be inlined into test fixtures"
    tags: [fix]
    verifier_status:
    verifier_notes:

  - finding_id: src-hooks-dead-code-3
    file: src/hooks/useMenuList.ts
    line: 21
    category: dead-code
    severity: medium
    confidence: high
    evidence:
      deterministic:
        - tool: lsp
          command: "findReferences src/hooks/useMenuList.ts:21:18 (UseMenuListOptions)"
          result: "2 references across 1 file — declaration site (line 21) and function-parameter default (line 32), both within useMenuList.ts; no external callers"
      cited_code: |
        export interface UseMenuListOptions {
          enabled?: boolean  // default true; field component gates on hasPermission
        }
      references:
        - "src/hooks/useMenuList.ts:21 (declaration)"
        - "src/hooks/useMenuList.ts:32 (function parameter type annotation, same file)"
    what: "UseMenuListOptions is exported but never imported outside its declaring file"
    why: "MenuField.tsx imports only useMenuList (the function) without referencing the options interface; no consumer needs a standalone typed options object"
    suggested_direction: "Remove the export keyword; the single-field interface can stay as an inline parameter type or be inlined directly at the function signature"
    tags: [fix]
    verifier_status:
    verifier_notes:

  - finding_id: src-hooks-dead-code-4
    file: src/hooks/useMenuList.ts
    line: 25
    category: dead-code
    severity: low
    confidence: high
    evidence:
      deterministic:
        - tool: lsp
          command: "findReferences src/hooks/useMenuList.ts:25:18 (MenuResult)"
          result: "5 references across 2 files — 2 within useMenuList.ts (declaration + cast on line 78), 3 in MenuField.test.tsx; no production-code callers"
      cited_code: |
        export interface MenuResult {
          id: number
          name: string
          slug: string
          locations: string[]
        }
      references:
        - "src/hooks/useMenuList.ts:25 (declaration)"
        - "src/hooks/useMenuList.ts:78 (internal cast in return value)"
        - "src/components/fields/MenuField.test.tsx:7,13,27 (test-only import)"
    what: "MenuResult is exported but consumed only by MenuField.test.tsx, not by any production component"
    why: "MenuField.tsx imports only the useMenuList function and reads the results array inline without needing the named result type"
    suggested_direction: "Remove the export keyword; test fixtures can use the inferred return type of useMenuList or inline the shape"
    tags: [fix]
    verifier_status:
    verifier_notes:

  - finding_id: src-hooks-dead-code-5
    file: src/hooks/useRegisteredShortcodes.ts
    line: 39
    category: dead-code
    severity: medium
    confidence: high
    evidence:
      deterministic:
        - tool: lsp
          command: "findReferences src/hooks/useRegisteredShortcodes.ts:39:14 (WCE_QUERY_NAMESPACE)"
          result: "2 references across 1 file — declaration site (line 39) and queryKey usage (line 57), both within useRegisteredShortcodes.ts; no external callers"
      cited_code: |
        // queryKey namespace constant — the wce-namespaced REST routes use 'wce' to
        // differentiate from WP-core relational hooks that key on 'wp' (e.g., usePostSearch).
        // Named-constant prevents typo drift across cross-hook references (wpi-6-review L5).
        export const WCE_QUERY_NAMESPACE = 'wce' as const
      references:
        - "src/hooks/useRegisteredShortcodes.ts:39 (declaration)"
        - "src/hooks/useRegisteredShortcodes.ts:57 (queryKey usage, same file)"
    what: "WCE_QUERY_NAMESPACE is exported but never imported outside its declaring file"
    why: "The wpi-6-review L5 rationale (typo-drift prevention across cross-hook references) implies the constant was intended to be shared, but no other hook file imports it; the export anticipates a sharing need that has not materialised"
    suggested_direction: "Remove the export keyword; if future hooks need the same namespace constant, the export can be restored at that time, or the constant can be moved to a shared queryKeys module"
    tags: [fix]
    verifier_status:
    verifier_notes:

  - finding_id: src-hooks-dead-code-6
    file: src/hooks/useRegisteredShortcodes.ts
    line: 41
    category: dead-code
    severity: low
    confidence: high
    evidence:
      deterministic:
        - tool: lsp
          command: "findReferences src/hooks/useRegisteredShortcodes.ts:41:18 (RegisteredShortcode)"
          result: "3 references across 1 file — declaration site (line 41), use in internal RegisteredShortcodesResponse type (line 46), use as type parameter in useQuery (line 56); no external callers"
      cited_code: |
        export interface RegisteredShortcode {
          tag: string
        }
      references:
        - "src/hooks/useRegisteredShortcodes.ts:41 (declaration)"
        - "src/hooks/useRegisteredShortcodes.ts:46 (internal type usage)"
        - "src/hooks/useRegisteredShortcodes.ts:56 (type parameter)"
    what: "RegisteredShortcode is exported but never imported outside its declaring file"
    why: "ShortcodeField (the consumer of useRegisteredShortcodes) reads the shortcodes array from the hook return value without importing the element type by name; the export serves no current type contract"
    suggested_direction: "Remove the export keyword; if ShortcodeField needs to type a single shortcode item, it can use a ReturnType/infer extraction from the hook return"
    tags: [fix]
    verifier_status:
    verifier_notes:

  - finding_id: src-hooks-dead-code-7
    file: src/hooks/useRegisteredShortcodes.ts
    line: 49
    category: dead-code
    severity: medium
    confidence: high
    evidence:
      deterministic:
        - tool: lsp
          command: "findReferences src/hooks/useRegisteredShortcodes.ts:49:18 (UseRegisteredShortcodesOptions)"
          result: "2 references across 1 file — declaration site (line 49) and function-parameter type annotation (line 53), both within useRegisteredShortcodes.ts; no external callers"
      cited_code: |
        export interface UseRegisteredShortcodesOptions {
          enabled?: boolean
        }
      references:
        - "src/hooks/useRegisteredShortcodes.ts:49 (declaration)"
        - "src/hooks/useRegisteredShortcodes.ts:53 (function parameter type annotation, same file)"
    what: "UseRegisteredShortcodesOptions is exported but never imported outside its declaring file"
    why: "ShortcodeField imports only the useRegisteredShortcodes function; the single-field options interface export adds surface area without serving an external type contract"
    suggested_direction: "Remove the export keyword; the interface can stay as an internal parameter type"
    tags: [fix]
    verifier_status:
    verifier_notes:

  - finding_id: src-hooks-dead-code-8
    file: src/hooks/useUserSearch.ts
    line: 20
    category: dead-code
    severity: medium
    confidence: high
    evidence:
      deterministic:
        - tool: lsp
          command: "findReferences src/hooks/useUserSearch.ts:20:18 (UseUserSearchOptions)"
          result: "2 references across 1 file — declaration site (line 20) and function-parameter type annotation (line 42), both within useUserSearch.ts; no external callers"
      cited_code: |
        export interface UseUserSearchOptions {
          search: string
          restrictToAuthors?: boolean  // if true, queries /wp/v2/users?who=authors
          perPage?: number             // default 10
          enabled?: boolean
        }
      references:
        - "src/hooks/useUserSearch.ts:20 (declaration)"
        - "src/hooks/useUserSearch.ts:42 (function parameter type annotation, same file)"
    what: "UseUserSearchOptions is exported but never imported outside its declaring file"
    why: "UserField.tsx (the hook consumer) passes an inline object literal to useUserSearch without importing the options interface; the export is unused maintenance baggage"
    suggested_direction: "Remove the export keyword; the interface can remain as an internal parameter type"
    tags: [fix]
    verifier_status:
    verifier_notes:

  - finding_id: src-hooks-dead-code-9
    file: src/hooks/useUserSearch.ts
    line: 27
    category: dead-code
    severity: low
    confidence: high
    evidence:
      deterministic:
        - tool: lsp
          command: "findReferences src/hooks/useUserSearch.ts:27:18 (UserSearchResult)"
          result: "5 references across 2 files — 2 within useUserSearch.ts (declaration + internal use in UserSearchPage), 3 in UserField.test.tsx; no production-code callers"
      cited_code: |
        export interface UserSearchResult {
          id: number
          name: string
          slug: string
          avatar_urls: Record<string, string>
        }
      references:
        - "src/hooks/useUserSearch.ts:27 (declaration)"
        - "src/hooks/useUserSearch.ts:35 (internal use in UserSearchPage type)"
        - "src/components/fields/UserField.test.tsx:7,15,31 (test-only import)"
    what: "UserSearchResult is exported but consumed only by UserField.test.tsx, not by any production component"
    why: "UserField.tsx imports only the useUserSearch function; the named result type is test infrastructure only"
    suggested_direction: "Remove the export keyword; test fixtures can use inferred return types"
    tags: [fix]
    verifier_status:
    verifier_notes:

  - finding_id: src-hooks-dead-code-10
    file: src/hooks/useTermSearch.ts
    line: 19
    category: dead-code
    severity: medium
    confidence: high
    evidence:
      deterministic:
        - tool: lsp
          command: "findReferences src/hooks/useTermSearch.ts:19:18 (UseTermSearchOptions)"
          result: "2 references across 1 file — declaration site (line 19) and function-parameter type annotation (line 41), both within useTermSearch.ts; no external callers"
      cited_code: |
        export interface UseTermSearchOptions {
          taxonomy: string
          search: string
          perPage?: number
          enabled?: boolean
        }
      references:
        - "src/hooks/useTermSearch.ts:19 (declaration)"
        - "src/hooks/useTermSearch.ts:41 (function parameter type annotation, same file)"
    what: "UseTermSearchOptions is exported but never imported outside its declaring file"
    why: "TaxonomyField.tsx (the hook consumer) passes an inline object literal to useTermSearch without importing the options interface"
    suggested_direction: "Remove the export keyword; the interface can remain as an internal parameter type"
    tags: [fix]
    verifier_status:
    verifier_notes:

  - finding_id: src-hooks-dead-code-11
    file: src/hooks/useTermSearch.ts
    line: 26
    category: dead-code
    severity: low
    confidence: high
    evidence:
      deterministic:
        - tool: lsp
          command: "findReferences src/hooks/useTermSearch.ts:26:18 (TermSearchResult)"
          result: "6 references across 2 files — 2 within useTermSearch.ts (declaration + internal use in TermSearchPage), 4 in TaxonomyField.test.tsx; no production-code callers"
      cited_code: |
        export interface TermSearchResult {
          id: number
          name: string
          slug: string
          parent: number
        }
      references:
        - "src/hooks/useTermSearch.ts:26 (declaration)"
        - "src/hooks/useTermSearch.ts:34 (internal use in TermSearchPage type)"
        - "src/components/fields/TaxonomyField.test.tsx:7,33,86,93 (test-only import)"
    what: "TermSearchResult is exported but consumed only by TaxonomyField.test.tsx, not by any production component"
    why: "TaxonomyField.tsx imports only the useTermSearch function; the named result type is test infrastructure only"
    suggested_direction: "Remove the export keyword; test fixtures can use inferred return types"
    tags: [fix]
    verifier_status:
    verifier_notes:

  - finding_id: src-hooks-dead-code-12
    file: src/hooks/usePreview.ts
    line: 12
    category: dead-code
    severity: low
    confidence: high
    evidence:
      deterministic:
        - tool: lsp
          command: "findReferences src/hooks/usePreview.ts:12:18 (UsePreviewOptions)"
          result: "4 references across 2 files — 2 within usePreview.ts (declaration + destructured parameter on line 64), 2 in usePreview.test.ts (import + setup function parameter); no production-code callers"
      cited_code: |
        export interface UsePreviewOptions {
          previewRef: React.RefObject<PreviewPanelHandle | null>
          previewDebounce?: number
          enabled?: boolean
        }
      references:
        - "src/hooks/usePreview.ts:12 (declaration)"
        - "src/hooks/usePreview.ts:64 (destructured parameter type annotation, same file)"
        - "src/hooks/usePreview.test.ts:3 (test-only import)"
        - "src/hooks/usePreview.test.ts:59 (test helper parameter type, test-only)"
    what: "UsePreviewOptions is exported but consumed only by the paired test file, not by any production component"
    why: "App.tsx uses usePreview with an inline object literal; it does not import the options interface; the export persists as test-only surface"
    suggested_direction: "Remove the export keyword; usePreview.test.ts can use a locally declared partial type or derive options via Parameters<typeof usePreview>[0]"
    tags: [fix]
    verifier_status:
    verifier_notes:

  - finding_id: src-hooks-dead-code-13
    file: src/hooks/usePreview.ts
    line: 18
    category: dead-code
    severity: low
    confidence: high
    evidence:
      deterministic:
        - tool: lsp
          command: "findReferences src/hooks/usePreview.ts:18:18 (UsePreviewReturn)"
          result: "2 references across 1 file — declaration site (line 18) and return-type annotation on line 64, both within usePreview.ts; no external callers"
      cited_code: |
        export interface UsePreviewReturn {
          status: PreviewStatus
          error: string | null
        }
      references:
        - "src/hooks/usePreview.ts:18 (declaration)"
        - "src/hooks/usePreview.ts:64 (return-type annotation, same file)"
    what: "UsePreviewReturn is exported but never imported outside its declaring file"
    why: "App.tsx uses the hook return value inline via destructuring; the named return type export serves no external contract"
    suggested_direction: "Remove the export keyword; callers that need the return type can use ReturnType<typeof usePreview>"
    tags: [fix]
    verifier_status:
    verifier_notes:

  - finding_id: src-hooks-dead-code-14
    file: src/hooks/useGlobalSectionOrphanReconciliation.ts
    line: 14
    category: dead-code
    severity: low
    confidence: high
    evidence:
      deterministic:
        - tool: lsp
          command: "findReferences src/hooks/useGlobalSectionOrphanReconciliation.ts:14:18 (GlobalSectionRef)"
          result: "14 references across 2 files — 4 within useGlobalSectionOrphanReconciliation.ts (declaration + 3 internal uses), 10 in useGlobalSectionOrphanReconciliation.test.tsx; no production-code callers"
      cited_code: |
        export interface GlobalSectionRef {
          id: string
          path: Path
        }
      references:
        - "src/hooks/useGlobalSectionOrphanReconciliation.ts:14 (declaration)"
        - "src/hooks/useGlobalSectionOrphanReconciliation.ts:47,121,196 (internal uses)"
        - "src/hooks/useGlobalSectionOrphanReconciliation.test.tsx:5,66,78,88,119,141,155,204,229,246 (test-only)"
    what: "GlobalSectionRef is exported but consumed only by the paired test file, not by any production component"
    why: "The interface was deliberately exported to enable testing (file comment: 'Walk helpers — module-level, exported for testing') but no production code outside the file imports it; it is dead from the production import graph"
    suggested_direction: "Remove the export keyword; test files can declare a local equivalent or use a locally inferred type; the 'exported for testing' pattern inflates the module's public API surface"
    tags: [fix]
    verifier_status:
    verifier_notes:

  - finding_id: src-hooks-dead-code-15
    file: src/hooks/useGlobalSectionOrphanReconciliation.ts
    line: 43
    category: dead-code
    severity: low
    confidence: high
    evidence:
      deterministic:
        - tool: lsp
          command: "findReferences src/hooks/useGlobalSectionOrphanReconciliation.ts:43:17 (collectFromValues)"
          result: "13 references across 2 files — 5 within useGlobalSectionOrphanReconciliation.ts (declaration + 4 internal calls), 8 in useGlobalSectionOrphanReconciliation.test.tsx; no production-code callers"
      cited_code: |
        // Walk helpers — module-level, exported for testing
        export function collectFromValues(
          values: Record<string, Field>,
          configs: SectionConfigField[],
          basePath: Path,
          out: GlobalSectionRef[],
          sectionLists: SectionLists = {},
        ): void {
      references:
        - "src/hooks/useGlobalSectionOrphanReconciliation.ts:43 (declaration)"
        - "src/hooks/useGlobalSectionOrphanReconciliation.ts:79,94,148,197 (internal recursive calls)"
        - "src/hooks/useGlobalSectionOrphanReconciliation.test.tsx:4,67,79,89,120,142,156,205 (test-only)"
    what: "collectFromValues is a helper function exported explicitly for testability but with no production callers outside its module"
    why: "The 'exported for testing' comment confirms this is deliberate, but it adds a publicly-visible symbol to the module's contract; the recursive calls are internal; test files are the only external consumers"
    suggested_direction: "Remove the export keyword and test the helper indirectly through useGlobalSectionOrphanReconciliation; if direct unit testing is needed, consider a dedicated test-utils module that re-exports internal helpers"
    tags: [fix]
    verifier_status:
    verifier_notes:

  - finding_id: src-hooks-dead-code-16
    file: src/hooks/useGlobalSectionOrphanReconciliation.ts
    line: 117
    category: dead-code
    severity: low
    confidence: high
    evidence:
      deterministic:
        - tool: lsp
          command: "findReferences src/hooks/useGlobalSectionOrphanReconciliation.ts:117:17 (collectFromSections)"
          result: "5 references across 2 files — 2 within useGlobalSectionOrphanReconciliation.ts (declaration + 1 call on line 70), 3 in useGlobalSectionOrphanReconciliation.test.tsx; no production-code callers"
      cited_code: |
        export function collectFromSections(
      references:
        - "src/hooks/useGlobalSectionOrphanReconciliation.ts:117 (declaration)"
        - "src/hooks/useGlobalSectionOrphanReconciliation.ts:70 (internal call from collectFromValues)"
        - "src/hooks/useGlobalSectionOrphanReconciliation.test.tsx:4,230,247 (test-only)"
    what: "collectFromSections is a helper function exported explicitly for testability but with no production callers outside its module"
    why: "Same pattern as collectFromValues — the file comment marks both as 'exported for testing'; the production call chain from useGlobalSectionOrphanReconciliation reaches collectFromSections only through collectFromValues internally"
    suggested_direction: "Remove the export keyword alongside collectFromValues; test coverage can be maintained through the public hook interface"
    tags: [fix]
    verifier_status:
    verifier_notes:
```

---

## Summary

| Severity | Count |
|---|---|
| critical | 0 |
| high | 0 |
| medium | 5 |
| low | 11 |
| **Total** | **16** |

All 16 findings are confirmed dead exports via LSP `findReferences` — the TypeScript semantic graph is the authoritative evidence source. No findings rely on text-search alone. The tsc `--noUnusedLocals` pass returned zero hits for this area.

**Pattern observed across findings:** The dead exports fall into three clusters:
1. **Options interfaces** (5 findings — UsePostSearchOptions, UseMenuListOptions, UseRegisteredShortcodesOptions, UseUserSearchOptions, UseTermSearchOptions): Each hook exports its options interface but no consumer imports it — callers pass inline object literals. These are the medium-severity findings.
2. **Result/return types with test-only usage** (7 findings — PostSearchResult, MenuResult, UserSearchResult, TermSearchResult, GlobalSectionRef, UsePreviewOptions, RegisteredShortcode): Exported for typed test fixtures but not for production type contracts.
3. **Explicitly test-exported helpers** (3 findings — collectFromValues, collectFromSections, WCE_QUERY_NAMESPACE, UsePreviewReturn): Exported with an explicit rationale (testing or cross-hook sharing) that never materialised in production imports.

---

## Out-of-scope observations

**Pattern note (not a finding):** The "export for testing" pattern in useGlobalSectionOrphanReconciliation.ts (collectFromValues, collectFromSections) is a recurring architectural choice in this codebase. The test files that consume these exports provide higher-resolution coverage than would be possible through the hook's public surface alone. The finder records these as dead-code findings per catalogue definition; the downstream fix phase should evaluate whether the testing benefit justifies restoring the exports in a different form (e.g., a test-utils module).

**Entry-point check:** None of the 16 dead exports appear in src/main.tsx or in any file that registers symbols on window.wpComponentEditor. All are safely within TypeScript's module graph and present no WordPress-runtime-exposure risk.

---

## Git status confirmation

Source code is read-only throughout this dispatch. The only file written is this deliverable. No source files were modified or staged.

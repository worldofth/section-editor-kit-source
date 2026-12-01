# Finder Handoff — premature-abstraction-and-overengineering
# Area: src-lib (src/lib/)
# Audit: 2026-06-12-1
# Pre-filter method: grep fallback (ts-morph not a project devDependency) + LSP findReferences / incomingCalls as primary evidence mechanism

---

## Header

- **Audit date**: 2026-06-12
- **Author**: finder agent, audit-2026-06-12-1 dispatch, area src-lib, category premature-abstraction-and-overengineering
- **Working tree at start**: clean (git status shows no uncommitted changes to source files; only 2026-06-12-1 audit artefacts differ from HEAD)
- **Target area**: src/lib/ — excluding src/lib/migrations/ (separate area: lib-migrations)
- **Area boundary**: all .ts / .tsx files under src/lib/ except src/lib/migrations/**
- **LSP server**: TypeScript LSP available and used as primary evidence mechanism for all symbol-usage claims
- **Prior audit**: 2026-06-11-1 found 4 findings in this area/category, all verified. Source code is byte-identical (zero src/ changes since that audit run; confirmed by recon-plan.yaml and git-log-recent.txt).

---

## Pre-filter raw output

### Step 1 — exported interfaces and types in src/lib/ (excluding migrations/)

```
src/lib/sectionLists.ts:8:export type SectionLists = Record<string, SectionConfig[]>
src/lib/featureFlags.ts:1:export interface FeatureFlags {
src/lib/globalSectionsApi.ts:1:export interface ResolveResponseEntry {
src/lib/globalSectionsApi.ts:7:export interface ResolveResponseMissing {
src/lib/globalSectionsApi.ts:11:export type ResolveResponse = Record<string, ResolveResponseEntry | ResolveResponseMissing>
src/lib/globalSectionsApi.ts:13:export interface GlobalSectionRow {
src/lib/globalSectionsApi.ts:23:export interface CreateGlobalSectionInput {
src/lib/historyManager.ts:3:export interface HistoryEntry {
src/lib/historyManager.ts:15:export interface HistoryConfig {
src/lib/historyManager.ts:20:export interface HistoryState {
src/lib/historyManager.ts:27:export interface HistoryManager {
src/lib/sectionsDataLayer.ts:840:export type { Patch }
```

Note: `src/lib/migrations/failures.ts` and `src/lib/migrations/pathOptions.ts` are excluded (lib-migrations area boundary).

### Step 3 — factory-shaped exports in src/lib/ (excluding migrations/)

```
src/lib/queryClient.ts:13:export function createQueryClient(): QueryClient {
src/lib/historyManager.ts:57:export function createHistoryManager(config: Partial<HistoryConfig> = {}): HistoryManager {
```

---

## Pre-filter candidate set

LSP `findReferences` was used for all usage counts. "External" = files other than the declaration file. Declaration site is not counted as a usage.

| Symbol | File | LSP external refs | Verdict |
|---|---|---|---|
| SectionLists | sectionLists.ts:8 | 10+ external sites across 7+ files | Eliminated — threshold met |
| FeatureFlags | featureFlags.ts:1 | 6 external refs in 2 files (FeatureFlagsContext.tsx × 4, test × 2) | Eliminated — threshold met |
| ResolveResponseEntry | globalSectionsApi.ts:1 | 1 ref (same file, line 11) — 0 external | **Candidate** |
| ResolveResponseMissing | globalSectionsApi.ts:7 | 1 ref (same file, line 11) — 0 external | **Candidate** |
| ResolveResponse | globalSectionsApi.ts:11 | 4 external refs in globalSectionsApi.test.ts | Eliminated — threshold met |
| GlobalSectionRow | globalSectionsApi.ts:13 | 2 external refs in test file | Borderline — eliminated (test import is legitimate usage) |
| CreateGlobalSectionInput | globalSectionsApi.ts:23 | 3 external refs in test file | Eliminated — threshold met |
| HistoryEntry | historyManager.ts:3 | 4 external refs in HistoryContext.tsx + HistoryPanel.test.tsx | Eliminated — threshold met |
| HistoryConfig | historyManager.ts:15 | 0 external refs (all 3 non-decl refs are within historyManager.ts) | **Candidate** |
| HistoryState | historyManager.ts:20 | 0 external refs; 0 internal refs — declaration only | **Candidate** |
| HistoryManager | historyManager.ts:27 | 2 external refs in HistoryContext.tsx (import + useRef type); test file does NOT import the type | **Candidate** |
| Patch (re-export) | sectionsDataLayer.ts:840 | N/A — re-export passthrough, not an abstraction | Eliminated |
| createQueryClient | queryClient.ts:13 | 1 incoming call: bootstrap() in main.tsx:60 | **Candidate** |
| createHistoryManager | historyManager.ts:57 | 1 production call (HistoryContext.tsx:29) + 40+ test calls | Eliminated — test call count justifies factory; tests directly exercise the factory behaviour |

---

## Findings

```yaml
findings:
  - finding_id: "src-lib-premature-abstraction-and-overengineering-1"
    file: src/lib/historyManager.ts
    line: "20-25"
    category: premature-abstraction-and-overengineering
    severity: low
    confidence: high
    evidence:
      deterministic:
        - tool: lsp
          command: "findReferences src/lib/historyManager.ts:20:18 (HistoryState)"
          result: "Found 1 reference: src/lib/historyManager.ts:20:18 — declaration only; zero external refs; zero internal refs"
      cited_code: |
        export interface HistoryState {
          entries: HistoryEntry[]
          pointer: number
          canUndo: boolean
          canRedo: boolean
        }
      references:
        - "src/lib/historyManager.ts:20-25 — declaration (only reference returned by LSP)"
        - "rg -F 'HistoryState' src/ confirms no type-import sites; test-file hits (setHistoryState) are a coincidentally named local helper, not a reference to the exported interface"
    what: "HistoryState is an exported interface with zero usage sites — the LSP reports only the declaration itself."
    why: "The information this type conveys (a history snapshot shape) is already accessible via the HistoryManager interface's getters; the exported type has no consumer and is a speculative abstraction."
    suggested_direction: "Delete the declaration or demote to an unexported inline type if a snapshot shape is ever needed."
    tags: [fix]
    verifier_status:
    verifier_notes:

  - finding_id: "src-lib-premature-abstraction-and-overengineering-2"
    file: src/lib/historyManager.ts
    line: "15-18"
    category: premature-abstraction-and-overengineering
    severity: low
    confidence: medium
    evidence:
      deterministic:
        - tool: lsp
          command: "findReferences src/lib/historyManager.ts:15:18 (HistoryConfig)"
          result: "Found 4 references across 1 file: historyManager.ts:15 (declaration), :48, :57, :58 — all internal; zero external files"
      cited_code: |
        export interface HistoryConfig {
          maxEntries: number
          coalesceWindowMs: number
        }
      references:
        - "src/lib/historyManager.ts:48 — const DEFAULT_CONFIG: HistoryConfig (internal)"
        - "src/lib/historyManager.ts:57 — createHistoryManager(config: Partial<HistoryConfig> = {}) (internal parameter)"
        - "src/lib/historyManager.ts:58 — const resolvedConfig: HistoryConfig (internal)"
        - "src/contexts/HistoryContext.tsx:29 — createHistoryManager({ maxEntries: historyLimit, coalesceWindowMs }) — caller passes inline object literal without importing HistoryConfig"
    what: "HistoryConfig is exported but has zero external consumers; the sole caller (HistoryContext.tsx) passes an inline object literal relying on structural inference rather than naming the type."
    why: "An exported config interface with no external import provides no cross-module contract; removing the export keyword would have no effect on any external file."
    suggested_direction: "Remove the export keyword from HistoryConfig since no external module imports it."
    tags: [fix]
    verifier_status:
    verifier_notes:

  - finding_id: "src-lib-premature-abstraction-and-overengineering-3"
    file: src/lib/globalSectionsApi.ts
    line: "1-9"
    category: premature-abstraction-and-overengineering
    severity: low
    confidence: high
    evidence:
      deterministic:
        - tool: lsp
          command: "findReferences src/lib/globalSectionsApi.ts:1:18 (ResolveResponseEntry)"
          result: "Found 2 references across 1 file: globalSectionsApi.ts:1 (declaration), :11 (union arm) — 0 external"
        - tool: lsp
          command: "findReferences src/lib/globalSectionsApi.ts:7:18 (ResolveResponseMissing)"
          result: "Found 2 references across 1 file: globalSectionsApi.ts:7 (declaration), :11 (union arm) — 0 external"
      cited_code: |
        export interface ResolveResponseEntry {
          exists: true
          name: string
          category: string | null
        }

        export interface ResolveResponseMissing {
          exists: false
        }

        export type ResolveResponse = Record<string, ResolveResponseEntry | ResolveResponseMissing>
      references:
        - "src/lib/globalSectionsApi.ts:11 — only internal usage site (both types used as union arms in ResolveResponse)"
        - "src/hooks/useGlobalSectionOrphanReconciliation.ts — imports only { resolve }, not ResolveResponseEntry or ResolveResponseMissing"
        - "src/lib/globalSectionsApi.test.ts — imports type { ResolveResponse } only, not the constituent interfaces"
    what: "ResolveResponseEntry and ResolveResponseMissing are exported interfaces whose only usage is within the same-file union type ResolveResponse; no external consumer imports either interface directly."
    why: "Named discriminated-union arms with no external consumers add indirection without cross-module contract value; external consumers narrow the union via the .exists discriminant field and do not need the named arm types."
    suggested_direction: "Inline the two arm shapes directly into the ResolveResponse union type and remove the named interface declarations."
    tags: [fix]
    verifier_status:
    verifier_notes:

  - finding_id: "src-lib-premature-abstraction-and-overengineering-4"
    file: src/lib/queryClient.ts
    line: "13-31"
    category: premature-abstraction-and-overengineering
    severity: low
    confidence: low
    evidence:
      deterministic:
        - tool: lsp
          command: "incomingCalls src/lib/queryClient.ts:13:17 (createQueryClient)"
          result: "Found 1 incoming call: bootstrap (Function) in src/main.tsx — Line 35 [calls at: 60:21]"
      cited_code: |
        export function createQueryClient(): QueryClient {
          return new QueryClient({
            defaultOptions: {
              queries: {
                staleTime: 30_000,
                refetchOnWindowFocus: true,
                refetchOnMount: 'always',
                placeholderData: keepPreviousData,
                retry: (attempt, err) => {
                  const code = (err as { code?: string } | null)?.code
                  if (code === 'rest_cookie_invalid_nonce') return false
                  return attempt < 2
                },
              },
            },
          })
        }
      references:
        - "src/main.tsx:60 — pageQueryClient = createQueryClient() (sole call site per LSP incomingCalls)"
        - "src/lib/queryClient.ts:1-9 — JSDoc documents the StrictMode double-render avoidance rationale"
    what: "createQueryClient is a factory function with exactly one call site (main.tsx:60), constructing a QueryClient with fixed options that are never varied across callers."
    why: "A factory-of-one with documented-but-stable rationale (StrictMode) is a borderline case; the separation provides no reuse benefit and the StrictMode concern can be solved at the call site without a dedicated module."
    suggested_direction: "Evaluate whether the QueryClient construction can be inlined in main.tsx; the StrictMode concern is manageable at the call site and does not require a factory module."
    tags: [fix]
    verifier_status:
    verifier_notes:

  - finding_id: "src-lib-premature-abstraction-and-overengineering-5"
    file: src/lib/historyManager.ts
    line: "27-46"
    category: premature-abstraction-and-overengineering
    severity: low
    confidence: medium
    evidence:
      deterministic:
        - tool: lsp
          command: "findReferences src/lib/historyManager.ts:27:18 (HistoryManager)"
          result: "Found 5 references across 2 files: historyManager.ts:27 (declaration), :57 (return type), :63 (object literal type); HistoryContext.tsx:4 (import), :29 (useRef<HistoryManager>)"
        - tool: lsp
          command: "goToImplementation src/lib/historyManager.ts:27:18 (HistoryManager)"
          result: "Single implementation: the object literal at historyManager.ts:63 inside createHistoryManager"
      cited_code: |
        export interface HistoryManager {
          push(
            patches: Patch[],
            inversePatches: Patch[],
            description: string,
            coalescingKey: string,
            affectedPaths: string[]
          ): void
          undo(): Patch[] | null
          redo(): Patch[] | null
          goToEntry(targetIndex: number): Patch[] | null
          canUndo: boolean
          canRedo: boolean
          getEntries(): HistoryEntry[]
          getPointer(): number
          getDirtySectionsSince(watermark: number): Map<string, Set<number>>
          clear(): void
        }
      references:
        - "src/lib/historyManager.ts:57 — return type annotation on createHistoryManager (internal)"
        - "src/lib/historyManager.ts:63 — const manager: HistoryManager = { ... } (sole implementation)"
        - "src/contexts/HistoryContext.tsx:4 — import type HistoryManager (only external importer)"
        - "src/contexts/HistoryContext.tsx:29 — useRef<HistoryManager>(...) (only external usage site)"
        - "historyManager.test.ts — imports createHistoryManager only; never imports HistoryManager type"
    what: "HistoryManager is an exported interface with exactly one concrete implementation (the object literal inside createHistoryManager) and a single external consumer that uses it only as a ref type annotation."
    why: "An interface-with-one-implementation paired with a factory-of-one matches the canonical premature-abstraction shape; the interface enforces internal contract discipline at definition time but does not provide cross-module polymorphism or testability benefits (the test file never imports or mocks the type)."
    suggested_direction: "Consider whether the interface provides meaningful contract enforcement that justifies the indirection, or whether the factory's return type can rely on TypeScript's structural inference."
    tags: [fix]
    verifier_status:
    verifier_notes:
```

---

## Out-of-scope observations

1. `GlobalSectionRow` is re-declared as a local `interface GlobalSectionRow` in both `src/components/GlobalSectionsTab.tsx:13` and `src/components/fields/GlobalSectionField.tsx:18`, duplicating the exported `GlobalSectionRow` from `src/lib/globalSectionsApi.ts:13`. These shadow declarations are not imported from the canonical source and may diverge over time. This is an inconsistent-patterns concern, not a premature-abstraction finding (the type has 2 external usages in globalSectionsApi.test.ts so is not a premature abstraction).

2. Pre-filter note: ts-morph is not a project devDependency; the AST-query primary approach was skipped and the grep fallback was used for candidate enumeration. LSP was then used as the primary evidence mechanism for all usage claims, providing deterministic symbol-level reference counts that supersede text-search evidence.

---

## Git status confirmation

Source files are read-only in this dispatch. No source file was modified. The only file created is this handoff at `.context/praxis/audit/2026-06-12-1/areas/src-lib/handoffs/finder-premature-abstraction-and-overengineering.md`. Git status shows only audit artefact additions — no source changes.

# Finder Handoff — premature-abstraction-and-overengineering
# Area: src-lib (src/lib/)
# Audit: 2026-06-11-1
# Pre-filter method: grep fallback (ts-morph not available as a project devDependency)

## Pre-filter raw output

### Step 1 — exported interfaces and types in src/lib/

```
src/lib/sectionLists.ts:8:export type SectionLists = Record<string, SectionConfig[]>
src/lib/globalSectionsApi.ts:1:export interface ResolveResponseEntry {
src/lib/globalSectionsApi.ts:7:export interface ResolveResponseMissing {
src/lib/globalSectionsApi.ts:11:export type ResolveResponse = Record<string, ResolveResponseEntry | ResolveResponseMissing>
src/lib/globalSectionsApi.ts:13:export interface GlobalSectionRow {
src/lib/globalSectionsApi.ts:23:export interface CreateGlobalSectionInput {
src/lib/historyManager.ts:3:export interface HistoryEntry {
src/lib/historyManager.ts:15:export interface HistoryConfig {
src/lib/historyManager.ts:20:export interface HistoryState {
src/lib/historyManager.ts:27:export interface HistoryManager {
src/lib/featureFlags.ts:1:export interface FeatureFlags {
src/lib/sectionsDataLayer.ts:840:export type { Patch }
src/lib/migrations/failures.ts:44:export type FailureReason =
src/lib/migrations/failures.ts:49:export type MigrationFailure = {
src/lib/migrations/pathOptions.ts:4:export type PathOption = {
```

### Step 3 — factory-shaped exports in src/lib/

```
src/lib/queryClient.ts:13:export function createQueryClient(): QueryClient {
src/lib/historyManager.ts:57:export function createHistoryManager(config: Partial<HistoryConfig> = {}): HistoryManager {
```

## Pre-filter candidate set

After counting usage sites across src/ (discount declaration site):

| Symbol | File | External imports | Verdict |
|---|---|---|---|
| SectionLists | sectionLists.ts:8 | 10+ external import sites | Eliminated — threshold met |
| ResolveResponseEntry | globalSectionsApi.ts:1 | 0 external imports (only referenced in same-file union) | **Candidate** |
| ResolveResponseMissing | globalSectionsApi.ts:7 | 0 external imports (only referenced in same-file union) | **Candidate** |
| ResolveResponse | globalSectionsApi.ts:11 | 2 external imports (test + hook) | Eliminated — threshold met |
| GlobalSectionRow | globalSectionsApi.ts:13 | 1 external import (test file) | Borderline — eliminated after judgment pass (test import is legitimate usage) |
| CreateGlobalSectionInput | globalSectionsApi.ts:23 | 1 external import (test file) | Borderline — eliminated after judgment pass (test import is legitimate usage) |
| HistoryEntry | historyManager.ts:3 | 2 external imports (HistoryContext.tsx, HistoryPanel.test.tsx) | Eliminated — threshold met |
| HistoryConfig | historyManager.ts:15 | 0 external imports | **Candidate** |
| HistoryState | historyManager.ts:20 | 0 external imports; 0 internal usages | **Candidate** |
| HistoryManager | historyManager.ts:27 | 2 external imports (HistoryContext.tsx, test) | Eliminated — threshold met |
| FeatureFlags | featureFlags.ts:1 | 3+ external imports (FeatureFlagsContext.tsx multiple times, test) | Eliminated — threshold met |
| Patch (re-export) | sectionsDataLayer.ts:840 | N/A — re-export, not an abstraction | Eliminated |
| FailureReason | migrations/failures.ts:44 | Internal use only (as property type in MigrationFailure) | Eliminated — internal discriminant |
| MigrationFailure | migrations/failures.ts:49 | 3+ external imports (useMigrationFailureDrain.ts, runner.test.ts, etc.) | Eliminated — threshold met |
| PathOption | migrations/pathOptions.ts:4 | 3+ external imports (PathPickerDropdown.tsx, MigrationPathField.tsx, tests) | Eliminated — threshold met |
| createQueryClient | queryClient.ts:13 | 1 call site (main.tsx:60) | **Candidate** |
| createHistoryManager | historyManager.ts:57 | 1 production call + 40+ test calls | Eliminated — test call count justifies factory pattern |

---

## Findings

findings:
  - finding_id: "src-lib-premature-abstraction-and-overengineering-1"
    file: src/lib/historyManager.ts
    line: 20-25
    category: premature-abstraction-and-overengineering
    severity: low
    confidence: high
    evidence:
      deterministic:
        - tool: rg (grep fallback)
          command: "rg -n 'HistoryState' src/ -g '*.ts' -g '*.tsx'"
          result: |
            src/lib/historyManager.ts:20:export interface HistoryState {
            (no other matches — no external imports, no internal references)
      cited_code: |
        export interface HistoryState {
          entries: HistoryEntry[]
          pointer: number
          canUndo: boolean
          canRedo: boolean
        }
      references:
        - "src/lib/historyManager.ts:20-25 — declaration"
        - "rg -n 'import.*HistoryState' src/ → zero results"
        - "rg -n 'HistoryState' src/ → declaration only, zero other hits"
    what: "HistoryState is an exported interface with zero usage sites anywhere in the codebase."
    why: "An exported type with no consumers is a speculative abstraction; the information it would convey (a snapshot of history) is fully accessible through the HistoryManager interface's getters and is never needed as a discrete structural type."
    suggested_direction: "Remove the export and delete the declaration, or demote to an inline type alias if a future snapshot shape is needed."
    tags: [fix]
    verifier_status:
    verifier_notes:

  - finding_id: "src-lib-premature-abstraction-and-overengineering-2"
    file: src/lib/historyManager.ts
    line: 15-18
    category: premature-abstraction-and-overengineering
    severity: low
    confidence: medium
    evidence:
      deterministic:
        - tool: rg (grep fallback)
          command: "rg -n 'import.*HistoryConfig' src/ -g '*.ts' -g '*.tsx'"
          result: "(no output — zero external imports)"
      cited_code: |
        export interface HistoryConfig {
          maxEntries: number
          coalesceWindowMs: number
        }
      references:
        - "src/lib/historyManager.ts:48 — const DEFAULT_CONFIG: HistoryConfig = { ... } (internal)"
        - "src/lib/historyManager.ts:57 — createHistoryManager(config: Partial<HistoryConfig> = {}) (internal parameter type)"
        - "src/lib/historyManager.ts:58 — const resolvedConfig: HistoryConfig = ... (internal)"
        - "src/contexts/HistoryContext.tsx:29 — createHistoryManager({ maxEntries: historyLimit, coalesceWindowMs }) (caller passes inline object literal, does not import HistoryConfig)"
    what: "HistoryConfig is exported but never imported by any external consumer; the single caller (HistoryContext.tsx) passes an inline object without referencing the type."
    why: "An exported config interface with no external import is a speculative abstraction; the caller relies on structural compatibility of the inline object literal with Partial<HistoryConfig> without ever naming the type explicitly, making the export provide no cross-module contract."
    suggested_direction: "Make HistoryConfig non-exported (remove the export keyword) since no external consumer imports it."
    tags: [fix]
    verifier_status:
    verifier_notes:

  - finding_id: "src-lib-premature-abstraction-and-overengineering-3"
    file: src/lib/globalSectionsApi.ts
    line: 1-9
    category: premature-abstraction-and-overengineering
    severity: low
    confidence: high
    evidence:
      deterministic:
        - tool: rg (grep fallback)
          command: "rg -n 'ResolveResponseEntry|ResolveResponseMissing' src/ -g '*.ts' -g '*.tsx'"
          result: |
            src/lib/globalSectionsApi.ts:1:export interface ResolveResponseEntry {
            src/lib/globalSectionsApi.ts:7:export interface ResolveResponseMissing {
            src/lib/globalSectionsApi.ts:11:export type ResolveResponse = Record<string, ResolveResponseEntry | ResolveResponseMissing>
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
        - "src/lib/globalSectionsApi.ts:11 — union type ResolveResponse uses both (same file only)"
        - "src/hooks/useGlobalSectionOrphanReconciliation.ts:3 — imports only { resolve } from globalSectionsApi, does not import ResolveResponseEntry or ResolveResponseMissing"
        - "src/lib/globalSectionsApi.test.ts:3 — imports type { ResolveResponse } only, not the component interfaces"
        - "rg 'import.*ResolveResponseEntry|import.*ResolveResponseMissing' src/ → zero results"
    what: "ResolveResponseEntry and ResolveResponseMissing are exported interfaces whose only usage is as components of the same-file union type ResolveResponse; no external consumer imports either interface directly."
    why: "Named discriminated-union arms exported with no external consumers add indirection without cross-module contract value; the consumer (useGlobalSectionOrphanReconciliation) accesses .exists directly via ResolveResponse and has no need for the named constituent types."
    suggested_direction: "Inline the two arm shapes directly into the ResolveResponse union type definition and remove the named interface declarations."
    tags: [fix]
    verifier_status:
    verifier_notes:

  - finding_id: "src-lib-premature-abstraction-and-overengineering-4"
    file: src/lib/queryClient.ts
    line: 13-31
    category: premature-abstraction-and-overengineering
    severity: low
    confidence: low
    evidence:
      deterministic:
        - tool: rg (grep fallback)
          command: "rg -n 'createQueryClient' src/ -g '*.ts' -g '*.tsx'"
          result: |
            src/main.tsx:14:import { createQueryClient } from '@/lib/queryClient'
            src/main.tsx:60:  pageQueryClient = createQueryClient()
            src/lib/queryClient.ts:13:export function createQueryClient(): QueryClient {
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
        - "src/main.tsx:60 — pageQueryClient = createQueryClient() (sole call site)"
        - "rg -n 'createQueryClient' src/ → declaration + one call site only"
        - "src/lib/queryClient.ts:1-9 — JSDoc explains StrictMode double-render avoidance rationale"
    what: "createQueryClient is a factory function with exactly one call site (main.tsx); it constructs a single QueryClient with hard-coded options and is never called from tests or any other module."
    why: "A factory-of-one that encapsulates a non-trivial configuration block is a borderline case; while the StrictMode rationale is documented, the function adds an indirection layer that provides no reuse across the codebase."
    suggested_direction: "Consider inlining the QueryClient construction directly in main.tsx, or verify whether test infrastructure calls createQueryClient before treating the factory as premature."
    tags: [fix]
    verifier_status:
    verifier_notes:

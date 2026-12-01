# Verifier Handoff — Dead Code & Unused Exports
## Area: src-lib | Category: dead-code | Audit: 2026-06-12-1

**Date:** 2026-06-12
**Author:** verifier agent (dead-code dispatch, src-lib area)
**Working-tree-at-start:** clean (git status: no uncommitted changes)
**Finder input:** `.context/praxis/audit/2026-06-12-1/areas/src-lib/handoffs/finder-dead-code.md`
**Finder findings count:** 4
**Surviving findings:** 4 (verified: 4, uncertain: 0, contradicted: 0)

---

## Summary

All four findings from the finder pass are verified. LSP `findReferences` re-runs at each cited identifier position returned results identical to the finder's reported output. The rg cross-checks confirm single-file containment for all four symbols. The tsc `--noUnusedLocals --noUnusedParameters` pass is clean (empty output, exit code 0), matching the finder's claim. No coverage gaps were found: all remaining exports in `src/lib/` (excluding migrations) have occurrence counts well above the dead-candidate threshold.

---

## Pre-filter Verification

### Command 1 — Export enumeration + occurrence narrowing

Re-ran:
```bash
rg -n --type ts '^export (const|function|async function|class|abstract class|interface|type|enum) ' src/lib/ --glob '!*/migrations/*'
```

Result: matches the finder's scope. All four flagged symbols appear in the output. All remaining exported symbols were checked for occurrence count ≤ 2; none qualified — no coverage gaps.

### LSP findReferences re-runs (authoritative)

All four re-runs were performed independently at the exact positions cited by the finder:

| Finding | Symbol | LSP result (verifier) | Matches finder |
|---------|--------|----------------------|----------------|
| src-lib-dead-code-1 | MULTI_VALUE_ARRAY_TYPES | 1 reference — `sectionsDataLayer.ts:43:14` (declaration only) | Yes |
| src-lib-dead-code-2 | HistoryState | 1 reference — `historyManager.ts:20:18` (declaration only) | Yes |
| src-lib-dead-code-3 | ResolveResponseEntry | 2 references — `globalSectionsApi.ts:1:18`, `11:46` (both within same file) | Yes |
| src-lib-dead-code-4 | ResolveResponseMissing | 2 references — `globalSectionsApi.ts:7:18`, `11:69` (both within same file) | Yes |

### Command 2 — tsc --noUnusedLocals

Re-ran:
```bash
node_modules/.bin/tsc --noEmit --noUnusedLocals --noUnusedParameters --project tsconfig.json
```

Output: empty (exit code 0). Matches finder's claim of a clean pass.

---

## Findings

```yaml
findings:

  - finding_id: src-lib-dead-code-1
    file: src/lib/sectionsDataLayer.ts
    line: 43
    category: dead-code
    severity: medium
    confidence: high
    evidence:
      deterministic:
        - tool: lsp
          command: "findReferences src/lib/sectionsDataLayer.ts:43:14 (MULTI_VALUE_ARRAY_TYPES)"
          result: "1 reference — declaration site only (src/lib/sectionsDataLayer.ts:43:14); no external usage"
        - tool: rg
          command: "rg -F 'MULTI_VALUE_ARRAY_TYPES' --type ts ."
          result: "1 file, 1 match — declaration site only (src/lib/sectionsDataLayer.ts)"
      cited_code: |
        export const MULTI_VALUE_ARRAY_TYPES = new Set([
          'checkbox', 'select', 'button-group',
        ])
      references:
        - "src/lib/sectionsDataLayer.ts:43:14 — declaration site (only reference)"
    what: "MULTI_VALUE_ARRAY_TYPES is exported but never imported or referenced anywhere outside its declaration."
    why: "The Set is superseded by the isMultiValueField() function (same file, line 54) which the data layer and FieldRenderer both use; the exported Set has become a maintenance phantom with a misleading 'Shared between FieldRenderer and data layer' doc-comment."
    suggested_direction: "Remove the export (or the Set entirely if isMultiValueField covers all callers) and update the doc-comment on isMultiValueField."
    tags: [fix]
    verifier_status: verified
    verifier_notes: "LSP findReferences at 43:14 returned exactly 1 reference (declaration only); rg confirms no occurrences outside sectionsDataLayer.ts; cited_code matches live file exactly."

  - finding_id: src-lib-dead-code-2
    file: src/lib/historyManager.ts
    line: 20
    category: dead-code
    severity: medium
    confidence: high
    evidence:
      deterministic:
        - tool: lsp
          command: "findReferences src/lib/historyManager.ts:20:18 (HistoryState)"
          result: "1 reference — declaration site only (src/lib/historyManager.ts:20:18); no external usage"
        - tool: rg
          command: "rg -F 'HistoryState' --type ts -l ."
          result: |
            Files listed: historyManager.ts, EditorToolbar.test.tsx, HistoryPanel.test.tsx
            — test files use 'setHistoryState' (local function name, not the type); no import of HistoryState type
      cited_code: |
        export interface HistoryState {
          entries: HistoryEntry[]
          pointer: number
          canUndo: boolean
          canRedo: boolean
        }
      references:
        - "src/lib/historyManager.ts:20:18 — declaration site (only reference)"
        - "src/components/EditorToolbar.test.tsx — imports useHistory from HistoryContext, no HistoryState import"
        - "src/components/HistoryPanel.test.tsx — imports HistoryEntry (not HistoryState)"
    what: "HistoryState is exported but never imported; the interface describes the internal state shape of the history manager but is not part of the public HistoryManager interface."
    why: "The public API surface for history consumers is HistoryManager (line 27), which exposes canUndo, canRedo, push, undo, redo — HistoryState is an internal implementation detail leaked through an unnecessary export."
    suggested_direction: "Remove the export keyword from HistoryState, or remove the interface entirely if the fields are only used in the createHistoryManager closure."
    tags: [fix]
    verifier_status: verified
    verifier_notes: "LSP findReferences at 20:18 returned exactly 1 reference (declaration only); rg occurrences in test files confirmed as 'setHistoryState' local function name — not the HistoryState interface type; cited_code matches live file exactly."

  - finding_id: src-lib-dead-code-3
    file: src/lib/globalSectionsApi.ts
    line: 1
    category: dead-code
    severity: medium
    confidence: high
    evidence:
      deterministic:
        - tool: lsp
          command: "findReferences src/lib/globalSectionsApi.ts:1:18 (ResolveResponseEntry)"
          result: "2 references — both within globalSectionsApi.ts: line 1:18 (declaration) and line 11:46 (used in ResolveResponse type alias); no external usage"
        - tool: rg
          command: "rg -F 'ResolveResponseEntry' --type ts -l ."
          result: "1 file — src/lib/globalSectionsApi.ts only"
      cited_code: |
        export interface ResolveResponseEntry {
          exists: true
          name: string
          category: string | null
        }
      references:
        - "src/lib/globalSectionsApi.ts:1:18 — declaration site"
        - "src/lib/globalSectionsApi.ts:11:46 — used in ResolveResponse type alias (internal)"
    what: "ResolveResponseEntry is exported but only referenced within its own file as a constituent of the ResolveResponse type alias."
    why: "Consumers of the globalSectionsApi module use ResolveResponse directly and narrow via the discriminant (exists property); they do not import ResolveResponseEntry as a standalone type, making the export dead from the TypeScript import graph."
    suggested_direction: "Remove the export keyword; the interface can remain internal to globalSectionsApi.ts since it is only needed to compose ResolveResponse."
    tags: [fix]
    verifier_status: verified
    verifier_notes: "LSP findReferences at 1:18 returned exactly 2 references, both within globalSectionsApi.ts (declaration + internal type alias use); rg confirms single-file containment; cited_code matches live file exactly."

  - finding_id: src-lib-dead-code-4
    file: src/lib/globalSectionsApi.ts
    line: 7
    category: dead-code
    severity: medium
    confidence: high
    evidence:
      deterministic:
        - tool: lsp
          command: "findReferences src/lib/globalSectionsApi.ts:7:18 (ResolveResponseMissing)"
          result: "2 references — both within globalSectionsApi.ts: line 7:18 (declaration) and line 11:69 (used in ResolveResponse type alias); no external usage"
        - tool: rg
          command: "rg -F 'ResolveResponseMissing' --type ts -l ."
          result: "1 file — src/lib/globalSectionsApi.ts only"
      cited_code: |
        export interface ResolveResponseMissing {
          exists: false
        }
      references:
        - "src/lib/globalSectionsApi.ts:7:18 — declaration site"
        - "src/lib/globalSectionsApi.ts:11:69 — used in ResolveResponse type alias (internal)"
    what: "ResolveResponseMissing is exported but only referenced within its own file as a constituent of the ResolveResponse type alias."
    why: "Same pattern as ResolveResponseEntry (finding src-lib-dead-code-3): consumers import ResolveResponse and narrow via the exists discriminant; ResolveResponseMissing is not imported elsewhere."
    suggested_direction: "Remove the export keyword alongside the corresponding change to ResolveResponseEntry so both sub-types become internal."
    tags: [fix]
    verifier_status: verified
    verifier_notes: "LSP findReferences at 7:18 returned exactly 2 references, both within globalSectionsApi.ts (declaration + internal type alias use); rg confirms single-file containment; cited_code matches live file exactly."
```

---

## Coverage Gaps

None. Re-running the export enumeration pre-filter and checking all remaining exported symbols in `src/lib/` (excluding migrations) for occurrence count ≤ 2 found no additional dead-export candidates. All remaining symbols have occurrence counts well above the 2-occurrence threshold.

---

## Git Status Confirmation

This verifier modified only the deliverable file:
- `.context/praxis/audit/2026-06-12-1/areas/src-lib/handoffs/verifier-dead-code.md` (created)

No source files were modified. Finder file `finder-dead-code.md` is byte-identical to its pre-verification state.

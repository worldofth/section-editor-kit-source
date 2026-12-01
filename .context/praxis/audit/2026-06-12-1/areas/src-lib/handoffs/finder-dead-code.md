# Finder Handoff — Dead Code & Unused Exports
## Area: src-lib | Category: dead-code | Audit: 2026-06-12-1

**Date:** 2026-06-12
**Author:** finder agent (dead-code dispatch, src-lib area)
**Working-tree-at-start:** clean (git status: no uncommitted changes)
**Target area:** `src/lib/` — all `.ts` files, excluding `src/lib/migrations/` (separate area: lib-migrations)
**Category catalogue:** `.frameworks/praxis/routes/audit/categories/dead-code.md`
**LSP server:** TypeScript LSP — available and used as primary evidence mechanism

---

## Summary

- **Confirmed dead exports:** 4
- **Severity breakdown:** medium × 4
- **Confidence:** high × 4
- **tsc --noUnusedLocals / --noUnusedParameters:** 0 findings (clean output)
- **Verdict:** Four exported symbols in `src/lib/` have no references outside their own declaration file. All four are confirmed by LSP `findReferences` returning only the declaration site. The tsc unused-locals pass is clean (no unused local variables or parameters in the area). The finding set is small and bounded.

---

## Pre-filter Execution Record

### Command 1 — export enumeration + text-count narrowing

```bash
rg -n --type ts '^export (const|function|async function|class|abstract class|interface|type|enum) ' src/lib/
# (grep -v '/migrations/' applied)
```

Raw output: 52 exported symbols across 11 source files in `src/lib/` (excluding migrations).

**Text-count narrowing** (rg -c --type ts `\b<name>\b` src/):

| Symbol | Count | Verdict |
|--------|-------|---------|
| MULTI_VALUE_ARRAY_TYPES | 1 | dead candidate |
| HistoryState | 1 | dead candidate |
| ResolveResponseEntry | 2 | dead candidate (self + type alias use) |
| ResolveResponseMissing | 2 | dead candidate (self + type alias use) |
| createQueryClient | 3 | live (used in main.tsx) |
| COMPOUND_ARRAY_TYPES | 4 | live (FieldRenderer.tsx) |
| HistoryConfig | 4 | live (createHistoryManager) |
| All other symbols | ≥5 | live |

### LSP findReferences pass (authoritative)

All four dead candidates confirmed with `findReferences` returning only the declaration site.

### Command 2 — tsc --noUnusedLocals

```bash
node_modules/.bin/tsc --noEmit --noUnusedLocals --noUnusedParameters --project tsconfig.json
```

**Output:** (empty — clean)

No unused local variables or parameters reported anywhere in the project.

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
          command: "rg -F 'MULTI_VALUE_ARRAY_TYPES' /data/projects/wp-component-editor/"
          result: "1 file, 1 match — declaration site only"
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
    verifier_status:
    verifier_notes:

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
          command: "rg -F 'HistoryState' /data/projects/wp-component-editor/ -l"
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
    verifier_status:
    verifier_notes:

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
          command: "rg -F 'ResolveResponseEntry' /data/projects/wp-component-editor/ -l"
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
    verifier_status:
    verifier_notes:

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
          command: "rg -F 'ResolveResponseMissing' /data/projects/wp-component-editor/ -l"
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
    verifier_status:
    verifier_notes:
```

---

## Do NOT flag — exclusions applied

- `_`-prefixed parameters/variables: none encountered in `src/lib/` source files.
- Entry-point exports for WordPress runtime: checked `src/main.tsx` and `src/App.tsx`; none of the four dead candidates appear. No `window[name]` or `globalThis[name]` dynamic access patterns found in `src/lib/`.
- Suppressed by `// @ts-ignore` or `// eslint-disable` directives: none of the four candidates carry suppression comments.
- Type-only exports used exclusively in `.d.ts` files: `ResolveResponseEntry` and `ResolveResponseMissing` are interfaces used only inside their own `.ts` file; not the `.d.ts`-contract exception.
- `export type { Patch }` re-export at `sectionsDataLayer.ts:840`: LSP findReferences returns 42 references across 6 files — live, not flagged.

---

## Out-of-scope observations

1. **Misleading doc-comment on `MULTI_VALUE_ARRAY_TYPES`** (sectionsDataLayer.ts:29–42): The block comment states the Set is "Shared between FieldRenderer (dispatch path) and data layer (defaults/reconciliation)" but `FieldRenderer.tsx` imports only `isMultiValueField`, not the Set. The comment accurately described the original design intent but is now stale. This is a cosmetic comment-accuracy issue, not a dead-code finding. If the dead-code fix removes the Set, the comment goes with it; if it only removes the export, the comment should be updated simultaneously.

2. **`HistoryState` interface fields duplicate `HistoryManager` interface fields**: `HistoryManager` (line 27) already declares `canUndo: boolean` and `canRedo: boolean`. `HistoryState` duplicates those plus `entries` and `pointer`. This is mild interface redundancy; the verifier may want to assess whether `HistoryState` was intended as a snapshot type for serialization (which would justify a kept-but-unexported form).

---

## Git status confirmation

This finder modified only the deliverable file:
- `.context/praxis/audit/2026-06-12-1/areas/src-lib/handoffs/finder-dead-code.md` (created)

No source files under `src/lib/` were modified. Working tree contains only the new deliverable.

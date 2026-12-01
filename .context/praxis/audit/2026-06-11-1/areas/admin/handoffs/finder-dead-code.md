---
area: admin
category: dead-code
finder_run: 2026-06-11-1
area_path: src/admin/
---

# Finder: Dead Code — src/admin/

## Pre-filter Results

### Command 1: ts-prune

`ts-prune --project tsconfig.json` (root tsconfig) produced zero output (exit 0).
Root cause: the root `tsconfig.json` uses project references with `"files": []`, so ts-prune
found no root-level files to analyse.

Re-ran against `tsconfig.app.json` (the real app config, which includes `"src"` in its `include`
array). This produced usable output. Admin-area lines from that run:

```
src/admin/global-sections-list/RowActions.tsx:44 - RowActionsProps (used in module)
src/admin/global-sections-list/UsageListPopup.tsx:72 - UsageListPopupProps (used in module)
src/admin/mass-migration/MassMigrationPage.tsx:83 - PreviewFailure (used in module)
src/admin/mass-migration/MassMigrationPage.tsx:117 - ApplyAllResponse (used in module)
src/admin/mass-migration/MassMigrationPage.tsx:194 - MassMigrationPageProps (used in module)
src/admin/mass-migration/MassMigrationPendingChangeList.tsx:76 - MassMigrationPendingChangeListProps (used in module)
src/admin/mass-migration/MassMigrationPreviewDialog.tsx:69 - MassMigrationPreviewDialogProps (used in module)
src/admin/mass-migration/ScopeHandleSelect.tsx:51 - ScopeKind (used in module)
src/admin/mass-migration/ScopeHandleSelect.tsx:54 - ScopeHandleItem (used in module)
src/admin/mass-migration/ScopeHandleSelect.tsx:59 - ScopeHandleSelectProps (used in module)
src/admin/sections-list/SectionsListUsageButton.tsx:28 - SectionsListUsageButtonProps (used in module)
```

"(used in module)" means the symbol is exported but imported by no other file; it is used only
within its declaring file.

### Command 2: tsc --noUnusedLocals

```
node_modules/.bin/tsc --noEmit --noUnusedLocals --noUnusedParameters --project tsconfig.app.json
```

Exit 0, no admin-area output. The tsconfig.app.json already enables `noUnusedLocals` and
`noUnusedParameters`; the override run produced the same result as the baseline type-check.

## Prompt-Fragment Judgment

### Candidates filtered OUT (Do NOT flag cases)

The following ts-prune admin-area entries are excluded after applying the Do NOT flag list and
prompt-fragment judgment:

- `RowActionsProps`, `UsageListPopupProps`, `MassMigrationPendingChangeListProps`,
  `MassMigrationPreviewDialogProps`, `SectionsListUsageButtonProps` — these are component props
  interfaces. Callers pass props matching these shapes structurally without importing the type.
  Excluding these avoids flagging normal React Props export conventions. Confidence: low that
  they are truly dead (tests spread `{...defaultProps}` typed inline, callers also inline).
  Not recorded as findings to avoid inflating verifier load.

- `ScopeHandleSelectProps` — same reasoning as above (component props interface used structurally
  by `MassMigrationPage.tsx` which imports the component but not the props type).

- `restRoot: string` and `adminUrl: string` in the `wcpMassMigration` window global declaration
  (`MassMigrationPreviewDialog.tsx:58–59`) — these are runtime globals consumed by e2e tests
  via direct `window.wcpMassMigration?.restRoot` access
  (`tests/e2e/premium/mass-migration-admin.spec.ts:148`). PHP injects them via
  `wp_localize_script`. They are not dead within the runtime context.

### Candidates confirmed as findings

Applied prompt-fragment step 3 (dynamic usage check) for all surviving candidates: no
`window[name]`, `globalThis[name]`, or string-keyed registry lookups found for any candidate.
Applied step 1 (entry-point / wp_enqueue_script check): none of these are top-level bundle
entry exports consumed by the PHP enqueue path; all are internal module symbols.

---

## Findings

```yaml
findings:

  - finding_id: admin-dead-code-1
    file: src/admin/mass-migration/MassMigrationPage.tsx
    line: 117
    category: dead-code
    severity: low
    confidence: high
    evidence:
      deterministic:
        - tool: ts-prune
          command: "npx ts-prune --project tsconfig.app.json"
          result: "src/admin/mass-migration/MassMigrationPage.tsx:117 - ApplyAllResponse (used in module)"
      cited_code: |
        export interface ApplyAllResponse {
          scope: string
          processed: number
          failed: number
          results: Array<{
            post_id: number
            applied: boolean
            revision_id: number | null
            failures: PreviewFailure[]
          }>
        }
      references:
        - "src/admin/mass-migration/MassMigrationPage.test.tsx: imports PreviewResponse, ApplyResponse — NOT ApplyAllResponse"
        - "src/admin/mass-migration/MassMigrationPendingChangeList.tsx: imports PendingChange, ApplyResponse — NOT ApplyAllResponse"
        - "rg 'ApplyAllResponse' across src/ — only appears in MassMigrationPage.tsx (lines 117, 189, 338)"
    what: "ApplyAllResponse is exported but never imported by any other file."
    why: "Dead exports accumulate maintenance baggage — future refactors must reason about whether the interface is safe to change when no consumer holds it to a contract."
    suggested_direction: "Remove the export modifier; ApplyAllResponse is only used within MassMigrationPage.tsx."
    tags: [fix]
    verifier_status:
    verifier_notes:

  - finding_id: admin-dead-code-2
    file: src/admin/mass-migration/MassMigrationPage.tsx
    line: 83
    category: dead-code
    severity: low
    confidence: high
    evidence:
      deterministic:
        - tool: ts-prune
          command: "npx ts-prune --project tsconfig.app.json"
          result: "src/admin/mass-migration/MassMigrationPage.tsx:83 - PreviewFailure (used in module)"
      cited_code: |
        export interface PreviewFailure {
          sectionPath: Array<string | number>
          rule: { from: string; to?: string }
          reason: string
        }
      references:
        - "src/admin/mass-migration/MassMigrationPage.test.tsx: imports PreviewResponse, ApplyResponse — NOT PreviewFailure"
        - "src/admin/mass-migration/MassMigrationPendingChangeList.tsx: imports PendingChange, ApplyResponse — NOT PreviewFailure"
        - "src/admin/mass-migration/MassMigrationPreviewDialog.tsx: imports PendingChange — NOT PreviewFailure"
        - "rg 'PreviewFailure' across src/ — only appears in MassMigrationPage.tsx (lines 83, 95, 109, 125)"
    what: "PreviewFailure is exported but never imported by any other file."
    why: "PreviewFailure is referenced in the PreviewResponse and ApplyResponse interfaces within the same file but no external consumer holds the contract — a consumer that does need the type would have to import it from a file it doesn't otherwise depend on."
    suggested_direction: "Remove the export modifier; PreviewFailure is used only within MassMigrationPage.tsx."
    tags: [fix]
    verifier_status:
    verifier_notes:

  - finding_id: admin-dead-code-3
    file: src/admin/mass-migration/MassMigrationPage.tsx
    line: 194
    category: dead-code
    severity: low
    confidence: high
    evidence:
      deterministic:
        - tool: ts-prune
          command: "npx ts-prune --project tsconfig.app.json"
          result: "src/admin/mass-migration/MassMigrationPage.tsx:194 - MassMigrationPageProps (used in module)"
      cited_code: |
        export interface MassMigrationPageProps {
          portalContainer?: HTMLElement
        }

        export function MassMigrationPage({ portalContainer }: MassMigrationPageProps) {
      references:
        - "src/admin/mass-migration/main.tsx: imports MassMigrationPage function only — NOT MassMigrationPageProps"
        - "src/admin/mass-migration/MassMigrationPage.test.tsx: imports MassMigrationPage only — NOT MassMigrationPageProps"
        - "rg 'MassMigrationPageProps' across src/ — only appears in MassMigrationPage.tsx (lines 194, 198)"
    what: "MassMigrationPageProps is exported but never imported by any caller."
    why: "Props interfaces that are never imported externally create no contract; the export annotation misleads future authors into thinking the type is part of the public API."
    suggested_direction: "Remove the export modifier or leave it; this is low priority since MassMigrationPage itself IS consumed — but the Props type is structurally redundant as a named export."
    tags: [fix]
    verifier_status:
    verifier_notes:

  - finding_id: admin-dead-code-4
    file: src/admin/mass-migration/ScopeHandleSelect.tsx
    line: 51
    category: dead-code
    severity: low
    confidence: high
    evidence:
      deterministic:
        - tool: ts-prune
          command: "npx ts-prune --project tsconfig.app.json"
          result: "src/admin/mass-migration/ScopeHandleSelect.tsx:51 - ScopeKind (used in module)"
      cited_code: |
        export type ScopeKind = 'section' | 'content-type'
      references:
        - "src/admin/mass-migration/MassMigrationPage.tsx: imports { ScopeHandleSelect } from './ScopeHandleSelect' — NOT ScopeKind"
        - "rg 'ScopeKind' across src/ — only appears in ScopeHandleSelect.tsx"
        - "No test file imports ScopeKind"
    what: "ScopeKind is exported but never imported by any other file."
    why: "ScopeKind as a type alias governs the two scope variants; if it stays unexported but used internally, its contract is invisible to callers that pass the scopeKind prop — however since no caller imports it this export adds noise without binding any external contract."
    suggested_direction: "Remove the export modifier; ScopeKind is only used within ScopeHandleSelect.tsx."
    tags: [fix]
    verifier_status:
    verifier_notes:

  - finding_id: admin-dead-code-5
    file: src/admin/mass-migration/ScopeHandleSelect.tsx
    line: 54
    category: dead-code
    severity: low
    confidence: high
    evidence:
      deterministic:
        - tool: ts-prune
          command: "npx ts-prune --project tsconfig.app.json"
          result: "src/admin/mass-migration/ScopeHandleSelect.tsx:54 - ScopeHandleItem (used in module)"
      cited_code: |
        export interface ScopeHandleItem {
          handle: string
          label: string
        }
      references:
        - "src/admin/mass-migration/MassMigrationPage.tsx: imports { ScopeHandleSelect } — NOT ScopeHandleItem"
        - "rg 'ScopeHandleItem' across src/ — only appears in ScopeHandleSelect.tsx (lines 54, 77-78, 94, 97, 106, 112, 166, 169)"
        - "No test file imports ScopeHandleItem"
    what: "ScopeHandleItem is exported but never imported by any other file."
    why: "Dead type exports from a focused single-consumer module add surface without contract value."
    suggested_direction: "Remove the export modifier; ScopeHandleItem is used only within ScopeHandleSelect.tsx."
    tags: [fix]
    verifier_status:
    verifier_notes:

  - finding_id: admin-dead-code-6
    file: src/admin/global-sections-list/RowActions.tsx
    line: 47
    category: dead-code
    severity: low
    confidence: high
    evidence:
      deterministic:
        - tool: tsc --noUnusedLocals
          command: "node_modules/.bin/tsc --noEmit --noUnusedLocals --noUnusedParameters --project tsconfig.app.json"
          result: "(no output — tsc does not flag unused destructured-out props)"
      cited_code: |
        export interface RowActionsProps {
          uniqueId: string
          name: string
          editUrl: string        // ← declared in interface
          portalContainer?: HTMLElement
        }

        export function RowActions({ uniqueId, name, portalContainer }: RowActionsProps) {
          // editUrl is NOT destructured and NOT referenced anywhere in the function body
      references:
        - "src/admin/global-sections-list/index.tsx:35,54 — reads editUrl from dataset and passes it to <RowActions editUrl={editUrl} />"
        - "src/admin/global-sections-list/RowActions.test.tsx:109 — sets editUrl in defaultProps but RowActions ignores it"
        - "rg 'editUrl' in RowActions.tsx — only line 47 (interface declaration); no usage in component body"
    what: "editUrl is declared in RowActionsProps and passed by callers but is never destructured or used inside the RowActions component body."
    why: "The dead prop is a refactor artefact: the Edit link is provided by PHP markup, so the component never needed editUrl. The prop is silently accepted and discarded, and callers (including tests) still supply it unnecessarily."
    suggested_direction: "Remove editUrl from RowActionsProps and from the callers that supply it."
    tags: [fix, lesson-candidate]
    verifier_status:
    verifier_notes:

  - finding_id: admin-dead-code-7
    file: src/admin/mass-migration/MassMigrationPreviewDialog.tsx
    line: 63
    category: dead-code
    severity: low
    confidence: high
    evidence:
      deterministic:
        - tool: ts-prune
          command: "npx ts-prune --project tsconfig.app.json"
          result: "(not surfaced by ts-prune — field is in a declare const window augmentation, not an export)"
      cited_code: |
        declare const window: Window & {
          wcpMassMigration?: {
            nonce: string
            restRoot: string
            adminUrl: string
            // themeStylesheetUrl: retained for backward compatibility only;
            // no longer consumed by the popup iframe (ifm-7.6-6 removed client-side
            // document assembly in favour of a server-rendered complete HTML document).
            themeStylesheetUrl?: string
          }
        }
      references:
        - "Only globals?.nonce is read from wcpMassMigration (MassMigrationPreviewDialog.tsx:149-150)"
        - "site/web/app/plugins/wp-component-editor-pro/includes/AdminPages.php:886 — PHP still injects themeStylesheetUrl via wp_localize_script"
        - "src/admin/mass-migration/MassMigrationPreviewDialog.test.tsx:53 — test fixture still sets themeStylesheetUrl"
        - "rg 'themeStylesheetUrl' across src/ — appears in type declaration and test fixture only; never read in component logic"
    what: "themeStylesheetUrl is declared in the window.wcpMassMigration global type augmentation but is explicitly noted in a comment as 'no longer consumed' after ifm-7.6-6."
    why: "The field was part of the client-side document assembly approach replaced by ifm-7.6-6; the PHP still injects it and the test still sets it, but the TypeScript component never reads it — the declaration and PHP injection are dead overhead."
    suggested_direction: "Remove themeStylesheetUrl from the window type declaration, remove the PHP wp_localize_script injection, and drop the field from the test fixture."
    tags: [fix]
    verifier_status:
    verifier_notes:
```

## Out-of-Scope Observations

- The root `tsconfig.json` uses `"files": []` with project references, causing `npx ts-prune --project tsconfig.json` to return zero output. The catalogue entry specifies `tsconfig.json` as the project arg; this is a gap — the catalogue should specify `tsconfig.app.json` for this project. This is a catalogue-entry observation (read-only; not editing the catalogue).

- Several non-admin ts-prune findings (e.g., `src/lib/historyManager.ts:20 - HistoryState`, `src/lib/sectionsDataLayer.ts:43 - MULTI_VALUE_ARRAY_TYPES`, `src/types/index.ts:39 - FieldType`) were observed in the full ts-prune output but are outside the `src/admin/` area boundary. Not recorded as findings here.

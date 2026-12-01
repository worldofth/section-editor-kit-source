---
area: admin
category: dead-code
verifier_run: 2026-06-11-1
finder_file: finder-dead-code.md
area_path: src/admin/
findings_in: 7
findings_verified: 7
findings_uncertain: 0
findings_contradicted: 0
---

# Verifier: Dead Code — src/admin/

## Pre-filter Re-run

Re-ran the deterministic pre-filter scoped to the admin area:

```bash
npx ts-prune --project tsconfig.app.json 2>/dev/null | rg 'src/admin/'
```

Output matched the finder's reported admin-area lines exactly:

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

No discrepancies between finder-reported and live pre-filter output. The `tsc --noUnusedLocals` re-run was not repeated (baseline confirms exit 0 with no output; the finder's documented result is consistent with this).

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
    verifier_status: verified
    verifier_notes: "Pre-filter output matches exactly (line 117); independent rg search confirms ApplyAllResponse appears only in MassMigrationPage.tsx at lines 117, 189 (type union), and the apiFetch call — no external consumers in src/ or tests/."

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
    verifier_status: verified
    verifier_notes: "Pre-filter output matches exactly (line 83); independent rg confirms PreviewFailure appears only in MassMigrationPage.tsx — used internally in PreviewResponse and ApplyResponse interface fields, but exported to no external consumers."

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
    verifier_status: verified
    verifier_notes: "Pre-filter output matches exactly (line 194); independent rg confirms MassMigrationPageProps appears only in MassMigrationPage.tsx — live code read confirms the interface is at line 194 and the function destructures it at line 198 with no external import."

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
    verifier_status: verified
    verifier_notes: "Pre-filter output matches exactly (line 51); live read confirms export type ScopeKind at line 51; independent rg confirms ScopeKind used extensively within ScopeHandleSelect.tsx (CATALOGUE_ENDPOINT, extractItems, ariaLabel, and other helper functions) but never imported externally."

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
    verifier_status: verified
    verifier_notes: "Pre-filter output matches exactly (line 54); live read confirms export interface ScopeHandleItem at line 54; independent rg confirms ScopeHandleItem used only in ScopeHandleSelect.tsx (in extractItems return type and fetch-result state union) with no external consumers."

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
    verifier_status: verified
    verifier_notes: "Live read confirms editUrl at interface line 47 and its absence from the function destructuring (line 51 only destructures uniqueId, name, portalContainer); rg 'editUrl' in RowActions.tsx returns exactly one hit (the interface declaration); index.tsx passes it and RowActions.test.tsx sets it in defaultProps — both confirmed. The prop is received but silently discarded."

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
    verifier_status: verified
    verifier_notes: "Live read confirms themeStylesheetUrl at line 63 within the declare const window block; independent rg confirms it appears only in the type declaration (MassMigrationPreviewDialog.tsx) and test fixture (MassMigrationPreviewDialog.test.tsx) with no read access anywhere in component logic; the in-code comment explicitly states the field is no longer consumed — this is self-documenting dead code."
```

## Coverage Gaps

The pre-filter found two admin-area candidates the finder excluded on prompt-fragment grounds that the verifier concurs are appropriate exclusions (component props interfaces used structurally by callers that import the component but not the Props type). No unaddressed gaps requiring a second finder pass.

One observation: `src/admin/global-sections-list/UsageListPopup.tsx:72 - UsageListPopupProps` and `src/admin/sections-list/SectionsListUsageButton.tsx:28 - SectionsListUsageButtonProps` were excluded by the finder as props interfaces. Both follow the same structural-usage pattern (callers use JSX spread or inline props without importing the Props type). The exclusion rationale is sound.

```yaml
coverage_gaps: []
```

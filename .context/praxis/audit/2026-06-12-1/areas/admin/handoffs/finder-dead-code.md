---
area: admin
category: dead-code
finder_run: 2026-06-12-1
area_path: src/admin/
working_tree_at_start: clean (git status shows no modifications to src/)
prior_audit_reference: 2026-06-11-1 (7 verified findings, all in same source state — no src/ changes landed between audits)
lsp_available: true
tsc_noUnusedLocals: exit 0, no output (no unused locals or parameters in admin area)
---

# Finder: Dead Code — src/admin/

## Pre-filter Output

### Command 1 — Export enumeration

```bash
rg -n --type ts '^export (const|function|async function|class|abstract class|interface|type|enum) ' src/admin/
```

Output (non-test files):

```
src/admin/section-usage-list/SectionUsageList.tsx:34:export interface RankedSection
src/admin/section-usage-list/SectionUsageList.tsx:75:export function SectionUsageList
src/admin/global-sections-list/UsageListPopup.tsx:72:export interface UsageListPopupProps
src/admin/global-sections-list/UsageListPopup.tsx:92:export function UsageListPopup
src/admin/global-sections-list/RowActions.tsx:44:export interface RowActionsProps
src/admin/global-sections-list/RowActions.tsx:51:export function RowActions
src/admin/mass-migration/ScopeHandleSelect.tsx:51:export type ScopeKind
src/admin/mass-migration/ScopeHandleSelect.tsx:54:export interface ScopeHandleItem
src/admin/mass-migration/ScopeHandleSelect.tsx:59:export interface ScopeHandleSelectProps
src/admin/mass-migration/ScopeHandleSelect.tsx:181:export function ScopeHandleSelect
src/admin/global-sections-list/DeleteWithUsageDialogue.tsx:26:export interface DeleteWithUsageDialogueProps
src/admin/global-sections-list/DeleteWithUsageDialogue.tsx:35:export function DeleteWithUsageDialogue
src/admin/mass-migration/MassMigrationPage.tsx:62:export interface PendingChange
src/admin/mass-migration/MassMigrationPage.tsx:83:export interface PreviewFailure
src/admin/mass-migration/MassMigrationPage.tsx:93:export interface PreviewResponse
src/admin/mass-migration/MassMigrationPage.tsx:105:export interface ApplyResponse
src/admin/mass-migration/MassMigrationPage.tsx:117:export interface ApplyAllResponse
src/admin/mass-migration/MassMigrationPage.tsx:194:export interface MassMigrationPageProps
src/admin/mass-migration/MassMigrationPage.tsx:198:export function MassMigrationPage
src/admin/mass-migration/MassMigrationPreviewDialog.tsx:69:export interface MassMigrationPreviewDialogProps
src/admin/mass-migration/MassMigrationPreviewDialog.tsx:97:export function MassMigrationPreviewDialog
src/admin/mass-migration/MassMigrationPendingChangeList.tsx:76:export interface MassMigrationPendingChangeListProps
src/admin/mass-migration/MassMigrationPendingChangeList.tsx:504:export function MassMigrationPendingChangeList
src/admin/sections-list/SectionsListUsageButton.tsx:28:export interface SectionsListUsageButtonProps
src/admin/sections-list/SectionsListUsageButton.tsx:34:export function SectionsListUsageButton
```

### Cheap text-count pass (workspace-wide `rg -c --type ts '\bNAME\b' src/`)

| Symbol | Total count | Dead candidate? |
|---|---|---|
| RankedSection | 8 | No (used in test + source) |
| SectionsListUsageButtonProps | 2 | Yes (≤2) |
| ScopeKind | 12 | No count — LSP needed |
| ScopeHandleItem | 5 | Borderline — LSP needed |
| ScopeHandleSelectProps | 2 | Yes (≤2) |
| UsageListPopupProps | 2 | Yes (≤2) |
| RowActionsProps | 2 | Yes (≤2) |
| DeleteWithUsageDialogueProps | 5 | No — LSP confirms external use |
| PendingChange | 25 | No (cross-file imports confirmed) |
| PreviewFailure | 4 | Yes (≤4, all same file) |
| PreviewResponse | 10 | No (cross-file imports confirmed) |
| ApplyResponse | 14 | No (cross-file imports confirmed) |
| ApplyAllResponse | 3 | Yes (≤3, all same file) |
| MassMigrationPageProps | 2 | Yes (≤2) |
| MassMigrationPreviewDialogProps | 2 | Yes (≤2) |
| MassMigrationPendingChangeListProps | 2 | Yes (≤2) |

ScopeKind had 12 text occurrences all within ScopeHandleSelect.tsx — confirmed via LSP as internal-only.

### Command 2 — tsc --noUnusedLocals

```bash
node_modules/.bin/tsc --noEmit --noUnusedLocals --noUnusedParameters --project tsconfig.json
```

Exit 0, no output. No unused locals or parameters in the admin area.

---

## LSP findReferences Results

| Symbol | File | Line:Char | LSP result |
|---|---|---|---|
| SectionsListUsageButtonProps | SectionsListUsageButton.tsx | 28:18 | 2 refs — declaration (28:18) + function destructuring (38:4); all in same file |
| ScopeKind | ScopeHandleSelect.tsx | 51:13 | 12 refs — all in ScopeHandleSelect.tsx; no external file |
| ScopeHandleItem | ScopeHandleSelect.tsx | 54:18 | 4 refs — all in ScopeHandleSelect.tsx (78:61, 166:33, 169:31) |
| ScopeHandleSelectProps | ScopeHandleSelect.tsx | 59:18 | 2 refs — declaration (59:18) + function destructuring (186:4); same file |
| UsageListPopupProps | UsageListPopup.tsx | 72:18 | 2 refs — declaration (72:18) + function param (92:90); same file |
| RowActionsProps | RowActions.tsx | 44:18 | 2 refs — declaration (44:18) + function param (51:65); same file |
| PreviewFailure | MassMigrationPage.tsx | 83:18 | 4 refs — declaration (83:18), PreviewResponse field (95:13), ApplyResponse field (109:13), ApplyAllResponse field (125:15); all in MassMigrationPage.tsx only |
| ApplyAllResponse | MassMigrationPage.tsx | 117:18 | 3 refs — declaration (117:18), ApplyAllStatus union (189:33), apiFetch call-site (338:38); all in MassMigrationPage.tsx only |
| MassMigrationPageProps | MassMigrationPage.tsx | 194:18 | 2 refs — declaration (194:18) + function param (198:56); same file |
| MassMigrationPreviewDialogProps | MassMigrationPreviewDialog.tsx | 69:18 | 2 refs — declaration (69:18) + function param (100:4); same file |
| MassMigrationPendingChangeListProps | MassMigrationPendingChangeList.tsx | 76:18 | 2 refs — declaration (76:18) + function param (510:4); same file |
| DeleteWithUsageDialogueProps | DeleteWithUsageDialogue.tsx | 26:18 | 5 refs — 2 in source file + 3 in test file (NOT dead) |
| RankedSection | SectionUsageList.tsx | 34:18 | 8 refs — 5 in source file + 3 in test file (NOT dead) |

Additional non-export dead field: `editUrl` in `RowActionsProps` — confirmed via `rg 'editUrl' src/admin/global-sections-list/RowActions.tsx` returns only line 47 (interface declaration); the function destructures `{ uniqueId, name, portalContainer }` and never references `editUrl`.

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
        - tool: lsp
          command: "findReferences src/admin/mass-migration/MassMigrationPage.tsx:117:18 (ApplyAllResponse)"
          result: "3 references across 1 file — declaration (117:18), ApplyAllStatus union member (189:33), apiFetch result cast (338:38); no external file references"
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
        - "src/admin/mass-migration/MassMigrationPage.tsx:117 — declaration"
        - "src/admin/mass-migration/MassMigrationPage.tsx:189 — used in ApplyAllStatus union (same file)"
        - "src/admin/mass-migration/MassMigrationPage.tsx:338 — used in apiFetch cast (same file)"
        - "No external file imports ApplyAllResponse — confirmed by LSP (1 file total)"
    what: "ApplyAllResponse is exported but no external file imports it; all three LSP references are within MassMigrationPage.tsx."
    why: "Dead exports accumulate maintenance baggage — future refactors must reason about whether the interface is safe to change when no external consumer holds it to a contract."
    suggested_direction: "Remove the export modifier; ApplyAllResponse is used only within MassMigrationPage.tsx."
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
        - tool: lsp
          command: "findReferences src/admin/mass-migration/MassMigrationPage.tsx:83:18 (PreviewFailure)"
          result: "4 references across 1 file — declaration (83:18), PreviewResponse.failures field (95:13), ApplyResponse.failures field (109:13), ApplyAllResponse nested field (125:15); no external file references"
      cited_code: |
        export interface PreviewFailure {
          sectionPath: Array<string | number>
          rule: { from: string; to?: string }
          reason: string
        }
      references:
        - "src/admin/mass-migration/MassMigrationPage.tsx:95 — PreviewResponse.failures: PreviewFailure[] (same file)"
        - "src/admin/mass-migration/MassMigrationPage.tsx:109 — ApplyResponse.failures: PreviewFailure[] (same file)"
        - "src/admin/mass-migration/MassMigrationPage.tsx:125 — ApplyAllResponse.results[].failures: PreviewFailure[] (same file)"
        - "No external import — rg 'PreviewFailure' src/ returns only MassMigrationPage.tsx lines 83/95/109/125; no test imports"
    what: "PreviewFailure is exported but no external file imports it by name; consumers of PreviewResponse/ApplyResponse get the shape structurally without naming this type."
    why: "The exported name creates a false public API surface — no external consumer holds a named contract against PreviewFailure, so the export is noise."
    suggested_direction: "Remove the export modifier; PreviewFailure is only referenced within MassMigrationPage.tsx."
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
        - tool: lsp
          command: "findReferences src/admin/mass-migration/MassMigrationPage.tsx:194:18 (MassMigrationPageProps)"
          result: "2 references across 1 file — declaration (194:18), function parameter destructuring (198:56); no external file references"
      cited_code: |
        export interface MassMigrationPageProps {
          portalContainer?: HTMLElement
        }

        export function MassMigrationPage({ portalContainer }: MassMigrationPageProps) {
      references:
        - "src/admin/mass-migration/main.tsx:21 — imports MassMigrationPage (function), NOT MassMigrationPageProps"
        - "src/admin/mass-migration/MassMigrationPage.test.tsx — imports MassMigrationPage, NOT MassMigrationPageProps"
        - "LSP: only 2 references, both in the defining file"
    what: "MassMigrationPageProps is exported but never imported by any caller; the entry point and tests import the component function without naming the Props type."
    why: "A props interface that is never imported externally provides no public contract; the export annotation misleads authors into treating the type as part of the external API."
    suggested_direction: "Remove the export modifier; the props type is internal to MassMigrationPage.tsx."
    tags: [fix]
    verifier_status:
    verifier_notes:

  - finding_id: admin-dead-code-4
    file: src/admin/mass-migration/MassMigrationPreviewDialog.tsx
    line: 69
    category: dead-code
    severity: low
    confidence: high
    evidence:
      deterministic:
        - tool: lsp
          command: "findReferences src/admin/mass-migration/MassMigrationPreviewDialog.tsx:69:18 (MassMigrationPreviewDialogProps)"
          result: "2 references across 1 file — declaration (69:18), function parameter destructuring (100:4); no external file references"
      cited_code: |
        export interface MassMigrationPreviewDialogProps {
          change: PendingChange | null              // null = closed; non-null = open with this change
          onClose: () => void
        }
      references:
        - "src/admin/mass-migration/MassMigrationPendingChangeList.tsx — imports MassMigrationPreviewDialog (function), NOT MassMigrationPreviewDialogProps"
        - "LSP: only 2 references, both in MassMigrationPreviewDialog.tsx"
    what: "MassMigrationPreviewDialogProps is exported but never imported by any other file."
    why: "Dead props export adds interface surface without contract value; the component's caller passes props structurally without naming the type."
    suggested_direction: "Remove the export modifier; MassMigrationPreviewDialogProps is internal to MassMigrationPreviewDialog.tsx."
    tags: [fix]
    verifier_status:
    verifier_notes:

  - finding_id: admin-dead-code-5
    file: src/admin/mass-migration/MassMigrationPendingChangeList.tsx
    line: 76
    category: dead-code
    severity: low
    confidence: high
    evidence:
      deterministic:
        - tool: lsp
          command: "findReferences src/admin/mass-migration/MassMigrationPendingChangeList.tsx:76:18 (MassMigrationPendingChangeListProps)"
          result: "2 references across 1 file — declaration (76:18), function parameter destructuring (510:4); no external file references"
      cited_code: |
        export interface MassMigrationPendingChangeListProps {
          changes: PendingChange[]
          scope: string
          onApplied?: (postId: number, pathFrom: string) => void
          portalContainer?: HTMLElement
          applyingAll?: boolean
        }
      references:
        - "src/admin/mass-migration/MassMigrationPage.tsx — imports MassMigrationPendingChangeList (function), NOT MassMigrationPendingChangeListProps"
        - "LSP: only 2 references, both in MassMigrationPendingChangeList.tsx"
    what: "MassMigrationPendingChangeListProps is exported but never imported by any other file."
    why: "Same pattern as admin-dead-code-3 and admin-dead-code-4 — module-only props interfaces exported without consumers."
    suggested_direction: "Remove the export modifier; MassMigrationPendingChangeListProps is internal to MassMigrationPendingChangeList.tsx."
    tags: [fix]
    verifier_status:
    verifier_notes:

  - finding_id: admin-dead-code-6
    file: src/admin/mass-migration/ScopeHandleSelect.tsx
    line: 51
    category: dead-code
    severity: low
    confidence: high
    evidence:
      deterministic:
        - tool: lsp
          command: "findReferences src/admin/mass-migration/ScopeHandleSelect.tsx:51:13 (ScopeKind)"
          result: "12 references across 1 file — all in ScopeHandleSelect.tsx; no external file references"
      cited_code: |
        export type ScopeKind = 'section' | 'content-type'
      references:
        - "src/admin/mass-migration/MassMigrationPage.tsx — imports { ScopeHandleSelect } from './ScopeHandleSelect', NOT ScopeKind"
        - "LSP: 12 references, all within ScopeHandleSelect.tsx (CATALOGUE_ENDPOINT key, extractItems, ariaLabel, fetchReducer, etc.)"
        - "No test file imports ScopeKind"
    what: "ScopeKind is exported but no external file imports it; the sole consumer of ScopeHandleSelect (MassMigrationPage.tsx) imports only the component function."
    why: "The type governs the two scope variants used heavily within ScopeHandleSelect.tsx but no caller names the type to express a contract; the export is noise."
    suggested_direction: "Remove the export modifier; ScopeKind is used only within ScopeHandleSelect.tsx."
    tags: [fix]
    verifier_status:
    verifier_notes:

  - finding_id: admin-dead-code-7
    file: src/admin/mass-migration/ScopeHandleSelect.tsx
    line: 54
    category: dead-code
    severity: low
    confidence: high
    evidence:
      deterministic:
        - tool: lsp
          command: "findReferences src/admin/mass-migration/ScopeHandleSelect.tsx:54:18 (ScopeHandleItem)"
          result: "4 references across 1 file — declaration (54:18), internal usage at lines 78:61, 166:33, 169:31; no external file references"
      cited_code: |
        export interface ScopeHandleItem {
          handle: string
          label: string
        }
      references:
        - "src/admin/mass-migration/MassMigrationPage.tsx — imports { ScopeHandleSelect } only"
        - "LSP: 4 references, all within ScopeHandleSelect.tsx"
    what: "ScopeHandleItem is exported but never imported by any other file."
    why: "The item shape is an internal data type used in the fetch-result state and extractItems function; exporting it creates false public API surface."
    suggested_direction: "Remove the export modifier; ScopeHandleItem is used only within ScopeHandleSelect.tsx."
    tags: [fix]
    verifier_status:
    verifier_notes:

  - finding_id: admin-dead-code-8
    file: src/admin/mass-migration/ScopeHandleSelect.tsx
    line: 59
    category: dead-code
    severity: low
    confidence: high
    evidence:
      deterministic:
        - tool: lsp
          command: "findReferences src/admin/mass-migration/ScopeHandleSelect.tsx:59:18 (ScopeHandleSelectProps)"
          result: "2 references across 1 file — declaration (59:18), function parameter destructuring (186:4); no external file references"
      cited_code: |
        export interface ScopeHandleSelectProps {
          /** Which catalogue to query and which copy to render. */
          scopeKind: ScopeKind
          /** Currently selected handle value. */
          value: string
          /** Called with the newly selected handle. */
          onChange: (handle: string) => void
          /** Whether the trigger is disabled (e.g. preview in progress). */
          disabled?: boolean
        }
      references:
        - "src/admin/mass-migration/MassMigrationPage.tsx — imports { ScopeHandleSelect } only, NOT ScopeHandleSelectProps"
        - "LSP: only 2 references, both in ScopeHandleSelect.tsx"
    what: "ScopeHandleSelectProps is exported but the sole caller (MassMigrationPage.tsx) imports only the component function, not the Props type."
    why: "Module-only props interface; the export annotation adds noise without establishing an external contract."
    suggested_direction: "Remove the export modifier; ScopeHandleSelectProps is internal to ScopeHandleSelect.tsx."
    tags: [fix]
    verifier_status:
    verifier_notes:

  - finding_id: admin-dead-code-9
    file: src/admin/global-sections-list/RowActions.tsx
    line: 44
    category: dead-code
    severity: low
    confidence: high
    evidence:
      deterministic:
        - tool: lsp
          command: "findReferences src/admin/global-sections-list/RowActions.tsx:44:18 (RowActionsProps)"
          result: "2 references across 1 file — declaration (44:18), function parameter destructuring (51:65); no external file references"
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
        - "src/admin/global-sections-list/index.tsx:35,54 — reads editUrl from dataset, passes to <RowActions editUrl={editUrl} />"
        - "src/admin/global-sections-list/RowActions.test.tsx — sets editUrl in props fixtures; RowActions silently discards it"
        - "rg 'editUrl' src/admin/global-sections-list/RowActions.tsx — returns only line 47 (interface field declaration); no usage in component body"
        - "LSP: only 2 references for RowActionsProps, both in RowActions.tsx"
    what: "RowActionsProps is exported but never imported externally; additionally, the editUrl field declared in the interface is never destructured or used in the component body."
    why: "The dead prop is a refactor artefact — the Edit link is provided by PHP markup so the component never used editUrl; the prop is silently accepted and discarded by all callers."
    suggested_direction: "Remove the export modifier from RowActionsProps; also remove the editUrl field from the interface and from callers (index.tsx, RowActions.test.tsx)."
    tags: [fix, lesson-candidate]
    verifier_status:
    verifier_notes:

  - finding_id: admin-dead-code-10
    file: src/admin/mass-migration/MassMigrationPreviewDialog.tsx
    line: 63
    category: dead-code
    severity: low
    confidence: high
    evidence:
      deterministic:
        - tool: lsp
          command: "findReferences — not applicable (declare const window augmentation field; LSP does not track property access on augmented globals)"
          result: "rg fallback used"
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
        - "rg 'themeStylesheetUrl' src/ — returns only MassMigrationPreviewDialog.tsx lines 60 (comment) and 63 (field declaration)"
        - "rg 'themeStylesheetUrl' tests/ — returns only MassMigrationPreviewDialog.test.tsx (test fixture still sets the field)"
        - "No read access of themeStylesheetUrl anywhere in component logic — the comment explicitly states 'no longer consumed by the popup iframe (ifm-7.6-6)'"
    what: "themeStylesheetUrl is declared in the window.wcpMassMigration type augmentation but is explicitly noted in a comment as 'no longer consumed' since ifm-7.6-6."
    why: "The field was part of the client-side document assembly approach removed in ifm-7.6-6; the PHP still injects it and tests still set it, but the TypeScript component never reads it — both the type declaration and the PHP injection are dead overhead."
    suggested_direction: "Remove themeStylesheetUrl from the window type declaration, the PHP wp_localize_script call, and the test fixture."
    tags: [fix]
    verifier_status:
    verifier_notes:

  - finding_id: admin-dead-code-11
    file: src/admin/global-sections-list/UsageListPopup.tsx
    line: 72
    category: dead-code
    severity: low
    confidence: high
    evidence:
      deterministic:
        - tool: lsp
          command: "findReferences src/admin/global-sections-list/UsageListPopup.tsx:72:18 (UsageListPopupProps)"
          result: "2 references across 1 file — declaration (72:18), function parameter destructuring (92:90); no external file references"
      cited_code: |
        export interface UsageListPopupProps {
          open: boolean
          onOpenChange: (open: boolean) => void
          endpoint: string
          title: string
          portalContainer?: HTMLElement
        }
      references:
        - "src/admin/global-sections-list/RowActions.tsx — imports { UsageListPopup } only, NOT UsageListPopupProps"
        - "src/admin/sections-list/SectionsListUsageButton.tsx — imports { UsageListPopup } only, NOT UsageListPopupProps"
        - "LSP: only 2 references, both in UsageListPopup.tsx"
    what: "UsageListPopupProps is exported but none of UsageListPopup's callers import the Props type by name."
    why: "JSX callers supply props structurally; the exported name creates no enforced external contract."
    suggested_direction: "Remove the export modifier; UsageListPopupProps is internal to UsageListPopup.tsx."
    tags: [fix]
    verifier_status:
    verifier_notes:

  - finding_id: admin-dead-code-12
    file: src/admin/sections-list/SectionsListUsageButton.tsx
    line: 28
    category: dead-code
    severity: low
    confidence: high
    evidence:
      deterministic:
        - tool: lsp
          command: "findReferences src/admin/sections-list/SectionsListUsageButton.tsx:28:18 (SectionsListUsageButtonProps)"
          result: "2 references across 1 file — declaration (28:18), function parameter destructuring (38:4); no external file references"
      cited_code: |
        export interface SectionsListUsageButtonProps {
          handle: string
          label: string
          portalContainer?: HTMLElement
        }
      references:
        - "src/admin/sections-list/main.tsx:23 — imports { SectionsListUsageButton } only, NOT SectionsListUsageButtonProps"
        - "LSP: only 2 references, both in SectionsListUsageButton.tsx"
    what: "SectionsListUsageButtonProps is exported but the entry point imports only the component function, not the Props type."
    why: "Module-only props interface; same pattern as admin-dead-code-3 through admin-dead-code-5."
    suggested_direction: "Remove the export modifier; SectionsListUsageButtonProps is internal to SectionsListUsageButton.tsx."
    tags: [fix]
    verifier_status:
    verifier_notes:
```

## Exclusions (Do NOT flag cases applied)

- `PendingChange` — 23 LSP references across 5 files (MassMigrationPage.tsx, MassMigrationPreviewDialog.tsx, MassMigrationPendingChangeList.tsx, and both test files). Actively imported by sibling components.
- `PreviewResponse` — 10 LSP references across 2 files. Imported by MassMigrationPage.test.tsx.
- `ApplyResponse` — 14 LSP references across 4 files. Imported by MassMigrationPendingChangeList.tsx and test files.
- `RankedSection` — 8 LSP references across 2 files (SectionUsageList.tsx + SectionUsageList.test.tsx). Actively used.
- `DeleteWithUsageDialogueProps` — 5 LSP references across 2 files; test file imports it directly.
- `ScopeHandleItem` and `ScopeKind` — no external import, but included as findings (admin-dead-code-7 and admin-dead-code-6) rather than exclusions.
- No `_`-prefixed parameters surfaced by tsc (exit 0, no output).
- No `// @ts-ignore` or `// eslint-disable-next-line @typescript-eslint/no-unused-vars` suppressions observed in the candidate set.
- Entry-point check: `window.wpComponentEditor` global surface not applicable here — these are React component prop interfaces, not PHP-bridge symbols.

## Relationship to Prior Audit (2026-06-11-1)

The prior audit's 7 verified findings map to this audit as follows:

| Prior ID | This audit | Status |
|---|---|---|
| admin-dead-code-1 (ApplyAllResponse) | admin-dead-code-1 | Re-confirmed by LSP |
| admin-dead-code-2 (PreviewFailure) | admin-dead-code-2 | Re-confirmed by LSP |
| admin-dead-code-3 (MassMigrationPageProps) | admin-dead-code-3 | Re-confirmed by LSP |
| admin-dead-code-4 (ScopeKind) | admin-dead-code-6 | Re-confirmed by LSP |
| admin-dead-code-5 (ScopeHandleItem) | admin-dead-code-7 | Re-confirmed by LSP |
| admin-dead-code-6 (editUrl dead prop) | admin-dead-code-9 (part) | Re-confirmed by rg |
| admin-dead-code-7 (themeStylesheetUrl) | admin-dead-code-10 | Re-confirmed by rg |
| (excluded by prior finder) ScopeHandleSelectProps | admin-dead-code-8 | NEW — LSP confirms dead |
| (excluded by prior verifier) UsageListPopupProps | admin-dead-code-11 | NEW — LSP confirms dead |
| (excluded by prior verifier) SectionsListUsageButtonProps | admin-dead-code-12 | NEW — LSP confirms dead |
| (new) MassMigrationPreviewDialogProps | admin-dead-code-4 | NEW — not in prior audit |
| (new) MassMigrationPendingChangeListProps | admin-dead-code-5 | NEW — not in prior audit |

The prior audit did not surface MassMigrationPreviewDialogProps or MassMigrationPendingChangeListProps (likely because ts-prune text reported them "used in module" and they were grouped with the confirmed dead set; the prior finder's file reads apparently stopped at the interface-count boundary). ScopeHandleSelectProps, UsageListPopupProps, and SectionsListUsageButtonProps were excluded by prior finder/verifier as "structural-usage" — re-examined here with LSP, which confirms they are dead from the TypeScript import graph.

## Out-of-scope observations

- None within this area. The admin area is self-contained; no cross-area patterns noted that would require vertical synthesis input from this category.

## Git Status Confirmation

Source code is read-only. Only this deliverable file and the process-reflection file are created. `git status` shows no modifications to any file under `src/`, `tests/`, or `site/`.

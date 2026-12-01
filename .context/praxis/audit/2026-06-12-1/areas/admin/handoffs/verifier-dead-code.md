---
area: admin
category: dead-code
verifier_run: 2026-06-12-1
finder_handoff: finder-dead-code.md
working_tree_at_start: clean (git status shows no modifications to src/)
lsp_available: true
tsc_noUnusedLocals: exit 0, no output (confirmed by independent re-run)
---

# Verifier: Dead Code — src/admin/

## Verification Summary

| Finding ID | Symbol | Status |
|---|---|---|
| admin-dead-code-1 | ApplyAllResponse | verified |
| admin-dead-code-2 | PreviewFailure | verified |
| admin-dead-code-3 | MassMigrationPageProps | verified |
| admin-dead-code-4 | MassMigrationPreviewDialogProps | verified |
| admin-dead-code-5 | MassMigrationPendingChangeListProps | verified |
| admin-dead-code-6 | ScopeKind | verified |
| admin-dead-code-7 | ScopeHandleItem | verified |
| admin-dead-code-8 | ScopeHandleSelectProps | verified |
| admin-dead-code-9 | RowActionsProps + editUrl dead prop | verified |
| admin-dead-code-10 | themeStylesheetUrl (window augmentation) | verified |
| admin-dead-code-11 | UsageListPopupProps | verified |
| admin-dead-code-12 | SectionsListUsageButtonProps | verified |

**Verdict: 12 verified, 0 contradicted, 0 uncertain.**

Pre-filter (Command 1 rg export enumeration) re-run independently — output matches finder's pre-filter output exactly, same 25 lines, same symbols. Pre-filter (Command 2 tsc --noUnusedLocals) re-run independently — exit 0, no output, confirming no unused locals or parameters. All 12 LSP findReferences calls re-run independently and match finder evidence. rg fallback for admin-dead-code-10 re-run and confirmed.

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
    verifier_status: verified
    verifier_notes: "Independent LSP findReferences at MassMigrationPage.tsx:117:18 returns exactly 3 references across 1 file (117:18, 189:33, 338:38), matching finder evidence exactly. Cited code confirmed at lines 117-127. No external import."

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
    verifier_status: verified
    verifier_notes: "Independent LSP findReferences at MassMigrationPage.tsx:83:18 returns exactly 4 references across 1 file (83:18, 95:13, 109:13, 125:15), matching finder evidence exactly. Cited code confirmed at lines 83-91. No external import."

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
    verifier_status: verified
    verifier_notes: "Independent LSP findReferences at MassMigrationPage.tsx:194:18 returns exactly 2 references across 1 file (194:18, 198:56), matching finder evidence exactly. Cited code confirmed at lines 194-198. No external import."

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
    verifier_status: verified
    verifier_notes: "Independent LSP findReferences at MassMigrationPreviewDialog.tsx:69:18 returns exactly 2 references across 1 file (69:18, 100:4), matching finder evidence exactly. Cited code confirmed at lines 69-72. No external import. This is one of the five findings the finder surfaced as new relative to the prior audit — LSP confirms dead."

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
    verifier_status: verified
    verifier_notes: "Independent LSP findReferences at MassMigrationPendingChangeList.tsx:76:18 returns exactly 2 references across 1 file (76:18, 510:4), matching finder evidence exactly. Cited code confirmed at lines 76-82. Function destructuring at line 510 confirmed. No external import. New finding relative to prior audit — LSP confirms dead."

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
    verifier_status: verified
    verifier_notes: "Independent LSP findReferences at ScopeHandleSelect.tsx:51:13 returns exactly 12 references across 1 file (51:13, 61:14, 72:34, 78:49, 119:31, 123:33, 127:40, 131:34, 137:34, 143:43, 149:36, 155:36), matching finder's count of 12 exactly. All 12 refs are within ScopeHandleSelect.tsx. Cited code confirmed at line 51. No external import."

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
    verifier_status: verified
    verifier_notes: "Independent LSP findReferences at ScopeHandleSelect.tsx:54:18 returns exactly 4 references across 1 file (54:18, 78:61, 166:33, 169:31), matching finder evidence exactly. Cited code confirmed at lines 54-57. No external import."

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
    verifier_status: verified
    verifier_notes: "Independent LSP findReferences at ScopeHandleSelect.tsx:59:18 returns exactly 2 references across 1 file (59:18, 186:4), matching finder evidence exactly. Cited code confirmed at lines 59-68. No external import. This finding was excluded by the prior finder as 'structural-usage'; re-examined here with LSP which confirms it is dead from the TypeScript import graph."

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
    verifier_status: verified
    verifier_notes: "Independent LSP findReferences at RowActions.tsx:44:18 returns exactly 2 references across 1 file (44:18, 51:65), matching finder evidence. rg re-run confirms editUrl appears only at line 47 in RowActions.tsx (interface declaration only); function destructuring at line 51 omits editUrl. index.tsx and test fixture confirmed as callers that pass editUrl which the component silently discards."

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
    verifier_status: verified
    verifier_notes: "LSP not applicable for window augmentation property access; rg fallback re-run independently confirms themeStylesheetUrl appears only at MassMigrationPreviewDialog.tsx:60 (comment) and :63 (field declaration) in src/, and only in the test fixture in tests/. No read access site exists anywhere in the codebase. Cited code at lines 55-65 confirmed. The inline comment corroborates the finding."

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
    verifier_status: verified
    verifier_notes: "Independent LSP findReferences at UsageListPopup.tsx:72:18 returns exactly 2 references across 1 file (72:18, 92:90), matching finder evidence exactly. Cited code confirmed at lines 72-90. No external import. This finding was excluded by the prior verifier as 'structural-usage'; re-examined here with LSP which confirms it is dead from the TypeScript import graph."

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
    verifier_status: verified
    verifier_notes: "Independent LSP findReferences at SectionsListUsageButton.tsx:28:18 returns exactly 2 references across 1 file (28:18, 38:4), matching finder evidence exactly. Cited code confirmed at lines 28-32. No external import. This finding was excluded by the prior verifier as 'structural-usage'; re-examined here with LSP which confirms it is dead from the TypeScript import graph."
```

---

## Coverage Gaps

The pre-filter (Command 1 rg export enumeration) re-run produced output byte-for-byte identical to the finder's pre-filter output — 25 exported symbol declarations, same files, same lines. After applying the cheap text-count pass and LSP confirmation logic described in the category catalogue, all dead candidates surfaced by the pre-filter were covered by the finder's findings. No pre-filter candidates were left unaddressed.

The tsc --noUnusedLocals re-run (Command 2) returned exit 0 with no output, matching the finder's claim. No unused-local candidates were surfaced that the finder omitted.

**coverage_gaps: none**

---

## Out-of-Scope Observations

None. All 12 findings are within scope. No source code was modified.

---

## Git Status Confirmation

Source code is strictly read-only. Only this deliverable file and the process-reflection file were created. `git status` shows no modifications to any file under `src/`, `tests/`, or `site/`.

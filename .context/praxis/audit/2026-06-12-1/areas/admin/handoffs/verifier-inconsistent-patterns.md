# Verifier: inconsistent-patterns — area: admin

**Audit run:** 2026-06-12-1
**Area path:** src/admin/
**Category:** inconsistent-patterns
**Finder handoff:** finder-inconsistent-patterns.md
**Agent:** verifier (Phase 4)
**Date:** 2026-06-12

---

## Verification summary

| Finding ID | Status | Confidence (final) |
|---|---|---|
| admin-inconsistent-patterns-1 | verified | high |

- Verified: 1
- Contradicted: 0 (dropped)
- Uncertain: 0

---

## Findings

```yaml
findings:
  - finding_id: admin-inconsistent-patterns-1
    file: src/admin/global-sections-list/RowActions.tsx
    line: "27-33"
    category: inconsistent-patterns
    severity: low
    confidence: high
    evidence:
      deterministic:
        - tool: rg
          command: "rg -n -A 6 'declare const wp' src/admin/"
          result: |
            SectionUsageList.tsx:28:  apiFetch: <T>(opts: { path: string }) => Promise<T>
            UsageListPopup.tsx:33:    apiFetch: <T>(opts: { path: string }) => Promise<T>
            ScopeHandleSelect.tsx:46:  apiFetch: <T>(opts: { path: string; method?: string }) => Promise<T>
            MassMigrationPendingChangeList.tsx:47-53:  apiFetch (path, method?: string, data?: Record<string,unknown>)
            MassMigrationPage.tsx:44-50:  apiFetch (path, method?: string, data?: Record<string,unknown>)
            RowActions.tsx:27-34:  apiFetch (path, method?: 'GET'|'POST'|'PATCH'|'DELETE', data?: unknown, parse?: boolean)
        - tool: lsp
          command: "workspaceSymbol 'wp' — confirmed 6 distinct wp (Constant) declarations within src/admin/"
          result: |
            RowActions.tsx:27 (Constant), UsageListPopup.tsx:32 (Constant),
            ScopeHandleSelect.tsx:45 (Constant), MassMigrationPendingChangeList.tsx:47 (Constant),
            MassMigrationPage.tsx:44 (Constant), SectionUsageList.tsx:28 (Constant).
            findReferences for each symbol returned references only within its own file (1 file per symbol,
            confirming full file-locality across all 6 declarations).
      cited_code: |
        // RowActions.tsx:27-34 (most precise shape; closing } at line 34)
        declare const wp: {
          apiFetch: <T>(opts: {
            path: string
            method?: 'GET' | 'POST' | 'PATCH' | 'DELETE'
            data?: unknown
            parse?: boolean
          }) => Promise<T>
        }

        // ScopeHandleSelect.tsx:45-47 (least precise shape — no data, method is string not union)
        declare const wp: {
          apiFetch: <T>(opts: { path: string; method?: string }) => Promise<T>
        }
      references:
        - src/admin/global-sections-list/RowActions.tsx:27-34
        - src/admin/global-sections-list/UsageListPopup.tsx:32-34
        - src/admin/mass-migration/ScopeHandleSelect.tsx:45-47
        - src/admin/mass-migration/MassMigrationPendingChangeList.tsx:47-53
        - src/admin/mass-migration/MassMigrationPage.tsx:44-50
        - src/admin/section-usage-list/SectionUsageList.tsx:28-30
    what: "Six files each declare a local `wp.apiFetch` type shape, but the shapes diverge: `method` is typed as `string` in three files and as a literal union in one; `data` is `Record<string, unknown>` in two and `unknown` in one; `parse` is absent from five."
    why: "Future contributors cannot infer the canonical declaration shape from the codebase — each new file risks introducing a fourth variant, and the narrow `Record<string, unknown>` typing for `data` incorrectly rejects valid payloads (e.g. arrays or scalars)."
    suggested_direction: "Consolidate into a single shared type declaration (e.g. a types/wordpress.d.ts ambient declaration) using the widest correct shape, so all admin files reference one source of truth."
    tags: [fix]
    verifier_status: verified
    verifier_notes: "All six declare-const-wp sites confirmed at cited locations with code matching the finder's snippets. LSP workspaceSymbol returned exactly 6 wp (Constant) symbols within src/admin/ at the expected line numbers; findReferences on each returned references exclusively within its own file (full file-locality confirmed). Pre-filter rg output matches the finder's deterministic evidence table. Minor: the finder's line range '27-33' for RowActions.tsx should be '27-34' (closing brace is on line 34), but this does not affect the substance of the finding."
```

---

## Coverage gaps

The deterministic pre-filter (`rg -n -A 6 'declare const wp' src/admin/`) reproduces exactly the 6 sites the finder flagged — no in-area candidates were missed.

The verifier's LSP `workspaceSymbol 'wp'` sweep (broader than the pre-filter) surfaced two out-of-area `declare const wp` sites that the finder correctly excluded from in-area findings:

- `src/components/fields/GlobalSectionField.tsx:30` — already noted by the finder as an out-of-scope cross-area observation.
- `src/integrations/yoast/index.ts:47` — uses `method?: 'GET'|'POST'|'PATCH'|'DELETE'` and `data?: unknown` (same as the RowActions.tsx "most precise" shape). Not noted by the finder. This is outside the `src/admin/` area boundary and is not an in-area finding, but a consolidation fix should include it alongside GlobalSectionField.tsx.

No pre-filter candidates within `src/admin/` were missed by the finder.

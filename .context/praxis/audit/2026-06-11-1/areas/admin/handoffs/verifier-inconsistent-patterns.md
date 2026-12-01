# Verifier Handoff: inconsistent-patterns — admin

audit: 2026-06-11-1
area: admin
area_path: src/admin/
category: inconsistent-patterns
verifier_agent: claude-sonnet-4-6
date: 2026-06-11
finder_file: finder-inconsistent-patterns.md
findings_in: 1
findings_verified: 1
findings_uncertain: 0
findings_contradicted: 0

---

## Verification Method

Re-ran the finder's deterministic pre-filter command (`rg -n 'declare const wp' src/admin/ -g '*.tsx'`) and confirmed the output is byte-identical to the finder's `evidence.deterministic.result`. Read ±10 lines of context around each cited line range in all six source files to confirm the cited code matches the live files.

Also re-ran the broader category pre-filter commands scoped to `src/admin/`:
- `rg -n 'try \{' src/admin/` — 8 hits across 3 files, matching finder's pre-filter output exactly.
- `rg -n -F '.then(' src/admin/` — 8 hits across 5 files, matching finder's pre-filter output exactly.
- `rg -n '^export (function|const) (get|fetch|load)[A-Z]' src/admin/` — zero results, confirming finder's "(no output)" result.

---

## Findings

```yaml
findings:
  - finding_id: "admin-inconsistent-patterns-1"
    file: src/admin/global-sections-list/RowActions.tsx
    line: "27-34"
    category: "inconsistent-patterns"
    severity: low
    confidence: high
    evidence:
      deterministic:
        - tool: rg
          command: "rg -n 'declare const wp' src/admin/ -g '*.tsx'"
          result: |
            src/admin/section-usage-list/SectionUsageList.tsx:28:declare const wp: {
            src/admin/mass-migration/ScopeHandleSelect.tsx:45:declare const wp: {
            src/admin/mass-migration/MassMigrationPage.tsx:44:declare const wp: {
            src/admin/global-sections-list/RowActions.tsx:27:declare const wp: {
            src/admin/global-sections-list/UsageListPopup.tsx:32:declare const wp: {
            src/admin/mass-migration/MassMigrationPendingChangeList.tsx:47:declare const wp: {
      cited_code: |
        # RowActions.tsx lines 27-34 (widest shape):
        declare const wp: {
          apiFetch: <T>(opts: {
            path: string
            method?: 'GET' | 'POST' | 'PATCH' | 'DELETE'
            data?: unknown
            parse?: boolean
          }) => Promise<T>
        }

        # UsageListPopup.tsx lines 32-34 (narrowest shape):
        declare const wp: {
          apiFetch: <T>(opts: { path: string }) => Promise<T>
        }

        # MassMigrationPage.tsx lines 44-49 (medium shape, omits parse):
        declare const wp: {
          apiFetch: <T>(opts: {
            path: string
            method?: string
            data?: Record<string, unknown>
          }) => Promise<T>
        }
      references:
        - "src/admin/section-usage-list/SectionUsageList.tsx:28-30"
        - "src/admin/global-sections-list/UsageListPopup.tsx:32-34"
        - "src/admin/mass-migration/ScopeHandleSelect.tsx:45-47"
        - "src/admin/mass-migration/MassMigrationPage.tsx:44-49"
        - "src/admin/mass-migration/MassMigrationPendingChangeList.tsx:47-52"
    what: "The `declare const wp` type declaration for `wp.apiFetch` is duplicated with diverging shapes across six admin island files."
    why: "A contributor adding a call that requires `parse?: boolean` to a file whose local declaration omits that field will encounter a type error with no obvious shared source to extend, and cannot infer the canonical shape from any single file."
    suggested_direction: "Extract a shared type declaration for the `wp.apiFetch` global into a single ambient declaration file (e.g., src/admin/wp-globals.d.ts) using the widest correct shape, and remove all per-file inline declarations."
    tags: [fix]
    verifier_status: verified
    verifier_notes: "Pre-filter re-run produced the identical six-file set. All six cited code snippets match the live source exactly at the cited line numbers: RowActions.tsx:27-34 has the four-field shape with parse?:boolean; UsageListPopup.tsx:32-34 and SectionUsageList.tsx:28-30 have the one-field path-only shape; ScopeHandleSelect.tsx:45-47 has the two-field shape; MassMigrationPage.tsx:44-49 and MassMigrationPendingChangeList.tsx:47-52 share a three-field shape (path, method?:string, data?:Record). Divergence is real and confirmed."
```

---

## Coverage Gaps

- `src/admin/mass-migration/MassMigrationPage.test.tsx:55` — the pre-filter matched this file but it contains only a comment referencing the pattern (not a live `declare const wp` declaration). Test files are explicitly excluded from inconsistent-patterns scope per the category's "Do NOT flag" rules; this is not a gap.
- No other pre-filter candidates were found that the finder did not address. The finder's judgment pass correctly dismissed the async-flow (.then() vs await) and error-handling (try/catch) groups as contextually consistent, and the naming-convention group produced zero candidates. All exclusions are well-reasoned and corroborated by the re-run pre-filter output.

# Finder Handoff: inconsistent-patterns — admin

audit: 2026-06-11-1
area: admin
area_path: src/admin/
category: inconsistent-patterns
finder_agent: claude-sonnet-4-6
date: 2026-06-11

---

## Pre-filter Output

### Error-handling sites (try/catch)
```
src/admin/mass-migration/MassMigrationPage.tsx:337:    try {
src/admin/global-sections-list/RowActions.tsx:63:    try {
src/admin/global-sections-list/RowActions.tsx:104:    try {
src/admin/mass-migration/MassMigrationPendingChangeList.tsx:91:  try {
src/admin/mass-migration/MassMigrationPendingChangeList.tsx:146:    try {
src/admin/mass-migration/MassMigrationPendingChangeList.tsx:180:    try {
src/admin/mass-migration/MassMigrationPendingChangeList.tsx:228:      try {
src/admin/mass-migration/MassMigrationPendingChangeList.tsx:256:    try {
```

### Async-flow sites (.then())
```
src/admin/section-usage-list/SectionUsageList.tsx:88:      .then((data) => {
src/admin/global-sections-list/UsageListPopup.tsx:106:      .then((data) => {
src/admin/mass-migration/ScopeHandleSelect.tsx:198:      .then((data) => {
src/admin/mass-migration/MassMigrationPage.tsx:227:      .then((resp: SectionsRankedBadgeResponse) => {
src/admin/mass-migration/MassMigrationPage.tsx:264:      .then((resp: PreviewResponse) => {
src/admin/mass-migration/MassMigrationPage.tsx:297:      .then((resp: PreviewResponse) => {
src/admin/mass-migration/MassMigrationPreviewDialog.tsx:168:      .then(async (res) => {
```

### Async-flow sites (await) — non-test files only
```
src/admin/global-sections-list/RowActions.tsx:64:      response = await wp.apiFetch<Response>({
src/admin/global-sections-list/RowActions.tsx:87:      const body = await response.json()
src/admin/global-sections-list/RowActions.tsx:94:    const body = await response.json().catch(...)
src/admin/global-sections-list/RowActions.tsx:105:      response = await wp.apiFetch<Response>({
src/admin/global-sections-list/RowActions.tsx:127:    const body = await response.json().catch(...)
src/admin/mass-migration/MassMigrationPendingChangeList.tsx:147:      const resp = await wp.apiFetch<ApplyResponse>({
src/admin/mass-migration/MassMigrationPendingChangeList.tsx:181:      const resp = await wp.apiFetch<ApplyResponse>({
src/admin/mass-migration/MassMigrationPendingChangeList.tsx:257:      const resp = await wp.apiFetch<ApplyResponse>({
src/admin/mass-migration/MassMigrationPage.tsx:338:      const resp = await wp.apiFetch<ApplyAllResponse>({
```

### Naming-convention sites (get/fetch/load prefix)
```
(no output — zero exported retrieval functions with get/fetch/load prefix in src/admin/)
```

---

## Judgment Pass

### Group: useEffect-based wp.apiFetch calls (cancelled-flag pattern)

All `.then()/.catch()` chains in src/admin/ appear inside `useEffect` bodies that use a `cancelled` boolean flag to guard stale responses. Mixing `.then()` with `cancelled` is the established React pattern for cancellable effects (cannot `await` across the flag check synchronously). Files using this pattern:

- `SectionUsageList.tsx:83-103` — `wp.apiFetch(...).then(...).catch(...)`, `cancelled` flag
- `UsageListPopup.tsx:95-121` — `wp.apiFetch(...).then(...).catch(...)`, `cancelled` flag
- `ScopeHandleSelect.tsx:192-210` — `wp.apiFetch(...).then(...).catch(...)`, `cancelled` flag
- `MassMigrationPage.tsx:223-248` — badge fetch, `wp.apiFetch(...).then(...).catch(...)`, `cancelled` flag
- `MassMigrationPage.tsx:250-279` — preview fetch, `wp.apiFetch(...).then(...).catch(...)`, `cancelled` flag
- `MassMigrationPage.tsx:287-308` — background refresh, `wp.apiFetch(...).then(...).catch(...)`, `cancelled` flag

**Verdict**: consistent within this context. Not a finding. The `.then()` vs `await` split between useEffect bodies and event handlers is structurally intentional, not arbitrary drift.

### Group: event-handler wp.apiFetch calls (async function + try/catch)

All event-handler async functions that call `wp.apiFetch` use `await` + try/catch:

- `RowActions.tsx:57-97` — `handleDelete` uses `await wp.apiFetch(...)` + try/catch
- `RowActions.tsx:99-130` — `handleConfirm` uses `await wp.apiFetch(...)` + try/catch
- `MassMigrationPendingChangeList.tsx:144-175` — `handleAccept` uses `await wp.apiFetch(...)` + try/catch
- `MassMigrationPendingChangeList.tsx:178-203` — `handleDeleteValue` uses `await wp.apiFetch(...)` + try/catch
- `MassMigrationPendingChangeList.tsx:220-279` — `handleSubmitEdit` uses `await wp.apiFetch(...)` + try/catch
- `MassMigrationPage.tsx:333-350` — `handleApplyAll` uses `await wp.apiFetch(...)` + try/catch

**Verdict**: consistent within this context. Not a finding.

### Group: `declare const wp` type declaration shapes

Every admin file that calls `wp.apiFetch` re-declares the global locally. The declared type shape varies significantly across files performing equivalent WP REST API operations:

| File | Shape fields |
|---|---|
| `UsageListPopup.tsx:32-34` | `{ path: string }` only |
| `SectionUsageList.tsx:28-30` | `{ path: string }` only |
| `ScopeHandleSelect.tsx:45-47` | `{ path: string; method?: string }` |
| `MassMigrationPage.tsx:44-49` | `{ path: string; method?: string; data?: Record<string, unknown> }` |
| `MassMigrationPendingChangeList.tsx:47-52` | `{ path: string; method?: string; data?: Record<string, unknown> }` |
| `RowActions.tsx:27-34` | `{ path: string; method?: 'GET' \| 'POST' \| 'PATCH' \| 'DELETE'; data?: unknown; parse?: boolean }` |

All six files call the same `wp.apiFetch` runtime global for the same category of operation (WP REST API request from a React admin island). The declared type is narrower in some files (`UsageListPopup`, `SectionUsageList` omit `method` and `data` even though they don't need them), wider in others (`RowActions` adds `parse?: boolean` and a literal method union not shared by the others). A contributor adding a new call requiring `parse: false` to `SectionUsageList.tsx` would find no `parse` field in the local declaration and need to discover this pattern by reading `RowActions.tsx`.

**Verdict**: real finding. Equivalent context (wp.apiFetch REST calls in admin islands), divergent type declarations, no shared definition.

### Group: raw `fetch()` vs `wp.apiFetch` for HTTP calls

`MassMigrationPreviewDialog.tsx:156-194` uses `fetch()` (raw browser fetch) rather than `wp.apiFetch`. This is NOT a finding: the file comment at line 6-7 explicitly documents the rationale — the popup endpoint lives at `/wce-preview/` (a custom WP rewrite rule), not under `/wp-json/`, so `wp.apiFetch` cannot route it. This is structurally different from the REST-API calls in the other files.

**Verdict**: excluded per "Do NOT flag genuinely different concerns with superficially similar structure."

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
    verifier_status:
    verifier_notes:
```

---

## Out-of-scope Observations

- **Cross-area divergence (admin vs. src/hooks/)**: Admin islands use `declare const wp` + rely on WP core's built-in nonce injection (no middleware registration). The main editor's hooks (`src/hooks/useMenuList.ts`, `usePostSearch.ts`, etc.) import `apiFetch` from `@wordpress/api-fetch` and call it after `bootstrapApiFetch()` registers nonce, root-URL, and reactive-403 middleware. This is a real structural divergence (admin islands have no reactive 403 recovery or Heartbeat-driven nonce refresh), but it crosses the `src/admin/` area boundary and belongs in vertical synthesis, not in this finding. The recon plan's "signal of interest" note confirms this was expected to emerge here.
- **Naming-convention pre-filter**: zero results for `^export (function|const) (get|fetch|load)[A-Z]` in `src/admin/`. No naming-convention candidates to judge.

# Finder: inconsistent-patterns — area: admin

**Audit run:** 2026-06-12-1
**Area path:** src/admin/
**Category:** inconsistent-patterns
**Working-tree-at-start:** clean (zero src/ changes since 2026-06-11-1; baseline signals byte-identical)
**Agent:** finder (Phase 3)

---

## Pre-filter output

### Error-handling sites (`rg -n 'try \{' src/admin/`)

```
src/admin/global-sections-list/RowActions.tsx:63:    try {
src/admin/global-sections-list/RowActions.tsx:104:    try {
src/admin/mass-migration/MassMigrationPendingChangeList.tsx:91:  try {      ← JSON.parse guard (not a network call)
src/admin/mass-migration/MassMigrationPendingChangeList.tsx:146:    try {
src/admin/mass-migration/MassMigrationPendingChangeList.tsx:180:    try {
src/admin/mass-migration/MassMigrationPendingChangeList.tsx:228:      try {  ← JSON.parse guard (not a network call)
src/admin/mass-migration/MassMigrationPendingChangeList.tsx:256:    try {
src/admin/mass-migration/MassMigrationPage.tsx:337:    try {
```

### Async-flow sites — `.then()` (`rg -n '\.then\(' src/admin/`)

```
src/admin/section-usage-list/SectionUsageList.tsx:88:      .then((data) => {
src/admin/global-sections-list/UsageListPopup.tsx:106:      .then((data) => {
src/admin/mass-migration/ScopeHandleSelect.tsx:198:      .then((data) => {
src/admin/mass-migration/MassMigrationPage.tsx:227:      .then((resp: SectionsRankedBadgeResponse) => {
src/admin/mass-migration/MassMigrationPage.tsx:264:      .then((resp: PreviewResponse) => {
src/admin/mass-migration/MassMigrationPage.tsx:297:      .then((resp: PreviewResponse) => {
src/admin/mass-migration/MassMigrationPreviewDialog.tsx:168:      .then(async (res) => {
```

### Async-flow sites — `await` (source files only, excerpt)

```
src/admin/mass-migration/MassMigrationPage.tsx:338:      const resp = await wp.apiFetch<ApplyAllResponse>({
src/admin/mass-migration/MassMigrationPreviewDialog.tsx:182:        const html = await res.text()
src/admin/global-sections-list/RowActions.tsx:64:      response = await wp.apiFetch<Response>({
src/admin/global-sections-list/RowActions.tsx:87:      const body = await response.json() as ...
src/admin/global-sections-list/RowActions.tsx:105:      response = await wp.apiFetch<Response>({
src/admin/mass-migration/MassMigrationPendingChangeList.tsx:147:      const resp = await wp.apiFetch<ApplyResponse>({
src/admin/mass-migration/MassMigrationPendingChangeList.tsx:181:      const resp = await wp.apiFetch<ApplyResponse>({
src/admin/mass-migration/MassMigrationPendingChangeList.tsx:257:      const resp = await wp.apiFetch<ApplyResponse>({
```

### Naming-convention sites (`rg -n '^export (function|const) (get|fetch|load)[A-Z]' src/admin/`)

```
(empty — no retrieval-function exports matching this pattern in src/admin/)
```

---

## Candidate grouping and judgment

### Group 1: wp.apiFetch declaration shape

Six source files in `src/admin/` each carry a local `declare const wp` block. The declared shape of `apiFetch`'s options differs across files:

| File | `apiFetch` opts declaration |
|------|---------------------------|
| `section-usage-list/SectionUsageList.tsx:29` | `{ path: string }` |
| `global-sections-list/UsageListPopup.tsx:33` | `{ path: string }` |
| `mass-migration/ScopeHandleSelect.tsx:46` | `{ path: string; method?: string }` |
| `mass-migration/MassMigrationPendingChangeList.tsx:48` | `{ path: string; method?: string; data?: Record<string, unknown> }` |
| `mass-migration/MassMigrationPage.tsx:45` | `{ path: string; method?: string; data?: Record<string, unknown> }` |
| `global-sections-list/RowActions.tsx:28` | `{ path: string; method?: 'GET'\|'POST'\|'PATCH'\|'DELETE'; data?: unknown; parse?: boolean }` |

All six call the same runtime function (`wp.apiFetch`) on the same WordPress REST API. The differences are not equivalent-context-divergence in the interesting category sense; the shape divergences are driven by which capabilities each file actually uses (GET-only vs POST+data vs parse:false). However, the **type precision** diverges non-trivially:

- `method?: string` (ScopeHandleSelect, MassMigrationPendingChangeList, MassMigrationPage) vs `method?: 'GET'|'POST'|'PATCH'|'DELETE'` (RowActions, GlobalSectionField) — the latter is more precise and catches typos at type-check time.
- `data?: Record<string, unknown>` (MassMigrationPendingChangeList, MassMigrationPage) vs `data?: unknown` (RowActions, GlobalSectionField) — RowActions' wider type allows passing anything; the other two narrow it unnecessarily (e.g. passing a string array as `data` would fail at type-check with the narrower type).

This group produces Finding 1.

### Group 2: useEffect-resident REST API fetch — `.then()/.catch()` vs `async/await`

Three equivalent-context groups within `src/admin/` perform a `wp.apiFetch` call inside a `useEffect` hook:

**Subgroup 2a — GET-only fetches inside useEffect (read-only data fetch, cancel guard, reducer dispatch):**
- `SectionUsageList.tsx:87–98` — `.then()/.catch()` chain
- `UsageListPopup.tsx:103–116` — `.then()/.catch()` chain
- `ScopeHandleSelect.tsx:197–205` — `.then()/.catch()` chain
- `MassMigrationPage.tsx:226–243` — `.then()/.catch()` chain
- `MassMigrationPage.tsx:263–274` — `.then()/.catch()` chain
- `MassMigrationPage.tsx:296–303` — `.then()/.catch()` chain

All six useEffect fetch sites use `.then()/.catch()`. This subgroup is consistent — no finding.

**Subgroup 2b — Mutating REST API calls in React event handlers (POST/DELETE actions, try/catch, state update):**
- `MassMigrationPendingChangeList.tsx:144–175` `handleAccept` — `async/await` + `try/catch`
- `MassMigrationPendingChangeList.tsx:178–203` `handleDeleteValue` — `async/await` + `try/catch`
- `MassMigrationPendingChangeList.tsx:220–278` `handleSubmitEdit` — `async/await` + `try/catch`
- `MassMigrationPage.tsx:333–349` `handleApplyAll` — `async/await` + `try/catch`
- `RowActions.tsx:57–97` `handleDelete` — `async/await` + `try/catch`
- `RowActions.tsx:99–130` `handleConfirm` — `async/await` + `try/catch`

All six action-handler sites use `async/await` + `try/catch`. This subgroup is consistent — no finding.

No inter-file inconsistency exists between equivalent operation types for async flow. The `.then()/.catch()` vs `async/await` split is not an inconsistency across equivalent contexts — it tracks the `useEffect`-vs-event-handler boundary, which is a documented React pattern (the comment at `MassMigrationPreviewDialog.tsx:132` explicitly notes the `.then()/.catch()` choice satisfies `react-hooks/set-state-in-effect`).

This group does NOT produce a finding. The pattern split is by design and the files commenting on it confirm awareness.

### Group 3: `declare const wp` — duplicated declaration vs centralised module

Six files each carry a local `declare const wp` block. The out-of-area file `src/components/fields/GlobalSectionField.tsx` (line 30) carries a seventh with `method?: 'GET'|'POST'|'PATCH'|'DELETE'` — this confirms the pattern is project-wide. The mass-migration island's `MassMigrationPendingChangeList.tsx` comment at line 26–30 explicitly documents the duplication as a decision: "Declared here to avoid a cross-file import. Declaration duplicated from MassMigrationPage.tsx (same shape). No shared declaration file created — there are exactly two consumers, and extraction is not warranted by the premature-abstraction lesson (< 3 concrete usages)."

With six in-area duplicates (five in mass-migration + RowActions + UsageListPopup + SectionUsageList), the < 3 threshold no longer applies. But the divergence of shape is the actual finding, not the duplication itself. See Finding 1 above.

### Group 4: `MassMigrationPreviewDialog.tsx` — raw `fetch()` vs `wp.apiFetch`

`MassMigrationPreviewDialog.tsx` uses native `fetch()` (line 156) where all other admin files use `wp.apiFetch`. This is documented explicitly in the file header (lines 6–7): the popup endpoint is not under `/wp-json/` (it uses a custom WP rewrite rule `/wce-preview/`), so `wp.apiFetch` cannot route it. The structural difference is genuine — the concern is not equivalent. This is excluded from findings per `## Do NOT flag` ("Don't flag genuinely different concerns with superficially similar structure").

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
          command: "rg -n -A 5 'declare const wp' src/admin/ (non-test files)"
          result: |
            SectionUsageList.tsx:29: apiFetch: <T>(opts: { path: string }) => Promise<T>
            UsageListPopup.tsx:33: apiFetch: <T>(opts: { path: string }) => Promise<T>
            ScopeHandleSelect.tsx:46: apiFetch: <T>(opts: { path: string; method?: string }) => Promise<T>
            MassMigrationPendingChangeList.tsx:48-52: apiFetch: <T>(opts: { path, method?: string, data?: Record<string,unknown> })
            MassMigrationPage.tsx:45-49: apiFetch: <T>(opts: { path, method?: string, data?: Record<string,unknown> })
            RowActions.tsx:28-33: apiFetch: <T>(opts: { path, method?: 'GET'|'POST'|'PATCH'|'DELETE', data?: unknown, parse?: boolean })
        - tool: lsp
          command: "workspaceSymbol 'wp' — confirmed 6 separate declare-const-wp sites within src/admin/"
          result: "6 distinct wp (Constant) declarations, one per file; each declaration is file-local (findReferences for each returns references only within its own file)"
      cited_code: |
        // RowActions.tsx:27-33 (most precise shape)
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
        - src/admin/global-sections-list/RowActions.tsx:27-33
        - src/admin/global-sections-list/UsageListPopup.tsx:32-34
        - src/admin/mass-migration/ScopeHandleSelect.tsx:45-47
        - src/admin/mass-migration/MassMigrationPendingChangeList.tsx:47-53
        - src/admin/mass-migration/MassMigrationPage.tsx:44-50
        - src/admin/section-usage-list/SectionUsageList.tsx:28-30
    what: "Six files each declare a local `wp.apiFetch` type shape, but the shapes diverge: `method` is typed as `string` in three files and as a literal union in one; `data` is `Record<string, unknown>` in two and `unknown` in one; `parse` is absent from five."
    why: "Future contributors cannot infer the canonical declaration shape from the codebase — each new file risks introducing a fourth variant, and the narrow `Record<string, unknown>` typing for `data` incorrectly rejects valid payloads (e.g. arrays or scalars)."
    suggested_direction: "Consolidate into a single shared type declaration (e.g. a types/wordpress.d.ts ambient declaration) using the widest correct shape, so all admin files reference one source of truth."
    tags: [fix]
    verifier_status:
    verifier_notes:
```

---

## Out-of-scope observations

1. **Cross-area observation — GlobalSectionField.tsx carries an eighth `declare const wp` variant.** `src/components/fields/GlobalSectionField.tsx:30-36` uses `method?: 'GET'|'POST'|'PATCH'|'DELETE'` and `data?: unknown`, the most precise shape in the codebase. This is outside the `src/admin/` area boundary and is not a finding for this dispatch, but a consolidation fix should include it.

2. **MassMigrationPendingChangeList.tsx comment is now stale.** Line 26–30 reads "No shared declaration file created — there are exactly two consumers, and extraction is not warranted by the premature-abstraction lesson (< 3 concrete usages)." With six in-area consumers, the documented threshold no longer holds. This is a comment-accuracy issue, not an inconsistent-patterns finding per se; it belongs to the `comments` category.

---

## Git status confirmation

No source files were modified during this audit dispatch. Deliverable is the only new file created:
`.context/praxis/audit/2026-06-12-1/areas/admin/handoffs/finder-inconsistent-patterns.md`

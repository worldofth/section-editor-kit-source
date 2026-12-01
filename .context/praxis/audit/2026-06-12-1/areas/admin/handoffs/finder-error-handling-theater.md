# Finder Handoff — Error-Handling Theater
## Area: admin | Category: error-handling-theater | Audit: 2026-06-12-1

**Audit date:** 2026-06-12  
**Author:** finder agent (audit-finder template)  
**Working tree at start:** clean — git status shows no uncommitted changes (confirmed by recon plan noting zero src/ changes since e110c6d0)  
**Area path:** `src/admin/`  
**Baseline:** clean type-check, clean lint (baseline/type-check.txt, baseline/lint.txt — no errors)

---

## Pre-filter

The catalogue entry for `error-handling-theater` declares `## Deterministic pre-filter: none`, with the rationale that grep patterns for swallowed errors produce too much noise to be useful as a mechanical filter. All source files within `src/admin/` were read directly. The full candidate set is the 11 TypeScript/TSX source files in the area:

- `src/admin/global-sections-list/DeleteWithUsageDialogue.tsx`
- `src/admin/global-sections-list/index.tsx`
- `src/admin/global-sections-list/RowActions.tsx`
- `src/admin/global-sections-list/UsageListPopup.tsx`
- `src/admin/mass-migration/main.tsx`
- `src/admin/mass-migration/MassMigrationPage.tsx`
- `src/admin/mass-migration/MassMigrationPendingChangeList.tsx`
- `src/admin/mass-migration/MassMigrationPreviewDialog.tsx`
- `src/admin/mass-migration/ScopeHandleSelect.tsx`
- `src/admin/sections-list/main.tsx`
- `src/admin/section-usage-list/SectionUsageList.tsx`
- `src/admin/sections-list/SectionsListUsageButton.tsx`

Test files (`*.test.tsx`) were excluded per the "Do NOT flag test helpers" rule.

---

## Findings

```yaml
findings:

  - finding_id: admin-error-handling-theater-1
    file: src/admin/mass-migration/MassMigrationPage.tsx
    line: "241-243"
    category: error-handling-theater
    severity: low
    confidence: high
    evidence:
      deterministic:
        - tool: lsp
          command: "findReferences src/admin/mass-migration/MassMigrationPage.tsx:226:7 (wp.apiFetch call — sections-ranked badge effect)"
          result: "5 references in MassMigrationPage.tsx; all in this file — declaration site at 44:15, 3 call sites (226, 263, 296), and the apiFetch catch chain at 241"
        - tool: lsp
          command: "documentSymbol src/admin/mass-migration/MassMigrationPage.tsx — useEffect catch() callback at line 241"
          result: "Confirmed: catch() callback at line 241 has no body entries — empty handler"
      cited_code: |
        // ── Fetch sections-ranked for last-indexed badge only (ifm-7.7-1) ──────────
        useEffect(() => {
          let cancelled = false

          wp.apiFetch<SectionsRankedBadgeResponse>({ path: '/wce/v1/usage/sections-ranked' })
            .then((resp: SectionsRankedBadgeResponse) => {
              if (cancelled) return
              // ... setLastIndexed(maxUpdatedAt)
            })
            .catch(() => {
              // Badge is informational; swallow errors silently.
            })

          return () => { cancelled = true }
        }, [])
      references:
        - "src/admin/mass-migration/MassMigrationPage.tsx:208 (lastIndexed state declaration — null initial value)"
        - "src/admin/mass-migration/MassMigrationPage.tsx:358 (lastIndexed null-check drives badge render)"
        - "src/admin/mass-migration/MassMigrationPage.tsx:371 (lastIndexed value rendered to operator)"
    what: "The sections-ranked badge fetch swallows its error silently — the catch body is empty, losing the error's identity, message, and stack."
    why: "When this fetch fails (network error, 500, nonce expiry), the badge simply does not appear with no diagnostic trace; an operator or developer debugging a missing badge has no signal to distinguish a transient network error from a broken endpoint or misconfigured nonce."
    suggested_direction: "Dispatch a non-fatal console.warn (or a named error state) in the catch body so the failure is traceable in the browser console without altering the operator-facing UX."
    tags: [fix]
    verifier_status:
    verifier_notes:

  - finding_id: admin-error-handling-theater-2
    file: src/admin/mass-migration/MassMigrationPage.tsx
    line: "299-303"
    category: error-handling-theater
    severity: medium
    confidence: high
    evidence:
      deterministic:
        - tool: lsp
          command: "documentSymbol src/admin/mass-migration/MassMigrationPage.tsx — useEffect catch() callback at line 301"
          result: "Confirmed: the third useEffect's catch() callback at line 301 has no body entries — empty handler"
        - tool: lsp
          command: "findReferences MassMigrationPage.tsx:208:11 (lastIndexed)"
          result: "3 references: declaration (208:10), render conditional check (358:10), rendered value (371:28)"
      cited_code: |
        // ── Background refresh after a per-row action ──────────────────────────────
        useEffect(() => {
          if (!submittedHandle || previewRefreshKey === 0) return

          let cancelled = false

          // ...build param...

          wp.apiFetch<PreviewResponse>({ path: `/wce/v1/migrations/preview?${param}` })
            .then((resp: PreviewResponse) => {
              if (cancelled) return
              previewDispatch({ type: 'fetch_success', data: resp })
            })
            .catch(() => {
              // Background refresh failure is silent — the current data stays.
            })

          return () => { cancelled = true }
        }, [previewRefreshKey]) // eslint-disable-line react-hooks/exhaustive-deps
      references:
        - "src/admin/mass-migration/MassMigrationPage.tsx:211 (previewDispatch — not called on catch path)"
        - "src/admin/mass-migration/MassMigrationPage.tsx:318-320 (refreshPreview bumps previewRefreshKey, triggering this effect)"
        - "src/admin/mass-migration/MassMigrationPage.tsx:535 (onApplied={refreshPreview})"
    what: "The background preview re-fetch that fires after each per-row action (Accept / Delete Value / Edit) swallows its error silently — the catch body is empty."
    why: "If this background fetch fails, the operator sees stale preview data (rows that were just applied still appear as pending) with no indication that the refresh failed; the 'Applied / Deleted / Edited' status indicators have already been replaced, leaving the operator with a misleading view of outstanding migrations."
    suggested_direction: "Dispatch a fetch_error action in the catch path so the preview area reflects the refresh failure visibly, or at minimum emit a console.warn so the failure is detectable during debugging."
    tags: [fix]
    verifier_status:
    verifier_notes:

  - finding_id: admin-error-handling-theater-3
    file: src/admin/mass-migration/ScopeHandleSelect.tsx
    line: "202-205"
    category: error-handling-theater
    severity: medium
    confidence: high
    evidence:
      deterministic:
        - tool: lsp
          command: "findReferences src/admin/mass-migration/ScopeHandleSelect.tsx:181:17 (ScopeHandleSelect)"
          result: "3 references: declaration (ScopeHandleSelect.tsx:181), imported in MassMigrationPage.tsx:34, mounted at MassMigrationPage.tsx:430"
      cited_code: |
        wp.apiFetch<unknown>({ path: endpoint })
          .then((data) => {
            if (cancelled) return
            dispatch({ type: 'success', items: extractItems(data, scopeKind) })
          })
          .catch(() => {
            if (cancelled) return
            dispatch({ type: 'error' })
          })
      references:
        - "src/admin/mass-migration/ScopeHandleSelect.tsx:163-166 (FetchState type — error state carries no message field)"
        - "src/admin/mass-migration/ScopeHandleSelect.tsx:217-237 (error UI renders hardcoded errorMessage(scopeKind), no server/network detail)"
        - "src/admin/mass-migration/ScopeHandleSelect.tsx:137-141 (errorMessage helper returns static copy regardless of error)"
    what: "The catalogue fetch error handler discards the error entirely — the catch parameter is omitted, so the error's message, type, and stack are never captured; only a boolean error state flag is dispatched."
    why: "The error fallback UI always renders the same static string ('Could not load section list; using free-text input.') regardless of whether the failure was a network timeout, a 404, a 403 (permissions), or a malformed response — the operator and developer have no diagnostic signal to distinguish these cases."
    suggested_direction: "Capture the error in the catch parameter and include its message in the FetchState error variant so the fallback UI can surface at least a one-line reason, or dispatch to console.warn with the error before dispatching the error action."
    tags: [fix]
    verifier_status:
    verifier_notes:

  - finding_id: admin-error-handling-theater-4
    file: src/admin/mass-migration/MassMigrationPendingChangeList.tsx
    line: "92-95"
    category: error-handling-theater
    severity: low
    confidence: high
    evidence:
      deterministic:
        - tool: lsp
          command: "incomingCalls src/admin/mass-migration/MassMigrationPendingChangeList.tsx:86:10 (deriveInitialEditValue)"
          result: "1 incoming call: handleOpenEdit (Function) at line 205, calls at 209:18"
        - tool: lsp
          command: "findReferences src/admin/mass-migration/MassMigrationPendingChangeList.tsx:86:10 (deriveInitialEditValue)"
          result: "2 references: declaration (86:10) and call site handleOpenEdit (209:18) — single caller only"
      cited_code: |
        function deriveInitialEditValue(currentValue: unknown): string {
          if (typeof currentValue === 'string') return currentValue
          if (typeof currentValue === 'number') return String(currentValue)
          if (typeof currentValue === 'boolean') return currentValue ? 'true' : 'false'
          // object (incl. arrays), null, undefined → JSON
          try {
            return JSON.stringify(currentValue, null, 2)
          } catch {
            return ''
          }
        }
      references:
        - "src/admin/mass-migration/MassMigrationPendingChangeList.tsx:209 (handleOpenEdit: editValue: deriveInitialEditValue(change.currentValue))"
        - "src/admin/mass-migration/MassMigrationPendingChangeList.tsx:207-212 (handleOpenEdit sets editing state; editValue populates inline textarea)"
    what: "The bare catch block in deriveInitialEditValue silently returns an empty string when JSON.stringify throws (e.g., a circular-reference value), converting a serialization error into a silent empty-string result."
    why: "The caller (handleOpenEdit) places the returned string directly into the inline textarea's editValue; the operator sees an empty editor with no indication that the displayed field's value could not be serialized — they may assume the field is blank and inadvertently submit an empty override."
    suggested_direction: "Capture the error in the catch parameter and either surface it as the editError field in the editing state, or return a recognizable placeholder string (e.g., '[Serialization error — value could not be displayed]') so the operator is not misled."
    tags: [fix]
    verifier_status:
    verifier_notes:
```

---

## LSP Evidence Notes

The TypeScript LSP server was available and used for all four findings. `documentSymbol` was the most reliable operation for confirming empty catch bodies (the symbol tree for catch() callbacks at lines 241 and 301 contained no child entries, confirming the body performs no work). `incomingCalls` confirmed `deriveInitialEditValue` has exactly one caller. `findReferences` verified the `ScopeHandleSelect` usage graph (declaration + 2 call sites).

One LSP error was encountered: `findReferences` at line 209 character 9 of MassMigrationPage.tsx failed with a TypeScript server "Debug Failure. False expression" at `computePositionOfLineAndCharacter`. The operation succeeded at the adjacent line/character combination (208:11). This appears to be a line-boundary edge case in the LSP's position resolver; it did not block any finding.

---

## Files NOT flagged (Do NOT flag analysis)

- **MassMigrationPage.tsx lines 268-274** (preview fetch catch, non-background): dispatches `fetch_error` with the error message — correctly surfaces via `previewState.status === 'error'` UI. Not theater.
- **MassMigrationPage.tsx lines 333-349** (handleApplyAll): catch preserves `err.message`; `applyAllStatus` error state renders the message to the operator. Not theater.
- **MassMigrationPendingChangeList.tsx lines 168-174** (handleAccept catch): preserves `err.message` in `RowActionState.error`. Not theater.
- **MassMigrationPendingChangeList.tsx lines 196-202** (handleDeleteValue catch): same pattern — preserves message. Not theater.
- **MassMigrationPendingChangeList.tsx lines 271-278** (handleSubmitEdit catch): restores editing state with `editError` from `err.message`. Not theater.
- **MassMigrationPendingChangeList.tsx lines 229-235** (JSON.parse catch in handleSubmitEdit): catches parse error and sets `editError` with a user-facing message. This is intentional inline validation with a surfaced error — not theater.
- **RowActions.tsx lines 62-79** (handleDelete try/catch): rethrows as `response` for status dispatch, or calls `window.alert` with error message. Not theater — error is surfaced.
- **RowActions.tsx lines 99-129** (handleConfirm): same pattern. Not theater.
- **RowActions.tsx line 94** (`.catch(() => ({ message: 'Unknown error' }))` on `response.json()`): this is a chained `.catch()` inside an already-caught non-2xx path to parse the error body. The fallback `{ message: 'Unknown error' }` is then passed to `window.alert`. While the original server error body is lost on parse failure, the alert is still shown to the operator. This is a degraded but non-silent path — not theater by the catalogue's definition (the error is surfaced, just with loss of the server's error message).
- **MassMigrationPreviewDialog.tsx lines 187-194** (.catch on fetch): captures `err.message` in `fetchError`; rendered as `wce-mass-migration-preview-dialog__fetch-error`. Not theater.
- **UsageListPopup.tsx lines 110-116** (catch): dispatches `fetch_error` with `err.message`. Not theater.
- **SectionUsageList.tsx lines 93-98** (catch): dispatches `fetch_error` with `err.message`. Not theater.

---

## Context Note (from recon plan)

The recon plan notes that the mass-migration island uses `declare const wp` (raw global declaration) rather than the bootstrapped `apiFetch` module used in the main editor. This is an architectural observation, not a finding for this category — error-handling-theater audits handler bodies, not the call mechanism. The architectural split was confirmed by reading the file header comments (`MassMigrationPage.tsx` lines 39-50, `MassMigrationPendingChangeList.tsx` lines 45-53, `ScopeHandleSelect.tsx` lines 41-47) and `RowActions.tsx` lines 26-34.

---

## Out-of-scope observations

- **RowActions.tsx lines 127-129** — The `response.json().catch()` chain at line 94 and line 127 uses `as { message?: string }` type assertions on the parsed body without any runtime validation. If the server returns a non-standard JSON error body (e.g., a WP REST error with `code` + `data` fields but no `message`), the `window.alert` shows "Unknown error" even when the body is valid JSON with useful content. This is a mild robustness gap in the non-2xx error path but is not error-handling theater per the catalogue definition (the alert is shown; the error is surfaced). Recorded for human triage.

- **MassMigrationPreviewDialog.tsx line 148-155** — `window.wcpMassMigration` is read without any guard for the case where the `wcpMassMigration` localize script object is missing from the page. If the PHP fails to `wp_localize_script` the nonce data, `globals?.nonce` silently falls back to `''`. The fetch then proceeds with an empty nonce, resulting in a 403 that is surfaced as `fetchError` — so the operator does see an error. This is not error-handling theater (the 403 is surfaced), but the empty-nonce fallback obscures the root cause. Recorded for human triage.

---

## Git status confirmation

No source files were modified during this audit. Only the deliverable file at `.context/praxis/audit/2026-06-12-1/areas/admin/handoffs/finder-error-handling-theater.md` was created. The process reflection is written to the sibling file per the per-category filename convention.

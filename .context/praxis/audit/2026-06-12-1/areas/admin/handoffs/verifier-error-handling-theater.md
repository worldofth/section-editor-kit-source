# Verifier Handoff — Error-Handling Theater
## Area: admin | Category: error-handling-theater | Audit: 2026-06-12-1

**Audit date:** 2026-06-12
**Author:** verifier agent (audit-verifier template)
**Working tree at start:** clean — git status shows no uncommitted changes
**Finder file verified:** `.context/praxis/audit/2026-06-12-1/areas/admin/handoffs/finder-error-handling-theater.md` (read-only; byte-identical to pre-verification state)
**Baseline:** clean type-check, clean lint (baseline/type-check.txt, baseline/lint.txt — no errors)

---

## Pre-filter

The catalogue entry for `error-handling-theater` declares `## Deterministic pre-filter: none`. No pre-filter command was executed. All verification was performed by reading cited source files at cited line ranges and re-running the LSP operations cited in the finder's evidence fields.

---

## Verification Summary

| Finding ID | Status | Notes |
|---|---|---|
| admin-error-handling-theater-1 | verified | Empty catch at line 241 confirmed by live read and LSP documentSymbol |
| admin-error-handling-theater-2 | verified | Empty catch at line 301 confirmed by live read and LSP documentSymbol |
| admin-error-handling-theater-3 | verified | Error-discarding catch at line 202-205 confirmed; all three cited references verified |
| admin-error-handling-theater-4 | verified | Bare catch at line 93 confirmed; single-caller claim confirmed by LSP incomingCalls |

4 findings verified, 0 contradicted, 0 uncertain.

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
          result: "5 references in MassMigrationPage.tsx; all in this file — declaration site at 44:15, 3 call sites (226, 263, 296), and a fifth call at 338:26 (inside handleApplyAll). Finder described the 5th ref as 'the apiFetch catch chain at 241' — verifier re-ran and found the 5th ref is 338:26, not 241. The count matches but the description was imprecise; the core empty-catch claim is unaffected."
        - tool: lsp
          command: "documentSymbol src/admin/mass-migration/MassMigrationPage.tsx — useEffect catch() callback at line 241"
          result: "Verifier re-ran documentSymbol. Symbol tree shows: useEffect() callback (Function) - Line 223, with child catch() callback (Function) - Line 241 — no child entries under the catch. Empty handler confirmed. Contrast: catch() callback at Line 268 (the non-theater catch in the same file) shows child entries message (Property) - Line 272 and type (Property) - Line 271."
      cited_code: |
        .catch(() => {
          // Badge is informational; swallow errors silently.
        })
      references:
        - "src/admin/mass-migration/MassMigrationPage.tsx:208 (lastIndexed state declaration — null initial value)"
        - "src/admin/mass-migration/MassMigrationPage.tsx:358 (lastIndexed null-check drives badge render)"
        - "src/admin/mass-migration/MassMigrationPage.tsx:371 (lastIndexed value rendered to operator)"
    what: "The sections-ranked badge fetch swallows its error silently — the catch body is empty, losing the error's identity, message, and stack."
    why: "When this fetch fails (network error, 500, nonce expiry), the badge simply does not appear with no diagnostic trace; an operator or developer debugging a missing badge has no signal to distinguish a transient network error from a broken endpoint or misconfigured nonce."
    suggested_direction: "Dispatch a non-fatal console.warn (or a named error state) in the catch body so the failure is traceable in the browser console without altering the operator-facing UX."
    tags: [fix]
    verifier_status: verified
    verifier_notes: "Live source at lines 241-243 matches the cited_code exactly. LSP documentSymbol confirms the catch() callback at line 241 has no child symbol entries — empty body confirmed. The findReferences result differs from the finder's description at the 5th reference (finder said 'catch chain at 241'; actual 5th ref is wp.apiFetch at 338:26 inside handleApplyAll), but this is an annotation imprecision that does not affect the finding's substance."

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
          result: "Verifier re-ran documentSymbol. Symbol tree shows: useEffect() callback (Function) - Line 287, with child catch() callback (Function) - Line 301 — no child entries under the catch. Empty handler confirmed."
        - tool: lsp
          command: "findReferences MassMigrationPage.tsx:208:11 (lastIndexed)"
          result: "3 references: declaration (208:10), render conditional check (358:10), rendered value (371:28). Exact match with finder's claim."
      cited_code: |
        .catch(() => {
          // Background refresh failure is silent — the current data stays.
        })
      references:
        - "src/admin/mass-migration/MassMigrationPage.tsx:211 (previewDispatch — not called on catch path)"
        - "src/admin/mass-migration/MassMigrationPage.tsx:318-320 (refreshPreview bumps previewRefreshKey, triggering this effect)"
        - "src/admin/mass-migration/MassMigrationPage.tsx:535 (onApplied={refreshPreview})"
    what: "The background preview re-fetch that fires after each per-row action (Accept / Delete Value / Edit) swallows its error silently — the catch body is empty."
    why: "If this background fetch fails, the operator sees stale preview data (rows that were just applied still appear as pending) with no indication that the refresh failed; the 'Applied / Deleted / Edited' status indicators have already been replaced, leaving the operator with a misleading view of outstanding migrations."
    suggested_direction: "Dispatch a fetch_error action in the catch path so the preview area reflects the refresh failure visibly, or at minimum emit a console.warn so the failure is detectable during debugging."
    tags: [fix]
    verifier_status: verified
    verifier_notes: "Live source confirms the catch block at lines 301-303 is empty. The finder cited line range '299-303' which is slightly wider than the catch block alone (it includes the closing line of the .then() body at 299-300), but the catch starts at line 301 and is the focus of the finding. LSP documentSymbol confirms catch() callback at Line 301 has no child entries. findReferences for lastIndexed matches exactly."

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
          result: "3 references across 2 files: declaration (ScopeHandleSelect.tsx:181:17), import (MassMigrationPage.tsx:34:10), mount site (MassMigrationPage.tsx:430:14). Exact match with finder's claim."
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
    verifier_status: verified
    verifier_notes: "Live source at lines 202-205 matches cited_code exactly. The catch parameter is omitted (bare `() =>`), so no error information is captured before dispatching `{ type: 'error' }`. The three cited references were verified: FetchState at lines 163-166 has no message field in the error variant; errorMessage() at lines 137-141 returns a static string; error UI at lines 217-237 renders the static string directly. LSP findReferences for ScopeHandleSelect matches exactly."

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
          result: "1 incoming call: handleOpenEdit (Function) at line 205, calls at 209:18. Exact match with finder's claim."
        - tool: lsp
          command: "findReferences src/admin/mass-migration/MassMigrationPendingChangeList.tsx:86:10 (deriveInitialEditValue)"
          result: "2 references: declaration (86:10) and call site handleOpenEdit (209:18). Exact match — single caller confirmed."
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
    verifier_status: verified
    verifier_notes: "Live source at lines 86-95 matches cited_code exactly. The catch block at line 93 is bare (no parameter) and returns ''. LSP incomingCalls and findReferences both confirm exactly one caller (handleOpenEdit at 209:18). The referenced caller context at lines 207-212 was verified: editValue receives the return value directly with no null/error guard."
```

---

## Coverage Gaps

The `error-handling-theater` catalogue entry declares `## Deterministic pre-filter: none`. No pre-filter command produces a candidate set against which coverage could be mechanically assessed. There are no unaddressed pre-filter candidates.

The finder's "Files NOT flagged" section in the handoff covers 12 named catch/error paths across the 12 area files. Spot-checks of several of these during code reads (MassMigrationPage.tsx lines 268-274, MassMigrationPendingChangeList.tsx lines 168-174) confirmed the finder's characterisation of those as non-theater. No coverage gaps were identified.

---

## Git Status Confirmation

No source files were modified during this verification. Only the deliverable file at `.context/praxis/audit/2026-06-12-1/areas/admin/handoffs/verifier-error-handling-theater.md` and the process reflection at `.context/praxis/audit/2026-06-12-1/areas/admin/handoffs/process-reflection-verifier-error-handling-theater.md` were created. The finder's file at `.context/praxis/audit/2026-06-12-1/areas/admin/handoffs/finder-error-handling-theater.md` remains byte-identical to its pre-verification state.

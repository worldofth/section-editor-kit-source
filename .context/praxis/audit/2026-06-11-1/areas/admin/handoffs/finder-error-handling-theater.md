# Finder Handoff — error-handling-theater — admin

audit: 2026-06-11-1
area: admin
category: error-handling-theater
finder_agent: claude-sonnet-4-6
date: 2026-06-11

## Deterministic pre-filter

Category specifies `none` — pre-filter rationale: swallowed errors and log-and-rethrow patterns are detectable via grep but noise rate makes the candidate set too large; finder reads the affected files directly.

Files examined (all .ts/.tsx under src/admin/):
- src/admin/global-sections-list/index.tsx
- src/admin/global-sections-list/RowActions.tsx
- src/admin/global-sections-list/UsageListPopup.tsx
- src/admin/global-sections-list/DeleteWithUsageDialogue.tsx (no API fetch — skipped after confirming)
- src/admin/mass-migration/MassMigrationPage.tsx
- src/admin/mass-migration/MassMigrationPendingChangeList.tsx
- src/admin/mass-migration/MassMigrationPreviewDialog.tsx
- src/admin/mass-migration/ScopeHandleSelect.tsx
- src/admin/mass-migration/main.tsx (entry point — no API fetch)
- src/admin/sections-list/SectionsListUsageButton.tsx (delegates to UsageListPopup — no own fetch)
- src/admin/sections-list/main.tsx (entry point — no API fetch)
- src/admin/section-usage-list/SectionUsageList.tsx
- src/admin/section-usage-list/main.tsx (entry point — no API fetch)

## Candidates reviewed and excluded

**MassMigrationPage.tsx line 241-243** — `.catch(() => { // Badge is informational; swallow errors silently. })`
Excluded: explicitly documented fire-and-forget side effect with inline rationale ("Badge is informational"). Matches the "Do NOT flag" bullet: `.catch(() => {})` on Promises explicitly documented as fire-and-forget where failure is intentionally tolerated. The badge (last-indexed display) is a non-critical UI embellishment with no downstream consumer of its value; the page is fully functional without it.

**MassMigrationPage.tsx lines 300-303** — `.catch(() => { // Background refresh failure is silent — the current data stays. })`
Excluded: explicitly documented intentional UX choice. The background refresh (triggered after a per-row action) is a convenience re-fetch; on failure the pre-existing preview data stays displayed and the operator can re-submit manually. Inline comment documents the intent. Matches the "Do NOT flag" fire-and-forget exclusion.

## Findings

```yaml
findings:
  - finding_id: "admin-error-handling-theater-1"
    file: src/admin/mass-migration/ScopeHandleSelect.tsx
    line: "202-205"
    category: error-handling-theater
    severity: low
    confidence: high
    evidence:
      deterministic: null
      cited_code: |
        .catch(() => {
          if (cancelled) return
          dispatch({ type: 'error' })
        })
      references:
        - "src/admin/mass-migration/ScopeHandleSelect.tsx:163-176 — FetchState type: { status: 'error' } carries no message field; error identity is irrecoverable"
        - "src/admin/mass-migration/ScopeHandleSelect.tsx:137-141 — errorMessage() returns a hardcoded string ('Could not load section list; using free-text input.') regardless of actual error"
        - "src/admin/mass-migration/ScopeHandleSelect.tsx:217-237 — error UI render: shows hardcoded errorMessage(scopeKind) only; no mechanism to display the actual error cause"
    what: "catch block dispatches an opaque { status: 'error' } action, silently discarding the wp.apiFetch error's message, status code, and stack."
    why: "When the catalogue endpoint fails (network error, 403 nonce expiry, 500 server error), the operator sees only a generic 'Could not load' fallback with no indication of the actual failure cause; a 403 (expired nonce) looks identical to a 500 (server bug), making admin debugging significantly harder."
    suggested_direction: "Extend FetchState's error variant to carry a message string and pass err instanceof Error ? err.message : String(err) through the dispatch, then surface it in the error UI alongside the generic fallback copy."
    tags: [fix]
    verifier_status:
    verifier_notes:
```

## Out-of-scope observations

None detected during this pass.

## Notes

Two additional swallowed-error catch blocks exist in MassMigrationPage.tsx (lines 241-243 and 300-303) but were excluded from findings because both are explicitly documented as intentional fire-and-forget patterns with inline rationale comments. The inline documentation directly engages the "Do NOT flag" exemption in the catalogue.

The remaining error handlers in this area (RowActions.tsx, UsageListPopup.tsx, SectionUsageList.tsx, MassMigrationPendingChangeList.tsx, MassMigrationPreviewDialog.tsx) all either surface error messages via alert/reducer state/UI render or are well-classified boundary handlers. No additional theater patterns were identified.

# Verifier Handoff — error-handling-theater — admin

audit: 2026-06-11-1
area: admin
category: error-handling-theater
verifier_agent: claude-sonnet-4-6
date: 2026-06-11

## Deterministic pre-filter

Category specifies `none` — no pre-filter command to re-run. Verification performed by reading cited source files at ±10 lines of context around each cited location.

## Verification summary

The finder produced one finding and excluded two candidates with documented rationale. All three were checked against the live source.

**Finding admin-error-handling-theater-1**: Verified. The `.catch()` block at lines 202–205 of `ScopeHandleSelect.tsx` matches the cited code exactly. The `FetchState` type at lines 163–166 confirms `{ status: 'error' }` carries no `message` field. The `errorMessage()` function at lines 137–141 confirms a hardcoded string is returned regardless of actual error. The error UI render at lines 217–237 confirms only the hardcoded message is displayed.

**Excluded candidates verified**:
- `MassMigrationPage.tsx` lines 241–243: `.catch(() => { // Badge is informational; swallow errors silently. })` — confirmed present with inline documentation. Exclusion correct.
- `MassMigrationPage.tsx` lines 300–303: `.catch(() => { // Background refresh failure is silent — the current data stays. })` — confirmed present with inline documentation. Exclusion correct.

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
    verifier_status: verified
    verifier_notes: "Cited code at lines 202–205 matches the live file exactly; FetchState at lines 163–166 confirms the error variant carries no message; errorMessage() at lines 137–141 confirms the hardcoded fallback; error render at lines 217–237 confirms no actual error cause is displayed. All four referenced locations verified in the live file."
```

## Out-of-scope observations

None.

## Coverage gaps

No coverage gaps identified. The finder examined all .ts/.tsx files under src/admin/ and the two undocumented swallowed-error candidates in MassMigrationPage.tsx were correctly evaluated and excluded. The one catch block that lacks diagnostic error surfacing (ScopeHandleSelect.tsx) was flagged. No additional candidates were identified during verification.

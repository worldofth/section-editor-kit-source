# Verifier Handoff: error-handling-theater — src-lib

audit: 2026-06-12-1
area: src-lib
category: error-handling-theater
area_path: src/lib/
verifier_agent: claude-sonnet-4-6
date: 2026-06-12

## Verification Summary

findings_in_finder: 0
verified: 0
contradicted: 0
uncertain: 0
coverage_gaps_noted: 0

Empty-result verdict: **confirmed**. The finder's `findings: []` was warranted. All three candidate sites evaluated by the finder were re-checked against the live source and via independent LSP operations; all LSP results matched the finder's cited evidence exactly.

## Pre-filter Check

The catalogue entry declares `## Deterministic pre-filter: none`. No executable pre-filter command exists; this step is skipped per template instructions.

Manual ripgrep re-scan was run as supplementary evidence:

```
rg -n "catch" src/lib/ --glob "*.ts" --glob "*.tsx"
```

Result: matches only in `src/lib/apiFetchClient.ts` (lines 63, 101, 133) and in a JSDoc comment on line 91/118. No `catch` keyword appears in any other file under `src/lib/` (excluding `src/lib/migrations/`, the separate lib-migrations area). This confirms the finder's claim that `apiFetchClient.ts` is the only file in the area containing catch blocks.

A broader scan for `return null`, `return undefined`, and `.catch\b` was also run across all non-migration `src/lib/` files. The results were confined to:
- `historyManager.ts` lines 115, 122, 128–129: precondition guard returns on a declared `Patch[] | null` return type (verified by direct read — no error path involved).
- `sectionsDataLayer.ts` line 682: fallback after a loop that throws on invalid paths (verified by read — not an error-swallow path).
- `migrations/runner.ts`: excluded (lib-migrations area).

None of these constitute error-handling theater.

## Candidate Re-verification

### Candidate 1 — `apiFetchClient.ts:60-65` — `isStaleNonceError` JSON parse catch

**Live code match**: Confirmed. Lines 60–65 of the live file read:

```typescript
try {
  const body = (await err.clone().json()) as StaleNonceErrorShape
  return body?.code === 'rest_cookie_invalid_nonce'
} catch {
  return false
}
```

This matches the finder's `cited_code` exactly.

**LSP re-run** — `findReferences` at `isStaleNonceError` (line 57, character 24):

Result: 14 references across 2 files — `apiFetchClient.ts` lines 57 and 102; `apiFetchClient.test.ts` lines 49, 73, 78, 86, 98, 103, 107, 108, 109, 241, 259, 268.

This matches the finder's cited LSP result (14 references, 2 files, call site at line 102 inside `reactive403Middleware`, 12 test call sites) exactly. The caller at line 102 uses the `false` return to route to `throw err` at line 109 — no diagnostic information is lost. The finder's exclusion rationale is confirmed.

**Finder verdict**: Excluded (not theater). **Verifier status**: confirmed.

---

### Candidate 2 — `apiFetchClient.ts:133-136` — `attachHeartbeatListener` empty catch

**Live code match**: Confirmed. Lines 133–136 of the live file read:

```typescript
  } catch {
    // jQuery absent or listener registration failed — non-fatal.
    // The reactive-403 middleware provides the fallback.
  }
```

This matches the finder's `cited_code` exactly (the finder cited line 81, but the function body is at lines 120–137 with the catch at 133).

**LSP re-run** — `findReferences` at `attachHeartbeatListener` (line 120, character 10):

Result: 2 references across 1 file — declaration at line 120, call site at line 41. Module-private function.

**LSP re-run** — `incomingCalls` at `attachHeartbeatListener` (line 120, character 10):

Result: 1 incoming call — `bootstrapApiFetch` (line 29), calls at 41:3.

Both results match the finder's cited LSP evidence exactly. `bootstrapApiFetch` has return type `void` and does not consume any return value from the `attachHeartbeatListener` call. The fallback mechanism is explicitly named in the catch comment. The finder's exclusion rationale is confirmed.

**Finder verdict**: Excluded (documented fire-and-forget side effect with named fallback). **Verifier status**: confirmed.

---

### Candidate 3 — `reactive403Middleware` (lines 98–111) — error-identity replacement audit

**Live code match**: Confirmed. Lines 98–111 read:

```typescript
const reactive403Middleware: APIFetchMiddleware = async (options, next) => {
  try {
    return await next(options)
  } catch (err) {
    if (await isStaleNonceError(err)) {
      const freshNonce = await fetchFreshNonce()
      if (nonceMiddlewareRef) {
        nonceMiddlewareRef.nonce = freshNonce
      }
      return await next(options) // single replay; rethrow on second failure
    }
    throw err
  }
}
```

This matches the finder's description exactly: `throw err` at line 109 rethrows the original error on the non-stale-nonce path; the only identity-replacement scenario is the compound failure where `fetchFreshNonce()` throws inside the stale-nonce handling path.

**LSP re-run** — `findReferences` at `fetchFreshNonce` (line 81, character 23):

Result: 6 references across 2 files — `apiFetchClient.ts` lines 81 and 103; `apiFetchClient.test.ts` lines 50, 206, 216, 248.

This matches the finder's cited LSP result exactly. The finder's note about compound-failure error-identity replacement is an architectural trade-off observation, not catalog-level theater; the code genuinely attempts handling and always propagates an error (never null-as-success). The catalogue's "generic unrecoverable throws" pattern does not apply here.

**LSP re-run** — `incomingCalls` at `reactive403Middleware` (line 98, character 7):

Result: No incoming calls found. Confirmed module-private const passed via `apiFetch.use()` at line 40.

The finder's exclusion rationale is confirmed.

**Finder verdict**: Excluded (not theater). **Verifier status**: confirmed.

---

## Findings

```yaml
findings: []
verifier_notes: >
  Empty result confirmed. All three catch-block candidates evaluated by the
  finder were re-checked against the live source (apiFetchClient.ts) and via
  independent LSP re-runs. All LSP results (findReferences for isStaleNonceError,
  findReferences and incomingCalls for attachHeartbeatListener, findReferences
  for fetchFreshNonce, incomingCalls for reactive403Middleware) matched the
  finder's cited evidence exactly. A supplementary ripgrep scan confirmed
  apiFetchClient.ts is the only file in the area containing any catch keyword.
  The broader return-null scan identified only precondition guard returns in
  historyManager.ts and a fallback path in sectionsDataLayer.ts; neither
  constitutes error-handling theater. No coverage gaps were detected.
```

## Coverage Gaps

```yaml
coverage_gaps: []
```

No pre-filter command exists for this category (catalogue-declared `none`). The supplementary ripgrep scan found no catch-block candidates the finder did not address. The return-null scan found only precondition guard returns already covered by the finder's narrative summary. No gaps to report.

# Finder Handoff: error-handling-theater — src-lib

audit: 2026-06-12-1
area: src-lib
category: error-handling-theater
area_path: src/lib/
finder_agent: claude-sonnet-4-6
date: 2026-06-12

## Pre-filter

The catalogue entry declares `## Deterministic pre-filter: none` with the rationale that grep-based detection has too high a noise rate and the finder should read files directly.

Candidate set: all non-test `.ts` / `.tsx` files under `src/lib/`, explicitly **excluding** `src/lib/migrations/` (a separate area, lib-migrations, in this audit run).

Files examined:
- `src/lib/apiFetchClient.ts`
- `src/lib/clipboardApi.ts`
- `src/lib/featureFlags.ts`
- `src/lib/globalSectionConfig.ts`
- `src/lib/globalSectionsApi.ts`
- `src/lib/historyManager.ts`
- `src/lib/iconRegistry.ts`
- `src/lib/queryClient.ts`
- `src/lib/sectionLists.ts`
- `src/lib/sectionsDataLayer.ts`
- `src/lib/utils.ts`
- `src/lib/valuesRecord.ts`
- `src/lib/validateConfig.ts`

Ripgrep scan (`rg -n "catch"`) confirmed that only `src/lib/apiFetchClient.ts` contains any `catch` keyword. No `.catch()` handlers exist anywhere in the area. All other files were read in full and contain no try/catch, `.catch()`, or return-null-on-error patterns.

## LSP Usage

LSP server was available and used throughout this pass as the primary evidence mechanism for reference/caller analysis. All LSP calls completed successfully.

## Candidates Examined

### Candidate 1 — `apiFetchClient.ts:60-65` — `isStaleNonceError` JSON parse catch

```typescript
try {
  const body = (await err.clone().json()) as StaleNonceErrorShape
  return body?.code === 'rest_cookie_invalid_nonce'
} catch {
  return false
}
```

LSP evidence:
```yaml
evidence:
  deterministic:
    - tool: lsp
      command: "findReferences src/lib/apiFetchClient.ts:57:24 (isStaleNonceError)"
      result: "14 references across 2 files — called at apiFetchClient.ts:102 (inside reactive403Middleware catch) and apiFetchClient.test.ts (12 test call sites)"
```

**Judgment**: Not theater. The catch is a classification decision: if the 403 Response body cannot be parsed as JSON, the error is definitively *not* a stale-nonce error, and `return false` is the semantically complete and correct signal. The caller at line 102 (`reactive403Middleware`) receives `false` and rethrows the original error unchanged at line 109 (`throw err`). No diagnostic information is lost. The purpose of the catch is to prevent a JSON parse exception from escaping and incorrectly categorising a non-JSON 403 response as a nonce error.

**Verdict**: Excluded. Catch is a classification return, not a swallow. Original error is rethrown by the caller.

---

### Candidate 2 — `apiFetchClient.ts:120-137` — `attachHeartbeatListener` empty catch

```typescript
function attachHeartbeatListener(): void {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const jQuery = (window as unknown as Record<string, unknown>).jQuery as any
    if (typeof jQuery !== 'function') return
    jQuery(document).on(
      'heartbeat-tick',
      (_event: unknown, data: { rest_nonce?: string } | null) => {
        if (data?.rest_nonce && typeof data.rest_nonce === 'string' && nonceMiddlewareRef) {
          nonceMiddlewareRef.nonce = data.rest_nonce
        }
      },
    )
  } catch {
    // jQuery absent or listener registration failed — non-fatal.
    // The reactive-403 middleware provides the fallback.
  }
}
```

LSP evidence:
```yaml
evidence:
  deterministic:
    - tool: lsp
      command: "incomingCalls src/lib/apiFetchClient.ts:120:10 (attachHeartbeatListener)"
      result: "1 incoming call — bootstrapApiFetch at apiFetchClient.ts:41:3; bootstrapApiFetch is called once from src/main.tsx before createRoot()"
    - tool: lsp
      command: "findReferences src/lib/apiFetchClient.ts:120:10 (attachHeartbeatListener)"
      result: "2 references — declaration site (line 120) and call site (line 41); module-private function"
```

**Judgment**: The catch body is empty aside from a comment that explicitly names the fallback mechanism (`reactive-403 middleware`). The function has no return value; `bootstrapApiFetch` does not consume any result from the call at line 41. The proactive nonce refresh via Heartbeat is an optimisation over the reactive-403 path — failure of this optional side-effect listener is genuinely non-fatal and the code says so explicitly.

The catalogue "Do NOT flag" entry addresses Promise `.catch(() => {})` on fire-and-forget side effects, and its spirit applies to this sync `try/catch` on a side-effect listener registration: failure is intentionally tolerated, the fallback is named in the comment, and the function has no return value for a caller to misinterpret.

**Verdict**: Excluded. Documented fire-and-forget side effect with an explicitly named fallback mechanism.

---

### `reactive403Middleware` (lines 98-111) — error propagation audit

The middleware catch at line 101 (catch err) was examined for the specific pattern where `fetchFreshNonce()` (line 103) could throw inside the catch block, replacing the original stale-nonce error identity with a network error from the nonce fetch.

LSP evidence:
```yaml
evidence:
  deterministic:
    - tool: lsp
      command: "findReferences src/lib/apiFetchClient.ts:81:23 (fetchFreshNonce)"
      result: "6 references across 2 files — apiFetchClient.ts:103 (inside reactive403Middleware catch) and apiFetchClient.test.ts:50, 206, 216, 248 (test sites)"
    - tool: lsp
      command: "incomingCalls src/lib/apiFetchClient.ts:98:7 (reactive403Middleware)"
      result: "No incoming calls — module-private const passed to apiFetch.use() at line 40; not directly callable"
```

The test at `apiFetchClient.test.ts:214-217` confirms `fetchFreshNonce` propagates network errors. If `fetchFreshNonce` throws inside the catch block (line 103), the caller of `apiFetch()` receives the network error rather than the original 403 stale-nonce error. This is a mild error-identity replacement, but it is NOT catalog-level theater: (a) the code genuinely attempts to handle the stale-nonce error (it does not discard it silently), (b) the propagated error is still an error (not null-as-success), (c) the scenario (nonce refresh failing during a 403 recovery path) is an abnormal compound failure, and (d) the catalogue's "generic unrecoverable throws" pattern specifically applies to `throw new Error('failed')` where a specific cause is available, not to error propagation from a called function.

**Verdict**: Excluded. Not theater — the code attempts genuine handling; the identity-replacement on compound failure is an architectural trade-off, not a silent swallow.

---

### Remaining files — full read summary

No try/catch, `.catch()`, or error-path-return patterns found in:

- `clipboardApi.ts` — no error handling; errors propagate as rejected promises to callers
- `globalSectionsApi.ts` — no error handling; errors propagate; `return {}` at line 72 is a precondition short-circuit (empty ids), not an error path
- `historyManager.ts` — `return null` in `undo()` (line 115), `redo()` (line 122), and `goToEntry()` (lines 128-129) are precondition guard returns (`!canUndo`, `!canRedo`, out-of-bounds); `null` is the declared contract (`Patch[] | null`); callers receive null as a semantic no-op signal
- `queryClient.ts` — `retry` predicate returning `false` for stale-nonce (line 25) is a routing decision, not error handling; the stale-nonce error is handled by `reactive403Middleware` before it reaches the retry layer
- `sectionsDataLayer.ts` — 11 `throw new Error(...)` at guard sites; all are assertion guards where the invariant violation (invalid path shape, missing field config, out-of-bounds index) is the full diagnostic context; no additional cause information is available at the throw site. `findSectionConfigByPath` returns `undefined` as a declared variant; the caller at line 872 converts it to a domain throw with the section handle in the message
- `validateConfig.ts` — `throw new Error(...)` with field handle in message; diagnostic context present; not theater
- `sectionLists.ts`, `valuesRecord.ts`, `utils.ts`, `featureFlags.ts`, `globalSectionConfig.ts`, `iconRegistry.ts` — no error-handling patterns of any kind

## Findings

```yaml
findings: []
notes: >
  Pre-filter is none (catalogue-declared); all 13 non-test .ts files under
  src/lib/ (excluding src/lib/migrations/ which is the separate lib-migrations
  area) were read in full. Ripgrep scan confirmed only apiFetchClient.ts
  contains any catch keyword in the area. Three error-handling sites were
  evaluated as candidates:

  (1) apiFetchClient.ts:60-65 — catch { return false } in isStaleNonceError:
  excluded as intentional classification return. LSP findReferences confirmed
  the caller (reactive403Middleware at line 102) receives false and rethrows
  the original error unchanged at line 109. No diagnostic information is lost.

  (2) apiFetchClient.ts:133-136 — empty catch in attachHeartbeatListener:
  excluded as a documented fire-and-forget side effect with a named fallback
  (reactive-403 middleware). LSP incomingCalls confirmed 1 caller
  (bootstrapApiFetch) which does not consume any return value from the call.
  The catalogue Do NOT flag provision for intentionally-tolerated fire-and-
  forget failures applies.

  (3) reactive403Middleware (lines 98-111) — examined for error-identity
  replacement when fetchFreshNonce() throws inside the catch block. LSP
  findReferences confirmed fetchFreshNonce is called only at line 103 and
  in tests. The propagation of the network error in this compound-failure
  scenario is not theater: the code attempts genuine handling of the stale-
  nonce error and the propagated error is still an error (not null-as-success).

  All throw new Error(...) patterns in the layer are assertion guards at
  paths where the invariant violation is the full diagnostic context.
  No flaggable candidates survive the Do NOT flag list.

  LSP server was fully available. Evidence gathered via findReferences and
  incomingCalls for all cited candidates.
```

## Out-of-scope Observations

None noted.

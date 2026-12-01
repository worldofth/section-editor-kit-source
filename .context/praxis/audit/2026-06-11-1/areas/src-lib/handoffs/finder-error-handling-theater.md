# Finder Handoff: error-handling-theater — src-lib

audit: 2026-06-11-1
area: src-lib
category: error-handling-theater
area_path: src/lib/
finder_agent: claude-sonnet-4-6
date: 2026-06-11

## Pre-filter

The catalogue entry declares `## Deterministic pre-filter: none` with the rationale that grep-based detection has too high a noise rate and the finder should read files directly.

Candidate set: all non-test `.ts` files under `src/lib/` (13 source files).

Files examined for try/catch, `.catch()`, error-path returns:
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
- `src/lib/migrations/failures.ts`
- `src/lib/migrations/migrateSections.ts`
- `src/lib/migrations/path.ts`
- `src/lib/migrations/pathOptions.ts`
- `src/lib/migrations/runner.ts`

Ripgrep scan for `try`, `catch`, `.catch(`, `throw new Error`, `return null`, `return undefined` scoped to `src/lib/**/*.ts` (excluding test files).

## Candidates examined

### Candidate 1 — `apiFetchClient.ts:60-65` — `isStaleNonceError` JSON parse catch

```typescript
try {
  const body = (await err.clone().json()) as StaleNonceErrorShape
  return body?.code === 'rest_cookie_invalid_nonce'
} catch {
  return false
}
```

**Judgment**: Not theater. The catch is a classification decision: if the 403 response body cannot be parsed as JSON, the error is definitively not a stale-nonce error. `return false` is semantically correct — not a silent swallow that discards meaningful error signal. The caller (`reactive403Middleware`) receives `false` and rethrows the original error unchanged. No diagnostic information is lost that would aid debugging.

**Verdict**: Excluded. Correct classification return; not swallowing an actionable error.

---

### Candidate 2 — `apiFetchClient.ts:120-137` — `attachHeartbeatListener` empty catch

```typescript
function attachHeartbeatListener(): void {
  try {
    const jQuery = (window as unknown as Record<string, unknown>).jQuery as any
    if (typeof jQuery !== 'function') return
    jQuery(document).on('heartbeat-tick', (_event, data) => {
      if (data?.rest_nonce && ...) {
        nonceMiddlewareRef.nonce = data.rest_nonce
      }
    })
  } catch {
    // jQuery absent or listener registration failed — non-fatal.
    // The reactive-403 middleware provides the fallback.
  }
}
```

**Judgment**: The catch body is empty aside from a comment that names the fallback mechanism. This is a fire-and-forget listener attachment: `attachHeartbeatListener()` is called once from `bootstrapApiFetch()` with no return value consumed; the proactive nonce refresh is an optimization over the reactive-403 fallback path. The comment explicitly names the fallback.

The catalogue's "Do NOT flag" entry reads: *"Don't flag `.catch(() => {})` on Promises that are explicitly documented as fire-and-forget side effects where failure is intentionally tolerated."* The spirit of this exclusion applies to this `try/catch` on a side-effect listener registration: failure of the optional proactive path is documented as non-fatal, the fallback path is named in the comment, and the function has no return value for a caller to misinterpret.

**Verdict**: Excluded. Documented fire-and-forget side effect with a named fallback.

---

### Candidate 3 — `sectionsDataLayer.ts:681-682` — "Shouldn't reach here" return undefined

```typescript
  // Shouldn't reach here, but return undefined as fallback
  return undefined
}
```

Return type of `findSectionConfigByPath` is `{ config: SectionConfig; isNested: boolean } | undefined`.

**Judgment**: The loop in `findSectionConfigByPath` (lines 595-679) covers all path segment types. Paths consisting entirely of numeric indices (e.g. `[0, 2]`) can exhaust the loop without hitting a return statement, causing execution to fall through to this return. The caller at line 872 handles `undefined` by throwing a domain error: `throw new Error('Section config not found for handle: ...')`. The `undefined` fallback is therefore handled — the caller converts it to an explicit throw with a message. This is not a return-null-on-error pattern: the function signature declares `| undefined` as a valid return, and the caller checks for it.

**Verdict**: Excluded. `undefined` is a declared return variant; the caller explicitly handles it with a domain throw. No diagnostic information is silently dropped.

---

### Remaining files

No other `try`, `catch`, `.catch()`, or error-path-return patterns were found in:
- `clipboardApi.ts` — no error handling; errors propagate to callers via rejected promises
- `globalSectionsApi.ts` — no error handling; errors propagate
- `historyManager.ts` — `return null` at lines 115, 122, 128, 129 are guard returns on precondition failures (`!canUndo`, `!canRedo`, out-of-bounds index), not error-path swallows; callers receive null as a semantic "no-op" signal that matches the declared contract
- `queryClient.ts` — `retry` predicate returns `false` for stale-nonce; this is a routing decision, not error handling theater
- `migrations/path.ts` — `throw new Error('invalid dotted path: ...')` at line 26: invariant guard, path is the full context
- `migrations/runner.ts` — `return null` at lines 18, 22, 25 are `resolveFieldConfig`'s "not found" signals; return type is `SectionConfigField | null`; callers use the null to route to failure recording (appendFailure) — not theater
- `migrations/failures.ts`, `migrations/pathOptions.ts`, `migrations/migrateSections.ts` — no try/catch; errors propagate
- `sectionsDataLayer.ts` `throw new Error(...)` at 11 guard sites — all are assertion guards where the invariant violation is the complete context (invalid path shape, missing field config, out-of-bounds index); no additional diagnostic context is available at call time
- `validateConfig.ts:26` — `throw new Error('...')` with field handle in message; diagnostic context is present; not theater

## Findings

```yaml
findings: []
notes: >
  Pre-filter is none (catalogue-declared); all source files under src/lib/ were
  read directly. Three error-handling sites were evaluated as candidates:
  (1) apiFetchClient.ts:63-64 — catch { return false } in isStaleNonceError:
  excluded as intentional classification return (parse failure definitively
  means not-stale-nonce; original error is rethrown unchanged by the caller).
  (2) apiFetchClient.ts:133-136 — empty catch in attachHeartbeatListener:
  excluded as a documented fire-and-forget side effect with a named fallback
  (reactive-403 middleware); matches the catalogue Do NOT flag spirit for
  intentionally-tolerated fire-and-forget failures.
  (3) sectionsDataLayer.ts:681-682 — 'Shouldn't reach here, return undefined':
  excluded because the caller (line 872) explicitly handles undefined with a
  domain throw; the undefined variant is declared in the function's return type
  and no diagnostic information is silently dropped.
  All throw new Error(...) patterns in the layer are assertion guards at paths
  where the invariant violation is the full diagnostic context.
  No flaggable candidates survive the Do NOT flag list.
```

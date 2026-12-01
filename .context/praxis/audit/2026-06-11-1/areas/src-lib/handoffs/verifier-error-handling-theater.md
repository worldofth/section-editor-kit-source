# Verifier Handoff: error-handling-theater — src-lib

audit: 2026-06-11-1
area: src-lib
category: error-handling-theater
area_path: src/lib/
verifier_agent: claude-sonnet-4-6
date: 2026-06-11
finder_file: handoffs/finder-error-handling-theater.md

## Verification Method

Pre-filter: none (catalogue-declared). Verification performed by re-reading the cited source files at ±10 lines of context around each cited location, then spot-checking remaining files the finder excluded without a cited location.

Findings in finder output: 0 (findings: [])
Candidates examined by finder: 3 (all excluded)

## Candidate Verification

### Candidate 1 — `apiFetchClient.ts:60-65` — `isStaleNonceError` JSON parse catch

Live file read at lines 57-71 confirms the cited code is accurate:

```typescript
export async function isStaleNonceError(err: unknown): Promise<boolean> {
  if (err instanceof Response) {
    if (err.status !== 403) return false
    try {
      const body = (await err.clone().json()) as StaleNonceErrorShape
      return body?.code === 'rest_cookie_invalid_nonce'
    } catch {
      return false
    }
  }
  ...
}
```

The finder's exclusion rationale is confirmed: `catch { return false }` is a classification decision (parse failure means definitively not a stale-nonce error), the caller at lines 98-111 rethrows the original error unchanged when `isStaleNonceError` returns `false`. No diagnostic information is lost.

**Exclusion confirmed.**

---

### Candidate 2 — `apiFetchClient.ts:120-137` — `attachHeartbeatListener` empty catch

Live file read at lines 120-137 confirms the cited code is accurate:

```typescript
function attachHeartbeatListener(): void {
  try {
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

The catch body contains a comment explicitly naming the fallback mechanism. The function has no return value. The finder's application of the catalogue "Do NOT flag" provision for fire-and-forget side effects is correct.

**Exclusion confirmed.**

---

### Candidate 3 — `sectionsDataLayer.ts:681-682` — "Shouldn't reach here" return undefined

Live file read at lines 680-683 confirms the cited code:

```typescript
  // Shouldn't reach here, but return undefined as fallback
  return undefined
}
```

Live file read at lines 868-874 confirms the caller's handling:

```typescript
const configResult = syntheticConfig
  ? { config: syntheticConfig, isNested: false }
  : findSectionConfigByPath(fieldConfigs, sectionHandle, path, sectionLists, draft as ValuesRoot)

if (!configResult) {
  throw new Error(`Section config not found for handle: ${sectionHandle}`)
}
```

The caller explicitly handles `undefined` with a domain throw that includes the section handle. The function return type declares `| undefined` as a valid variant. No diagnostic information is silently dropped.

**Exclusion confirmed.**

---

## Spot-Check of Excluded Files

Ripgrep scan of `src/lib/` confirmed which files contain error-path patterns. Spot-checked the following finder exclusions against live source:

- `historyManager.ts:114-129` — `return null` in `undo()`, `redo()`, and `goToEntry()` are precondition guard returns where `null` is the declared contract (no-op signal); confirmed live.
- `queryClient.ts:21-27` — `retry` predicate returning `false` for stale-nonce is a routing decision, not error handling; confirmed live.
- `migrations/runner.ts` — `resolveFieldConfig` returns `null` for "not found" (declared return type `SectionConfigField | null`); callers route null to `appendFailure()` and `continue`; no silent swallow; confirmed live.

All spot-checked exclusions hold.

## Findings

```yaml
findings: []
verifier_notes: >
  The finder examined all 18 non-test .ts files under src/lib/ (including
  migrations/) and produced findings: []. All three candidates the finder
  evaluated were verified against live source: (1) apiFetchClient.ts:60-65 —
  catch { return false } is a classification return, not a swallow; original
  error is rethrown by the caller; (2) apiFetchClient.ts:120-137 — empty catch
  on a fire-and-forget listener registration with an explicit fallback comment;
  matches the catalogue Do NOT flag provision; (3) sectionsDataLayer.ts:681-682
  — return undefined is a declared return variant; caller handles it with a
  domain throw at line 872. Spot-checks of historyManager.ts, queryClient.ts,
  and migrations/runner.ts confirmed the finder's exclusion rationale for each.
  The empty result is warranted.
```

## Coverage Gaps

No pre-filter command exists for this category (catalogue-declared `none`). No candidates were identified during source spot-checks that the finder omitted. No coverage gaps to report.

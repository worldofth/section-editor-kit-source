---
id: wf-5.5-4
title: Extract useContentSearch as a standalone field-level hook
phase: 5.5
status: passed
complexity: 1hr
dependencies: [wf-5.5-2, wf-5.5-3]
validations: [type-check, test]
requires_human_review: false
failure_count: 0
last_failure_reason: 
---

## Context

The `useContentSearch` hook currently lives in `CmsContext.tsx` as a convenience accessor for the provider's `ContentSearchEngine`. The provider held a keyed state map. This task extracts the hook into a standalone file in `src/hooks/` where each invocation creates an independent instance with its own state.

## What to build

### `src/hooks/useContentSearch.ts`

A standalone hook that calls `useCms().apiFetch` internally:

```typescript
import { useState, useRef, useEffect, useCallback } from 'react'
import { useCms } from '@/contexts/CmsContext'
import type { SearchResult, SearchOptions } from '@/contexts/CmsContext'

interface ContentSearchReturn {
  search: (endpoint: string, query: string, options?: SearchOptions) => void
  results: SearchResult[]
  loading: boolean
  error: string | null
  clearResults: () => void
}

export function useContentSearch(): ContentSearchReturn {
  const { apiFetch } = useCms()
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined)

  // Cleanup timer on unmount
  useEffect(() => {
    return () => clearTimeout(timerRef.current)
  }, [])

  const search = useCallback((endpoint: string, query: string, options?: SearchOptions) => {
    clearTimeout(timerRef.current)
    setLoading(true)
    timerRef.current = setTimeout(async () => {
      try {
        const params = new URLSearchParams()
        if (query.trim()) params.set('search', query)
        if (options?._fields) params.set('_fields', options._fields)
        if (options?.per_page) params.set('per_page', String(options.per_page))
        const data = await apiFetch(`${endpoint}?${params.toString()}`)
        const mapped = (data as Record<string, unknown>[]).map(mapSearchResult)
        setResults(mapped)
        setError(null)
      } catch (err) {
        setResults([])
        setError(err instanceof Error ? err.message : 'Search failed')
      } finally {
        setLoading(false)
      }
    }, 300)
  }, [apiFetch])

  const clearResults = useCallback(() => {
    setResults([])
    setLoading(false)
    setError(null)
  }, [])

  return { search, results, loading, error, clearResults }
}
```

The `mapSearchResult` function should be moved here from `WordPressProvider.tsx` (or into a shared utility) since it's no longer needed by the provider.

### Key differences from the old provider-level implementation

- No `key` parameter — each hook invocation gets its own state automatically
- No shared state map — `useState` is local to each hook instance
- No engine pattern — just a simple hook with local state
- `apiFetch` comes from context, debounce and state are local
- `search` callback is stable (depends only on `apiFetch` which is stable)

### `src/hooks/useContentSearch.test.ts`

Tests verifying the standalone hook behavior:

1. **300ms debounce**: Call search, assert apiFetch not called immediately, advance timers, assert called
2. **Last-wins debounce**: Call search 3 times rapidly, advance timers, only last query fires
3. **Loading state transitions**: true immediately on search call, false after resolution
4. **Error handling**: apiFetch rejects, error state set, results cleared
5. **Results clearing**: clearResults resets to empty
6. **Empty query**: search with empty string calls apiFetch without `search` param (upfront load)
7. **Cleanup on unmount**: timer is cleared, no state-after-unmount warning
8. **Two independent instances**: Two hooks rendered in same component have independent state — searching in one doesn't affect the other

Use `vi.useFakeTimers()`, mock `apiFetch` via `TestCmsProvider`.

### Files to examine

- `src/contexts/CmsContext.tsx` — current `useContentSearch` hook to remove (after this task, the old one should be gone)
- `src/contexts/WordPressProvider.tsx:218-238` — current debounce/search logic to move here
- `src/contexts/WordPressProvider.tsx:77-94` — `mapSearchResult` function to move here
- `src/contexts/WordPressProvider.test.tsx` — existing debounce tests for reference

### Patterns to follow

- `AddressField.tsx:78` — `useRef` debounce timer pattern
- `useState`/`useCallback` for state management
- `useCms()` for accessing the provider's `apiFetch`

### Testing considerations

- `npm run test -- --run src/hooks/useContentSearch.test.ts`
- `npm run type-check`
- The old `useContentSearch` in `CmsContext.tsx` should be removed in this task (or was already removed in wf-5.5-1)

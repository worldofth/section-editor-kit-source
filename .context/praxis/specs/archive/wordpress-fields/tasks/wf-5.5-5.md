---
id: wf-5.5-5
title: Extract useOEmbedPreview as a standalone field-level hook
phase: 5.5
status: passed
complexity: 30min
dependencies: [wf-5.5-2, wf-5.5-3]
validations: [type-check, test]
requires_human_review: false
failure_count: 0
last_failure_reason: 
---

## Context

The oEmbed preview functionality currently lives in `WordPressProvider.tsx` as shared state (`oEmbedPreview`, `oEmbedLoading`, `oEmbedError`, `oEmbedTimerRef`). If two oEmbed fields appeared on the same form, they would clobber each other's preview. This task extracts it into a standalone field-level hook where each invocation has independent state.

## What to build

### `src/hooks/useOEmbedPreview.ts`

A standalone hook that calls `useCms().apiFetch` internally:

```typescript
import { useState, useRef, useEffect, useCallback } from 'react'
import { useCms } from '@/contexts/CmsContext'
import type { OEmbedResult } from '@/contexts/CmsContext'

interface OEmbedPreviewReturn {
  fetchPreview: (url: string) => void
  preview: OEmbedResult | null
  loading: boolean
  error: string | null
}

export function useOEmbedPreview(): OEmbedPreviewReturn {
  const { apiFetch } = useCms()
  const [preview, setPreview] = useState<OEmbedResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => {
    return () => clearTimeout(timerRef.current)
  }, [])

  const fetchPreview = useCallback((url: string) => {
    clearTimeout(timerRef.current)
    if (!url.trim()) {
      setPreview(null)
      setLoading(false)
      setError(null)
      return
    }
    setLoading(true)
    timerRef.current = setTimeout(async () => {
      try {
        const data = await apiFetch(
          `/oembed/1.0/proxy?url=${encodeURIComponent(url)}&maxwidth=600`
        )
        const result = data as Record<string, unknown>
        setPreview({
          html: result.html as string,
          provider_name: result.provider_name as string,
          type: result.type as string,
          title: result.title as string,
          thumbnail_url: result.thumbnail_url as string | undefined,
        })
        setError(null)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load preview')
        setPreview(null)
      } finally {
        setLoading(false)
      }
    }, 800)
  }, [apiFetch])

  return { fetchPreview, preview, loading, error }
}
```

### `src/hooks/useOEmbedPreview.test.ts`

Tests verifying the standalone hook behavior:

1. **800ms debounce**: Call fetchPreview, assert apiFetch not called immediately, advance timers 800ms, assert called
2. **Preview state**: After successful fetch, preview object is populated
3. **Error handling**: apiFetch rejects, error state set, preview cleared
4. **Empty URL clears state**: fetchPreview('') resets to null/false/null immediately (no API call)
5. **Cleanup on unmount**: timer is cleared, no state-after-unmount warning
6. **Two independent instances**: Two hooks have independent preview state

Use `vi.useFakeTimers()`, mock `apiFetch` via `TestCmsProvider`.

### Files to examine

- `src/contexts/WordPressProvider.tsx:255-284` — current oEmbed logic to move here
- `src/contexts/CmsContext.tsx` — `OEmbedResult` interface (kept as data model)

### Patterns to follow

- Same pattern as `useContentSearch` (wf-5.5-4): `useCms().apiFetch` + local state + `useRef` timer
- `useCallback` for `fetchPreview` with `apiFetch` as dependency

### Testing considerations

- `npm run test -- --run src/hooks/useOEmbedPreview.test.ts`
- `npm run type-check`
- This hook will be consumed by `OEmbedField` in Phase 6 (wf-6-2)

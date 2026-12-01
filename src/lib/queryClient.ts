/**
 * queryClient.ts
 *
 * Factory for the TanStack Query QueryClient instance.
 *
 * Created once in initSectionEditors() (src/editor/bootstrap.tsx) and passed to <App> so that React StrictMode's
 * dev-mode double-render does not create two QueryClient instances (which would
 * happen if it were constructed inside a useMemo in App.tsx).
 */

import { QueryClient, keepPreviousData } from '@tanstack/react-query'

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        refetchOnWindowFocus: true,
        refetchOnMount: 'always',
        placeholderData: keepPreviousData,
        retry: (attempt, err) => {
          // Do NOT retry stale-nonce errors at the QueryClient layer — the
          // reactive-403 middleware in apiFetchClient.ts already replayed once.
          const code = (err as { code?: string } | null)?.code
          if (code === 'rest_cookie_invalid_nonce') return false
          return attempt < 2
        },
      },
    },
  })
}

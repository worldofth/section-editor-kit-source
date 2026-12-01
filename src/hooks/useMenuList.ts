/**
 * useMenuList.ts
 *
 * Typed TanStack Query hook for fetching the full list of WordPress menus
 * via /wp/v2/menus. Uses useQuery (not useInfiniteQuery) because menus are
 * a finite, typically small list fetched on mount.
 *
 * Replaces the legacy mount-time fetch in MenuField.tsx.
 * The @wordpress/api-fetch middleware chain (nonce, root-URL, reactive-403)
 * is already registered by bootstrapApiFetch() in src/lib/apiFetchClient.ts;
 * calls here route through that chain transparently.
 *
 * NOTE: Do NOT set staleTime: Infinity. The QueryClient defaults (staleTime: 30_000,
 * refetchOnWindowFocus: true, refetchOnMount: 'always') are the cache-coherence
 * story for this hook — the menu list stays fresh across tab focus switches.
 */

import { useQuery } from '@tanstack/react-query'
import apiFetch from '@wordpress/api-fetch'

interface UseMenuListOptions {
  enabled?: boolean  // default true; field component gates on hasPermission
}

export interface MenuResult {
  id: number
  name: string
  slug: string
  locations: string[]
}

export function useMenuList(options: UseMenuListOptions = {}) {
  const { enabled = true } = options

  const query = useQuery({
    queryKey: ['wp', 'menus', { search: '' }],
    enabled,
    queryFn: async () => {
      const params = new URLSearchParams()
      params.set('_fields', 'id,name,slug,locations')
      params.set('per_page', '100')

      let response: Response
      try {
        response = (await apiFetch({
          path: `/wp/v2/menus?${params.toString()}`,
          parse: false,
        })) as Response
      } catch (err) {
        // wp-apifetch-parse-false-rejects: non-2xx rejects with the raw Response.
        // The wpi-5-1 reactive 403 middleware has already replayed if the failure
        // was a stale-nonce 403; anything reaching here is a genuine error.
        if (err instanceof Response) {
          const body = await err.clone().json().catch(() => ({}))
          throw Object.assign(new Error(`Menu list failed: ${err.status}`), {
            status: err.status,
            code: (body as { code?: string }).code,
          })
        }
        throw err
      }

      return (await response.json()) as Array<{
        id: number
        name: string
        slug: string
        locations: string[]
      }>
    },
  })

  return {
    results: (query.data ?? []).map((item) => ({
      id: item.id,
      name: item.name,
      slug: item.slug,
      locations: item.locations ?? [],
    })) as MenuResult[],
    loading: query.isLoading || query.isFetching,
    error: query.error,
  }
}

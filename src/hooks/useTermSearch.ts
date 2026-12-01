/**
 * useTermSearch.ts
 *
 * Typed TanStack Query hook for searching WordPress taxonomy terms via /wp/v2/{taxonomy}.
 * Wraps useInfiniteQuery and returns a shape compatible with SearchCombobox bindings.
 *
 * Replaces the legacy hook usage in TaxonomyField.tsx.
 * The @wordpress/api-fetch middleware chain (nonce, root-URL, reactive-403)
 * is already registered by bootstrapApiFetch() in src/lib/apiFetchClient.ts;
 * calls here route through that chain transparently.
 *
 * The hook returns raw terms; the field component applies hierarchical ordering
 * via buildHierarchicalOrder(results).
 */

import { useInfiniteQuery } from '@tanstack/react-query'
import apiFetch from '@wordpress/api-fetch'

interface UseTermSearchOptions {
  taxonomy: string
  search: string
  perPage?: number
  enabled?: boolean
}

export interface TermSearchResult {
  id: number
  name: string
  slug: string
  parent: number
}

interface TermSearchPage {
  items: TermSearchResult[]
  totalPages: number
  currentPage: number
}

const DEFAULT_PER_PAGE = 20

export function useTermSearch(options: UseTermSearchOptions) {
  const { taxonomy, search, perPage = DEFAULT_PER_PAGE, enabled = true } = options

  const query = useInfiniteQuery<TermSearchPage>({
    queryKey: ['wp', 'terms', { taxonomy, search, perPage }],
    initialPageParam: 1,
    // Terms typeahead allows empty search to return all terms (taxonomies are typically small)
    enabled,
    getNextPageParam: (lastPage) =>
      lastPage.currentPage < lastPage.totalPages ? lastPage.currentPage + 1 : undefined,
    queryFn: async ({ pageParam = 1 }) => {
      const params = new URLSearchParams()
      if (search.trim().length > 0) params.set('search', search)
      params.set('_fields', 'id,name,slug,parent')
      params.set('per_page', String(perPage))
      params.set('page', String(pageParam))

      let response: Response
      try {
        response = (await apiFetch({
          path: `/wp/v2/${taxonomy}?${params.toString()}`,
          parse: false,
        })) as Response
      } catch (err) {
        // wp-apifetch-parse-false-rejects: non-2xx rejects with the raw Response.
        // The wpi-5-1 reactive 403 middleware has already replayed if the failure
        // was a stale-nonce 403; anything reaching here is a genuine error.
        if (err instanceof Response) {
          const body = await err.clone().json().catch(() => ({}))
          throw Object.assign(new Error(`Term search failed: ${err.status}`), {
            status: err.status,
            code: (body as { code?: string }).code,
          })
        }
        throw err
      }

      const items = (await response.json()) as Array<{
        id: number
        name: string
        slug: string
        parent: number
      }>
      const totalPages = Number(response.headers.get('X-WP-TotalPages')) || 1

      return {
        items: items.map((item) => ({
          id: item.id,
          name: item.name,
          slug: item.slug,
          parent: item.parent ?? 0,
        })),
        totalPages,
        currentPage: Number(pageParam),
      }
    },
  })

  const results = query.data?.pages.flatMap((p) => p.items) ?? []

  return {
    results,
    loading: query.isLoading || query.isFetching,
    error: query.error,
    hasNextPage: query.hasNextPage ?? false,
    fetchNextPage: query.fetchNextPage,
  }
}

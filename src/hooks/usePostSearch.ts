/**
 * usePostSearch.ts
 *
 * Typed TanStack Query hook for searching WordPress posts via /wp/v2/search.
 * Wraps useInfiniteQuery and returns a shape compatible with SearchCombobox bindings.
 *
 * Replaces the legacy hook usage in PostObjectField.tsx.
 * The @wordpress/api-fetch middleware chain (nonce, root-URL, reactive-403)
 * is already registered by bootstrapApiFetch() in src/lib/apiFetchClient.ts;
 * calls here route through that chain transparently.
 */

import { useInfiniteQuery } from '@tanstack/react-query'
import apiFetch from '@wordpress/api-fetch'

interface UsePostSearchOptions {
  search: string
  postType?: string | string[]
  perPage?: number
  enabled?: boolean
}

export interface PostSearchResult {
  id: number
  title: string
  subtype: string
  url: string
}

interface PostSearchPage {
  items: PostSearchResult[]
  totalPages: number
  currentPage: number
}

const DEFAULT_PER_PAGE = 10

export function usePostSearch(options: UsePostSearchOptions) {
  const { search, postType, perPage = DEFAULT_PER_PAGE, enabled = true } = options

  const subtype = Array.isArray(postType) ? postType.join(',') : postType

  const query = useInfiniteQuery<PostSearchPage>({
    queryKey: ['wp', 'posts', { search, subtype: subtype ?? 'any', perPage }],
    initialPageParam: 1,
    // Empty search returns the first page of /wp/v2/search results — opening
    // a dropdown without typing surfaces the loading state and result list.
    enabled,
    getNextPageParam: (lastPage) =>
      lastPage.currentPage < lastPage.totalPages ? lastPage.currentPage + 1 : undefined,
    queryFn: async ({ pageParam = 1 }) => {
      const params = new URLSearchParams()
      params.set('search', search)
      params.set('_fields', 'id,title,subtype,url')
      params.set('per_page', String(perPage))
      params.set('page', String(pageParam))
      if (subtype) params.set('subtype', subtype)

      let response: Response
      try {
        response = (await apiFetch({
          path: `/wp/v2/search?${params.toString()}`,
          parse: false,
        })) as Response
      } catch (err) {
        // wp-apifetch-parse-false-rejects: non-2xx rejects with the raw Response.
        // The wpi-5-1 reactive 403 middleware has already replayed if the failure
        // was a stale-nonce 403; anything reaching here is a genuine error.
        if (err instanceof Response) {
          const body = await err.clone().json().catch(() => ({}))
          throw Object.assign(new Error(`Post search failed: ${err.status}`), {
            status: err.status,
            code: (body as { code?: string }).code,
          })
        }
        throw err
      }

      const items = (await response.json()) as Array<{
        id: number
        title: { rendered?: string } | string
        subtype: string
        url: string
      }>
      const totalPages = Number(response.headers.get('X-WP-TotalPages')) || 1

      return {
        items: items.map((item) => ({
          id: item.id,
          title: typeof item.title === 'string' ? item.title : (item.title?.rendered ?? ''),
          subtype: item.subtype,
          url: item.url,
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

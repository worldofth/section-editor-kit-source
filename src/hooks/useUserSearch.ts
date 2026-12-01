/**
 * useUserSearch.ts
 *
 * Typed TanStack Query hook for searching WordPress users via /wp/v2/users.
 * Wraps useInfiniteQuery and returns a shape compatible with SearchCombobox bindings.
 *
 * Replaces the legacy hook usage in UserField.tsx.
 * The @wordpress/api-fetch middleware chain (nonce, root-URL, reactive-403)
 * is already registered by bootstrapApiFetch() in src/lib/apiFetchClient.ts;
 * calls here route through that chain transparently.
 *
 * The restrictToAuthors option maps to the ?who=authors query parameter.
 * When the user lacks the list_users capability, the field passes restrictToAuthors: true
 * to restrict results to authors only.
 */

import { useInfiniteQuery } from '@tanstack/react-query'
import apiFetch from '@wordpress/api-fetch'

interface UseUserSearchOptions {
  search: string
  restrictToAuthors?: boolean  // if true, queries /wp/v2/users?who=authors
  perPage?: number             // default 10
  enabled?: boolean
}

export interface UserSearchResult {
  id: number
  name: string
  slug: string
  avatar_urls: Record<string, string>
}

interface UserSearchPage {
  items: UserSearchResult[]
  totalPages: number
  currentPage: number
}

const DEFAULT_PER_PAGE = 10

export function useUserSearch(options: UseUserSearchOptions) {
  const { search, restrictToAuthors = false, perPage = DEFAULT_PER_PAGE, enabled = true } = options

  const query = useInfiniteQuery<UserSearchPage>({
    queryKey: ['wp', 'users', { search, restrictToAuthors, perPage }],
    initialPageParam: 1,
    // Empty search returns the first page of /wp/v2/users results — opening
    // a dropdown without typing surfaces the loading state and result list.
    enabled,
    getNextPageParam: (lastPage) =>
      lastPage.currentPage < lastPage.totalPages ? lastPage.currentPage + 1 : undefined,
    queryFn: async ({ pageParam = 1 }) => {
      const params = new URLSearchParams()
      params.set('search', search)
      params.set('_fields', 'id,name,slug,avatar_urls')
      params.set('per_page', String(perPage))
      params.set('page', String(pageParam))
      if (restrictToAuthors) params.set('who', 'authors')

      let response: Response
      try {
        response = (await apiFetch({
          path: `/wp/v2/users?${params.toString()}`,
          parse: false,
        })) as Response
      } catch (err) {
        // wp-apifetch-parse-false-rejects: non-2xx rejects with the raw Response.
        // The wpi-5-1 reactive 403 middleware has already replayed if the failure
        // was a stale-nonce 403; anything reaching here is a genuine error.
        if (err instanceof Response) {
          const body = await err.clone().json().catch(() => ({}))
          throw Object.assign(new Error(`User search failed: ${err.status}`), {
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
        avatar_urls: Record<string, string>
      }>
      const totalPages = Number(response.headers.get('X-WP-TotalPages')) || 1

      return {
        items: items.map((item) => ({
          id: item.id,
          name: item.name,
          slug: item.slug,
          avatar_urls: item.avatar_urls ?? {},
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

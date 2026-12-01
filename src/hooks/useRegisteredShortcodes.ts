/**
 * useRegisteredShortcodes.ts
 *
 * Typed TanStack Query hook for the free plugin's
 * GET /sekeditor/v1/shortcodes/registered endpoint (RestController, ported to free
 * in skt-1-3; first registered by wpi-6-2).
 *
 * Returns the list of WordPress-registered shortcode tags for consumption
 * by ShortcodeField's tag-picker typeahead (wpi-6-6).
 *
 * The @wordpress/api-fetch middleware chain (nonce, root-URL, reactive-403)
 * is already registered by bootstrapApiFetch() in src/lib/apiFetchClient.ts;
 * calls here route through that chain transparently.
 *
 * TanStack Query tuning (wpi-6-review M1/M2/M3, M5):
 *   - staleTime: 5 minutes. Registered shortcodes change only on plugin
 *     activate/deactivate events; the global 30s default would trigger wasted
 *     REST round-trips throughout an editing session against a finite list.
 *   - refetchOnWindowFocus: false. Window focus is not a signal the registered
 *     shortcode set may have changed; pair the long staleTime with focus-refetch
 *     opt-out to keep the picker quiet.
 *   - retry: 1. The reactive-403 middleware handles stale-nonce 403s; any 5xx
 *     reaching here is a genuine error. The default `retry: 3` (with exponential
 *     backoff) makes the picker spin for several seconds on a broken backend
 *     before showing empty; one retry absorbs transient hiccups and surfaces
 *     real failures fast.
 *   - loading: query.isLoading only. Conflating isLoading + isFetching causes
 *     the "Loading shortcodes…" placeholder to flash on every background
 *     refetch (window focus, mutation invalidation), even when stale data is
 *     already shown. Expose isRefetching as a separate flag for callers that
 *     need the distinction.
 */

import { useQuery } from '@tanstack/react-query'
import apiFetch from '@wordpress/api-fetch'

interface RegisteredShortcode {
  tag: string
}

interface RegisteredShortcodesResponse {
  shortcodes: RegisteredShortcode[]
}

interface UseRegisteredShortcodesOptions {
  enabled?: boolean
}

export function useRegisteredShortcodes(options: UseRegisteredShortcodesOptions = {}) {
  const { enabled = true } = options

  const query = useQuery<RegisteredShortcode[]>({
    queryKey: ['sek', 'shortcodes', 'registered'],
    enabled,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
    retry: 1,
    queryFn: async () => {
      let response: Response
      try {
        response = (await apiFetch({
          path: '/sekeditor/v1/shortcodes/registered',
          parse: false,
        })) as Response
      } catch (err) {
        // wp-apifetch-parse-false-rejects: non-2xx rejects with the raw Response.
        // The wpi-5-1 reactive 403 middleware has already replayed if the failure
        // was a stale-nonce 403; anything reaching here is a genuine error.
        if (err instanceof Response) {
          // body-parse failure is logged so a developer debugging an exotic
          // (non-JSON) error response sees the original payload — without the
          // log the empty-object fallback hides the real error shape
          // (wpi-6-review L1).
          const body = await err
            .clone()
            .json()
            .catch((parseErr) => {
              console.warn(
                'useRegisteredShortcodes: error response body was not JSON',
                parseErr,
              )
              return {}
            })
          throw Object.assign(new Error(`Registered shortcodes fetch failed: ${err.status}`), {
            status: err.status,
            code: (body as { code?: string }).code,
          })
        }
        throw err
      }

      const data = (await response.json()) as RegisteredShortcodesResponse
      return data.shortcodes ?? []
    },
  })

  return {
    shortcodes: query.data ?? [],
    // loading is first-load only — background refetches use isRefetching.
    // See header docblock for rationale (wpi-6-review M3).
    loading: query.isLoading,
    isRefetching: query.isFetching && !query.isLoading,
    error: query.error,
  }
}

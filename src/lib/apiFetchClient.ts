/**
 * apiFetchClient.ts
 *
 * Bootstrap helper for @wordpress/api-fetch middleware registration.
 *
 * Responsibilities:
 *  - Register nonce, root-URL, and reactive-403 middleware before React mounts.
 *  - Hold the nonce-middleware reference so both the Heartbeat tick listener
 *    (proactive refresh) and the reactive-403 middleware (reactive refresh)
 *    can mutate .nonce on the same reference.
 *  - Attach a window.jQuery heartbeat-tick listener for proactive nonce refresh.
 *
 * Call bootstrapApiFetch() synchronously from src/editor/bootstrap.tsx before createRoot().
 */

import apiFetch from '@wordpress/api-fetch'
import type { APIFetchMiddleware } from '@wordpress/api-fetch'

type StaleNonceErrorShape = { code?: string; message?: string }

/**
 * Module-scope reference to the nonce middleware instance.
 * Both the Heartbeat listener and the reactive-403 middleware reassign `.nonce`
 * on this object. Held at module scope so both refresh paths share the same
 * singleton.
 */
let nonceMiddlewareRef: ReturnType<typeof apiFetch.createNonceMiddleware> | null = null

/**
 * Register apiFetch middleware synchronously before the first React render.
 *
 * Idempotent: calling twice (e.g., React StrictMode dev double-invoke) is safe;
 * the guard returns early if middleware was already registered.
 */
export function bootstrapApiFetch(nonce: string, restUrl: string): void {
  if (nonceMiddlewareRef) return // idempotent guard for StrictMode dev double-invoke
  nonceMiddlewareRef = apiFetch.createNonceMiddleware(nonce)
  apiFetch.use(apiFetch.createRootURLMiddleware(restUrl))
  apiFetch.use(nonceMiddlewareRef)
  apiFetch.use(reactive403Middleware)
  attachHeartbeatListener()
}

/**
 * Discriminate whether an error thrown by apiFetch represents a stale REST nonce.
 *
 * Two response shapes must be handled (per lesson wp-apifetch-parse-false-rejects):
 *
 *  - parse:true  (default) — apiFetch rejects with a WP_Error-shaped plain object
 *    `{ code, message }`. Discriminate by checking `err.code` directly.
 *
 *  - parse:false — apiFetch rejects with a raw `Response` object on any non-2xx.
 *    Discriminate by reading `err.status` and parsing the JSON body asynchronously.
 *
 * The discriminator is async because Response body parsing requires `await`.
 */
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
  if (typeof err === 'object' && err !== null && 'code' in err) {
    return (err as StaleNonceErrorShape).code === 'rest_cookie_invalid_nonce'
  }
  return false
}

/**
 * Fetch a fresh REST nonce from the WordPress core admin-ajax endpoint.
 *
 * Uses window.ajaxurl (WordPress core sets this globally on admin pages) so
 * the request resolves correctly on installations where admin-ajax.php is not
 * at /wp-admin/admin-ajax.php — e.g. Bedrock, which serves it at
 * /wp/wp-admin/admin-ajax.php.
 */
export async function fetchFreshNonce(): Promise<string> {
  const ajaxUrl = (window as unknown as { ajaxurl?: string }).ajaxurl ?? '/wp-admin/admin-ajax.php'
  const separator = ajaxUrl.includes('?') ? '&' : '?'
  const response = await fetch(`${ajaxUrl}${separator}action=rest-nonce`, {
    credentials: 'same-origin',
  })
  return (await response.text()).trim()
}

/**
 * Reactive 403 middleware: catches stale-nonce errors, fetches a fresh nonce,
 * reassigns nonceMiddlewareRef.nonce, and replays the request once.
 *
 * Single replay only — the QueryClient retry predicate (in queryClient.ts)
 * already excludes rest_cookie_invalid_nonce from its retry budget, so a
 * second replay from the QueryClient layer cannot compound with this one.
 */
const reactive403Middleware: APIFetchMiddleware = async (options, next) => {
  try {
    return await next(options)
  } catch (err) {
    if (await isStaleNonceError(err)) {
      const freshNonce = await fetchFreshNonce()
      if (nonceMiddlewareRef) {
        nonceMiddlewareRef.nonce = freshNonce
      }
      return await next(options) // single replay; rethrow on second failure
    }
    throw err
  }
}

/**
 * Attach a WordPress Heartbeat tick listener to proactively refresh the nonce.
 *
 * WordPress Heartbeat ticks every ~60 s in active editor sessions and exposes
 * data.rest_nonce when the heartbeat_send PHP filter is active. Wrapped in
 * try/catch because jQuery may be absent in test contexts.
 */
function attachHeartbeatListener(): void {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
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

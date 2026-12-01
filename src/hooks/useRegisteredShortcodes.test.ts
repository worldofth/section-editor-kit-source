/**
 * useRegisteredShortcodes.test.ts
 *
 * Unit tests for the useRegisteredShortcodes hook.
 *
 * Mock referential stability (lesson: mock-referential-stability, weight 3):
 * Response body constants and mock return values are declared at module level
 * so that Response objects constructed from them are stable references across tests.
 *
 * vi.hoisted (lesson: vi-hoisted-for-vi-mock-factory, weight 2):
 * The apiFetch mock must be declared via vi.hoisted so the vi.mock factory can
 * close over it — vi.mock is hoisted above all imports and module-level consts
 * by the Vitest transform, making direct module-level vi.fn() inaccessible.
 */

import { renderHook, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import React from 'react'

// --------------------------------------------------------------------------
// apiFetch mock (vi-hoisted-for-vi-mock-factory discipline)
// --------------------------------------------------------------------------
const { mockApiFetch } = vi.hoisted(() => ({
  mockApiFetch: vi.fn(),
}))

vi.mock('@wordpress/api-fetch', () => ({
  default: mockApiFetch,
}))

import { useRegisteredShortcodes } from './useRegisteredShortcodes'

// --------------------------------------------------------------------------
// Module-level response constants (mock-referential-stability discipline)
// --------------------------------------------------------------------------
const SHORTCODES_BODY = {
  shortcodes: [{ tag: 'contact-form-7' }, { tag: 'embed' }],
}

const SHORTCODES_RESPONSE = new Response(JSON.stringify(SHORTCODES_BODY), {
  status: 200,
  headers: { 'Content-Type': 'application/json' },
})

const ERROR_500_RESPONSE = new Response(
  JSON.stringify({ code: 'rest_server_error', message: 'Internal Server Error' }),
  { status: 500, headers: { 'Content-Type': 'application/json' } },
)

// --------------------------------------------------------------------------
// Test wrapper factory — fresh QueryClient per test to prevent cache leakage
// --------------------------------------------------------------------------
function makeWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        // retry: false is the wrapper default — the hook overrides to retry: 1
        // explicitly (wpi-6-review M2) for production. retryDelay: 0 keeps the
        // retry essentially-instant so error-path tests do not block on the
        // exponential-backoff timer (default 1s initial).
        retry: false,
        retryDelay: 0,
        refetchOnMount: 'always',
        refetchOnWindowFocus: false,
      },
    },
  })
  return function Wrapper({ children }: { children: React.ReactNode }) {
    return React.createElement(QueryClientProvider, { client: queryClient }, children)
  }
}

// --------------------------------------------------------------------------
// Tests
// --------------------------------------------------------------------------
describe('useRegisteredShortcodes', () => {
  beforeEach(() => {
    mockApiFetch.mockReset()
  })

  it('uses query key [sek, shortcodes, registered]', async () => {
    mockApiFetch.mockResolvedValueOnce(SHORTCODES_RESPONSE.clone())

    const { result } = renderHook(() => useRegisteredShortcodes(), { wrapper: makeWrapper() })

    await waitFor(() => expect(result.current.loading).toBe(false))

    // Confirm the hook actually fired apiFetch with the expected path —
    // the queryKey is baked into the hook; checking apiFetch call path is the
    // observable signal that the correct key + queryFn were registered.
    expect(mockApiFetch).toHaveBeenCalledWith(
      expect.objectContaining({ path: '/sekeditor/v1/shortcodes/registered', parse: false }),
    )
  })

  it('returns shortcodes array from a successful REST response', async () => {
    mockApiFetch.mockResolvedValueOnce(SHORTCODES_RESPONSE.clone())

    const { result } = renderHook(() => useRegisteredShortcodes(), { wrapper: makeWrapper() })

    await waitFor(() => expect(result.current.loading).toBe(false))

    expect(result.current.shortcodes).toEqual([{ tag: 'contact-form-7' }, { tag: 'embed' }])
    expect(result.current.error).toBeNull()
  })

  it('surfaces discriminated error when apiFetch rejects with a Response (status 500)', async () => {
    // mockRejectedValue (not mockRejectedValueOnce) so the configured retry: 1
    // also fails — the hook sets retry: 1 explicitly (wpi-6-review M2), which
    // overrides the test wrapper's queryClient defaultOptions.retry: false.
    mockApiFetch.mockRejectedValue(ERROR_500_RESPONSE.clone())

    const { result } = renderHook(() => useRegisteredShortcodes(), { wrapper: makeWrapper() })

    await waitFor(() => expect(result.current.error).not.toBeNull())

    const err = result.current.error as Error & { status?: number; code?: string }
    expect(err).toBeInstanceOf(Error)
    expect(err.message).toContain('500')
    expect(err.status).toBe(500)
    expect(err.code).toBe('rest_server_error')
    expect(result.current.shortcodes).toEqual([])
  })

  it('re-throws plain Error when apiFetch rejects with a non-Response error', async () => {
    // mockRejectedValue (persistent) for the same retry: 1 reason above.
    mockApiFetch.mockRejectedValue(new Error('network'))

    const { result } = renderHook(() => useRegisteredShortcodes(), { wrapper: makeWrapper() })

    await waitFor(() => expect(result.current.error).not.toBeNull())

    const err = result.current.error as Error
    expect(err).toBeInstanceOf(Error)
    expect(err.message).toBe('network')
    // Must NOT have been wrapped — status/code are absent on plain Error rethrows
    expect((err as { status?: number }).status).toBeUndefined()
  })

  it('reports loading: true while the queryFn promise is in-flight', async () => {
    let resolveResponse!: (r: Response) => void
    const pendingPromise = new Promise<Response>((resolve) => {
      resolveResponse = resolve
    })
    mockApiFetch.mockReturnValueOnce(pendingPromise)

    const { result } = renderHook(() => useRegisteredShortcodes(), { wrapper: makeWrapper() })

    // Before resolution the hook must report loading
    expect(result.current.loading).toBe(true)

    // Resolve the promise so the test can clean up
    resolveResponse(SHORTCODES_RESPONSE.clone())
    await waitFor(() => expect(result.current.loading).toBe(false))
  })

  it('exposes isRefetching as a flag distinct from loading (wpi-6-review M3)', async () => {
    mockApiFetch.mockResolvedValueOnce(SHORTCODES_RESPONSE.clone())

    const { result } = renderHook(() => useRegisteredShortcodes(), { wrapper: makeWrapper() })

    await waitFor(() => expect(result.current.loading).toBe(false))

    // After first load completes, isRefetching is false and loading is false —
    // the two flags are independent (loading covers first-load only).
    expect(result.current.loading).toBe(false)
    expect(result.current.isRefetching).toBe(false)
  })
})

/**
 * useMenuList.test.ts
 *
 * Unit tests for the useMenuList hook.
 *
 * Mock referential stability (lesson: mock-referential-stability, weight 2):
 * Response body constants are declared at module level so the Response objects
 * constructed from them are stable references.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import React from 'react'
import { useMenuList } from './useMenuList'

// --------------------------------------------------------------------------
// apiFetch mock
// --------------------------------------------------------------------------
// vi.hoisted is required because vi.mock is hoisted to the top of the file
// by the Vitest transform — the module-level `const mockApiFetch = vi.fn()`
// would not yet be initialized when the factory runs.
const { mockApiFetch } = vi.hoisted(() => ({ mockApiFetch: vi.fn() }))
vi.mock('@wordpress/api-fetch', () => ({
  default: mockApiFetch,
}))

// --------------------------------------------------------------------------
// Module-level response constants (mock-referential-stability discipline)
// --------------------------------------------------------------------------
const MENU_LIST_BODY = [
  { id: 1, name: 'Main Menu', slug: 'main-menu', locations: ['primary'] },
  { id: 2, name: 'Footer Menu', slug: 'footer-menu', locations: ['footer'] },
  { id: 3, name: 'Social Links', slug: 'social-links', locations: [] },
]

const MENU_LIST_RESPONSE = new Response(JSON.stringify(MENU_LIST_BODY), {
  status: 200,
  headers: {},
})

// --------------------------------------------------------------------------
// Test wrapper
// --------------------------------------------------------------------------
function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return ({ children }: { children: React.ReactNode }) =>
    React.createElement(QueryClientProvider, { client: queryClient }, children)
}

// --------------------------------------------------------------------------
// Tests
// --------------------------------------------------------------------------
beforeEach(() => {
  vi.clearAllMocks()
})

describe('useMenuList', () => {
  it('makes one apiFetch call with expected URL parameters on mount', async () => {
    mockApiFetch.mockResolvedValueOnce(MENU_LIST_RESPONSE.clone())

    const { result } = renderHook(
      () => useMenuList(),
      { wrapper: createWrapper() },
    )

    await waitFor(() => expect(result.current.loading).toBe(false))

    expect(mockApiFetch).toHaveBeenCalledTimes(1)
    const callArg = mockApiFetch.mock.calls[0][0] as { path: string; parse: boolean }
    expect(callArg.parse).toBe(false)
    const url = new URL(callArg.path, 'http://localhost')
    expect(url.pathname).toBe('/wp/v2/menus')
    expect(url.searchParams.get('_fields')).toBe('id,name,slug,locations')
    expect(url.searchParams.get('per_page')).toBe('100')
  })

  it('returns results array with typed fields', async () => {
    mockApiFetch.mockResolvedValueOnce(MENU_LIST_RESPONSE.clone())

    const { result } = renderHook(
      () => useMenuList(),
      { wrapper: createWrapper() },
    )

    await waitFor(() => expect(result.current.loading).toBe(false))

    expect(result.current.results).toEqual([
      { id: 1, name: 'Main Menu', slug: 'main-menu', locations: ['primary'] },
      { id: 2, name: 'Footer Menu', slug: 'footer-menu', locations: ['footer'] },
      { id: 3, name: 'Social Links', slug: 'social-links', locations: [] },
    ])
  })

  it('does not call apiFetch when enabled is false', async () => {
    const { result } = renderHook(
      () => useMenuList({ enabled: false }),
      { wrapper: createWrapper() },
    )

    await new Promise((r) => setTimeout(r, 50))

    expect(mockApiFetch).not.toHaveBeenCalled()
    expect(result.current.results).toEqual([])
    expect(result.current.loading).toBe(false)
  })

  it('returns empty results array before data loads', async () => {
    // Hook starts with loading:true and results:[]
    // Before the mock resolves, results should be empty
    let resolve!: (v: Response) => void
    const pending = new Promise<Response>((res) => { resolve = res })
    mockApiFetch.mockReturnValueOnce(pending)

    const { result } = renderHook(
      () => useMenuList(),
      { wrapper: createWrapper() },
    )

    // Should be loading with empty results
    expect(result.current.results).toEqual([])

    // Resolve the promise
    resolve(MENU_LIST_RESPONSE.clone())
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.results).toHaveLength(3)
  })

  it('surfaces error when apiFetch rejects with a Response (status 403)', async () => {
    mockApiFetch.mockRejectedValueOnce(
      new Response('{"code":"rest_forbidden","message":"Forbidden"}', { status: 403 }),
    )

    const { result } = renderHook(
      () => useMenuList(),
      { wrapper: createWrapper() },
    )

    await waitFor(() => expect(result.current.error).not.toBeNull())

    const err = result.current.error as Error & { status?: number; code?: string }
    expect(err).toBeInstanceOf(Error)
    expect(err.message).toContain('403')
    expect(err.status).toBe(403)
    expect(err.code).toBe('rest_forbidden')
    expect(result.current.results).toEqual([])
  })

  it('surfaces error when apiFetch rejects with a non-Response error', async () => {
    mockApiFetch.mockRejectedValueOnce(new Error('Network failure'))

    const { result } = renderHook(
      () => useMenuList(),
      { wrapper: createWrapper() },
    )

    await waitFor(() => expect(result.current.error).not.toBeNull())

    const err = result.current.error as Error
    expect(err).toBeInstanceOf(Error)
    expect(err.message).toBe('Network failure')
  })

  it('defaults locations to empty array when not present in response', async () => {
    const bodyWithoutLocations = [{ id: 1, name: 'Test Menu', slug: 'test-menu' }]
    mockApiFetch.mockResolvedValueOnce(
      new Response(JSON.stringify(bodyWithoutLocations), { status: 200 }),
    )

    const { result } = renderHook(
      () => useMenuList(),
      { wrapper: createWrapper() },
    )

    await waitFor(() => expect(result.current.loading).toBe(false))

    expect(result.current.results[0].locations).toEqual([])
  })

  it('hook does not expose hasNextPage or fetchNextPage (useQuery, not useInfiniteQuery)', () => {
    mockApiFetch.mockResolvedValueOnce(MENU_LIST_RESPONSE.clone())

    const { result } = renderHook(
      () => useMenuList(),
      { wrapper: createWrapper() },
    )

    // The return shape is { results, loading, error } — no pagination members
    expect(result.current).not.toHaveProperty('hasNextPage')
    expect(result.current).not.toHaveProperty('fetchNextPage')
  })
})

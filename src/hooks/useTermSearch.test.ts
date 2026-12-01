/**
 * useTermSearch.test.ts
 *
 * Unit tests for the useTermSearch hook.
 *
 * Mock referential stability (lesson: mock-referential-stability, weight 2):
 * Response body constants and mock return values are declared at module level
 * so that the Response objects constructed from them are stable references.
 * This prevents infinite re-render loops when field components feed hook
 * returns into React dep arrays (e.g., useCallback(handleSelect, [results])).
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import React from 'react'
import { useTermSearch } from './useTermSearch'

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
const TERM_SEARCH_PAGE_1_BODY = [
  { id: 1, name: 'News', slug: 'news', parent: 0 },
  { id: 2, name: 'Sports', slug: 'sports', parent: 1 },
]

const TERM_SEARCH_PAGE_2_BODY = [
  { id: 3, name: 'Tech', slug: 'tech', parent: 0 },
]

const TERM_SEARCH_RESPONSE_PAGE_1 = new Response(JSON.stringify(TERM_SEARCH_PAGE_1_BODY), {
  status: 200,
  headers: { 'X-WP-TotalPages': '2' },
})

const TERM_SEARCH_RESPONSE_PAGE_2 = new Response(JSON.stringify(TERM_SEARCH_PAGE_2_BODY), {
  status: 200,
  headers: { 'X-WP-TotalPages': '2' },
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

describe('useTermSearch', () => {
  it('makes one apiFetch call with expected URL parameters when search is non-empty', async () => {
    mockApiFetch.mockResolvedValueOnce(TERM_SEARCH_RESPONSE_PAGE_1.clone())

    const { result } = renderHook(
      () => useTermSearch({ taxonomy: 'categories', search: 'news', perPage: 20 }),
      { wrapper: createWrapper() },
    )

    await waitFor(() => expect(result.current.loading).toBe(false))

    expect(mockApiFetch).toHaveBeenCalledTimes(1)
    const callArg = mockApiFetch.mock.calls[0][0] as { path: string; parse: boolean }
    expect(callArg.parse).toBe(false)
    const url = new URL(callArg.path, 'http://localhost')
    expect(url.pathname).toBe('/wp/v2/categories')
    expect(url.searchParams.get('search')).toBe('news')
    expect(url.searchParams.get('_fields')).toBe('id,name,slug,parent')
    expect(url.searchParams.get('per_page')).toBe('20')
    expect(url.searchParams.get('page')).toBe('1')
  })

  it('makes apiFetch call even with empty search (terms allow empty typeahead)', async () => {
    mockApiFetch.mockResolvedValueOnce(
      new Response(JSON.stringify(TERM_SEARCH_PAGE_1_BODY), {
        status: 200,
        headers: { 'X-WP-TotalPages': '1' },
      }),
    )

    const { result } = renderHook(
      () => useTermSearch({ taxonomy: 'categories', search: '' }),
      { wrapper: createWrapper() },
    )

    await waitFor(() => expect(result.current.loading).toBe(false))

    expect(mockApiFetch).toHaveBeenCalledTimes(1)
    // Search param should NOT be included for empty string
    const callArg = mockApiFetch.mock.calls[0][0] as { path: string }
    const url = new URL(callArg.path, 'http://localhost')
    expect(url.searchParams.get('search')).toBeNull()
  })

  it('does not call apiFetch when enabled is false', async () => {
    const { result } = renderHook(
      () => useTermSearch({ taxonomy: 'categories', search: 'news', enabled: false }),
      { wrapper: createWrapper() },
    )

    await new Promise((r) => setTimeout(r, 50))

    expect(mockApiFetch).not.toHaveBeenCalled()
    expect(result.current.results).toEqual([])
  })

  it('returns flattened results array with typed fields including parent', async () => {
    mockApiFetch.mockResolvedValueOnce(TERM_SEARCH_RESPONSE_PAGE_1.clone())

    const { result } = renderHook(
      () => useTermSearch({ taxonomy: 'categories', search: 'news' }),
      { wrapper: createWrapper() },
    )

    await waitFor(() => expect(result.current.loading).toBe(false))

    expect(result.current.results).toEqual([
      { id: 1, name: 'News', slug: 'news', parent: 0 },
      { id: 2, name: 'Sports', slug: 'sports', parent: 1 },
    ])
  })

  it('defaults parent to 0 when not present in response', async () => {
    const bodyWithoutParent = [{ id: 5, name: 'Tag', slug: 'tag' }]
    const response = new Response(JSON.stringify(bodyWithoutParent), {
      status: 200,
      headers: { 'X-WP-TotalPages': '1' },
    })
    mockApiFetch.mockResolvedValueOnce(response)

    const { result } = renderHook(
      () => useTermSearch({ taxonomy: 'tags', search: 'tag' }),
      { wrapper: createWrapper() },
    )

    await waitFor(() => expect(result.current.loading).toBe(false))

    expect(result.current.results[0].parent).toBe(0)
  })

  it('sets hasNextPage to true when totalPages > currentPage', async () => {
    mockApiFetch.mockResolvedValueOnce(TERM_SEARCH_RESPONSE_PAGE_1.clone())

    const { result } = renderHook(
      () => useTermSearch({ taxonomy: 'categories', search: 'news' }),
      { wrapper: createWrapper() },
    )

    await waitFor(() => expect(result.current.loading).toBe(false))

    expect(result.current.hasNextPage).toBe(true)
  })

  it('issues second apiFetch with page=2 after fetchNextPage', async () => {
    mockApiFetch.mockResolvedValueOnce(TERM_SEARCH_RESPONSE_PAGE_1.clone())
    mockApiFetch.mockResolvedValueOnce(TERM_SEARCH_RESPONSE_PAGE_2.clone())

    const { result } = renderHook(
      () => useTermSearch({ taxonomy: 'categories', search: 'news' }),
      { wrapper: createWrapper() },
    )

    await waitFor(() => expect(result.current.loading).toBe(false))

    await result.current.fetchNextPage()

    await waitFor(() => expect(result.current.loading).toBe(false))

    expect(mockApiFetch).toHaveBeenCalledTimes(2)
    const secondCallArg = mockApiFetch.mock.calls[1][0] as { path: string }
    const url = new URL(secondCallArg.path, 'http://localhost')
    expect(url.searchParams.get('page')).toBe('2')
  })

  it('flattens results from multiple pages after pagination', async () => {
    mockApiFetch.mockResolvedValueOnce(TERM_SEARCH_RESPONSE_PAGE_1.clone())
    mockApiFetch.mockResolvedValueOnce(TERM_SEARCH_RESPONSE_PAGE_2.clone())

    const { result } = renderHook(
      () => useTermSearch({ taxonomy: 'categories', search: 'news' }),
      { wrapper: createWrapper() },
    )

    await waitFor(() => expect(result.current.loading).toBe(false))
    await result.current.fetchNextPage()
    await waitFor(() => expect(result.current.loading).toBe(false))

    expect(result.current.results).toHaveLength(3)
    expect(result.current.results[2]).toEqual({ id: 3, name: 'Tech', slug: 'tech', parent: 0 })
  })

  it('surfaces error when apiFetch rejects with a Response (status 500)', async () => {
    mockApiFetch.mockRejectedValueOnce(
      new Response('{"code":"rest_error","message":"Server error"}', { status: 500 }),
    )

    const { result } = renderHook(
      () => useTermSearch({ taxonomy: 'categories', search: 'news' }),
      { wrapper: createWrapper() },
    )

    await waitFor(() => expect(result.current.error).not.toBeNull())

    const err = result.current.error as Error & { status?: number; code?: string }
    expect(err).toBeInstanceOf(Error)
    expect(err.message).toContain('500')
    expect(err.status).toBe(500)
    expect(err.code).toBe('rest_error')
    expect(result.current.results).toEqual([])
  })

  it('uses taxonomy as the REST base in URL path', async () => {
    mockApiFetch.mockResolvedValueOnce(
      new Response(JSON.stringify([]), { status: 200, headers: { 'X-WP-TotalPages': '1' } }),
    )

    const { result } = renderHook(
      () => useTermSearch({ taxonomy: 'tags', search: 'js' }),
      { wrapper: createWrapper() },
    )

    await waitFor(() => expect(result.current.loading).toBe(false))

    const callArg = mockApiFetch.mock.calls[0][0] as { path: string }
    const url = new URL(callArg.path, 'http://localhost')
    expect(url.pathname).toBe('/wp/v2/tags')
  })
})

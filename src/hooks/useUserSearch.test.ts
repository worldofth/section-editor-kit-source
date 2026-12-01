/**
 * useUserSearch.test.ts
 *
 * Unit tests for the useUserSearch hook.
 *
 * Mock referential stability (lesson: mock-referential-stability, weight 2):
 * Response body constants and mock return values are declared at module level
 * so that the Response objects constructed from them are stable references.
 * This prevents infinite re-render loops when field components feed hook
 * returns into React dep arrays.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import React from 'react'
import { useUserSearch } from './useUserSearch'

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
const USER_SEARCH_PAGE_1_BODY = [
  { id: 1, name: 'John Doe', slug: 'john-doe', avatar_urls: { '96': 'https://gravatar.com/avatar/abc?s=96' } },
  { id: 2, name: 'Jane Smith', slug: 'jane-smith', avatar_urls: { '96': 'https://gravatar.com/avatar/def?s=96' } },
]

const USER_SEARCH_PAGE_2_BODY = [
  { id: 3, name: 'Bob Jones', slug: 'bob-jones', avatar_urls: { '96': 'https://gravatar.com/avatar/ghi?s=96' } },
]

const USER_SEARCH_RESPONSE_PAGE_1 = new Response(JSON.stringify(USER_SEARCH_PAGE_1_BODY), {
  status: 200,
  headers: { 'X-WP-TotalPages': '2' },
})

const USER_SEARCH_RESPONSE_PAGE_2 = new Response(JSON.stringify(USER_SEARCH_PAGE_2_BODY), {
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

describe('useUserSearch', () => {
  it('makes one apiFetch call with expected URL parameters when search is non-empty', async () => {
    mockApiFetch.mockResolvedValueOnce(USER_SEARCH_RESPONSE_PAGE_1.clone())

    const { result } = renderHook(
      () => useUserSearch({ search: 'john', perPage: 10 }),
      { wrapper: createWrapper() },
    )

    await waitFor(() => expect(result.current.loading).toBe(false))

    expect(mockApiFetch).toHaveBeenCalledTimes(1)
    const callArg = mockApiFetch.mock.calls[0][0] as { path: string; parse: boolean }
    expect(callArg.parse).toBe(false)
    const url = new URL(callArg.path, 'http://localhost')
    expect(url.pathname).toBe('/wp/v2/users')
    expect(url.searchParams.get('search')).toBe('john')
    expect(url.searchParams.get('_fields')).toBe('id,name,slug,avatar_urls')
    expect(url.searchParams.get('per_page')).toBe('10')
    expect(url.searchParams.get('page')).toBe('1')
    expect(url.searchParams.get('who')).toBeNull()
  })

  it('calls apiFetch with search="" when search is empty (dropdown-open fetches first page)', async () => {
    mockApiFetch.mockResolvedValueOnce(USER_SEARCH_RESPONSE_PAGE_1.clone())

    const { result } = renderHook(
      () => useUserSearch({ search: '' }),
      { wrapper: createWrapper() },
    )

    await waitFor(() => expect(result.current.loading).toBe(false))

    expect(mockApiFetch).toHaveBeenCalledTimes(1)
    const callArg = mockApiFetch.mock.calls[0][0] as { path: string }
    const url = new URL(callArg.path, 'http://localhost')
    expect(url.searchParams.get('search')).toBe('')
    expect(result.current.results).toHaveLength(2)
  })

  it('calls apiFetch with search="   " when search is whitespace-only', async () => {
    mockApiFetch.mockResolvedValueOnce(USER_SEARCH_RESPONSE_PAGE_1.clone())

    const { result } = renderHook(
      () => useUserSearch({ search: '   ' }),
      { wrapper: createWrapper() },
    )

    await waitFor(() => expect(result.current.loading).toBe(false))

    expect(mockApiFetch).toHaveBeenCalledTimes(1)
    const callArg = mockApiFetch.mock.calls[0][0] as { path: string }
    const url = new URL(callArg.path, 'http://localhost')
    expect(url.searchParams.get('search')).toBe('   ')
    expect(result.current.results).toHaveLength(2)
  })

  it('exposes loading=true during in-flight empty-search fetch', async () => {
    // Promise we control to keep the request in flight
    let resolveFetch: (response: Response) => void
    const fetchPromise = new Promise<Response>((resolve) => { resolveFetch = resolve })
    mockApiFetch.mockReturnValueOnce(fetchPromise)

    const { result } = renderHook(
      () => useUserSearch({ search: '' }),
      { wrapper: createWrapper() },
    )

    // Loading flips true once the query starts
    await waitFor(() => expect(result.current.loading).toBe(true))

    // Resolve and confirm loading flips back to false
    resolveFetch!(new Response(JSON.stringify([]), { status: 200, headers: { 'X-WP-TotalPages': '1' } }))
    await waitFor(() => expect(result.current.loading).toBe(false))
  })

  it('does not call apiFetch when enabled is false', async () => {
    const { result } = renderHook(
      () => useUserSearch({ search: 'john', enabled: false }),
      { wrapper: createWrapper() },
    )

    await new Promise((r) => setTimeout(r, 50))

    expect(mockApiFetch).not.toHaveBeenCalled()
    expect(result.current.results).toEqual([])
  })

  it('includes who=authors in URL when restrictToAuthors is true', async () => {
    mockApiFetch.mockResolvedValueOnce(
      new Response(JSON.stringify([]), { status: 200, headers: { 'X-WP-TotalPages': '1' } }),
    )

    const { result } = renderHook(
      () => useUserSearch({ search: 'john', restrictToAuthors: true }),
      { wrapper: createWrapper() },
    )

    await waitFor(() => expect(result.current.loading).toBe(false))

    const callArg = mockApiFetch.mock.calls[0][0] as { path: string }
    const url = new URL(callArg.path, 'http://localhost')
    expect(url.searchParams.get('who')).toBe('authors')
  })

  it('omits who param in URL when restrictToAuthors is false', async () => {
    mockApiFetch.mockResolvedValueOnce(
      new Response(JSON.stringify([]), { status: 200, headers: { 'X-WP-TotalPages': '1' } }),
    )

    const { result } = renderHook(
      () => useUserSearch({ search: 'john', restrictToAuthors: false }),
      { wrapper: createWrapper() },
    )

    await waitFor(() => expect(result.current.loading).toBe(false))

    const callArg = mockApiFetch.mock.calls[0][0] as { path: string }
    const url = new URL(callArg.path, 'http://localhost')
    expect(url.searchParams.get('who')).toBeNull()
  })

  it('returns flattened results array with typed fields', async () => {
    mockApiFetch.mockResolvedValueOnce(USER_SEARCH_RESPONSE_PAGE_1.clone())

    const { result } = renderHook(
      () => useUserSearch({ search: 'john' }),
      { wrapper: createWrapper() },
    )

    await waitFor(() => expect(result.current.loading).toBe(false))

    expect(result.current.results).toEqual([
      { id: 1, name: 'John Doe', slug: 'john-doe', avatar_urls: { '96': 'https://gravatar.com/avatar/abc?s=96' } },
      { id: 2, name: 'Jane Smith', slug: 'jane-smith', avatar_urls: { '96': 'https://gravatar.com/avatar/def?s=96' } },
    ])
  })

  it('sets hasNextPage to true when totalPages > currentPage', async () => {
    mockApiFetch.mockResolvedValueOnce(USER_SEARCH_RESPONSE_PAGE_1.clone())

    const { result } = renderHook(
      () => useUserSearch({ search: 'john' }),
      { wrapper: createWrapper() },
    )

    await waitFor(() => expect(result.current.loading).toBe(false))

    expect(result.current.hasNextPage).toBe(true)
  })

  it('issues second apiFetch with page=2 after fetchNextPage', async () => {
    mockApiFetch.mockResolvedValueOnce(USER_SEARCH_RESPONSE_PAGE_1.clone())
    mockApiFetch.mockResolvedValueOnce(USER_SEARCH_RESPONSE_PAGE_2.clone())

    const { result } = renderHook(
      () => useUserSearch({ search: 'john' }),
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
    mockApiFetch.mockResolvedValueOnce(USER_SEARCH_RESPONSE_PAGE_1.clone())
    mockApiFetch.mockResolvedValueOnce(USER_SEARCH_RESPONSE_PAGE_2.clone())

    const { result } = renderHook(
      () => useUserSearch({ search: 'john' }),
      { wrapper: createWrapper() },
    )

    await waitFor(() => expect(result.current.loading).toBe(false))
    await result.current.fetchNextPage()
    await waitFor(() => expect(result.current.loading).toBe(false))

    expect(result.current.results).toHaveLength(3)
    expect(result.current.results[2]).toEqual({
      id: 3,
      name: 'Bob Jones',
      slug: 'bob-jones',
      avatar_urls: { '96': 'https://gravatar.com/avatar/ghi?s=96' },
    })
  })

  it('surfaces error when apiFetch rejects with a Response (status 403)', async () => {
    mockApiFetch.mockRejectedValueOnce(
      new Response('{"code":"rest_forbidden","message":"Forbidden"}', { status: 403 }),
    )

    const { result } = renderHook(
      () => useUserSearch({ search: 'john' }),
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

  it('includes query key with restrictToAuthors dimension', async () => {
    // Two separate hook instances with different restrictToAuthors values
    // should use different query keys (verified by requiring two separate calls)
    mockApiFetch
      .mockResolvedValueOnce(
        new Response(JSON.stringify([]), { status: 200, headers: { 'X-WP-TotalPages': '1' } }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify([]), { status: 200, headers: { 'X-WP-TotalPages': '1' } }),
      )

    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    const wrapper = ({ children }: { children: React.ReactNode }) =>
      React.createElement(QueryClientProvider, { client: queryClient }, children)

    const { result: r1 } = renderHook(
      () => useUserSearch({ search: 'john', restrictToAuthors: false }),
      { wrapper },
    )
    const { result: r2 } = renderHook(
      () => useUserSearch({ search: 'john', restrictToAuthors: true }),
      { wrapper },
    )

    await waitFor(() => expect(r1.current.loading).toBe(false))
    await waitFor(() => expect(r2.current.loading).toBe(false))

    // Two distinct apiFetch calls (different query keys → different cache entries)
    expect(mockApiFetch).toHaveBeenCalledTimes(2)
  })
})

/**
 * usePostSearch.test.ts
 *
 * Unit tests for the usePostSearch hook.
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
import { usePostSearch } from './usePostSearch'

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
const POST_SEARCH_PAGE_1_BODY = [
  { id: 1, title: 'Hello World', subtype: 'post', url: '/hello-world' },
  { id: 2, title: 'About Us', subtype: 'page', url: '/about-us' },
]

const POST_SEARCH_PAGE_2_BODY = [
  { id: 3, title: 'Contact', subtype: 'page', url: '/contact' },
]

const POST_SEARCH_RESPONSE_PAGE_1 = new Response(JSON.stringify(POST_SEARCH_PAGE_1_BODY), {
  status: 200,
  headers: { 'X-WP-TotalPages': '2' },
})

const POST_SEARCH_RESPONSE_PAGE_2 = new Response(JSON.stringify(POST_SEARCH_PAGE_2_BODY), {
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

describe('usePostSearch', () => {
  it('makes one apiFetch call with expected URL parameters when search is non-empty', async () => {
    mockApiFetch.mockResolvedValueOnce(POST_SEARCH_RESPONSE_PAGE_1.clone())

    const { result } = renderHook(
      () => usePostSearch({ search: 'hello', postType: 'post', perPage: 10 }),
      { wrapper: createWrapper() },
    )

    await waitFor(() => expect(result.current.loading).toBe(false))

    expect(mockApiFetch).toHaveBeenCalledTimes(1)
    const callArg = mockApiFetch.mock.calls[0][0] as { path: string; parse: boolean }
    expect(callArg.parse).toBe(false)
    const url = new URL(callArg.path, 'http://localhost')
    expect(url.pathname).toBe('/wp/v2/search')
    expect(url.searchParams.get('search')).toBe('hello')
    expect(url.searchParams.get('_fields')).toBe('id,title,subtype,url')
    expect(url.searchParams.get('per_page')).toBe('10')
    expect(url.searchParams.get('page')).toBe('1')
    expect(url.searchParams.get('subtype')).toBe('post')
  })

  it('calls apiFetch with search="" when search is empty (dropdown-open fetches first page)', async () => {
    mockApiFetch.mockResolvedValueOnce(POST_SEARCH_RESPONSE_PAGE_1.clone())

    const { result } = renderHook(
      () => usePostSearch({ search: '' }),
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
    mockApiFetch.mockResolvedValueOnce(POST_SEARCH_RESPONSE_PAGE_1.clone())

    const { result } = renderHook(
      () => usePostSearch({ search: '   ' }),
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
      () => usePostSearch({ search: '' }),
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
      () => usePostSearch({ search: 'hello', enabled: false }),
      { wrapper: createWrapper() },
    )

    await new Promise((r) => setTimeout(r, 50))

    expect(mockApiFetch).not.toHaveBeenCalled()
    expect(result.current.results).toEqual([])
  })

  it('returns flattened results array with typed fields', async () => {
    mockApiFetch.mockResolvedValueOnce(POST_SEARCH_RESPONSE_PAGE_1.clone())

    const { result } = renderHook(
      () => usePostSearch({ search: 'hello' }),
      { wrapper: createWrapper() },
    )

    await waitFor(() => expect(result.current.loading).toBe(false))

    expect(result.current.results).toEqual([
      { id: 1, title: 'Hello World', subtype: 'post', url: '/hello-world' },
      { id: 2, title: 'About Us', subtype: 'page', url: '/about-us' },
    ])
  })

  it('renders title.rendered when server returns WP title object shape', async () => {
    const bodyWithRendered = [
      { id: 10, title: { rendered: 'Rendered Title' }, subtype: 'post', url: '/rendered' },
    ]
    const response = new Response(JSON.stringify(bodyWithRendered), {
      status: 200,
      headers: { 'X-WP-TotalPages': '1' },
    })
    mockApiFetch.mockResolvedValueOnce(response)

    const { result } = renderHook(
      () => usePostSearch({ search: 'rendered' }),
      { wrapper: createWrapper() },
    )

    await waitFor(() => expect(result.current.loading).toBe(false))

    expect(result.current.results[0].title).toBe('Rendered Title')
  })

  it('sets hasNextPage to true when totalPages > currentPage', async () => {
    mockApiFetch.mockResolvedValueOnce(POST_SEARCH_RESPONSE_PAGE_1.clone())

    const { result } = renderHook(
      () => usePostSearch({ search: 'hello' }),
      { wrapper: createWrapper() },
    )

    await waitFor(() => expect(result.current.loading).toBe(false))

    expect(result.current.hasNextPage).toBe(true)
  })

  it('issues second apiFetch with page=2 after fetchNextPage', async () => {
    mockApiFetch.mockResolvedValueOnce(POST_SEARCH_RESPONSE_PAGE_1.clone())
    mockApiFetch.mockResolvedValueOnce(POST_SEARCH_RESPONSE_PAGE_2.clone())

    const { result } = renderHook(
      () => usePostSearch({ search: 'hello' }),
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
    mockApiFetch.mockResolvedValueOnce(POST_SEARCH_RESPONSE_PAGE_1.clone())
    mockApiFetch.mockResolvedValueOnce(POST_SEARCH_RESPONSE_PAGE_2.clone())

    const { result } = renderHook(
      () => usePostSearch({ search: 'hello' }),
      { wrapper: createWrapper() },
    )

    await waitFor(() => expect(result.current.loading).toBe(false))
    await result.current.fetchNextPage()
    await waitFor(() => expect(result.current.loading).toBe(false))

    expect(result.current.results).toHaveLength(3)
    expect(result.current.results[2]).toEqual({ id: 3, title: 'Contact', subtype: 'page', url: '/contact' })
  })

  it('surfaces error when apiFetch rejects with a Response (status 500)', async () => {
    mockApiFetch.mockRejectedValueOnce(
      new Response('{"code":"rest_error","message":"Server error"}', { status: 500 }),
    )

    const { result } = renderHook(
      () => usePostSearch({ search: 'hello' }),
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

  it('passes subtype query param when postType is array', async () => {
    mockApiFetch.mockResolvedValueOnce(
      new Response(JSON.stringify([]), { status: 200, headers: { 'X-WP-TotalPages': '1' } }),
    )

    const { result } = renderHook(
      () => usePostSearch({ search: 'test', postType: ['post', 'page'] }),
      { wrapper: createWrapper() },
    )

    await waitFor(() => expect(result.current.loading).toBe(false))

    const callArg = mockApiFetch.mock.calls[0][0] as { path: string }
    const url = new URL(callArg.path, 'http://localhost')
    expect(url.searchParams.get('subtype')).toBe('post,page')
  })

  it('omits subtype query param when postType is not specified', async () => {
    mockApiFetch.mockResolvedValueOnce(
      new Response(JSON.stringify([]), { status: 200, headers: { 'X-WP-TotalPages': '1' } }),
    )

    const { result } = renderHook(
      () => usePostSearch({ search: 'test' }),
      { wrapper: createWrapper() },
    )

    await waitFor(() => expect(result.current.loading).toBe(false))

    const callArg = mockApiFetch.mock.calls[0][0] as { path: string }
    const url = new URL(callArg.path, 'http://localhost')
    expect(url.searchParams.get('subtype')).toBeNull()
  })
})

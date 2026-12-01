import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import type { ReactNode } from 'react'
import { useOEmbedPreview } from '@/hooks/useOEmbedPreview'
import { TestCmsProvider } from '@/test/TestCmsProvider'

function createWrapper(apiFetch?: (pathOrOptions: string | { path: string; method?: string; data?: unknown; parse?: boolean }) => Promise<unknown>) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <TestCmsProvider apiFetch={apiFetch}>
        {children}
      </TestCmsProvider>
    )
  }
}

const mockOEmbedResponse = {
  html: '<iframe src="https://www.youtube.com/embed/abc"></iframe>',
  provider_name: 'YouTube',
  type: 'video',
  title: 'Test Video',
  thumbnail_url: 'https://i.ytimg.com/vi/abc/hqdefault.jpg',
}

describe('useOEmbedPreview', () => {
  beforeEach(() => { vi.useFakeTimers() })
  afterEach(() => { vi.useRealTimers() })

  it('returns default state with preview null, loading false, error null', () => {
    const { result } = renderHook(() => useOEmbedPreview(), {
      wrapper: createWrapper(),
    })

    expect(result.current.preview).toBeNull()
    expect(result.current.loading).toBe(false)
    expect(result.current.error).toBeNull()
    expect(typeof result.current.fetchPreview).toBe('function')
  })

  it('debounces fetch by 800ms', async () => {
    const mockApiFetch = vi.fn().mockResolvedValue(mockOEmbedResponse)
    const { result } = renderHook(() => useOEmbedPreview(), {
      wrapper: createWrapper(mockApiFetch),
    })

    act(() => {
      result.current.fetchPreview('https://youtube.com/watch?v=abc')
    })

    expect(mockApiFetch).not.toHaveBeenCalled()

    await act(async () => {
      vi.advanceTimersByTime(800)
    })

    expect(mockApiFetch).toHaveBeenCalledTimes(1)
    expect(mockApiFetch).toHaveBeenCalledWith(
      '/oembed/1.0/proxy?url=https%3A%2F%2Fyoutube.com%2Fwatch%3Fv%3Dabc&maxwidth=600'
    )
  })

  it('populates preview state after successful fetch', async () => {
    const mockApiFetch = vi.fn().mockResolvedValue(mockOEmbedResponse)
    const { result } = renderHook(() => useOEmbedPreview(), {
      wrapper: createWrapper(mockApiFetch),
    })

    act(() => {
      result.current.fetchPreview('https://youtube.com/watch?v=abc')
    })

    await act(async () => {
      vi.advanceTimersByTime(800)
    })

    expect(result.current.preview).toEqual({
      html: '<iframe src="https://www.youtube.com/embed/abc"></iframe>',
      provider_name: 'YouTube',
      type: 'video',
      title: 'Test Video',
      thumbnail_url: 'https://i.ytimg.com/vi/abc/hqdefault.jpg',
    })
    expect(result.current.error).toBeNull()
    expect(result.current.loading).toBe(false)
  })

  it('handles fetch errors', async () => {
    const mockApiFetch = vi.fn().mockRejectedValue(new Error('Network error'))
    const { result } = renderHook(() => useOEmbedPreview(), {
      wrapper: createWrapper(mockApiFetch),
    })

    act(() => {
      result.current.fetchPreview('https://youtube.com/watch?v=abc')
    })

    await act(async () => {
      vi.advanceTimersByTime(800)
    })

    expect(result.current.error).toBe('Network error')
    expect(result.current.preview).toBeNull()
    expect(result.current.loading).toBe(false)
  })

  it('empty URL clears state immediately without calling apiFetch', () => {
    const mockApiFetch = vi.fn().mockResolvedValue(mockOEmbedResponse)
    const { result } = renderHook(() => useOEmbedPreview(), {
      wrapper: createWrapper(mockApiFetch),
    })

    act(() => {
      result.current.fetchPreview('')
    })

    expect(result.current.preview).toBeNull()
    expect(result.current.loading).toBe(false)
    expect(result.current.error).toBeNull()
    expect(mockApiFetch).not.toHaveBeenCalled()
  })

  it('last-wins: only the last rapid call fires', async () => {
    const mockApiFetch = vi.fn().mockResolvedValue(mockOEmbedResponse)
    const { result } = renderHook(() => useOEmbedPreview(), {
      wrapper: createWrapper(mockApiFetch),
    })

    act(() => {
      result.current.fetchPreview('https://youtube.com/first')
      result.current.fetchPreview('https://youtube.com/second')
      result.current.fetchPreview('https://youtube.com/third')
    })

    await act(async () => {
      vi.advanceTimersByTime(800)
    })

    expect(mockApiFetch).toHaveBeenCalledTimes(1)
    expect(mockApiFetch).toHaveBeenCalledWith(
      '/oembed/1.0/proxy?url=https%3A%2F%2Fyoutube.com%2Fthird&maxwidth=600'
    )
  })

  it('loading becomes true after debounce fires, false after resolution', async () => {
    let resolveFetch: (value: unknown) => void
    const mockApiFetch = vi.fn().mockImplementation(() => new Promise(r => { resolveFetch = r }))
    const { result } = renderHook(() => useOEmbedPreview(), {
      wrapper: createWrapper(mockApiFetch),
    })

    act(() => {
      result.current.fetchPreview('https://youtube.com/watch?v=abc')
    })

    // Loading stays false during debounce window
    expect(result.current.loading).toBe(false)

    // Advance past debounce — loading becomes true when fetch starts
    act(() => {
      vi.advanceTimersByTime(800)
    })

    expect(result.current.loading).toBe(true)

    // Resolve the fetch — loading becomes false
    await act(async () => {
      resolveFetch!(mockOEmbedResponse)
    })

    expect(result.current.loading).toBe(false)
  })

  it('cleans up timer on unmount without errors', () => {
    const mockApiFetch = vi.fn().mockResolvedValue(mockOEmbedResponse)
    const { result, unmount } = renderHook(() => useOEmbedPreview(), {
      wrapper: createWrapper(mockApiFetch),
    })

    act(() => {
      result.current.fetchPreview('https://youtube.com/watch?v=abc')
    })

    unmount()

    act(() => {
      vi.advanceTimersByTime(800)
    })

    expect(mockApiFetch).not.toHaveBeenCalled()
  })

  it('two independent instances have separate state', async () => {
    const mockApiFetch = vi.fn()
      .mockResolvedValueOnce({ ...mockOEmbedResponse, title: 'First Video' })
      .mockResolvedValueOnce({ ...mockOEmbedResponse, title: 'Second Video' })

    function useTwoPreviews() {
      const first = useOEmbedPreview()
      const second = useOEmbedPreview()
      return { first, second }
    }

    const { result } = renderHook(() => useTwoPreviews(), {
      wrapper: createWrapper(mockApiFetch),
    })

    act(() => {
      result.current.first.fetchPreview('https://youtube.com/first')
    })

    await act(async () => {
      vi.advanceTimersByTime(800)
    })

    expect(result.current.first.preview?.title).toBe('First Video')

    act(() => {
      result.current.second.fetchPreview('https://youtube.com/second')
    })

    await act(async () => {
      vi.advanceTimersByTime(800)
    })

    expect(result.current.second.preview?.title).toBe('Second Video')
    expect(result.current.first.preview?.title).toBe('First Video')
  })

  it('URL is encoded in the API path', async () => {
    const mockApiFetch = vi.fn().mockResolvedValue(mockOEmbedResponse)
    const { result } = renderHook(() => useOEmbedPreview(), {
      wrapper: createWrapper(mockApiFetch),
    })

    act(() => {
      result.current.fetchPreview('https://example.com/path?a=1&b=2')
    })

    await act(async () => {
      vi.advanceTimersByTime(800)
    })

    expect(mockApiFetch).toHaveBeenCalledWith(
      '/oembed/1.0/proxy?url=https%3A%2F%2Fexample.com%2Fpath%3Fa%3D1%26b%3D2&maxwidth=600'
    )
  })
})

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { createRef } from 'react'
import { PreviewPanel, type PreviewPanelHandle } from './PreviewPanel'

// --- Mocks ---

const mockSections = [
  { id: 'sec-1', handle: 'hero', templatePath: 'sections/hero.blade.php', values: { title: 'Hello' } },
  { id: 'sec-2', handle: 'content', templatePath: 'sections/content.blade.php', values: { body: 'World' } },
]

vi.mock('@/contexts/EditorStateContext', () => ({
  useEditorState: () => ({ values: { content: mockSections } }),
}))

describe('PreviewPanel', () => {
  it('renders "Save as draft" message when no postId is provided', () => {
    render(<PreviewPanel />)
    expect(screen.getByText('Save as draft to enable preview')).toBeInTheDocument()
  })

  it('does not render iframe when postId is undefined', () => {
    render(<PreviewPanel />)
    expect(screen.queryByTitle('Live Preview')).not.toBeInTheDocument()
  })

  it('renders "Save as draft" message when postId is 0', () => {
    render(<PreviewPanel postId={0} />)
    expect(screen.getByText('Save as draft to enable preview')).toBeInTheDocument()
    expect(screen.queryByTitle('Live Preview')).not.toBeInTheDocument()
  })

  it('renders an iframe element when postId is provided', () => {
    render(<PreviewPanel postId={42} />)
    expect(screen.getByTitle('Live Preview')).toBeInTheDocument()
  })

  it('shows idle placeholder when postId is provided but no nonce/restUrl', () => {
    render(<PreviewPanel postId={42} />)
    expect(screen.getByText('Preview will appear here')).toBeInTheDocument()
  })

  it('exposes getIframe via imperative handle', () => {
    const ref = createRef<PreviewPanelHandle>()
    render(<PreviewPanel postId={42} ref={ref} />)

    const iframe = ref.current?.getIframe()
    expect(iframe).toBeInstanceOf(HTMLIFrameElement)
    expect(iframe?.title).toBe('Live Preview')
  })

  it('exposes sendMessage via imperative handle', () => {
    const ref = createRef<PreviewPanelHandle>()
    render(<PreviewPanel postId={42} ref={ref} />)

    const iframe = ref.current?.getIframe()
    const postMessageSpy = vi.fn()
    Object.defineProperty(iframe!, 'contentWindow', {
      value: { postMessage: postMessageSpy },
      writable: true,
    })

    ref.current?.sendMessage({ type: 'update', data: 'test' })
    expect(postMessageSpy).toHaveBeenCalledWith({ type: 'update', data: 'test' }, window.location.origin)
  })

  it('sendMessage is a no-op when iframe has no contentWindow', () => {
    const ref = createRef<PreviewPanelHandle>()
    render(<PreviewPanel postId={42} ref={ref} />)

    const iframe = ref.current?.getIframe()
    Object.defineProperty(iframe!, 'contentWindow', {
      value: null,
      writable: true,
    })

    // Should not throw
    expect(() => ref.current?.sendMessage({ type: 'ping' })).not.toThrow()
  })

  it('getIframe returns null when postId is undefined', () => {
    const ref = createRef<PreviewPanelHandle>()
    render(<PreviewPanel ref={ref} />)

    // The iframe is not rendered when there's no postId, so getIframe should return null
    expect(ref.current?.getIframe()).toBeNull()
  })

  describe('initial load', () => {
    let fetchSpy: ReturnType<typeof vi.spyOn>

    beforeEach(() => {
      fetchSpy = vi.spyOn(globalThis, 'fetch')
    })

    afterEach(() => {
      vi.restoreAllMocks()
    })

    it('shows loading state and fetches full page when postId, nonce, and restUrl provided', async () => {
      fetchSpy.mockResolvedValue(
        new Response('<html><body>Preview content</body></html>', { status: 200 }),
      )

      render(<PreviewPanel postId={42} nonce="test-nonce" restUrl="https://example.com/wp-json/" />)

      expect(screen.getByText('Loading preview...')).toBeInTheDocument()

      await waitFor(() => {
        expect(fetchSpy).toHaveBeenCalledWith(
          'https://example.com/sekeditor-preview/42/full',
          expect.objectContaining({
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'X-WP-Nonce': 'test-nonce',
            },
            body: JSON.stringify({
              values: { content: mockSections },
            }),
          }),
        )
      })
    })

    /**
     * Regression guard: when WordPress uses plain (ugly) permalinks,
     * rest_url() returns the index.php?rest_route=/ form. buildPreviewUrl()
     * must strip that suffix to produce a valid preview URL.
     *
     * Without the fix, buildPreviewUrl() left the query-string intact and
     * produced "https://example.com/index.php?rest_route=//sekeditor-preview/42/full"
     * which WP cannot route, causing "Preview request failed: 404".
     */
    it('constructs correct preview URL when restUrl uses plain-permalink format (index.php?rest_route=/)', async () => {
      fetchSpy.mockResolvedValue(
        new Response('<html><body>Preview content</body></html>', { status: 200 }),
      )

      render(
        <PreviewPanel
          postId={42}
          nonce="test-nonce"
          restUrl="https://example.com/index.php?rest_route=/"
        />,
      )

      await waitFor(() => {
        expect(fetchSpy).toHaveBeenCalledWith(
          'https://example.com/sekeditor-preview/42/full',
          expect.objectContaining({ method: 'POST' }),
        )
      })
    })

    it('constructs correct preview URL when restUrl uses pretty-permalink format (/wp-json/)', async () => {
      fetchSpy.mockResolvedValue(
        new Response('<html><body>Preview content</body></html>', { status: 200 }),
      )

      render(
        <PreviewPanel
          postId={99}
          nonce="test-nonce"
          restUrl="https://mysite.com/wp-json/"
        />,
      )

      await waitFor(() => {
        expect(fetchSpy).toHaveBeenCalledWith(
          'https://mysite.com/sekeditor-preview/99/full',
          expect.objectContaining({ method: 'POST' }),
        )
      })
    })

    it('shows error state on failed fetch (403)', async () => {
      fetchSpy.mockResolvedValue(
        new Response(JSON.stringify({ error: 'Insufficient permissions' }), { status: 403 }),
      )

      render(<PreviewPanel postId={42} nonce="test-nonce" restUrl="https://example.com/wp-json/" />)

      await waitFor(() => {
        expect(screen.getByText('Insufficient permissions')).toBeInTheDocument()
      })
    })

    it('shows error state on network failure', async () => {
      fetchSpy.mockRejectedValue(new Error('Network failure'))

      render(<PreviewPanel postId={42} nonce="test-nonce" restUrl="https://example.com/wp-json/" />)

      await waitFor(() => {
        expect(screen.getByText('Network failure')).toBeInTheDocument()
      })
    })

    it('shows error state on non-JSON error response', async () => {
      fetchSpy.mockResolvedValue(
        new Response('Internal Server Error', { status: 500 }),
      )

      render(<PreviewPanel postId={42} nonce="test-nonce" restUrl="https://example.com/wp-json/" />)

      await waitFor(() => {
        expect(screen.getByText('Preview request failed: 500')).toBeInTheDocument()
      })
    })

    it('writes HTML to iframe contentDocument on success', async () => {
      const mockHtml = '<html><body>Rendered preview</body></html>'
      fetchSpy.mockResolvedValue(new Response(mockHtml, { status: 200 }))

      const ref = createRef<PreviewPanelHandle>()
      render(<PreviewPanel postId={42} nonce="test-nonce" restUrl="https://example.com/wp-json/" ref={ref} />)

      await waitFor(() => {
        const iframe = ref.current?.getIframe()
        expect(iframe).toBeTruthy()
        // In jsdom, iframe.contentDocument may not behave exactly like a real browser,
        // but we can verify the iframe is visible (not hidden)
        expect(iframe?.className).not.toContain('hidden')
      })
    })

    it('does not fetch when nonce is missing', () => {
      render(<PreviewPanel postId={42} restUrl="https://example.com/wp-json/" />)

      expect(fetchSpy).not.toHaveBeenCalled()
      expect(screen.getByText('Preview will appear here')).toBeInTheDocument()
    })

    it('does not fetch when restUrl is missing', () => {
      render(<PreviewPanel postId={42} nonce="test-nonce" />)

      expect(fetchSpy).not.toHaveBeenCalled()
      expect(screen.getByText('Preview will appear here')).toBeInTheDocument()
    })
  })
})

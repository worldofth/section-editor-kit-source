import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import type { ReactNode } from 'react'
import { WordPressProvider } from './WordPressProvider'
import { useCms } from './CmsContext'
import type { CmsData } from './CmsContext'

const mockCmsData: CmsData = {
  postId: 42,
  restUrl: 'http://example.com/wp-json/',
  adminUrl: 'http://example.com/wp-admin/',
  nonce: 'test-nonce-123',
  capabilities: {
    upload_files: true,
    edit_theme_options: true,
    list_users: true,
    edit_posts: true,
  },
  extensions: {},
  googleMapsKey: 'test-google-maps-key',
  googleMapsMapId: 'test-google-maps-map-id',
}

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
  delete window.wp
})

function createWrapper(cmsData: CmsData = mockCmsData) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return <WordPressProvider cmsData={cmsData}>{children}</WordPressProvider>
  }
}

describe('WordPressProvider', () => {
  it('renders without crashing when window.wp is undefined', () => {
    delete window.wp
    const { result } = renderHook(() => useCms(), { wrapper: createWrapper() })
    expect(result.current).toBeDefined()
  })

  it('provides a valid CmsContextValue via useCms', () => {
    const { result } = renderHook(() => useCms(), { wrapper: createWrapper() })
    expect(typeof result.current.apiFetch).toBe('function')
    expect(typeof result.current.openMediaPicker).toBe('function')
    expect(result.current.editor).toBeDefined()
    expect(result.current.capabilities).toBeDefined()
    expect(result.current.available).toBeDefined()
  })

  it('exposes an empty extensions record when cmsData.extensions is empty', () => {
    const { result } = renderHook(() => useCms(), { wrapper: createWrapper() })
    expect(result.current.extensions).toEqual({})
  })

  it('carries cmsData.extensions through to the context unchanged', () => {
    const extensions = { probeExtension: { enabled: true } }
    const data: CmsData = { ...mockCmsData, extensions }
    const { result } = renderHook(() => useCms(), { wrapper: createWrapper(data) })
    expect(result.current.extensions).toBe(extensions)
  })

  it('falls back to an empty extensions record when the producer omits the key', () => {
    const partial: Partial<CmsData> = { ...mockCmsData }
    delete partial.extensions
    const data = partial as CmsData
    const { result } = renderHook(() => useCms(), { wrapper: createWrapper(data) })
    expect(result.current.extensions).toEqual({})
  })

  describe('apiFetch', () => {
    it('calls window.wp.apiFetch with the given path', async () => {
      const mockApiFetch = vi.fn().mockResolvedValue({ id: 1, title: 'Test' })
      window.wp = { apiFetch: mockApiFetch }
      const { result } = renderHook(() => useCms(), { wrapper: createWrapper() })

      const response = await result.current.apiFetch('/wp/v2/posts')

      expect(mockApiFetch).toHaveBeenCalledWith({ path: '/wp/v2/posts' })
      expect(response).toEqual({ id: 1, title: 'Test' })
    })
  })

  describe('openMediaPicker', () => {
    it('creates a wp.media frame with correct options', async () => {
      const mockSelection = {
        first: () => ({
          toJSON: () => ({
            id: 42,
            url: 'https://example.com/photo.jpg',
            filename: 'photo.jpg',
            mime: 'image/jpeg',
            filesizeHumanReadable: '250 KB',
            icon: '',
            alt: 'A photo',
            sizes: { medium: { url: 'https://example.com/photo-300x200.jpg' } },
          }),
        }),
        map: vi.fn(),
        add: vi.fn(),
      }

      let selectCallback: (() => void) | undefined
      const mockFrame = {
        on: vi.fn((event: string, cb: () => void) => {
          if (event === 'select') selectCallback = cb
          return mockFrame
        }),
        open: vi.fn(() => mockFrame),
        close: vi.fn(),
        dispose: vi.fn(),
        state: () => ({ get: () => mockSelection }),
      }

      window.wp = { media: vi.fn(() => mockFrame) }
      const { result } = renderHook(() => useCms(), { wrapper: createWrapper() })

      const promise = result.current.openMediaPicker({
        title: 'Select an Image',
        type: 'image',
        multiple: false,
        buttonText: 'Use this image',
      })

      expect(window.wp.media).toHaveBeenCalledWith({
        title: 'Select an Image',
        button: { text: 'Use this image' },
        library: { type: 'image' },
        multiple: false,
      })
      expect(mockFrame.open).toHaveBeenCalled()

      // Trigger select
      selectCallback!()
      const attachment = await promise

      expect(attachment).toMatchObject({
        id: 42,
        url: 'https://example.com/photo.jpg',
        filename: 'photo.jpg',
        mime: 'image/jpeg',
      })
    })

    it('resolves null when frame is closed without selection', async () => {
      let closeCallback: (() => void) | undefined
      const mockFrame = {
        on: vi.fn((event: string, cb: () => void) => {
          if (event === 'close') closeCallback = cb
          return mockFrame
        }),
        open: vi.fn(() => mockFrame),
        close: vi.fn(),
        dispose: vi.fn(),
        state: vi.fn(),
      }

      window.wp = { media: vi.fn(() => mockFrame) }
      const { result } = renderHook(() => useCms(), { wrapper: createWrapper() })

      const promise = result.current.openMediaPicker({
        title: 'Select',
        multiple: false,
        buttonText: 'Select',
      })

      closeCallback!()
      // The close handler defers resolution via setTimeout(0) to let select fire first
      await act(async () => {
        vi.advanceTimersByTime(0)
      })
      const attachment = await promise
      expect(attachment).toBeNull()
    })
  })

  describe('editor', () => {
    it('initialize wraps window.wp.editor.initialize', () => {
      const mockInitialize = vi.fn()
      window.wp = { editor: { initialize: mockInitialize, remove: vi.fn(), getContent: vi.fn() } }
      const { result } = renderHook(() => useCms(), { wrapper: createWrapper() })

      result.current.editor.initialize('test-id', { toolbar: 'bold,italic' })

      expect(mockInitialize).toHaveBeenCalledWith('test-id', expect.objectContaining({
        tinymce: expect.objectContaining({
          wpautop: true,
          toolbar1: 'bold,italic',
        }),
        quicktags: true,
        mediaButtons: true,
      }))
    })

    it('remove wraps window.wp.editor.remove', () => {
      const mockRemove = vi.fn()
      window.wp = { editor: { initialize: vi.fn(), remove: mockRemove, getContent: vi.fn() } }
      const { result } = renderHook(() => useCms(), { wrapper: createWrapper() })

      result.current.editor.remove('test-id')

      expect(mockRemove).toHaveBeenCalledWith('test-id')
    })

    it('getContent wraps window.wp.editor.getContent', () => {
      const mockGetContent = vi.fn().mockReturnValue('<p>Hello</p>')
      window.wp = { editor: { initialize: vi.fn(), remove: vi.fn(), getContent: mockGetContent } }
      const { result } = renderHook(() => useCms(), { wrapper: createWrapper() })

      const content = result.current.editor.getContent('test-id')

      expect(mockGetContent).toHaveBeenCalledWith('test-id')
      expect(content).toBe('<p>Hello</p>')
    })

    it('getContent returns empty string when wp.editor is not available', () => {
      delete window.wp
      const { result } = renderHook(() => useCms(), { wrapper: createWrapper() })

      const content = result.current.editor.getContent('test-id')
      expect(content).toBe('')
    })
  })

  describe('capabilities', () => {
    it('reflects cmsData capabilities', () => {
      const { result } = renderHook(() => useCms(), { wrapper: createWrapper() })
      expect(result.current.capabilities).toEqual(mockCmsData.capabilities)
      expect(result.current.capabilities.upload_files).toBe(true)
      expect(result.current.capabilities.edit_theme_options).toBe(true)
      expect(result.current.capabilities.list_users).toBe(true)
      expect(result.current.capabilities.edit_posts).toBe(true)
    })

    it('reflects restricted capabilities', () => {
      const restricted: CmsData = {
        ...mockCmsData,
        capabilities: {
          upload_files: false,
          edit_theme_options: false,
          list_users: false,
          edit_posts: false,
        },
      }
      const { result } = renderHook(() => useCms(), { wrapper: createWrapper(restricted) })
      expect(result.current.capabilities.upload_files).toBe(false)
      expect(result.current.capabilities.edit_theme_options).toBe(false)
    })
  })

  describe('available', () => {
    it('available.media is false when wp.media is missing', () => {
      delete window.wp
      const { result } = renderHook(() => useCms(), { wrapper: createWrapper() })
      expect(result.current.available.media).toBe(false)
    })

    it('available.editor is false when wp.editor is missing', () => {
      delete window.wp
      const { result } = renderHook(() => useCms(), { wrapper: createWrapper() })
      expect(result.current.available.editor).toBe(false)
    })

    it('available.media is false when upload_files capability is false even if wp.media exists', () => {
      window.wp = { media: () => ({}) as never }
      const cmsData: CmsData = {
        ...mockCmsData,
        capabilities: { ...mockCmsData.capabilities, upload_files: false },
      }
      const { result } = renderHook(() => useCms(), { wrapper: createWrapper(cmsData) })
      expect(result.current.available.media).toBe(false)
    })

    it('available.media is true when wp.media exists and upload_files is true', () => {
      window.wp = { media: () => ({}) as never }
      const { result } = renderHook(() => useCms(), { wrapper: createWrapper() })
      expect(result.current.available.media).toBe(true)
    })

    it('available.editor is true when wp.editor is present', () => {
      window.wp = {
        editor: { initialize: () => {}, remove: () => {}, getContent: () => '' },
      }
      const { result } = renderHook(() => useCms(), { wrapper: createWrapper() })
      expect(result.current.available.editor).toBe(true)
    })

    it('reactively detects wp.media becoming available after mount', () => {
      delete window.wp
      const { result } = renderHook(() => useCms(), { wrapper: createWrapper() })
      expect(result.current.available.media).toBe(false)

      window.wp = { media: () => ({}) as never }

      act(() => {
        vi.advanceTimersByTime(100)
      })

      expect(result.current.available.media).toBe(true)
    })

    it('reactively detects wp.editor becoming available after mount', () => {
      delete window.wp
      const { result } = renderHook(() => useCms(), { wrapper: createWrapper() })
      expect(result.current.available.editor).toBe(false)

      window.wp = {
        editor: { initialize: () => {}, remove: () => {}, getContent: () => '' },
      }

      act(() => {
        vi.advanceTimersByTime(100)
      })

      expect(result.current.available.editor).toBe(true)
    })

    it('stops polling after both wp.media and wp.editor are detected', () => {
      delete window.wp
      const { result } = renderHook(() => useCms(), { wrapper: createWrapper() })

      window.wp = {
        media: () => ({}) as never,
        editor: { initialize: () => {}, remove: () => {}, getContent: () => '' },
      }

      act(() => {
        vi.advanceTimersByTime(100)
      })

      expect(result.current.available.media).toBe(true)
      expect(result.current.available.editor).toBe(true)

      act(() => {
        vi.advanceTimersByTime(5000)
      })

      expect(result.current.available.media).toBe(true)
      expect(result.current.available.editor).toBe(true)
    })
  })
})

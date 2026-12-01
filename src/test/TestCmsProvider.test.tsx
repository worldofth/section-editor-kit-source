import { render } from '@testing-library/react'
import { TestCmsProvider } from './TestCmsProvider'
import {
  useCms,
  useCmsCapabilities,
} from '@/contexts/CmsContext'

function CmsInspector({ onValue }: { onValue: (value: ReturnType<typeof useCms>) => void }) {
  onValue(useCms())
  return null
}

function renderWithCms(props: Omit<Parameters<typeof TestCmsProvider>[0], 'children'> = {}) {
  let captured: ReturnType<typeof useCms> | undefined
  render(
    <TestCmsProvider {...props}>
      <CmsInspector onValue={(v) => { captured = v }} />
    </TestCmsProvider>,
  )
  return captured!
}

describe('TestCmsProvider', () => {
  it('provides default unavailable values when no overrides are given', () => {
    const value = renderWithCms()

    expect(value.available.media).toBe(false)
    expect(value.available.editor).toBe(false)
    expect(typeof value.apiFetch).toBe('function')
    expect(typeof value.openMediaPicker).toBe('function')
    expect(typeof value.editor.initialize).toBe('function')
    expect(typeof value.editor.remove).toBe('function')
    expect(typeof value.editor.getContent).toBe('function')
    expect(value.capabilities.upload_files).toBe(false)
    expect(value.capabilities.edit_theme_options).toBe(false)
    expect(value.capabilities.list_users).toBe(false)
    expect(value.capabilities.edit_posts).toBe(false)
  })

  it('merges partial available overrides with defaults', () => {
    const value = renderWithCms({ available: { media: true } })

    expect(value.available.media).toBe(true)
    expect(value.available.editor).toBe(false)
  })

  it('merges partial capabilities overrides with defaults', () => {
    const value = renderWithCms({ capabilities: { upload_files: true } })

    expect(value.capabilities.upload_files).toBe(true)
    expect(value.capabilities.edit_theme_options).toBe(false)
    expect(value.capabilities.list_users).toBe(false)
    expect(value.capabilities.edit_posts).toBe(false)
  })

  it('accepts openMediaPicker override', () => {
    const mockPicker = vi.fn().mockResolvedValue(null)
    const value = renderWithCms({ openMediaPicker: mockPicker })

    expect(value.openMediaPicker).toBe(mockPicker)
  })

  it('accepts apiFetch override', () => {
    const mockFetch = vi.fn().mockResolvedValue([])
    const value = renderWithCms({ apiFetch: mockFetch })

    expect(value.apiFetch).toBe(mockFetch)
  })

  it('accepts editor partial override', () => {
    const mockGetContent = vi.fn().mockReturnValue('<p>Test</p>')
    const value = renderWithCms({ editor: { getContent: mockGetContent } })

    expect(value.editor.getContent).toBe(mockGetContent)
    expect(typeof value.editor.initialize).toBe('function')
    expect(typeof value.editor.remove).toBe('function')
  })

  it('supports multiple overrides simultaneously', () => {
    const mockPicker = vi.fn().mockResolvedValue(null)
    const mockFetch = vi.fn().mockResolvedValue([])

    const value = renderWithCms({
      openMediaPicker: mockPicker,
      apiFetch: mockFetch,
      available: { media: true, editor: true },
      capabilities: { upload_files: true, edit_posts: true },
    })

    expect(value.openMediaPicker).toBe(mockPicker)
    expect(value.apiFetch).toBe(mockFetch)
    expect(value.available.media).toBe(true)
    expect(value.available.editor).toBe(true)
    expect(value.capabilities.upload_files).toBe(true)
    expect(value.capabilities.edit_posts).toBe(true)
    expect(value.capabilities.edit_theme_options).toBe(false)
  })

  it('provides values accessible via useCmsCapabilities hook', () => {
    let captured: ReturnType<typeof useCmsCapabilities> | undefined

    function CapsInspector({ onValue }: { onValue: (v: ReturnType<typeof useCmsCapabilities>) => void }) {
      onValue(useCmsCapabilities())
      return null
    }

    render(
      <TestCmsProvider capabilities={{ upload_files: true, list_users: true }}>
        <CapsInspector onValue={(v) => { captured = v }} />
      </TestCmsProvider>,
    )

    expect(captured!.upload_files).toBe(true)
    expect(captured!.list_users).toBe(true)
    expect(captured!.edit_theme_options).toBe(false)
    expect(captured!.edit_posts).toBe(false)
  })
})

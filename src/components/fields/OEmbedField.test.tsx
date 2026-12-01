import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor, act, fireEvent } from '@testing-library/react'
import { OEmbedField } from './OEmbedField'
import { TestCmsProvider } from '@/test/TestCmsProvider'
import type { SectionConfigField } from '@/types/index'

const oembedConfig: SectionConfigField = {
  handle: 'video',
  label: 'Video URL',
  type: 'oembed',
}

const oembedConfigWithDescription: SectionConfigField = {
  ...oembedConfig,
  description: 'Paste a YouTube or Vimeo URL',
}

const defaultProps = {
  config: oembedConfig,
  path: [0, 'video'] as (string | number)[],
  value: '',
  errors: [],
  onChange: vi.fn(),
  onBlur: vi.fn(),
}

const mockOEmbedResult = {
  html: '<iframe src="https://www.youtube.com/embed/abc123"></iframe>',
  provider_name: 'YouTube',
  type: 'video',
  title: 'Test Video',
  thumbnail_url: 'https://img.youtube.com/vi/abc123/0.jpg',
}

function createMockApiFetch(result = mockOEmbedResult) {
  return vi.fn().mockResolvedValue(result)
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('OEmbedField', () => {
  it('renders label and input with correct ID', () => {
    render(
      <TestCmsProvider available={{ editor: true }}>
        <OEmbedField {...defaultProps} />
      </TestCmsProvider>,
    )
    expect(screen.getByText('Video URL')).toBeInTheDocument()
    const input = screen.getByRole('textbox')
    expect(input).toHaveAttribute('id', 'field-0.video')
  })

  it('renders description when provided', () => {
    render(
      <TestCmsProvider available={{ editor: true }}>
        <OEmbedField {...defaultProps} config={oembedConfigWithDescription} />
      </TestCmsProvider>,
    )
    expect(screen.getByText('Paste a YouTube or Vimeo URL')).toBeInTheDocument()
  })

  it('URL input onChange updates value and calls fetchPreview', () => {
    vi.useFakeTimers()
    const onChange = vi.fn()
    const mockApiFetch = createMockApiFetch()

    render(
      <TestCmsProvider apiFetch={mockApiFetch} available={{ editor: true }}>
        <OEmbedField {...defaultProps} onChange={onChange} />
      </TestCmsProvider>,
    )

    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: 'https://youtube.com/watch?v=abc' },
    })

    expect(onChange).toHaveBeenCalledWith('https://youtube.com/watch?v=abc')

    // After debounce, apiFetch should be called
    act(() => {
      vi.advanceTimersByTime(900)
    })

    expect(mockApiFetch).toHaveBeenCalled()
    vi.useRealTimers()
  })

  it('preview panel renders HTML when preview is available', async () => {
    const mockApiFetch = createMockApiFetch()
    const onChange = vi.fn()

    render(
      <TestCmsProvider apiFetch={mockApiFetch} available={{ editor: true }}>
        <OEmbedField
          {...defaultProps}
          onChange={onChange}
          value="https://youtube.com/watch?v=abc123"
        />
      </TestCmsProvider>,
    )

    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: 'https://youtube.com/watch?v=abc123x' },
    })

    // Wait for debounce (800ms) + async resolution with real timers
    await waitFor(() => {
      expect(screen.getByText(/YouTube/)).toBeInTheDocument()
    }, { timeout: 3000 })

    // The embed HTML should be rendered
    const embedContainer = document.querySelector('[style*="max-width"]')
    expect(embedContainer?.innerHTML).toContain('iframe')
  })

  it('provider name and title display in preview metadata', async () => {
    const mockApiFetch = createMockApiFetch()
    const onChange = vi.fn()

    render(
      <TestCmsProvider apiFetch={mockApiFetch} available={{ editor: true }}>
        <OEmbedField
          {...defaultProps}
          onChange={onChange}
          value="https://youtube.com/watch?v=abc123"
        />
      </TestCmsProvider>,
    )

    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: 'https://youtube.com/watch?v=abc123x' },
    })

    await waitFor(() => {
      expect(screen.getByText(/YouTube - Test Video/)).toBeInTheDocument()
    }, { timeout: 3000 })
  })

  it('loading spinner shows during fetch', async () => {
    // Create a mock that never resolves to keep loading state
    let resolveApiFetch: (value: unknown) => void
    const mockApiFetch = vi.fn().mockReturnValue(
      new Promise((resolve) => { resolveApiFetch = resolve })
    )
    const onChange = vi.fn()

    render(
      <TestCmsProvider apiFetch={mockApiFetch} available={{ editor: true }}>
        <OEmbedField
          {...defaultProps}
          onChange={onChange}
          value="https://youtube.com/watch?v=abc123"
        />
      </TestCmsProvider>,
    )

    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: 'https://youtube.com/watch?v=abc123x' },
    })

    // Wait for debounce to fire and loading to appear
    await waitFor(() => {
      expect(screen.getByText('Loading preview...')).toBeInTheDocument()
    }, { timeout: 3000 })

    // Clean up by resolving
    await act(async () => {
      resolveApiFetch!(mockOEmbedResult)
    })
  })

  it('error/no-preview message after failed fetch', async () => {
    const mockApiFetch = vi.fn().mockRejectedValue(new Error('Not found'))
    const onChange = vi.fn()

    render(
      <TestCmsProvider apiFetch={mockApiFetch} available={{ editor: true }}>
        <OEmbedField
          {...defaultProps}
          onChange={onChange}
          value="https://example.com/not-embeddable"
        />
      </TestCmsProvider>,
    )

    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: 'https://example.com/not-embeddable-x' },
    })

    await waitFor(() => {
      expect(screen.getByText('Not found')).toBeInTheDocument()
    }, { timeout: 3000 })
  })

  it('disabled state (available.editor = false) shows URL as clickable link', () => {
    render(
      <TestCmsProvider available={{ editor: false }}>
        <OEmbedField
          {...defaultProps}
          value="https://youtube.com/watch?v=abc123"
        />
      </TestCmsProvider>,
    )

    const link = screen.getByRole('link')
    expect(link).toHaveAttribute('href', 'https://youtube.com/watch?v=abc123')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveTextContent('https://youtube.com/watch?v=abc123')
    // No input should be rendered
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
  })

  it('empty value shows placeholder input with no preview panel', () => {
    render(
      <TestCmsProvider available={{ editor: true }}>
        <OEmbedField {...defaultProps} value="" />
      </TestCmsProvider>,
    )

    expect(screen.getByRole('textbox')).toBeInTheDocument()
    // No preview panel should be shown
    expect(screen.queryByText('Loading preview...')).not.toBeInTheDocument()
    expect(screen.queryByText('No preview available')).not.toBeInTheDocument()
  })

  it('renders field errors after blur', () => {
    const errors = [
      { fieldPath: [0, 'video'], message: 'URL is required', rule: 'required' as const },
    ]

    render(
      <TestCmsProvider available={{ editor: true }}>
        <OEmbedField {...defaultProps} errors={errors} />
      </TestCmsProvider>,
    )

    // Errors only show after dirty state
    expect(screen.queryByText('URL is required')).not.toBeInTheDocument()

    // Trigger blur to make field dirty
    fireEvent.blur(screen.getByRole('textbox'))

    expect(screen.getByText('URL is required')).toBeInTheDocument()
  })
})

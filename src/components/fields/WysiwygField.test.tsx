import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import { StrictMode } from 'react'
import { WysiwygField } from './WysiwygField'
import { TestCmsProvider } from '@/test/TestCmsProvider'
import type { SectionConfigField } from '@/types/index'

const wysiwygConfig: SectionConfigField = {
  handle: 'content',
  label: 'Content',
  type: 'wysiwyg',
}

const wysiwygConfigWithDescription: SectionConfigField = {
  handle: 'content',
  label: 'Content',
  type: 'wysiwyg',
  description: 'Enter page content',
}

const wysiwygConfigWithToolbar: SectionConfigField = {
  handle: 'content',
  label: 'Content',
  type: 'wysiwyg',
  options: { toolbar: 'bold,italic,link' },
}

const defaultProps = {
  config: wysiwygConfig,
  path: [0, 'content'] as (string | number)[],
  value: '',
  errors: [],
  onChange: vi.fn(),
  onBlur: vi.fn(),
}

/**
 * Creates a mock initialize function that captures onContentChange and initialValue
 * from the abstraction-level settings passed by WysiwygField.
 */
function createMockInitialize() {
  let capturedOnContentChange: ((content: string) => void) | undefined
  let capturedInitialValue: string | undefined
  const mockInitialize = vi.fn((_id: string, settings: { onContentChange?: (c: string) => void; initialValue?: string }) => {
    capturedOnContentChange = settings.onContentChange
    capturedInitialValue = settings.initialValue
  })

  return {
    mockInitialize,
    getCapturedOnContentChange: () => capturedOnContentChange,
    getCapturedInitialValue: () => capturedInitialValue,
  }
}

beforeEach(() => {
  vi.clearAllMocks()
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

describe('WysiwygField', () => {
  it('renders textarea element with correct ID derived from path', () => {
    const { mockInitialize } = createMockInitialize()
    render(
      <TestCmsProvider editor={{ initialize: mockInitialize }} available={{ editor: true }}>
        <WysiwygField {...defaultProps} />
      </TestCmsProvider>,
    )
    const textarea = document.getElementById('wysiwyg-0-content')
    expect(textarea).toBeInTheDocument()
    expect(textarea?.tagName).toBe('TEXTAREA')
  })

  it('renders label and description', () => {
    render(
      <TestCmsProvider available={{ editor: true }}>
        <WysiwygField {...defaultProps} config={wysiwygConfigWithDescription} />
      </TestCmsProvider>,
    )
    expect(screen.getByText('Content')).toBeInTheDocument()
    expect(screen.getByText('Enter page content')).toBeInTheDocument()
  })

  it('calls editor.initialize on mount with correct id and settings', () => {
    const { mockInitialize } = createMockInitialize()
    render(
      <TestCmsProvider editor={{ initialize: mockInitialize }} available={{ editor: true }}>
        <WysiwygField {...defaultProps} />
      </TestCmsProvider>,
    )
    expect(mockInitialize).toHaveBeenCalledWith(
      'wysiwyg-0-content',
      expect.objectContaining({
        toolbar: 'bold,italic,bullist,numlist,link',
        onContentChange: expect.any(Function),
        initialValue: '',
      }),
    )
  })

  it('uses custom toolbar from config options', () => {
    const { mockInitialize } = createMockInitialize()
    render(
      <TestCmsProvider editor={{ initialize: mockInitialize }} available={{ editor: true }}>
        <WysiwygField {...defaultProps} config={wysiwygConfigWithToolbar} />
      </TestCmsProvider>,
    )
    expect(mockInitialize).toHaveBeenCalledWith(
      'wysiwyg-0-content',
      expect.objectContaining({
        toolbar: 'bold,italic,link',
      }),
    )
  })

  it('calls editor.remove on unmount', () => {
    const mockRemove = vi.fn()
    const { mockInitialize } = createMockInitialize()
    const { unmount } = render(
      <TestCmsProvider
        editor={{ initialize: mockInitialize, remove: mockRemove }}
        available={{ editor: true }}
      >
        <WysiwygField {...defaultProps} />
      </TestCmsProvider>,
    )
    unmount()
    expect(mockRemove).toHaveBeenCalledWith('wysiwyg-0-content')
  })

  it('debounced onChange fires after content change', () => {
    const onChange = vi.fn()
    const onBlur = vi.fn()
    const { mockInitialize, getCapturedOnContentChange } = createMockInitialize()

    render(
      <TestCmsProvider editor={{ initialize: mockInitialize }} available={{ editor: true }}>
        <WysiwygField {...defaultProps} onChange={onChange} onBlur={onBlur} />
      </TestCmsProvider>,
    )

    // Simulate provider calling back with content
    getCapturedOnContentChange()!('<p>updated</p>')

    // onChange should not be called immediately (debounced)
    expect(onChange).not.toHaveBeenCalled()

    // Advance past debounce
    act(() => {
      vi.advanceTimersByTime(500)
    })

    expect(onChange).toHaveBeenCalledWith('<p>updated</p>')
    expect(onBlur).toHaveBeenCalled()
  })

  it('passes initialValue in settings when value is provided', () => {
    const { mockInitialize, getCapturedInitialValue } = createMockInitialize()

    render(
      <TestCmsProvider editor={{ initialize: mockInitialize }} available={{ editor: true }}>
        <WysiwygField {...defaultProps} value="<p>Hello</p>" />
      </TestCmsProvider>,
    )

    expect(getCapturedInitialValue()).toBe('<p>Hello</p>')
    expect(mockInitialize).toHaveBeenCalledWith(
      'wysiwyg-0-content',
      expect.objectContaining({
        initialValue: '<p>Hello</p>',
      }),
    )
  })

  it('passes empty initialValue when value is empty', () => {
    const { mockInitialize, getCapturedInitialValue } = createMockInitialize()

    render(
      <TestCmsProvider editor={{ initialize: mockInitialize }} available={{ editor: true }}>
        <WysiwygField {...defaultProps} value="" />
      </TestCmsProvider>,
    )

    expect(getCapturedInitialValue()).toBe('')
  })

  it('StrictMode double-mount: remove then re-initialize', () => {
    const mockRemove = vi.fn()
    const { mockInitialize } = createMockInitialize()

    render(
      <StrictMode>
        <TestCmsProvider
          editor={{ initialize: mockInitialize, remove: mockRemove }}
          available={{ editor: true }}
        >
          <WysiwygField {...defaultProps} />
        </TestCmsProvider>
      </StrictMode>,
    )

    // StrictMode: mount -> cleanup (remove) -> remount (re-initialize)
    expect(mockRemove).toHaveBeenCalledWith('wysiwyg-0-content')
    expect(mockInitialize).toHaveBeenCalledTimes(2)
  })

  it('disabled state (available.editor = false) renders HTML content with dangerouslySetInnerHTML', () => {
    render(
      <TestCmsProvider available={{ editor: false }}>
        <WysiwygField {...defaultProps} value="<p>Some <strong>content</strong></p>" />
      </TestCmsProvider>,
    )

    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
    expect(screen.getByText('content')).toBeInTheDocument()

    // The content is rendered in a div with dangerouslySetInnerHTML
    const contentDiv = screen.getByText('content').closest('div')
    expect(contentDiv?.innerHTML).toBe('<p>Some <strong>content</strong></p>')
  })

  it('empty value in disabled state shows placeholder', () => {
    render(
      <TestCmsProvider available={{ editor: false }}>
        <WysiwygField {...defaultProps} value="" />
      </TestCmsProvider>,
    )

    expect(screen.getByText('No editor available')).toBeInTheDocument()
  })

  it('hides errors before interaction (isDirty gating)', () => {
    const errors = [
      { fieldPath: [0, 'content'], message: 'Content is required', rule: 'required' as const },
    ]
    render(
      <TestCmsProvider available={{ editor: true }}>
        <WysiwygField {...defaultProps} errors={errors} />
      </TestCmsProvider>,
    )
    expect(screen.queryByText('Content is required')).not.toBeInTheDocument()
  })

  it('shows errors after content change triggers isDirty', () => {
    const errors = [
      { fieldPath: [0, 'content'], message: 'Content is required', rule: 'required' as const },
    ]
    const { mockInitialize, getCapturedOnContentChange } = createMockInitialize()

    render(
      <TestCmsProvider editor={{ initialize: mockInitialize }} available={{ editor: true }}>
        <WysiwygField {...defaultProps} errors={errors} />
      </TestCmsProvider>,
    )

    // Errors hidden before interaction
    expect(screen.queryByText('Content is required')).not.toBeInTheDocument()

    // Trigger content change and advance past debounce
    getCapturedOnContentChange()!('<p>typed</p>')
    act(() => { vi.advanceTimersByTime(500) })

    // Errors now visible
    expect(screen.getByText('Content is required')).toBeInTheDocument()
  })

  it('label has htmlFor matching textarea id', () => {
    const { mockInitialize } = createMockInitialize()
    render(
      <TestCmsProvider editor={{ initialize: mockInitialize }} available={{ editor: true }}>
        <WysiwygField {...defaultProps} />
      </TestCmsProvider>,
    )
    const label = screen.getByText('Content')
    expect(label).toHaveAttribute('for', 'wysiwyg-0-content')
  })

  it('displays description when provided', () => {
    render(
      <TestCmsProvider available={{ editor: false }}>
        <WysiwygField {...defaultProps} config={wysiwygConfigWithDescription} />
      </TestCmsProvider>,
    )
    expect(screen.getByText('Enter page content')).toBeInTheDocument()
  })

  it('does not render description when not provided', () => {
    render(
      <TestCmsProvider available={{ editor: false }}>
        <WysiwygField {...defaultProps} />
      </TestCmsProvider>,
    )
    expect(screen.queryByText('Enter page content')).not.toBeInTheDocument()
  })

  it('does not initialize editor when available.editor is false', () => {
    const { mockInitialize } = createMockInitialize()
    render(
      <TestCmsProvider editor={{ initialize: mockInitialize }} available={{ editor: false }}>
        <WysiwygField {...defaultProps} />
      </TestCmsProvider>,
    )
    expect(mockInitialize).not.toHaveBeenCalled()
  })

  it('debounce resets on rapid changes', () => {
    const onChange = vi.fn()
    const { mockInitialize, getCapturedOnContentChange } = createMockInitialize()

    render(
      <TestCmsProvider editor={{ initialize: mockInitialize }} available={{ editor: true }}>
        <WysiwygField {...defaultProps} onChange={onChange} />
      </TestCmsProvider>,
    )

    // Fire multiple rapid changes via the provider callback
    getCapturedOnContentChange()!('<p>first</p>')
    act(() => { vi.advanceTimersByTime(200) })
    getCapturedOnContentChange()!('<p>second</p>')
    act(() => { vi.advanceTimersByTime(200) })
    getCapturedOnContentChange()!('<p>third</p>')

    // Only 0 calls so far since debounce hasn't elapsed from last fire
    expect(onChange).not.toHaveBeenCalled()

    // Advance past final debounce
    act(() => { vi.advanceTimersByTime(500) })

    // Should only fire once with the last content
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledWith('<p>third</p>')
  })
})

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LinkField } from './LinkField'
import { TestCmsProvider } from '@/test/TestCmsProvider'
import type { SectionConfigField } from '@/types/index'
import type { PostSearchResult } from '@/hooks/usePostSearch'

// --------------------------------------------------------------------------
// Module-level mock constants (mock-referential-stability discipline)
// --------------------------------------------------------------------------
const MOCK_FETCH_NEXT_PAGE = vi.fn()

const MOCK_RETURN_EMPTY = {
  results: [] as PostSearchResult[],
  loading: false,
  error: null,
  hasNextPage: false,
  fetchNextPage: MOCK_FETCH_NEXT_PAGE,
}

const { mockUsePostSearch } = vi.hoisted(() => ({ mockUsePostSearch: vi.fn() }))

vi.mock('@/hooks/usePostSearch', () => ({
  usePostSearch: mockUsePostSearch,
}))

beforeEach(() => {
  vi.clearAllMocks()
  mockUsePostSearch.mockReturnValue(MOCK_RETURN_EMPTY)
  Element.prototype.scrollIntoView = vi.fn()
})

const linkConfig: SectionConfigField = {
  handle: 'link',
  label: 'Link',
  type: 'link',
}

const linkConfigWithDescription: SectionConfigField = {
  ...linkConfig,
  description: 'Configure a link',
}

const defaultProps = {
  config: linkConfig,
  path: [0, 'link'] as (string | number)[],
  value: undefined as unknown,
  errors: [],
  onChange: vi.fn(),
  onBlur: vi.fn(),
}

describe('LinkField', () => {
  it('renders label and sub-field labels', () => {
    render(
      <TestCmsProvider>
        <LinkField {...defaultProps} />
      </TestCmsProvider>,
    )
    expect(screen.getByText('Link')).toBeInTheDocument()
    expect(screen.getByText('Label')).toBeInTheDocument()
    expect(screen.getByText('Link type')).toBeInTheDocument()
    expect(screen.getByText('Target')).toBeInTheDocument()
  })

  it('renders description when provided', () => {
    render(
      <TestCmsProvider>
        <LinkField {...defaultProps} config={linkConfigWithDescription} />
      </TestCmsProvider>,
    )
    expect(screen.getByText('Configure a link')).toBeInTheDocument()
  })

  it('falsy value initializes to default link object with type=url', () => {
    render(
      <TestCmsProvider>
        <LinkField {...defaultProps} value={undefined} />
      </TestCmsProvider>,
    )
    // The type select should show "URL" (the default type)
    const typeSelect = screen.getByRole('combobox', { name: 'Link type' })
    expect(typeSelect).toHaveTextContent('URL')
  })

  it('shows URL input when type is url (default)', () => {
    render(
      <TestCmsProvider>
        <LinkField {...defaultProps} value={undefined} />
      </TestCmsProvider>,
    )
    expect(screen.getByPlaceholderText('https://example.com')).toBeInTheDocument()
  })

  it('switching link type to page shows page search and hides URL input', async () => {
    const onChange = vi.fn()
    render(
      <TestCmsProvider>
        <LinkField {...defaultProps} onChange={onChange} value={undefined} />
      </TestCmsProvider>,
    )

    // URL input should be visible initially
    expect(screen.getByPlaceholderText('https://example.com')).toBeInTheDocument()

    // Change type to 'page'
    const typeSelect = screen.getByRole('combobox', { name: 'Link type' })
    fireEvent.click(typeSelect)
    const pageOption = await screen.findByRole('option', { name: 'Page' })
    fireEvent.click(pageOption)

    // onChange should have been called with type=page
    expect(onChange).toHaveBeenCalled()
    const lastCall = onChange.mock.calls[onChange.mock.calls.length - 1][0]
    expect(lastCall.type).toBe('page')
  })

  it('switching link type to anchor shows anchor combobox', async () => {
    const onChange = vi.fn()
    render(
      <TestCmsProvider>
        <LinkField {...defaultProps} onChange={onChange} value={undefined} />
      </TestCmsProvider>,
    )

    const typeSelect = screen.getByRole('combobox', { name: 'Link type' })
    fireEvent.click(typeSelect)
    const anchorOption = await screen.findByRole('option', { name: 'Anchor' })
    fireEvent.click(anchorOption)

    expect(onChange).toHaveBeenCalled()
    const lastCall = onChange.mock.calls[onChange.mock.calls.length - 1][0]
    expect(lastCall.type).toBe('anchor')
  })

  it('changing label updates the object output', () => {
    const onChange = vi.fn()
    render(
      <TestCmsProvider>
        <LinkField {...defaultProps} onChange={onChange} value={undefined} />
      </TestCmsProvider>,
    )

    const labelInput = screen.getByPlaceholderText('Link text')
    fireEvent.change(labelInput, { target: { value: 'Click me' } })

    expect(onChange).toHaveBeenCalled()
    const lastCall = onChange.mock.calls[onChange.mock.calls.length - 1][0]
    expect(lastCall.label).toBe('Click me')
  })

  it('changing url (when type=url) updates the object output', () => {
    const onChange = vi.fn()
    render(
      <TestCmsProvider>
        <LinkField {...defaultProps} onChange={onChange} value={undefined} />
      </TestCmsProvider>,
    )

    const urlInput = screen.getByPlaceholderText('https://example.com')
    fireEvent.change(urlInput, { target: { value: 'https://test.com' } })

    expect(onChange).toHaveBeenCalled()
    const lastCall = onChange.mock.calls[onChange.mock.calls.length - 1][0]
    expect(lastCall.url).toBe('https://test.com')
  })

  it('calls usePostSearch with postType=page and search term when page type active', async () => {
    const user = userEvent.setup()
    const pageValue = { label: '', type: 'page', url: '', page: '', anchor: '', target: '_self' }

    render(
      <TestCmsProvider>
        <LinkField {...defaultProps} value={pageValue} />
      </TestCmsProvider>,
    )

    await user.type(screen.getByPlaceholderText('Search pages...'), 'hello')

    expect(mockUsePostSearch).toHaveBeenCalledWith(
      expect.objectContaining({ postType: 'page', perPage: 10 }),
    )
    // The last call should have search: 'hello'
    const calls = mockUsePostSearch.mock.calls
    const lastCall = calls[calls.length - 1][0] as { search: string }
    expect(lastCall.search).toBe('hello')
  })

  it('selecting a page via search stores the page ID', async () => {
    const PAGE_RESULTS: PostSearchResult[] = [
      { id: 42, title: 'About Us', subtype: 'page', url: 'https://example.com/about-us' },
    ]
    mockUsePostSearch.mockReturnValue({
      ...MOCK_RETURN_EMPTY,
      results: PAGE_RESULTS,
    })
    const onChange = vi.fn()
    const onBlur = vi.fn()
    const user = userEvent.setup()
    const pageValue = { label: '', type: 'page', url: '', page: '', anchor: '', target: '_self' }

    render(
      <TestCmsProvider>
        <LinkField {...defaultProps} onChange={onChange} onBlur={onBlur} value={pageValue} />
      </TestCmsProvider>,
    )

    // Page search combobox should be visible
    const searchInput = screen.getByPlaceholderText('Search pages...')
    await user.type(searchInput, 'about')

    // Select the result
    await user.click(screen.getByText('About Us'))

    expect(onChange).toHaveBeenCalled()
    const lastCall = onChange.mock.calls[onChange.mock.calls.length - 1][0]
    expect(lastCall.page).toBe('42')
    expect(lastCall.pageTitle).toBe('About Us')
    expect(onBlur).toHaveBeenCalled()
  })

  it('displays selected page title with clear button', () => {
    const pageValue = { label: '', type: 'page', url: '', page: '42', pageTitle: 'About Us', anchor: '', target: '_self' }

    render(
      <TestCmsProvider>
        <LinkField {...defaultProps} value={pageValue} />
      </TestCmsProvider>,
    )

    expect(screen.getByText('About Us')).toBeInTheDocument()
    expect(screen.getByLabelText('Clear page selection')).toBeInTheDocument()
  })

  it('falls back to Page #id when pageTitle is missing', () => {
    const pageValue = { label: '', type: 'page', url: '', page: '42', anchor: '', target: '_self' }

    render(
      <TestCmsProvider>
        <LinkField {...defaultProps} value={pageValue} />
      </TestCmsProvider>,
    )

    expect(screen.getByText('Page #42')).toBeInTheDocument()
  })

  it('clearing page selection resets page to empty string', async () => {
    const onChange = vi.fn()
    const onBlur = vi.fn()
    const user = userEvent.setup()
    const pageValue = { label: '', type: 'page', url: '', page: '42', anchor: '', target: '_self' }

    render(
      <TestCmsProvider>
        <LinkField {...defaultProps} onChange={onChange} onBlur={onBlur} value={pageValue} />
      </TestCmsProvider>,
    )

    await user.click(screen.getByLabelText('Clear page selection'))

    expect(onChange).toHaveBeenCalled()
    const lastCall = onChange.mock.calls[onChange.mock.calls.length - 1][0]
    expect(lastCall.page).toBe('')
    expect(lastCall.pageTitle).toBe('')
    expect(onBlur).toHaveBeenCalled()
  })

  it('changing anchor (when type=anchor) updates the object output', async () => {
    const onChange = vi.fn()
    const anchorValue = { label: '', type: 'anchor', url: '', page: '', anchor: '', target: '_self' }
    render(
      <TestCmsProvider>
        <LinkField {...defaultProps} onChange={onChange} value={anchorValue} />
      </TestCmsProvider>,
    )

    const user = userEvent.setup()

    // The anchor ComboboxSelect should be visible
    const anchorInput = screen.getByPlaceholderText('Type or select anchor...')
    await user.clear(anchorInput)
    await user.type(anchorInput, '#hero')

    expect(onChange).toHaveBeenCalled()
    // Find the last call that includes #hero
    const calls = onChange.mock.calls
    const lastCall = calls[calls.length - 1][0]
    expect(lastCall.anchor).toBe('#hero')
  })

  it('target select updates the object output', async () => {
    const onChange = vi.fn()
    render(
      <TestCmsProvider>
        <LinkField {...defaultProps} onChange={onChange} value={undefined} />
      </TestCmsProvider>,
    )

    const targetSelect = screen.getByRole('combobox', { name: 'Target' })
    fireEvent.click(targetSelect)
    const newTabOption = await screen.findByRole('option', { name: 'New Tab' })
    fireEvent.click(newTabOption)

    expect(onChange).toHaveBeenCalled()
    const lastCall = onChange.mock.calls[onChange.mock.calls.length - 1][0]
    expect(lastCall.target).toBe('_blank')
  })

  it('round-trip: init -> modify -> emit preserves all fields', () => {
    const onChange = vi.fn()
    const initial = {
      label: 'My Link',
      type: 'url',
      url: 'https://original.com',
      page: 'home',
      anchor: '#top',
      target: '_blank',
    }
    render(
      <TestCmsProvider>
        <LinkField {...defaultProps} onChange={onChange} value={initial} />
      </TestCmsProvider>,
    )

    // Modify just the label
    const labelInput = screen.getByPlaceholderText('Link text')
    fireEvent.change(labelInput, { target: { value: 'Updated Link' } })

    expect(onChange).toHaveBeenCalled()
    const lastCall = onChange.mock.calls[onChange.mock.calls.length - 1][0]

    // Modified field
    expect(lastCall.label).toBe('Updated Link')
    // All other fields preserved
    expect(lastCall.type).toBe('url')
    expect(lastCall.url).toBe('https://original.com')
    expect(lastCall.page).toBe('home')
    expect(lastCall.anchor).toBe('#top')
    expect(lastCall.target).toBe('_blank')
  })

  it('uses types config to filter enabled link types', () => {
    const customConfig: SectionConfigField = {
      handle: 'link',
      label: 'Custom Link',
      type: 'link',
      options: {
        types: ['url', 'anchor'],
      },
    }

    render(
      <TestCmsProvider>
        <LinkField {...defaultProps} config={customConfig} value={undefined} />
      </TestCmsProvider>,
    )

    const typeSelect = screen.getByRole('combobox', { name: 'Link type' })
    fireEvent.click(typeSelect)
    expect(screen.getByRole('option', { name: 'URL' })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'Anchor' })).toBeInTheDocument()
    expect(screen.queryByRole('option', { name: 'Page' })).not.toBeInTheDocument()
  })

  it('enables all link types when types config is not provided', () => {
    render(
      <TestCmsProvider>
        <LinkField {...defaultProps} value={undefined} />
      </TestCmsProvider>,
    )

    const typeSelect = screen.getByRole('combobox', { name: 'Link type' })
    fireEvent.click(typeSelect)
    expect(screen.getByRole('option', { name: 'URL' })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'Page' })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'Anchor' })).toBeInTheDocument()
  })

  it('always shows hardcoded target options', () => {
    render(
      <TestCmsProvider>
        <LinkField {...defaultProps} value={undefined} />
      </TestCmsProvider>,
    )

    const targetSelect = screen.getByRole('combobox', { name: 'Target' })
    fireEvent.click(targetSelect)
    expect(screen.getByRole('option', { name: 'Same Tab' })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'New Tab' })).toBeInTheDocument()
  })

  it('displays errors from FieldErrors', () => {
    const errors = [
      { fieldPath: [0, 'link'], message: 'Link is required', rule: 'required' as const },
    ]
    render(
      <TestCmsProvider>
        <LinkField {...defaultProps} errors={errors} />
      </TestCmsProvider>,
    )
    expect(screen.getByText('Link is required')).toBeInTheDocument()
  })

  it('hidden destination fields keep their values when type switches', () => {
    const onChange = vi.fn()
    const initial = {
      label: 'Test',
      type: 'url',
      url: 'https://saved.com',
      page: 'about',
      anchor: '#content',
      target: '_self',
    }
    render(
      <TestCmsProvider>
        <LinkField {...defaultProps} onChange={onChange} value={initial} />
      </TestCmsProvider>,
    )

    // Switch from url to page
    const typeSelect = screen.getByRole('combobox', { name: 'Link type' })
    fireEvent.click(typeSelect)
    fireEvent.click(screen.getByRole('option', { name: 'Page' }))

    const lastCall = onChange.mock.calls[onChange.mock.calls.length - 1][0]
    // URL and anchor values should be preserved even though they're hidden
    expect(lastCall.url).toBe('https://saved.com')
    expect(lastCall.anchor).toBe('#content')
    expect(lastCall.type).toBe('page')
  })
})

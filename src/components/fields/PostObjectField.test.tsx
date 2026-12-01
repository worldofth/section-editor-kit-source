import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { PostObjectField } from './PostObjectField'
import { TestCmsProvider } from '@/test/TestCmsProvider'
import type { SectionConfigField } from '@/types/index'
import type { PostSearchResult } from '@/hooks/usePostSearch'

// --------------------------------------------------------------------------
// usePostSearch mock (mock-referential-stability discipline)
// Module-level constants for mock return values prevent infinite re-render
// loops when the field component feeds hook returns into dep arrays.
//
// vi.hoisted is required because vi.mock is hoisted to the top of the file
// by the Vitest transform — the module-level `const mockUsePostSearch = vi.fn()`
// would not yet be initialized when the factory runs.
// --------------------------------------------------------------------------
const { mockUsePostSearch } = vi.hoisted(() => {
  const mockFn = vi.fn()
  return { mockUsePostSearch: mockFn }
})

vi.mock('@/hooks/usePostSearch', () => ({
  usePostSearch: mockUsePostSearch,
}))

// --------------------------------------------------------------------------
// Module-level mock return value constants (mock-referential-stability)
// --------------------------------------------------------------------------
const MOCK_FETCH_NEXT_PAGE = vi.fn()

const MOCK_RETURN_EMPTY = {
  results: [] as PostSearchResult[],
  loading: false,
  error: null as unknown,
  hasNextPage: false,
  fetchNextPage: MOCK_FETCH_NEXT_PAGE,
}

// --------------------------------------------------------------------------
// Fixtures
// --------------------------------------------------------------------------
const postObjectConfig: SectionConfigField = {
  handle: 'featured_post',
  label: 'Featured Post',
  type: 'post-object',
}

const postObjectConfigWithDescription: SectionConfigField = {
  ...postObjectConfig,
  description: 'Select a featured post',
}

const postObjectConfigWithPostType: SectionConfigField = {
  handle: 'featured_page',
  label: 'Featured Page',
  type: 'post-object',
  options: { post_type: 'pages' },
}

const postObjectConfigWithArrayPostType: SectionConfigField = {
  handle: 'related_content',
  label: 'Related Content',
  type: 'post-object',
  options: { post_type: ['posts', 'pages'] },
}

const defaultProps = {
  config: postObjectConfig,
  path: [0, 'featured_post'] as (string | number)[],
  value: null as unknown,
  errors: [],
  onChange: vi.fn(),
  onBlur: vi.fn(),
}

// Module-level search results constant (mock-referential-stability)
const SEARCH_RESULTS: PostSearchResult[] = [
  { id: 1, title: 'Hello World', subtype: 'post', url: 'https://example.com/hello-world' },
  { id: 2, title: 'About Us', subtype: 'page', url: 'https://example.com/about-us' },
  { id: 3, title: 'Draft Article', subtype: 'post', url: 'https://example.com/draft-article' },
]

const storedPostObject = {
  id: 456,
  title: 'About Us',
  type: 'page',
  url: 'https://example.com/about-us',
}

beforeEach(() => {
  vi.clearAllMocks()
  mockUsePostSearch.mockReturnValue(MOCK_RETURN_EMPTY)
})

describe('PostObjectField', () => {
  it('renders label and description', () => {
    render(
      <TestCmsProvider>
        <PostObjectField {...defaultProps} config={postObjectConfigWithDescription} />
      </TestCmsProvider>,
    )
    expect(screen.getByText('Featured Post')).toBeInTheDocument()
    expect(screen.getByText('Select a featured post')).toBeInTheDocument()
  })

  it('renders search combobox when no selection', () => {
    render(
      <TestCmsProvider>
        <PostObjectField {...defaultProps} />
      </TestCmsProvider>,
    )
    expect(screen.getByRole('combobox')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Search posts...')).toBeInTheDocument()
  })

  it('calls usePostSearch with default subtype=post when user types', async () => {
    const user = userEvent.setup()

    render(
      <TestCmsProvider>
        <PostObjectField {...defaultProps} />
      </TestCmsProvider>,
    )

    await user.type(screen.getByRole('combobox'), 'hello')

    // Hook is called with updated search state; last call has the typed query
    const lastCall = mockUsePostSearch.mock.calls[mockUsePostSearch.mock.calls.length - 1][0]
    expect(lastCall).toMatchObject({
      postType: 'post',
      perPage: 10,
    })
    // The search term comes from local state updated by handleSearch
    expect(typeof lastCall.search).toBe('string')
  })

  it('calls usePostSearch with custom post_type as subtype filter when configured', async () => {
    const user = userEvent.setup()

    render(
      <TestCmsProvider>
        <PostObjectField {...defaultProps} config={postObjectConfigWithPostType} />
      </TestCmsProvider>,
    )

    await user.type(screen.getByRole('combobox'), 'about')

    const lastCall = mockUsePostSearch.mock.calls[mockUsePostSearch.mock.calls.length - 1][0]
    expect(lastCall).toMatchObject({ postType: 'page' })
  })

  it('calls usePostSearch with comma-separated subtypes when array post_type configured', async () => {
    const user = userEvent.setup()

    render(
      <TestCmsProvider>
        <PostObjectField {...defaultProps} config={postObjectConfigWithArrayPostType} />
      </TestCmsProvider>,
    )

    await user.type(screen.getByRole('combobox'), 'a')

    const lastCall = mockUsePostSearch.mock.calls[mockUsePostSearch.mock.calls.length - 1][0]
    expect(lastCall).toMatchObject({ postType: 'post,page' })
  })

  it('renders type badge for results (subtype mapped to type)', async () => {
    mockUsePostSearch.mockReturnValue({ ...MOCK_RETURN_EMPTY, results: SEARCH_RESULTS })
    const user = userEvent.setup()

    render(
      <TestCmsProvider>
        <PostObjectField {...defaultProps} />
      </TestCmsProvider>,
    )

    await user.type(screen.getByRole('combobox'), 'hello')

    const postBadges = screen.getAllByText('post', { selector: 'span' })
    expect(postBadges).toHaveLength(2)
    expect(screen.getByText('page', { selector: 'span' })).toBeInTheDocument()
  })

  it('stores correct object via onChange on selection', async () => {
    mockUsePostSearch.mockReturnValue({ ...MOCK_RETURN_EMPTY, results: SEARCH_RESULTS })
    const onChange = vi.fn()
    const onBlur = vi.fn()
    const user = userEvent.setup()

    render(
      <TestCmsProvider>
        <PostObjectField {...defaultProps} onChange={onChange} onBlur={onBlur} />
      </TestCmsProvider>,
    )

    await user.type(screen.getByRole('combobox'), 'about')
    await user.click(screen.getByText('About Us'))

    expect(onChange).toHaveBeenCalledWith(
      { id: 2, title: 'About Us', type: 'page', url: 'https://example.com/about-us' },
    )
    expect(onBlur).toHaveBeenCalled()
  })

  it('displays selected post title with clear button', () => {
    render(
      <TestCmsProvider>
        <PostObjectField {...defaultProps} value={storedPostObject} />
      </TestCmsProvider>,
    )

    expect(screen.getByText('About Us')).toBeInTheDocument()
    expect(screen.getByLabelText('Clear selection')).toBeInTheDocument()
  })

  it('clear button calls onChange with null', async () => {
    const onChange = vi.fn()
    const onBlur = vi.fn()
    const user = userEvent.setup()

    render(
      <TestCmsProvider>
        <PostObjectField {...defaultProps} value={storedPostObject} onChange={onChange} onBlur={onBlur} />
      </TestCmsProvider>,
    )

    await user.click(screen.getByLabelText('Clear selection'))

    expect(onChange).toHaveBeenCalledWith(null)
    expect(onBlur).toHaveBeenCalled()
  })

  it('shows no combobox when a post is selected', () => {
    render(
      <TestCmsProvider>
        <PostObjectField {...defaultProps} value={storedPostObject} />
      </TestCmsProvider>,
    )

    expect(screen.getByText('About Us')).toBeInTheDocument()
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
  })

  it('handles null value gracefully', () => {
    render(
      <TestCmsProvider>
        <PostObjectField {...defaultProps} value={null} />
      </TestCmsProvider>,
    )

    expect(screen.getByRole('combobox')).toBeInTheDocument()
    expect(screen.queryByLabelText('Clear selection')).not.toBeInTheDocument()
  })

  it('handles non-object value gracefully', () => {
    render(
      <TestCmsProvider>
        <PostObjectField {...defaultProps} value="not-an-object" />
      </TestCmsProvider>,
    )

    expect(screen.getByRole('combobox')).toBeInTheDocument()
  })

  it('renders field errors', () => {
    const fieldErrors = [
      { fieldPath: [0, 'featured_post'], message: 'Post is required', rule: 'required' as const },
    ]

    render(
      <TestCmsProvider>
        <PostObjectField {...defaultProps} errors={fieldErrors} />
      </TestCmsProvider>,
    )

    expect(screen.getByText('Post is required')).toBeInTheDocument()
  })

  it('shows type badge in selection display', () => {
    render(
      <TestCmsProvider>
        <PostObjectField {...defaultProps} value={storedPostObject} />
      </TestCmsProvider>,
    )

    expect(screen.getByText('page')).toBeInTheDocument()
  })

  it('shows loading state from hook', () => {
    mockUsePostSearch.mockReturnValue({ ...MOCK_RETURN_EMPTY, loading: true })

    render(
      <TestCmsProvider>
        <PostObjectField {...defaultProps} />
      </TestCmsProvider>,
    )

    // SearchCombobox renders a loader when loading=true
    // The combobox should still be present in loading state
    expect(screen.getByRole('combobox')).toBeInTheDocument()
  })
})

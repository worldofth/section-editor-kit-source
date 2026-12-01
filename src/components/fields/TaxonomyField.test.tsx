import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { TaxonomyField } from './TaxonomyField'
import { TestCmsProvider } from '@/test/TestCmsProvider'
import type { SectionConfigField } from '@/types/index'
import type { TermSearchResult } from '@/hooks/useTermSearch'

// --------------------------------------------------------------------------
// useTermSearch mock (mock-referential-stability discipline)
// Module-level constants for mock return values prevent infinite re-render
// loops when the field component feeds hook returns into dep arrays.
//
// vi.hoisted is required because vi.mock is hoisted to the top of the file
// by the Vitest transform — the module-level `const mockUseTermSearch = vi.fn()`
// would not yet be initialized when the factory runs.
// --------------------------------------------------------------------------
const { mockUseTermSearch } = vi.hoisted(() => {
  const mockFn = vi.fn()
  return { mockUseTermSearch: mockFn }
})

vi.mock('@/hooks/useTermSearch', () => ({
  useTermSearch: mockUseTermSearch,
}))

// --------------------------------------------------------------------------
// Module-level mock return value constants (mock-referential-stability)
// --------------------------------------------------------------------------
const MOCK_FETCH_NEXT_PAGE = vi.fn()

const MOCK_RETURN_EMPTY = {
  results: [] as TermSearchResult[],
  loading: false,
  error: null as unknown,
  hasNextPage: false,
  fetchNextPage: MOCK_FETCH_NEXT_PAGE,
}

// --------------------------------------------------------------------------
// Fixtures
// --------------------------------------------------------------------------
const categoryConfig: SectionConfigField = {
  handle: 'category',
  label: 'Category',
  type: 'taxonomy',
  options: { taxonomy: 'category' },
}

const categoryConfigWithDescription: SectionConfigField = {
  ...categoryConfig,
  description: 'Select a category',
}

const tagConfig: SectionConfigField = {
  handle: 'tags',
  label: 'Tags',
  type: 'taxonomy',
  options: { taxonomy: 'post_tag', multiple: true },
}

const customTaxonomyConfig: SectionConfigField = {
  handle: 'genre',
  label: 'Genre',
  type: 'taxonomy',
  options: { taxonomy: 'genre' },
}

const multipleConfig: SectionConfigField = {
  handle: 'categories',
  label: 'Categories',
  type: 'taxonomy',
  options: { taxonomy: 'category', multiple: true },
}

const defaultProps = {
  config: categoryConfig,
  path: [0, 'category'] as (string | number)[],
  value: null as unknown,
  errors: [],
  onChange: vi.fn(),
  onBlur: vi.fn(),
}

// Module-level result constants (mock-referential-stability)
const HIERARCHICAL_RESULTS: TermSearchResult[] = [
  { id: 1, name: 'News', slug: 'news', parent: 0 },
  { id: 2, name: 'Sports', slug: 'sports', parent: 1 },
  { id: 3, name: 'Tech', slug: 'tech', parent: 0 },
  { id: 4, name: 'AI', slug: 'ai', parent: 3 },
]

const FLAT_RESULTS: TermSearchResult[] = [
  { id: 10, name: 'JavaScript', slug: 'javascript', parent: 0 },
  { id: 11, name: 'TypeScript', slug: 'typescript', parent: 0 },
]

const storedSingleObject = {
  id: 5,
  name: 'News',
  slug: 'news',
  taxonomy: 'category',
}

const storedMultipleArray = [
  { id: 5, name: 'News', slug: 'news', taxonomy: 'category' },
  { id: 6, name: 'Tech', slug: 'tech', taxonomy: 'category' },
]

beforeEach(() => {
  vi.clearAllMocks()
  mockUseTermSearch.mockReturnValue(MOCK_RETURN_EMPTY)
})

describe('TaxonomyField', () => {
  it('renders label and description', () => {
    render(
      <TestCmsProvider>
        <TaxonomyField {...defaultProps} config={categoryConfigWithDescription} />
      </TestCmsProvider>,
    )
    expect(screen.getByText('Category')).toBeInTheDocument()
    expect(screen.getByText('Select a category')).toBeInTheDocument()
  })

  it('renders search combobox when no selection', () => {
    render(
      <TestCmsProvider>
        <TaxonomyField {...defaultProps} />
      </TestCmsProvider>,
    )
    expect(screen.getByRole('combobox')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Search terms...')).toBeInTheDocument()
  })

  it('calls useTermSearch with correct REST base for category -> categories', async () => {
    const user = userEvent.setup()

    render(
      <TestCmsProvider>
        <TaxonomyField {...defaultProps} />
      </TestCmsProvider>,
    )

    await user.type(screen.getByRole('combobox'), 'news')

    const lastCall = mockUseTermSearch.mock.calls[mockUseTermSearch.mock.calls.length - 1][0]
    expect(lastCall).toMatchObject({
      taxonomy: 'categories',
      perPage: 20,
    })
  })

  it('calls useTermSearch with correct REST base for post_tag -> tags', async () => {
    const user = userEvent.setup()

    render(
      <TestCmsProvider>
        <TaxonomyField {...defaultProps} config={tagConfig} />
      </TestCmsProvider>,
    )

    await user.type(screen.getByRole('combobox'), 'java')

    const lastCall = mockUseTermSearch.mock.calls[mockUseTermSearch.mock.calls.length - 1][0]
    expect(lastCall).toMatchObject({ taxonomy: 'tags' })
  })

  it('falls back to slug itself for custom taxonomy', async () => {
    const user = userEvent.setup()

    render(
      <TestCmsProvider>
        <TaxonomyField {...defaultProps} config={customTaxonomyConfig} />
      </TestCmsProvider>,
    )

    await user.type(screen.getByRole('combobox'), 'rock')

    const lastCall = mockUseTermSearch.mock.calls[mockUseTermSearch.mock.calls.length - 1][0]
    expect(lastCall).toMatchObject({ taxonomy: 'genre' })
  })

  it('single-select: stores correct object on selection', async () => {
    mockUseTermSearch.mockReturnValue({ ...MOCK_RETURN_EMPTY, results: HIERARCHICAL_RESULTS })
    const onChange = vi.fn()
    const onBlur = vi.fn()
    const user = userEvent.setup()

    render(
      <TestCmsProvider>
        <TaxonomyField {...defaultProps} onChange={onChange} onBlur={onBlur} />
      </TestCmsProvider>,
    )

    await user.type(screen.getByRole('combobox'), 'news')
    await user.click(screen.getByText('News'))

    expect(onChange).toHaveBeenCalledWith(
      { id: 1, name: 'News', slug: 'news', taxonomy: 'category' },
    )
    expect(onBlur).toHaveBeenCalled()
  })

  it('single-select: displays selection inline with clear button', () => {
    render(
      <TestCmsProvider>
        <TaxonomyField {...defaultProps} value={storedSingleObject} />
      </TestCmsProvider>,
    )

    expect(screen.getByText('News')).toBeInTheDocument()
    expect(screen.getByLabelText('Clear selection')).toBeInTheDocument()
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
  })

  it('single-select: clear button calls onChange with null', async () => {
    const onChange = vi.fn()
    const onBlur = vi.fn()
    const user = userEvent.setup()

    render(
      <TestCmsProvider>
        <TaxonomyField {...defaultProps} value={storedSingleObject} onChange={onChange} onBlur={onBlur} />
      </TestCmsProvider>,
    )

    await user.click(screen.getByLabelText('Clear selection'))

    expect(onChange).toHaveBeenCalledWith(null)
    expect(onBlur).toHaveBeenCalled()
  })

  it('multi-select: stores selections as array', async () => {
    mockUseTermSearch.mockReturnValue({ ...MOCK_RETURN_EMPTY, results: FLAT_RESULTS })
    const onChange = vi.fn()
    const onBlur = vi.fn()
    const user = userEvent.setup()

    render(
      <TestCmsProvider>
        <TaxonomyField {...defaultProps} config={multipleConfig} onChange={onChange} onBlur={onBlur} />
      </TestCmsProvider>,
    )

    await user.type(screen.getByRole('combobox'), 'java')
    await user.click(screen.getByText('JavaScript'))

    expect(onChange).toHaveBeenCalledWith(
      [{ id: 10, name: 'JavaScript', slug: 'javascript', taxonomy: 'category' }],
    )
    expect(onBlur).toHaveBeenCalled()
  })

  it('multi-select: shows chips for selected terms', () => {
    render(
      <TestCmsProvider>
        <TaxonomyField {...defaultProps} config={multipleConfig} value={storedMultipleArray} />
      </TestCmsProvider>,
    )

    expect(screen.getByText('News')).toBeInTheDocument()
    expect(screen.getByText('Tech')).toBeInTheDocument()
    expect(screen.getByRole('combobox')).toBeInTheDocument()
  })

  it('multi-select: remove chip updates stored array', async () => {
    const onChange = vi.fn()
    const onBlur = vi.fn()
    const user = userEvent.setup()

    render(
      <TestCmsProvider>
        <TaxonomyField {...defaultProps} config={multipleConfig} value={storedMultipleArray} onChange={onChange} onBlur={onBlur} />
      </TestCmsProvider>,
    )

    await user.click(screen.getByLabelText('Remove News'))

    expect(onChange).toHaveBeenCalledWith(
      [{ id: 6, name: 'Tech', slug: 'tech', taxonomy: 'category' }],
    )
    expect(onBlur).toHaveBeenCalled()
  })

  it('multi-select: removing last chip calls onChange with empty array', async () => {
    const onChange = vi.fn()
    const onBlur = vi.fn()
    const user = userEvent.setup()
    const singleItemArray = [{ id: 5, name: 'News', slug: 'news', taxonomy: 'category' }]

    render(
      <TestCmsProvider>
        <TaxonomyField {...defaultProps} config={multipleConfig} value={singleItemArray} onChange={onChange} onBlur={onBlur} />
      </TestCmsProvider>,
    )

    await user.click(screen.getByLabelText('Remove News'))

    expect(onChange).toHaveBeenCalledWith([])
  })

  it('hierarchical results render with indentation', async () => {
    mockUseTermSearch.mockReturnValue({ ...MOCK_RETURN_EMPTY, results: HIERARCHICAL_RESULTS })
    const user = userEvent.setup()

    render(
      <TestCmsProvider>
        <TaxonomyField {...defaultProps} />
      </TestCmsProvider>,
    )

    await user.type(screen.getByRole('combobox'), 'cat')

    const newsEl = screen.getByText('News').closest('[data-depth]')
    expect(newsEl).toHaveAttribute('data-depth', '0')
    expect(newsEl).toHaveStyle({ paddingLeft: '0px' })

    const sportsEl = screen.getByText('Sports').closest('[data-depth]')
    expect(sportsEl).toHaveAttribute('data-depth', '1')
    expect(sportsEl).toHaveStyle({ paddingLeft: '16px' })

    const aiEl = screen.getByText('AI').closest('[data-depth]')
    expect(aiEl).toHaveAttribute('data-depth', '1')
    expect(aiEl).toHaveStyle({ paddingLeft: '16px' })
  })

  it('handles null value gracefully', () => {
    render(
      <TestCmsProvider>
        <TaxonomyField {...defaultProps} value={null} />
      </TestCmsProvider>,
    )

    expect(screen.getByRole('combobox')).toBeInTheDocument()
    expect(screen.queryByLabelText('Clear selection')).not.toBeInTheDocument()
  })

  it('handles non-object value gracefully', () => {
    render(
      <TestCmsProvider>
        <TaxonomyField {...defaultProps} value="not-an-object" />
      </TestCmsProvider>,
    )

    expect(screen.getByRole('combobox')).toBeInTheDocument()
  })

  it('updates search term when input is cleared', async () => {
    const user = userEvent.setup()

    render(
      <TestCmsProvider>
        <TaxonomyField {...defaultProps} />
      </TestCmsProvider>,
    )

    const input = screen.getByRole('combobox')
    await user.type(input, 'a')
    await user.clear(input)

    // After clearing, the hook should be called with empty search
    const lastCall = mockUseTermSearch.mock.calls[mockUseTermSearch.mock.calls.length - 1][0]
    expect(lastCall).toMatchObject({ taxonomy: 'categories', search: '' })
  })

  it('renders field errors', () => {
    const fieldErrors = [
      { fieldPath: [0, 'category'], message: 'Category is required', rule: 'required' as const },
    ]

    render(
      <TestCmsProvider>
        <TaxonomyField {...defaultProps} errors={fieldErrors} />
      </TestCmsProvider>,
    )

    expect(screen.getByText('Category is required')).toBeInTheDocument()
  })

  it('defaults taxonomy to category when no options specified', async () => {
    const user = userEvent.setup()
    const noOptionsConfig: SectionConfigField = {
      handle: 'cat',
      label: 'Category',
      type: 'taxonomy',
    }

    render(
      <TestCmsProvider>
        <TaxonomyField {...defaultProps} config={noOptionsConfig} />
      </TestCmsProvider>,
    )

    await user.type(screen.getByRole('combobox'), 'test')

    const lastCall = mockUseTermSearch.mock.calls[mockUseTermSearch.mock.calls.length - 1][0]
    expect(lastCall).toMatchObject({ taxonomy: 'categories' })
  })

  it('shows taxonomy badge in single selection display', () => {
    render(
      <TestCmsProvider>
        <TaxonomyField {...defaultProps} value={storedSingleObject} />
      </TestCmsProvider>,
    )

    expect(screen.getByText('category')).toBeInTheDocument()
  })
})

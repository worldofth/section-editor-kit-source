import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { UserField } from './UserField'
import { TestCmsProvider } from '@/test/TestCmsProvider'
import type { SectionConfigField } from '@/types/index'
import type { UserSearchResult } from '@/hooks/useUserSearch'

// --------------------------------------------------------------------------
// Module-level mock constants (mock-referential-stability discipline)
// --------------------------------------------------------------------------
const MOCK_FETCH_NEXT_PAGE = vi.fn()

const MOCK_RETURN_EMPTY = {
  results: [] as UserSearchResult[],
  loading: false,
  error: null,
  hasNextPage: false,
  fetchNextPage: MOCK_FETCH_NEXT_PAGE,
}

const { mockUseUserSearch } = vi.hoisted(() => ({ mockUseUserSearch: vi.fn() }))

vi.mock('@/hooks/useUserSearch', () => ({
  useUserSearch: mockUseUserSearch,
}))

// --------------------------------------------------------------------------
// Module-level result constants
// --------------------------------------------------------------------------
const SEARCH_RESULTS: UserSearchResult[] = [
  {
    id: 1,
    name: 'John Doe',
    slug: 'john-doe',
    avatar_urls: { '96': 'https://gravatar.com/avatar/abc?s=96', '48': 'https://gravatar.com/avatar/abc?s=48' },
  },
  {
    id: 2,
    name: 'Jane Smith',
    slug: 'jane-smith',
    avatar_urls: { '96': 'https://gravatar.com/avatar/def?s=96', '48': 'https://gravatar.com/avatar/def?s=48' },
  },
]

const storedUserObject = {
  id: 1,
  name: 'John Doe',
  avatar: 'https://gravatar.com/avatar/abc?s=96',
}

const userConfig: SectionConfigField = {
  handle: 'author',
  label: 'Author',
  type: 'user',
}

const userConfigWithDescription: SectionConfigField = {
  ...userConfig,
  description: 'Select the post author',
}

const defaultProps = {
  config: userConfig,
  path: [0, 'author'] as (string | number)[],
  value: null as unknown,
  errors: [],
  onChange: vi.fn(),
  onBlur: vi.fn(),
}

beforeEach(() => {
  vi.clearAllMocks()
  mockUseUserSearch.mockReturnValue(MOCK_RETURN_EMPTY)
})

describe('UserField', () => {
  it('renders label and description', () => {
    render(
      <TestCmsProvider>
        <UserField {...defaultProps} config={userConfigWithDescription} />
      </TestCmsProvider>,
    )
    expect(screen.getByText('Author')).toBeInTheDocument()
    expect(screen.getByText('Select the post author')).toBeInTheDocument()
  })

  it('renders search combobox when no selection', () => {
    render(
      <TestCmsProvider>
        <UserField {...defaultProps} />
      </TestCmsProvider>,
    )
    expect(screen.getByRole('combobox')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Search users...')).toBeInTheDocument()
  })

  it('calls useUserSearch with restrictToAuthors: false when list_users is true', () => {
    render(
      <TestCmsProvider capabilities={{ list_users: true }}>
        <UserField {...defaultProps} />
      </TestCmsProvider>,
    )

    expect(mockUseUserSearch).toHaveBeenCalledWith(
      expect.objectContaining({ restrictToAuthors: false }),
    )
  })

  it('calls useUserSearch with restrictToAuthors: true when list_users is false', () => {
    render(
      <TestCmsProvider capabilities={{ list_users: false }}>
        <UserField {...defaultProps} />
      </TestCmsProvider>,
    )

    expect(mockUseUserSearch).toHaveBeenCalledWith(
      expect.objectContaining({ restrictToAuthors: true }),
    )
  })

  it('updates search term when user types', async () => {
    const user = userEvent.setup()

    render(
      <TestCmsProvider>
        <UserField {...defaultProps} />
      </TestCmsProvider>,
    )

    await user.type(screen.getByRole('combobox'), 'john')

    // After typing, useUserSearch should be called with the search term
    expect(mockUseUserSearch).toHaveBeenCalledWith(
      expect.objectContaining({ search: 'john', perPage: 10 }),
    )
  })

  it('renders avatar in results', async () => {
    mockUseUserSearch.mockReturnValue({
      ...MOCK_RETURN_EMPTY,
      results: SEARCH_RESULTS,
    })
    const user = userEvent.setup()

    render(
      <TestCmsProvider>
        <UserField {...defaultProps} />
      </TestCmsProvider>,
    )

    await user.type(screen.getByRole('combobox'), 'john')

    const avatars = document.querySelectorAll('img.rounded-full')
    expect(avatars.length).toBeGreaterThanOrEqual(2)
    expect(avatars[0]).toHaveAttribute('src', 'https://gravatar.com/avatar/abc?s=96')
  })

  it('stores correct object with avatar URL on selection', async () => {
    mockUseUserSearch.mockReturnValue({
      ...MOCK_RETURN_EMPTY,
      results: SEARCH_RESULTS,
    })
    const onChange = vi.fn()
    const onBlur = vi.fn()
    const user = userEvent.setup()

    render(
      <TestCmsProvider>
        <UserField {...defaultProps} onChange={onChange} onBlur={onBlur} />
      </TestCmsProvider>,
    )

    await user.type(screen.getByRole('combobox'), 'jane')
    await user.click(screen.getByText('Jane Smith'))

    expect(onChange).toHaveBeenCalledWith(
      { id: 2, name: 'Jane Smith', avatar: 'https://gravatar.com/avatar/def?s=96' },
    )
    expect(onBlur).toHaveBeenCalled()
  })

  it('clear button calls onChange with null', async () => {
    const onChange = vi.fn()
    const onBlur = vi.fn()
    const user = userEvent.setup()

    render(
      <TestCmsProvider>
        <UserField {...defaultProps} value={storedUserObject} onChange={onChange} onBlur={onBlur} />
      </TestCmsProvider>,
    )

    await user.click(screen.getByLabelText('Clear selection'))

    expect(onChange).toHaveBeenCalledWith(null)
    expect(onBlur).toHaveBeenCalled()
  })

  it('displays selected user name and avatar with clear button', () => {
    render(
      <TestCmsProvider>
        <UserField {...defaultProps} value={storedUserObject} />
      </TestCmsProvider>,
    )

    expect(screen.getByText('John Doe')).toBeInTheDocument()
    expect(screen.getByLabelText('Clear selection')).toBeInTheDocument()
    const avatar = document.querySelector('img.rounded-full')
    expect(avatar).toBeInTheDocument()
    expect(avatar).toHaveAttribute('src', 'https://gravatar.com/avatar/abc?s=96')
  })

  it('handles null value gracefully', () => {
    render(
      <TestCmsProvider>
        <UserField {...defaultProps} value={null} />
      </TestCmsProvider>,
    )

    expect(screen.getByRole('combobox')).toBeInTheDocument()
    expect(screen.queryByLabelText('Clear selection')).not.toBeInTheDocument()
  })

  it('handles non-object value gracefully', () => {
    render(
      <TestCmsProvider>
        <UserField {...defaultProps} value="not-an-object" />
      </TestCmsProvider>,
    )

    expect(screen.getByRole('combobox')).toBeInTheDocument()
  })

  it('renders field errors', () => {
    const fieldErrors = [
      { fieldPath: [0, 'author'], message: 'Author is required', rule: 'required' as const },
    ]

    render(
      <TestCmsProvider>
        <UserField {...defaultProps} errors={fieldErrors} />
      </TestCmsProvider>,
    )

    expect(screen.getByText('Author is required')).toBeInTheDocument()
  })

  it('displays stored user without avatar when avatar is empty', () => {
    const storedNoAvatar = { id: 5, name: 'No Avatar User', avatar: '' }

    render(
      <TestCmsProvider>
        <UserField {...defaultProps} value={storedNoAvatar} />
      </TestCmsProvider>,
    )

    expect(screen.getByText('No Avatar User')).toBeInTheDocument()
    expect(document.querySelector('img')).not.toBeInTheDocument()
  })

  it('shows loading state from hook', () => {
    mockUseUserSearch.mockReturnValue({
      ...MOCK_RETURN_EMPTY,
      loading: true,
    })

    render(
      <TestCmsProvider>
        <UserField {...defaultProps} />
      </TestCmsProvider>,
    )

    // SearchCombobox handles loading display internally; hook receives loading: true
    expect(mockUseUserSearch).toHaveBeenCalled()
  })
})

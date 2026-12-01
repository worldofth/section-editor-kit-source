import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MenuField } from './MenuField'
import { TestCmsProvider } from '@/test/TestCmsProvider'
import type { SectionConfigField } from '@/types/index'
import type { MenuResult } from '@/hooks/useMenuList'

// --------------------------------------------------------------------------
// Module-level mock constants (mock-referential-stability discipline)
// --------------------------------------------------------------------------
const MOCK_RETURN_EMPTY = {
  results: [] as MenuResult[],
  loading: false,
  error: null,
}

const { mockUseMenuList } = vi.hoisted(() => ({ mockUseMenuList: vi.fn() }))

vi.mock('@/hooks/useMenuList', () => ({
  useMenuList: mockUseMenuList,
}))

// --------------------------------------------------------------------------
// Module-level result constants
// --------------------------------------------------------------------------
const MOCK_MENUS: MenuResult[] = [
  { id: 1, name: 'Main Menu', slug: 'main-menu', locations: ['primary'] },
  { id: 2, name: 'Footer Menu', slug: 'footer-menu', locations: ['footer'] },
  { id: 3, name: 'Social Links', slug: 'social-links', locations: [] },
]

const menuConfig: SectionConfigField = {
  handle: 'nav_menu',
  label: 'Navigation Menu',
  type: 'menu',
}

const menuConfigWithDescription: SectionConfigField = {
  ...menuConfig,
  description: 'Select a navigation menu',
}

const defaultProps = {
  config: menuConfig,
  path: [0, 'nav_menu'] as (string | number)[],
  value: null as unknown,
  errors: [],
  onChange: vi.fn(),
  onBlur: vi.fn(),
}

beforeEach(() => {
  vi.clearAllMocks()
  mockUseMenuList.mockReturnValue(MOCK_RETURN_EMPTY)
})

describe('MenuField', () => {
  it('renders label and description', () => {
    render(
      <TestCmsProvider capabilities={{ edit_theme_options: true }}>
        <MenuField {...defaultProps} config={menuConfigWithDescription} />
      </TestCmsProvider>,
    )
    expect(screen.getByText('Navigation Menu')).toBeInTheDocument()
    expect(screen.getByText('Select a navigation menu')).toBeInTheDocument()
  })

  it('calls useMenuList with enabled: true when user has permission', () => {
    render(
      <TestCmsProvider capabilities={{ edit_theme_options: true }}>
        <MenuField {...defaultProps} />
      </TestCmsProvider>,
    )

    expect(mockUseMenuList).toHaveBeenCalledWith({ enabled: true })
  })

  it('calls useMenuList with enabled: false when lacking permission', () => {
    render(
      <TestCmsProvider capabilities={{ edit_theme_options: false }}>
        <MenuField {...defaultProps} />
      </TestCmsProvider>,
    )

    expect(mockUseMenuList).toHaveBeenCalledWith({ enabled: false })
  })

  it('displays menus in Select dropdown after results load', async () => {
    mockUseMenuList.mockReturnValue({
      ...MOCK_RETURN_EMPTY,
      results: MOCK_MENUS,
    })
    const user = userEvent.setup()

    render(
      <TestCmsProvider capabilities={{ edit_theme_options: true }}>
        <MenuField {...defaultProps} />
      </TestCmsProvider>,
    )

    await user.click(screen.getByRole('combobox'))

    await waitFor(() => {
      expect(screen.getByText('Main Menu')).toBeInTheDocument()
      expect(screen.getByText('Footer Menu')).toBeInTheDocument()
      expect(screen.getByText('Social Links')).toBeInTheDocument()
    })
  })

  it('shows locations as muted text in dropdown items', async () => {
    mockUseMenuList.mockReturnValue({
      ...MOCK_RETURN_EMPTY,
      results: MOCK_MENUS,
    })
    const user = userEvent.setup()

    render(
      <TestCmsProvider capabilities={{ edit_theme_options: true }}>
        <MenuField {...defaultProps} />
      </TestCmsProvider>,
    )

    await user.click(screen.getByRole('combobox'))

    await waitFor(() => {
      expect(screen.getByText('— primary')).toBeInTheDocument()
      expect(screen.getByText('— footer')).toBeInTheDocument()
    })
  })

  it('selection stores correct object via onChange', async () => {
    mockUseMenuList.mockReturnValue({
      ...MOCK_RETURN_EMPTY,
      results: MOCK_MENUS,
    })
    const onChange = vi.fn()
    const onBlur = vi.fn()
    const user = userEvent.setup()

    render(
      <TestCmsProvider capabilities={{ edit_theme_options: true }}>
        <MenuField {...defaultProps} onChange={onChange} onBlur={onBlur} />
      </TestCmsProvider>,
    )

    await user.click(screen.getByRole('combobox'))

    await waitFor(() => {
      expect(screen.getByText('Main Menu')).toBeInTheDocument()
    })

    await user.click(screen.getByText('Main Menu'))

    expect(onChange).toHaveBeenCalledWith(
      { id: 1, name: 'Main Menu', slug: 'main-menu', locations: ['primary'] },
    )
    expect(onBlur).toHaveBeenCalled()
  })

  it('selecting None clears the value', async () => {
    mockUseMenuList.mockReturnValue({
      ...MOCK_RETURN_EMPTY,
      results: MOCK_MENUS,
    })
    const storedMenu = { id: 1, name: 'Main Menu', slug: 'main-menu', locations: ['primary'] }
    const onChange = vi.fn()
    const onBlur = vi.fn()
    const user = userEvent.setup()

    render(
      <TestCmsProvider capabilities={{ edit_theme_options: true }}>
        <MenuField {...defaultProps} value={storedMenu} onChange={onChange} onBlur={onBlur} />
      </TestCmsProvider>,
    )

    await user.click(screen.getByRole('combobox'))

    await waitFor(() => {
      expect(screen.getByText('None')).toBeInTheDocument()
    })

    await user.click(screen.getByText('None'))

    expect(onChange).toHaveBeenCalledWith(null)
    expect(onBlur).toHaveBeenCalled()
  })

  it('disabled when lacking edit_theme_options capability', () => {
    render(
      <TestCmsProvider capabilities={{ edit_theme_options: false }}>
        <MenuField {...defaultProps} />
      </TestCmsProvider>,
    )

    expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
    expect(screen.getByText('No permission to manage menus')).toBeInTheDocument()
  })

  it('shows stored menu name in disabled state', () => {
    const storedMenu = { id: 1, name: 'Main Menu', slug: 'main-menu', locations: ['primary'] }

    render(
      <TestCmsProvider capabilities={{ edit_theme_options: false }}>
        <MenuField {...defaultProps} value={storedMenu} />
      </TestCmsProvider>,
    )

    expect(screen.getByText('Main Menu')).toBeInTheDocument()
  })

  it('handles null value gracefully', () => {
    render(
      <TestCmsProvider capabilities={{ edit_theme_options: true }}>
        <MenuField {...defaultProps} value={null} />
      </TestCmsProvider>,
    )

    expect(screen.getByRole('combobox')).toBeInTheDocument()
  })

  it('handles non-object value gracefully', () => {
    render(
      <TestCmsProvider capabilities={{ edit_theme_options: true }}>
        <MenuField {...defaultProps} value="not-an-object" />
      </TestCmsProvider>,
    )

    expect(screen.getByRole('combobox')).toBeInTheDocument()
  })

  it('renders field errors', () => {
    const fieldErrors = [
      { fieldPath: [0, 'nav_menu'], message: 'Menu is required', rule: 'required' as const },
    ]

    render(
      <TestCmsProvider capabilities={{ edit_theme_options: true }}>
        <MenuField {...defaultProps} errors={fieldErrors} />
      </TestCmsProvider>,
    )

    expect(screen.getByText('Menu is required')).toBeInTheDocument()
  })

  it('shows error message when user has permission but API fails', () => {
    mockUseMenuList.mockReturnValue({
      ...MOCK_RETURN_EMPTY,
      error: new Error('Forbidden'),
    })

    render(
      <TestCmsProvider capabilities={{ edit_theme_options: true }}>
        <MenuField {...defaultProps} />
      </TestCmsProvider>,
    )

    expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
    expect(screen.getByText('Failed to load menus: Forbidden')).toBeInTheDocument()
    expect(screen.queryByText('No permission to manage menus')).not.toBeInTheDocument()
  })

  it('shows loading state in select placeholder', () => {
    mockUseMenuList.mockReturnValue({
      ...MOCK_RETURN_EMPTY,
      loading: true,
    })

    render(
      <TestCmsProvider capabilities={{ edit_theme_options: true }}>
        <MenuField {...defaultProps} />
      </TestCmsProvider>,
    )

    expect(screen.getByText('Loading menus...')).toBeInTheDocument()
  })
})

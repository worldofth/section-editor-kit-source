import { lazy } from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import { ComponentSelectorModal } from './ComponentSelectorModal'
import { registerSelectorTab, resetSelectorTabsForTests, type SelectorTabProps } from '@/editor/registries'
import type { SectionConfig, PageTypeConfig } from '@/types'
import type { ClipboardEntry } from '@/types/clipboard'
import { CmsContext } from '@/contexts/CmsContext'

// ---------------------------------------------------------------------------
// Module-level mocks — SAFE: stable module-level constants returned each call.
// ---------------------------------------------------------------------------

const mockApiFetch = vi.fn()
const mockCmsValue = {
  apiFetch: mockApiFetch,
  openMediaPicker: vi.fn(),
  editor: { initialize: vi.fn(), remove: vi.fn(), getContent: vi.fn().mockReturnValue('') },
  capabilities: { upload_files: false, edit_theme_options: false, list_users: false, edit_posts: true },
  available: { media: false, editor: false },
  postId: 1,
  adminUrl: '/wp-admin/',
  extensions: {},
  googleMapsKey: 'test-google-maps-key',
  googleMapsMapId: 'test-google-maps-map-id',
}

const mockGetSectionConfig = vi.fn()
const mockGetFieldConfig = vi.fn()

const mockPageTypeConfig: PageTypeConfig = { fields: [] }

const mockConfigValue = {
  config: mockPageTypeConfig,
  getSectionConfig: mockGetSectionConfig,
  getFieldConfig: mockGetFieldConfig,
}

vi.mock('@/contexts/ConfigContext', () => ({
  useConfig: () => mockConfigValue,
  ConfigProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  extractSectionConfigs: vi.fn().mockReturnValue([]),
}))

vi.mock('@/lib/clipboardApi', () => ({
  list: vi.fn(),
  remove: vi.fn(),
  copy: vi.fn(),
}))

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}))

import * as clipboardApi from '@/lib/clipboardApi'

const mockSections: SectionConfig[] = [
  {
    label: 'Hero Section',
    handle: 'hero',
    category: 'Content',
    icon: 'Image',
    fields: [],
  },
  {
    label: 'Button',
    handle: 'button',
    category: 'Interactive',
    icon: 'MousePointer',
    fields: [],
  },
  {
    label: 'Call to Action',
    handle: 'cta',
    category: 'Content',
    icon: 'Megaphone',
    fields: [],
  },
  {
    label: 'Grid Layout',
    handle: 'grid',
    category: 'Layout',
    icon: 'Grid',
    fields: [],
  },
]

beforeEach(() => {
  localStorage.clear()
  vi.mocked(mockApiFetch).mockReset()
  mockGetSectionConfig.mockReset()
  vi.mocked(clipboardApi.list).mockReset()
  vi.mocked(clipboardApi.remove).mockReset()
})

describe('ComponentSelectorModal', () => {

  it('renders when open', () => {
    render(
      <ComponentSelectorModal
        open={true}
        onOpenChange={() => {}}
        availableSections={mockSections}
        onSelect={() => {}}
      />
    )

    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByText('Add a section')).toBeInTheDocument()
  })

  it('has a scrollable grid area with fixed header', () => {
    render(
      <ComponentSelectorModal
        open={true}
        onOpenChange={() => {}}
        availableSections={mockSections}
        onSelect={() => {}}
      />
    )

    const dialog = screen.getByRole('dialog')

    // The grid container should have a fixed height and be scrollable
    const gridContainer = dialog.querySelector('.overflow-y-auto')
    expect(gridContainer).toBeInTheDocument()
    expect(gridContainer!.className).toContain('h-')
  })

  it('does not render when closed', () => {
    render(
      <ComponentSelectorModal
        open={false}
        onOpenChange={() => {}}
        availableSections={mockSections}
        onSelect={() => {}}
      />
    )

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('displays all available sections', () => {
    render(
      <ComponentSelectorModal
        open={true}
        onOpenChange={() => {}}
        availableSections={mockSections}
        onSelect={() => {}}
      />
    )

    expect(screen.getByText('Hero Section')).toBeInTheDocument()
    expect(screen.getByText('Button')).toBeInTheDocument()
    expect(screen.getByText('Call to Action')).toBeInTheDocument()
    expect(screen.getByText('Grid Layout')).toBeInTheDocument()
  })

  it('shows search input', () => {
    render(
      <ComponentSelectorModal
        open={true}
        onOpenChange={() => {}}
        availableSections={mockSections}
        onSelect={() => {}}
      />
    )

    expect(screen.getByPlaceholderText('Search sections...')).toBeInTheDocument()
  })

  it('filters by search query (case-insensitive)', async () => {
    const user = userEvent.setup()

    render(
      <ComponentSelectorModal
        open={true}
        onOpenChange={() => {}}
        availableSections={mockSections}
        onSelect={() => {}}
      />
    )

    const searchInput = screen.getByPlaceholderText('Search sections...')
    await user.type(searchInput, 'hero')

    expect(screen.getByText('Hero Section')).toBeInTheDocument()
    expect(screen.queryByText('Button')).not.toBeInTheDocument()
    expect(screen.queryByText('Grid Layout')).not.toBeInTheDocument()
  })

  it('filters by handle as well as label', async () => {
    const user = userEvent.setup()

    render(
      <ComponentSelectorModal
        open={true}
        onOpenChange={() => {}}
        availableSections={mockSections}
        onSelect={() => {}}
      />
    )

    const searchInput = screen.getByPlaceholderText('Search sections...')
    await user.type(searchInput, 'cta')

    expect(screen.getByText('Call to Action')).toBeInTheDocument()
    expect(screen.queryByText('Hero Section')).not.toBeInTheDocument()
  })

  it('displays category filter buttons', () => {
    render(
      <ComponentSelectorModal
        open={true}
        onOpenChange={() => {}}
        availableSections={mockSections}
        onSelect={() => {}}
      />
    )

    expect(screen.getByRole('button', { name: 'All' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Content' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Interactive' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Layout' })).toBeInTheDocument()
  })

  it('filters by category', async () => {
    const user = userEvent.setup()

    render(
      <ComponentSelectorModal
        open={true}
        onOpenChange={() => {}}
        availableSections={mockSections}
        onSelect={() => {}}
      />
    )

    await user.click(screen.getByRole('button', { name: 'Content' }))

    // Should show Content category items
    expect(screen.getByText('Hero Section')).toBeInTheDocument()
    expect(screen.getByText('Call to Action')).toBeInTheDocument()

    // Should hide non-Content items
    expect(screen.queryByText('Button')).not.toBeInTheDocument()
    expect(screen.queryByText('Grid Layout')).not.toBeInTheDocument()
  })

  it('combines search and category filters', async () => {
    const user = userEvent.setup()

    render(
      <ComponentSelectorModal
        open={true}
        onOpenChange={() => {}}
        availableSections={mockSections}
        onSelect={() => {}}
      />
    )

    // Filter by Content category
    await user.click(screen.getByRole('button', { name: 'Content' }))

    // Then search for "hero"
    const searchInput = screen.getByPlaceholderText('Search sections...')
    await user.type(searchInput, 'hero')

    // Should only show Hero Section
    expect(screen.getByText('Hero Section')).toBeInTheDocument()
    expect(screen.queryByText('Call to Action')).not.toBeInTheDocument()
  })

  it('shows empty state when no results', async () => {
    const user = userEvent.setup()

    render(
      <ComponentSelectorModal
        open={true}
        onOpenChange={() => {}}
        availableSections={mockSections}
        onSelect={() => {}}
      />
    )

    const searchInput = screen.getByPlaceholderText('Search sections...')
    await user.type(searchInput, 'nonexistent')

    expect(screen.getByText('No sections found')).toBeInTheDocument()
  })

  it('calls onSelect with config when item is clicked', async () => {
    const user = userEvent.setup()
    const handleSelect = vi.fn()

    render(
      <ComponentSelectorModal
        open={true}
        onOpenChange={() => {}}
        availableSections={mockSections}
        onSelect={handleSelect}
      />
    )

    await user.click(screen.getByRole('button', { name: /add hero section/i }))

    // Sections-tab clicks pass (config, undefined) — no initialValues for the sections tab
    expect(handleSelect).toHaveBeenCalledWith(mockSections[0], undefined)
  })

  it('closes modal after selection', async () => {
    const user = userEvent.setup()
    const handleOpenChange = vi.fn()

    render(
      <ComponentSelectorModal
        open={true}
        onOpenChange={handleOpenChange}
        availableSections={mockSections}
        onSelect={() => {}}
      />
    )

    await user.click(screen.getByRole('button', { name: /add hero section/i }))

    expect(handleOpenChange).toHaveBeenCalledWith(false)
  })

  it('resets filters after selection', async () => {
    const user = userEvent.setup()
    let isOpen = true

    const { rerender } = render(
      <ComponentSelectorModal
        open={isOpen}
        onOpenChange={(open) => { isOpen = open }}
        availableSections={mockSections}
        onSelect={() => {}}
      />
    )

    // Apply filters
    await user.click(screen.getByRole('button', { name: 'Content' }))
    const searchInput = screen.getByPlaceholderText('Search sections...')
    await user.type(searchInput, 'hero')

    // Select an item (which closes the modal)
    await user.click(screen.getByRole('button', { name: /add hero section/i }))

    // Reopen the modal
    rerender(
      <ComponentSelectorModal
        open={true}
        onOpenChange={(open) => { isOpen = open }}
        availableSections={mockSections}
        onSelect={() => {}}
      />
    )

    // Filters should be reset - all sections visible
    expect(screen.getByText('Hero Section')).toBeInTheDocument()
    expect(screen.getByText('Button')).toBeInTheDocument()
    expect(screen.getByText('Grid Layout')).toBeInTheDocument()
  })

  it('renders the image preview popover element', () => {
    render(
      <ComponentSelectorModal
        open={true}
        onOpenChange={() => {}}
        availableSections={mockSections}
        onSelect={() => {}}
      />
    )

    const popover = document.querySelector('[popover="hint"]')
    expect(popover).toBeInTheDocument()
    expect(popover).toHaveAttribute('id')
  })

  it('popover contains an image element for preview', () => {
    render(
      <ComponentSelectorModal
        open={true}
        onOpenChange={() => {}}
        availableSections={mockSections}
        onSelect={() => {}}
      />
    )

    const popover = document.querySelector('[popover="hint"]')
    const img = popover?.querySelector('img')
    expect(img).toBeInTheDocument()
    expect(img).toHaveAttribute('alt', 'Section preview')
  })

  it('hides category filter when no categories', () => {
    const sectionsNoCategory: SectionConfig[] = []

    render(
      <ComponentSelectorModal
        open={true}
        onOpenChange={() => {}}
        availableSections={sectionsNoCategory}
        onSelect={() => {}}
      />
    )

    // The "All" button is part of CategoryFilter, so if there are no categories
    // we don't render CategoryFilter at all
    expect(screen.queryByRole('button', { name: 'All' })).not.toBeInTheDocument()
  })

  it('defaults to grid view', () => {
    render(
      <ComponentSelectorModal
        open={true}
        onOpenChange={() => {}}
        availableSections={mockSections}
        onSelect={() => {}}
      />
    )

    const gridButton = screen.getByRole('button', { name: 'Grid view' })
    expect(gridButton).toHaveAttribute('aria-pressed', 'true')

    const listButton = screen.getByRole('button', { name: 'List view' })
    expect(listButton).toHaveAttribute('aria-pressed', 'false')
  })

  it('switches to list view when list toggle is clicked', async () => {
    const user = userEvent.setup()

    render(
      <ComponentSelectorModal
        open={true}
        onOpenChange={() => {}}
        availableSections={mockSections}
        onSelect={() => {}}
      />
    )

    await user.click(screen.getByRole('button', { name: 'List view' }))

    const listButton = screen.getByRole('button', { name: 'List view' })
    expect(listButton).toHaveAttribute('aria-pressed', 'true')

    const gridButton = screen.getByRole('button', { name: 'Grid view' })
    expect(gridButton).toHaveAttribute('aria-pressed', 'false')

    // Should render list items (ComponentListItem uses 'Add X section' aria-label)
    expect(screen.getByRole('button', { name: /add hero section section/i })).toBeInTheDocument()
  })

  it('switches back to grid view from list view', async () => {
    const user = userEvent.setup()

    render(
      <ComponentSelectorModal
        open={true}
        onOpenChange={() => {}}
        availableSections={mockSections}
        onSelect={() => {}}
      />
    )

    // Switch to list, then back to grid
    await user.click(screen.getByRole('button', { name: 'List view' }))
    await user.click(screen.getByRole('button', { name: 'Grid view' }))

    const gridButton = screen.getByRole('button', { name: 'Grid view' })
    expect(gridButton).toHaveAttribute('aria-pressed', 'true')
  })

  it('persists view mode to localStorage', async () => {
    const user = userEvent.setup()

    render(
      <ComponentSelectorModal
        open={true}
        onOpenChange={() => {}}
        availableSections={mockSections}
        onSelect={() => {}}
      />
    )

    await user.click(screen.getByRole('button', { name: 'List view' }))

    expect(localStorage.getItem('sek-selector-view')).toBe('list')
  })

  it('restores view mode from localStorage', () => {
    localStorage.setItem('sek-selector-view', 'list')

    render(
      <ComponentSelectorModal
        open={true}
        onOpenChange={() => {}}
        availableSections={mockSections}
        onSelect={() => {}}
      />
    )

    const listButton = screen.getByRole('button', { name: 'List view' })
    expect(listButton).toHaveAttribute('aria-pressed', 'true')
  })

  it('does not reset viewMode on selection', async () => {
    const user = userEvent.setup()
    localStorage.setItem('sek-selector-view', 'list')

    const { rerender } = render(
      <ComponentSelectorModal
        open={true}
        onOpenChange={() => {}}
        availableSections={mockSections}
        onSelect={() => {}}
      />
    )

    // Select an item in list view
    await user.click(screen.getByRole('button', { name: /add hero section section/i }))

    // Reopen
    rerender(
      <ComponentSelectorModal
        open={true}
        onOpenChange={() => {}}
        availableSections={mockSections}
        onSelect={() => {}}
      />
    )

    // View mode should still be list
    const listButton = screen.getByRole('button', { name: 'List view' })
    expect(listButton).toHaveAttribute('aria-pressed', 'true')
  })
})

describe('ComponentSelectorModal — multi-select mode', () => {

  it('renders Done button in multi-select mode', () => {
    render(
      <ComponentSelectorModal
        open={true}
        onOpenChange={() => {}}
        availableSections={mockSections}
        onSelect={() => {}}
        mode="multi-select"
      />
    )

    expect(screen.getByRole('button', { name: /done/i })).toBeInTheDocument()
  })

  it('does not render Done button in single-select mode', () => {
    render(
      <ComponentSelectorModal
        open={true}
        onOpenChange={() => {}}
        availableSections={mockSections}
        onSelect={() => {}}
      />
    )

    expect(screen.queryByRole('button', { name: /done/i })).not.toBeInTheDocument()
  })

  it('cards toggle between selected and unselected on click', async () => {
    const user = userEvent.setup()

    render(
      <ComponentSelectorModal
        open={true}
        onOpenChange={() => {}}
        availableSections={mockSections}
        onSelect={() => {}}
        mode="multi-select"
      />
    )

    // Initially Done shows 0 selected
    expect(screen.getByRole('button', { name: /done \(0 selected\)/i })).toBeInTheDocument()

    // Click hero to select
    await user.click(screen.getByRole('button', { name: /toggle hero section/i }))
    expect(screen.getByRole('button', { name: /done \(1 selected\)/i })).toBeInTheDocument()

    // Click hero again to deselect
    await user.click(screen.getByRole('button', { name: /toggle hero section/i }))
    expect(screen.getByRole('button', { name: /done \(0 selected\)/i })).toBeInTheDocument()
  })

  it('Done button shows correct count when multiple cards are selected', async () => {
    const user = userEvent.setup()

    render(
      <ComponentSelectorModal
        open={true}
        onOpenChange={() => {}}
        availableSections={mockSections}
        onSelect={() => {}}
        mode="multi-select"
      />
    )

    await user.click(screen.getByRole('button', { name: /toggle hero section/i }))
    await user.click(screen.getByRole('button', { name: /toggle button/i }))

    expect(screen.getByRole('button', { name: /done \(2 selected\)/i })).toBeInTheDocument()
  })

  it('Done button fires onDone with selected handles', async () => {
    const user = userEvent.setup()
    const handleDone = vi.fn()
    const handleOpenChange = vi.fn()

    render(
      <ComponentSelectorModal
        open={true}
        onOpenChange={handleOpenChange}
        availableSections={mockSections}
        onSelect={() => {}}
        mode="multi-select"
        onDone={handleDone}
      />
    )

    await user.click(screen.getByRole('button', { name: /toggle hero section/i }))
    await user.click(screen.getByRole('button', { name: /toggle call to action/i }))
    await user.click(screen.getByRole('button', { name: /done/i }))

    expect(handleDone).toHaveBeenCalledTimes(1)
    const calledWith: string[] = handleDone.mock.calls[0][0]
    expect(calledWith).toHaveLength(2)
    expect(calledWith).toContain('hero')
    expect(calledWith).toContain('cta')
    expect(handleOpenChange).toHaveBeenCalledWith(false)
  })

  it('initialSelection pre-selects the correct cards on open', () => {
    render(
      <ComponentSelectorModal
        open={true}
        onOpenChange={() => {}}
        availableSections={mockSections}
        onSelect={() => {}}
        mode="multi-select"
        initialSelection={['hero', 'cta']}
      />
    )

    expect(screen.getByRole('button', { name: /done \(2 selected\)/i })).toBeInTheDocument()
  })

  it('deselecting a previously selected card removes it from the set', async () => {
    const user = userEvent.setup()

    render(
      <ComponentSelectorModal
        open={true}
        onOpenChange={() => {}}
        availableSections={mockSections}
        onSelect={() => {}}
        mode="multi-select"
        initialSelection={['hero', 'button']}
      />
    )

    // Both pre-selected, count is 2
    expect(screen.getByRole('button', { name: /done \(2 selected\)/i })).toBeInTheDocument()

    // Click hero to deselect it
    await user.click(screen.getByRole('button', { name: /toggle hero section/i }))

    // Count drops to 1
    expect(screen.getByRole('button', { name: /done \(1 selected\)/i })).toBeInTheDocument()
  })

  it('search and category filters do NOT reset on toggle', async () => {
    const user = userEvent.setup()

    render(
      <ComponentSelectorModal
        open={true}
        onOpenChange={() => {}}
        availableSections={mockSections}
        onSelect={() => {}}
        mode="multi-select"
      />
    )

    // Apply search filter
    const searchInput = screen.getByPlaceholderText('Search sections...')
    await user.type(searchInput, 'hero')

    // Only hero is visible
    expect(screen.getByText('Hero Section')).toBeInTheDocument()
    expect(screen.queryByText('Button')).not.toBeInTheDocument()

    // Click hero to toggle selection
    await user.click(screen.getByRole('button', { name: /toggle hero section/i }))

    // Search filter must still be applied — Button still hidden
    expect(screen.getByText('Hero Section')).toBeInTheDocument()
    expect(screen.queryByText('Button')).not.toBeInTheDocument()

    // Search input still has the typed value
    expect(searchInput).toHaveValue('hero')
  })

  it('category filter does not reset on toggle', async () => {
    const user = userEvent.setup()

    render(
      <ComponentSelectorModal
        open={true}
        onOpenChange={() => {}}
        availableSections={mockSections}
        onSelect={() => {}}
        mode="multi-select"
      />
    )

    // Apply category filter
    await user.click(screen.getByRole('button', { name: 'Content' }))

    // Only Content items visible
    expect(screen.getByText('Hero Section')).toBeInTheDocument()
    expect(screen.getByText('Call to Action')).toBeInTheDocument()
    expect(screen.queryByText('Button')).not.toBeInTheDocument()

    // Click hero to toggle
    await user.click(screen.getByRole('button', { name: /toggle hero section/i }))

    // Category filter still active — Button still hidden
    expect(screen.queryByText('Button')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /done \(1 selected\)/i })).toBeInTheDocument()
  })

  it('single-select mode: calls onSelect and closes on click (unchanged behaviour)', async () => {
    const user = userEvent.setup()
    const handleSelect = vi.fn()
    const handleOpenChange = vi.fn()

    render(
      <ComponentSelectorModal
        open={true}
        onOpenChange={handleOpenChange}
        availableSections={mockSections}
        onSelect={handleSelect}
      />
    )

    await user.click(screen.getByRole('button', { name: /add hero section/i }))

    // Sections-tab clicks pass (config, undefined) — no initialValues for the sections tab
    expect(handleSelect).toHaveBeenCalledWith(mockSections[0], undefined)
    expect(handleOpenChange).toHaveBeenCalledWith(false)
  })

  it('single-select mode: does not call onDone', async () => {
    const user = userEvent.setup()
    const handleDone = vi.fn()

    render(
      <ComponentSelectorModal
        open={true}
        onOpenChange={() => {}}
        availableSections={mockSections}
        onSelect={() => {}}
        onDone={handleDone}
      />
    )

    await user.click(screen.getByRole('button', { name: /add hero section/i }))

    expect(handleDone).not.toHaveBeenCalled()
  })
})

// ---------------------------------------------------------------------------
// Tabs behaviour
// ---------------------------------------------------------------------------

const heroClipboardEntry: ClipboardEntry = {
  id: 1,
  user_id: 2,
  section_handle: 'hero',
  section_data: { heading: 'Welcome' },
  created_at: '2026-05-01 12:00:00',
}

function renderWithCms(ui: React.ReactElement) {
  return render(
    <CmsContext.Provider value={mockCmsValue}>
      {ui}
    </CmsContext.Provider>
  )
}

describe('ComponentSelectorModal — Tabs', () => {
  it('renders with the Sections tab active by default', () => {
    render(
      <ComponentSelectorModal
        open={true}
        onOpenChange={() => {}}
        availableSections={mockSections}
        onSelect={() => {}}
      />
    )

    // The "Sections" tab trigger should be present
    expect(screen.getByRole('tab', { name: 'Sections' })).toBeInTheDocument()
    // The "Clipboard" tab trigger should be present
    expect(screen.getByRole('tab', { name: 'Clipboard' })).toBeInTheDocument()
    // Sections content visible: search input is rendered inside the Sections tab
    expect(screen.getByPlaceholderText('Search sections...')).toBeInTheDocument()
  })

  it('clicking the Clipboard tab switches the visible content', async () => {
    const user = userEvent.setup()

    vi.mocked(clipboardApi.list).mockResolvedValue([])
    mockGetSectionConfig.mockReturnValue(undefined)

    renderWithCms(
      <ComponentSelectorModal
        open={true}
        onOpenChange={() => {}}
        availableSections={mockSections}
        onSelect={() => {}}
      />
    )

    await user.click(screen.getByRole('tab', { name: 'Clipboard' }))

    // Clipboard content should appear (empty state message)
    await waitFor(() => {
      expect(screen.getByText(/no clipboard entries yet/i)).toBeInTheDocument()
    })
  })

  it('search / category filter / view-toggle still work in the Sections tab', async () => {
    const user = userEvent.setup()

    render(
      <ComponentSelectorModal
        open={true}
        onOpenChange={() => {}}
        availableSections={mockSections}
        onSelect={() => {}}
      />
    )

    // Search still works
    const searchInput = screen.getByPlaceholderText('Search sections...')
    await user.type(searchInput, 'hero')
    expect(screen.getByText('Hero Section')).toBeInTheDocument()
    expect(screen.queryByText('Button')).not.toBeInTheDocument()

    // Clear search and try category filter
    await user.clear(searchInput)
    await user.click(screen.getByRole('button', { name: 'Content' }))
    expect(screen.getByText('Hero Section')).toBeInTheDocument()
    expect(screen.queryByText('Button')).not.toBeInTheDocument()

    // View-toggle still works
    await user.click(screen.getByRole('button', { name: 'List view' }))
    const listButton = screen.getByRole('button', { name: 'List view' })
    expect(listButton).toHaveAttribute('aria-pressed', 'true')
  })

  it('onSelect is called with (config) only — no initialValues — for sections-tab clicks', async () => {
    const user = userEvent.setup()
    const handleSelect = vi.fn()

    render(
      <ComponentSelectorModal
        open={true}
        onOpenChange={() => {}}
        availableSections={mockSections}
        onSelect={handleSelect}
      />
    )

    await user.click(screen.getByRole('button', { name: /add hero section/i }))

    expect(handleSelect).toHaveBeenCalledTimes(1)
    expect(handleSelect).toHaveBeenCalledWith(mockSections[0], undefined)
  })

  it('onSelect is called with (config, entry.section_data) for clipboard-tab paste clicks', async () => {
    const user = userEvent.setup()
    const handleSelect = vi.fn()

    vi.mocked(clipboardApi.list).mockResolvedValue([heroClipboardEntry])
    mockGetSectionConfig.mockImplementation((handle: string) => {
      if (handle === 'hero') return mockSections[0]
      return undefined
    })

    renderWithCms(
      <ComponentSelectorModal
        open={true}
        onOpenChange={() => {}}
        availableSections={mockSections}
        onSelect={handleSelect}
      />
    )

    // Switch to clipboard tab
    await user.click(screen.getByRole('tab', { name: 'Clipboard' }))

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /paste hero section/i })).toBeInTheDocument()
    })

    await user.click(screen.getByRole('button', { name: /paste hero section/i }))

    expect(handleSelect).toHaveBeenCalledTimes(1)
    expect(handleSelect).toHaveBeenCalledWith(mockSections[0], heroClipboardEntry.section_data)
  })
})

// ---------------------------------------------------------------------------
// Registered selector tabs (registerSelectorTab, src/editor/registries.ts).
// The modal renders its built-in tabs plus each registered tab whose isVisible
// returns true. An extension's own tab registration is tested in its own tree.
// ---------------------------------------------------------------------------

const probeSyntheticConfig: SectionConfig = {
  label: 'Probe wrapper',
  handle: '__probe_wrapper__',
  category: '__internal__',
  fields: [],
}

function ProbeTab({ onSelect }: SelectorTabProps) {
  return (
    <button type="button" onClick={() => onSelect(probeSyntheticConfig, { reference: { id: 'p-1' } })}>
      pick-probe
    </button>
  )
}

describe('ComponentSelectorModal — registered selector tabs', () => {
  afterEach(() => {
    resetSelectorTabsForTests()
  })

  it('renders only the built-in tabs when nothing is registered', () => {
    renderWithCms(
      <ComponentSelectorModal
        open={true}
        onOpenChange={() => {}}
        availableSections={mockSections}
        onSelect={() => {}}
      />
    )

    expect(screen.getAllByRole('tab').map((t) => t.textContent)).toEqual(['Sections', 'Clipboard'])
  })

  it('renders a visible registered tab between Sections and Clipboard', () => {
    registerSelectorTab({ id: 'probe', label: 'Probe Tab', isVisible: () => true, Component: ProbeTab })

    renderWithCms(
      <ComponentSelectorModal
        open={true}
        onOpenChange={() => {}}
        availableSections={mockSections}
        onSelect={() => {}}
      />
    )

    expect(screen.getAllByRole('tab').map((t) => t.textContent)).toEqual(['Sections', 'Probe Tab', 'Clipboard'])
  })

  it('omits a registered tab whose isVisible returns false (trigger and content)', () => {
    registerSelectorTab({ id: 'probe', label: 'Probe Tab', isVisible: () => false, Component: ProbeTab })

    renderWithCms(
      <ComponentSelectorModal
        open={true}
        onOpenChange={() => {}}
        availableSections={mockSections}
        onSelect={() => {}}
      />
    )

    expect(screen.queryByRole('tab', { name: 'Probe Tab' })).not.toBeInTheDocument()
    expect(screen.queryByText('pick-probe')).not.toBeInTheDocument()
  })

  it('passes isVisible the CMS context value and the modal mode', () => {
    const isVisible = vi.fn().mockReturnValue(true)
    registerSelectorTab({ id: 'probe', label: 'Probe Tab', isVisible, Component: ProbeTab })

    renderWithCms(
      <ComponentSelectorModal
        open={true}
        onOpenChange={() => {}}
        availableSections={mockSections}
        onSelect={() => {}}
        mode="multi-select"
        onDone={() => {}}
      />
    )

    expect(isVisible).toHaveBeenCalledWith({ cms: mockCmsValue, mode: 'multi-select' })
  })

  it('passes isVisible a null CMS value when the modal mounts outside a CMS provider', () => {
    const isVisible = vi.fn().mockReturnValue(false)
    registerSelectorTab({ id: 'probe', label: 'Probe Tab', isVisible, Component: ProbeTab })

    render(
      <ComponentSelectorModal
        open={true}
        onOpenChange={() => {}}
        availableSections={mockSections}
        onSelect={() => {}}
      />
    )

    expect(isVisible).toHaveBeenCalledWith({ cms: null, mode: 'single-select' })
  })

  it("hands the registered Component the modal's handleSelect: it calls onSelect and closes the modal", async () => {
    const user = userEvent.setup()
    const handleSelect = vi.fn()
    const handleOpenChange = vi.fn()
    registerSelectorTab({ id: 'probe', label: 'Probe Tab', isVisible: () => true, Component: ProbeTab })

    renderWithCms(
      <ComponentSelectorModal
        open={true}
        onOpenChange={handleOpenChange}
        availableSections={mockSections}
        onSelect={handleSelect}
      />
    )

    await user.click(screen.getByRole('tab', { name: 'Probe Tab' }))
    await user.click(await screen.findByText('pick-probe'))

    expect(handleSelect).toHaveBeenCalledTimes(1)
    expect(handleSelect).toHaveBeenCalledWith(probeSyntheticConfig, { reference: { id: 'p-1' } })
    expect(handleOpenChange).toHaveBeenCalledWith(false)
  })

  it('renders a lazily loaded registered Component inside Suspense', async () => {
    const user = userEvent.setup()
    registerSelectorTab({
      id: 'probe',
      label: 'Probe Tab',
      isVisible: () => true,
      Component: lazy(() => Promise.resolve({ default: ProbeTab })),
    })

    renderWithCms(
      <ComponentSelectorModal
        open={true}
        onOpenChange={() => {}}
        availableSections={mockSections}
        onSelect={() => {}}
      />
    )

    await user.click(screen.getByRole('tab', { name: 'Probe Tab' }))

    expect(await screen.findByText('pick-probe')).toBeInTheDocument()
  })
})

import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { ClipboardCard } from './ClipboardCard'
import { TooltipProvider } from '@/components/ui/tooltip'
import { PortalContainerProvider } from '@/contexts/PortalContainerContext'
import type { ClipboardEntry } from '@/types/clipboard'
import type { SectionConfig, PageTypeConfig } from '@/types'

// ---------------------------------------------------------------------------
// Module-level mocks — SAFE: returns a stable module-level constant each call.
// An inline factory like `() => ({ getSectionConfig: vi.fn() })` would allocate
// a fresh object on every render, causing referential instability in dependency
// arrays and breaking component caching invariants.
// ---------------------------------------------------------------------------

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

// ---------------------------------------------------------------------------
// Test fixtures
// ---------------------------------------------------------------------------

const mockHeroConfig: SectionConfig = {
  label: 'Hero Section',
  handle: 'hero',
  category: 'Content',
  fields: [
    { label: 'Heading', handle: 'heading', type: 'text' },
    { label: 'Subheading', handle: 'subheading', type: 'text' },
    { label: 'Description', handle: 'description', type: 'textarea' },
    // 4th field — should NOT appear in preview (only first 3)
    { label: 'Image', handle: 'image', type: 'image' },
  ],
}

const mockEntry: ClipboardEntry = {
  id: 1,
  user_id: 2,
  section_handle: 'hero',
  section_data: {
    heading: 'Welcome to our site',
    subheading: 'A short tagline',
    description: 'This is a longer description that should be truncated at forty chars so we can verify the ellipsis',
    image: null,
  },
  created_at: '2026-05-01 12:00:00',
}

beforeEach(() => {
  mockGetSectionConfig.mockReset()
  mockGetFieldConfig.mockReset()
})

describe('ClipboardCard', () => {
  it('renders the section label from getSectionConfig', () => {
    mockGetSectionConfig.mockReturnValue(mockHeroConfig)

    render(
      <ClipboardCard
        entry={mockEntry}
        onPaste={vi.fn()}
        onRemove={vi.fn()}
      />
    )

    expect(screen.getByText('Hero Section')).toBeInTheDocument()
  })

  it('falls back to the raw section_handle when config is missing', () => {
    mockGetSectionConfig.mockReturnValue(undefined)

    render(
      <ClipboardCard
        entry={mockEntry}
        onPaste={vi.fn()}
        onRemove={vi.fn()}
      />
    )

    // Falls back to raw handle
    expect(screen.getByText('hero')).toBeInTheDocument()
    // Shows orphaned message
    expect(screen.getByText('Unknown section type')).toBeInTheDocument()
  })

  it('renders the first 3 fields in YAML declaration order', () => {
    mockGetSectionConfig.mockReturnValue(mockHeroConfig)

    render(
      <ClipboardCard
        entry={mockEntry}
        onPaste={vi.fn()}
        onRemove={vi.fn()}
      />
    )

    // Fields 1-3 should appear (use getAllByText to handle partial matches safely)
    // heading: appears as a standalone label span
    const headingSpan = screen.getAllByText(/^heading:$/)
    expect(headingSpan.length).toBeGreaterThan(0)
    expect(screen.getByText(/^subheading:$/)).toBeInTheDocument()
    expect(screen.getByText(/^description:$/)).toBeInTheDocument()

    // Field 4 should NOT appear
    expect(screen.queryByText(/^image:$/)).not.toBeInTheDocument()
  })

  it('truncates long string values with an ellipsis', () => {
    mockGetSectionConfig.mockReturnValue(mockHeroConfig)

    const { container } = render(
      <ClipboardCard
        entry={mockEntry}
        onPaste={vi.fn()}
        onRemove={vi.fn()}
      />
    )

    // The description row div contains both the label span and the truncated value
    // Find the preview section and check for '…' in its textContent
    const previewSection = container.querySelector('.text-xs.text-muted-foreground')
    expect(previewSection?.textContent).toContain('…')
  })

  it('shows count instead of value for children fields', () => {
    const configWithChildren: SectionConfig = {
      ...mockHeroConfig,
      fields: [
        { label: 'Items', handle: 'items', type: 'children', sections: [] },
      ],
    }
    const entryWithChildren: ClipboardEntry = {
      ...mockEntry,
      section_data: {
        items: [{ id: 'a', handle: 'item' }, { id: 'b', handle: 'item' }],
      },
    }

    mockGetSectionConfig.mockReturnValue(configWithChildren)

    render(
      <ClipboardCard
        entry={entryWithChildren}
        onPaste={vi.fn()}
        onRemove={vi.fn()}
      />
    )

    expect(screen.getByText(/items:/)).toBeInTheDocument()
    expect(screen.getByText(/2 items/)).toBeInTheDocument()
  })

  it('shows count instead of value for repeater fields', () => {
    const configWithRepeater: SectionConfig = {
      ...mockHeroConfig,
      fields: [
        {
          label: 'Links',
          handle: 'links',
          type: 'repeater',
          fields: [{ label: 'URL', handle: 'url', type: 'url' }],
        },
      ],
    }
    const entryWithRepeater: ClipboardEntry = {
      ...mockEntry,
      section_data: {
        links: [{ url: 'https://example.com' }, { url: 'https://example.org' }, { url: 'https://example.net' }],
      },
    }

    mockGetSectionConfig.mockReturnValue(configWithRepeater)

    render(
      <ClipboardCard
        entry={entryWithRepeater}
        onPaste={vi.fn()}
        onRemove={vi.fn()}
      />
    )

    expect(screen.getByText(/links:/)).toBeInTheDocument()
    expect(screen.getByText(/3 items/)).toBeInTheDocument()
  })

  it('shows count instead of value for tabs fields', () => {
    const configWithTabs: SectionConfig = {
      ...mockHeroConfig,
      fields: [
        {
          label: 'Tabs',
          handle: 'tabs',
          type: 'tabs',
          fields: [],
        },
      ],
    }
    const entryWithTabs: ClipboardEntry = {
      ...mockEntry,
      section_data: {
        // tabs stored as array in section_data for count display
        tabs: ['tab1', 'tab2'],
      },
    }

    mockGetSectionConfig.mockReturnValue(configWithTabs)

    render(
      <ClipboardCard
        entry={entryWithTabs}
        onPaste={vi.fn()}
        onRemove={vi.fn()}
      />
    )

    expect(screen.getByText(/tabs:/)).toBeInTheDocument()
    expect(screen.getByText(/2 items/)).toBeInTheDocument()
  })

  it('calls onPaste when the Paste button is clicked', async () => {
    const user = userEvent.setup()
    const handlePaste = vi.fn()
    mockGetSectionConfig.mockReturnValue(mockHeroConfig)

    render(
      <ClipboardCard
        entry={mockEntry}
        onPaste={handlePaste}
        onRemove={vi.fn()}
      />
    )

    await user.click(screen.getByRole('button', { name: /paste hero section/i }))

    expect(handlePaste).toHaveBeenCalledTimes(1)
  })

  it('calls onRemove when the Remove button is clicked', async () => {
    const user = userEvent.setup()
    const handleRemove = vi.fn()
    mockGetSectionConfig.mockReturnValue(mockHeroConfig)

    render(
      <ClipboardCard
        entry={mockEntry}
        onPaste={vi.fn()}
        onRemove={handleRemove}
      />
    )

    await user.click(screen.getByRole('button', { name: /remove hero section from clipboard/i }))

    expect(handleRemove).toHaveBeenCalledTimes(1)
  })

  it('applies disabled styling when disabled=true', () => {
    mockGetSectionConfig.mockReturnValue(mockHeroConfig)

    const { container } = render(
      <PortalContainerProvider container={undefined}>
        <TooltipProvider>
          <ClipboardCard
            entry={mockEntry}
            onPaste={vi.fn()}
            onRemove={vi.fn()}
            disabled={true}
          />
        </TooltipProvider>
      </PortalContainerProvider>
    )

    // Card wrapper should have opacity-50 and cursor-not-allowed
    const card = container.querySelector('.opacity-50.cursor-not-allowed')
    expect(card).toBeInTheDocument()

    // Paste button should be disabled
    const pasteButton = screen.getByRole('button', { name: /paste hero section/i })
    expect(pasteButton).toBeDisabled()
  })

  it('shows tooltip text when disabled=true and card is hovered', async () => {
    const user = userEvent.setup()
    mockGetSectionConfig.mockReturnValue(mockHeroConfig)

    render(
      <PortalContainerProvider container={undefined}>
        <TooltipProvider>
          <ClipboardCard
            entry={mockEntry}
            onPaste={vi.fn()}
            onRemove={vi.fn()}
            disabled={true}
          />
        </TooltipProvider>
      </PortalContainerProvider>
    )

    const card = document.querySelector('.opacity-50.cursor-not-allowed')!
    await user.hover(card)

    // Radix tooltip renders two DOM nodes with the same text: the visible content
    // div and a hidden ARIA <span> used for screen-reader announcement. Use
    // findAllByText and assert at least one element is present.
    const tooltipNodes = await screen.findAllByText('This section type is not allowed on this page.')
    expect(tooltipNodes.length).toBeGreaterThan(0)
  })

  it('does not invoke onPaste when disabled Paste button is clicked', async () => {
    const user = userEvent.setup()
    const handlePaste = vi.fn()
    mockGetSectionConfig.mockReturnValue(mockHeroConfig)

    render(
      <PortalContainerProvider container={undefined}>
        <TooltipProvider>
          <ClipboardCard
            entry={mockEntry}
            onPaste={handlePaste}
            onRemove={vi.fn()}
            disabled={true}
          />
        </TooltipProvider>
      </PortalContainerProvider>
    )

    await user.click(screen.getByRole('button', { name: /paste hero section/i }))

    expect(handlePaste).not.toHaveBeenCalled()
  })

  it('has no disabled styling and enabled Paste button when disabled=false', () => {
    mockGetSectionConfig.mockReturnValue(mockHeroConfig)

    const { container } = render(
      <PortalContainerProvider container={undefined}>
        <TooltipProvider>
          <ClipboardCard
            entry={mockEntry}
            onPaste={vi.fn()}
            onRemove={vi.fn()}
            disabled={false}
          />
        </TooltipProvider>
      </PortalContainerProvider>
    )

    // No disabled styling
    const card = container.querySelector('.opacity-50')
    expect(card).not.toBeInTheDocument()

    // Paste button should be enabled
    const pasteButton = screen.getByRole('button', { name: /paste hero section/i })
    expect(pasteButton).not.toBeDisabled()

    // No tooltip rendered
    expect(screen.queryByText('This section type is not allowed on this page.')).not.toBeInTheDocument()
  })

  it('disables the Paste button for orphaned section types', () => {
    mockGetSectionConfig.mockReturnValue(undefined)

    render(
      <ClipboardCard
        entry={mockEntry}
        onPaste={vi.fn()}
        onRemove={vi.fn()}
      />
    )

    const pasteButton = screen.getByRole('button', { name: /paste hero/i })
    expect(pasteButton).toBeDisabled()
  })
})

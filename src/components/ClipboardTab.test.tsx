import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { ClipboardTab } from './ClipboardTab'
import { TestCmsProvider } from '@/test/TestCmsProvider'
import { TooltipProvider } from '@/components/ui/tooltip'
import { PortalContainerProvider } from '@/contexts/PortalContainerContext'
import type { ClipboardEntry } from '@/types/clipboard'
import type { SectionConfig, PageTypeConfig } from '@/types'
import { toast } from 'sonner'

// ---------------------------------------------------------------------------
// Module-level mocks — SAFE: stable module-level constants returned each call.
//
// UNSAFE pattern (do NOT do this):
//   vi.mock('@/contexts/ConfigContext', () => ({
//     useConfig: () => ({ getSectionConfig: vi.fn() }),  // new object each render!
//   }))
//
// A fresh object on every call breaks referential stability. If the component
// puts the hook's return value in a useEffect dependency array, each render
// would observe a new reference and re-trigger the effect, leading to an
// infinite re-render loop. The safe pattern: define the object at module level
// and return the same reference every time. Use `vi.mocked(...).mockReturnValue`
// to adjust per-test behaviour without replacing the outer object.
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

// ---------------------------------------------------------------------------
// Test fixtures
// ---------------------------------------------------------------------------

const mockHeroConfig: SectionConfig = {
  label: 'Hero Section',
  handle: 'hero',
  category: 'Content',
  fields: [
    { label: 'Heading', handle: 'heading', type: 'text' },
  ],
}

const mockCtaConfig: SectionConfig = {
  label: 'Call to Action',
  handle: 'cta',
  category: 'Content',
  fields: [
    { label: 'Title', handle: 'title', type: 'text' },
  ],
}

const fakeEntries: ClipboardEntry[] = [
  {
    id: 1,
    user_id: 2,
    section_handle: 'hero',
    section_data: { heading: 'Welcome' },
    created_at: '2026-05-01 12:00:00',
  },
  {
    id: 2,
    user_id: 2,
    section_handle: 'cta',
    section_data: { title: 'Buy now' },
    created_at: '2026-05-01 11:00:00',
  },
]

// Module-level apiFetch mock — stable reference, updated per-test via mockResolvedValue
const mockApiFetch = vi.fn()

// Helper: wrap in TestCmsProvider so useContext(CmsContext) resolves.
// Also wraps in PortalContainerProvider + TooltipProvider because
// ClipboardCard conditionally renders a Radix Tooltip for disabled entries,
// and Radix requires both providers in the tree.
function renderWithCms(ui: React.ReactElement) {
  return render(
    <PortalContainerProvider container={undefined}>
      <TooltipProvider>
        <TestCmsProvider apiFetch={mockApiFetch}>
          {ui}
        </TestCmsProvider>
      </TooltipProvider>
    </PortalContainerProvider>
  )
}

beforeEach(() => {
  vi.mocked(mockApiFetch).mockReset()
  mockGetSectionConfig.mockReset()
  mockGetFieldConfig.mockReset()
  vi.mocked(clipboardApi.list).mockReset()
  vi.mocked(clipboardApi.remove).mockReset()
  vi.mocked(toast.error).mockReset()
})

describe('ClipboardTab', () => {
  it('renders entries fetched from the mocked apiFetch', async () => {
    vi.mocked(clipboardApi.list).mockResolvedValue(fakeEntries)
    mockGetSectionConfig.mockImplementation((handle: string) => {
      if (handle === 'hero') return mockHeroConfig
      if (handle === 'cta') return mockCtaConfig
      return undefined
    })

    renderWithCms(
      <ClipboardTab onSelect={vi.fn()} availableSections={[mockHeroConfig, mockCtaConfig]} />
    )

    await waitFor(() => {
      expect(screen.getByText('Hero Section')).toBeInTheDocument()
    })
    expect(screen.getByText('Call to Action')).toBeInTheDocument()
  })

  it('renders the empty state when the list is empty', async () => {
    vi.mocked(clipboardApi.list).mockResolvedValue([])

    renderWithCms(
      <ClipboardTab onSelect={vi.fn()} availableSections={[]} />
    )

    await waitFor(() => {
      expect(
        screen.getByText(/no clipboard entries yet/i)
      ).toBeInTheDocument()
    })
  })

  it('calls onSelect with (config, initialValues) when Paste is clicked', async () => {
    const user = userEvent.setup()
    const handleSelect = vi.fn()

    vi.mocked(clipboardApi.list).mockResolvedValue([fakeEntries[0]])
    mockGetSectionConfig.mockImplementation((handle: string) => {
      if (handle === 'hero') return mockHeroConfig
      return undefined
    })

    renderWithCms(
      <ClipboardTab onSelect={handleSelect} availableSections={[mockHeroConfig]} />
    )

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /paste hero section/i })).toBeInTheDocument()
    })

    await user.click(screen.getByRole('button', { name: /paste hero section/i }))

    expect(handleSelect).toHaveBeenCalledTimes(1)
    expect(handleSelect).toHaveBeenCalledWith(mockHeroConfig, fakeEntries[0].section_data)
  })

  it('calls clipboardApi.remove and removes the entry from the list on Remove click', async () => {
    const user = userEvent.setup()

    vi.mocked(clipboardApi.list).mockResolvedValue([...fakeEntries])
    vi.mocked(clipboardApi.remove).mockResolvedValue(undefined)
    mockGetSectionConfig.mockImplementation((handle: string) => {
      if (handle === 'hero') return mockHeroConfig
      if (handle === 'cta') return mockCtaConfig
      return undefined
    })

    renderWithCms(
      <ClipboardTab onSelect={vi.fn()} availableSections={[mockHeroConfig, mockCtaConfig]} />
    )

    await waitFor(() => {
      expect(screen.getByText('Hero Section')).toBeInTheDocument()
    })

    await user.click(screen.getByRole('button', { name: /remove hero section from clipboard/i }))

    expect(clipboardApi.remove).toHaveBeenCalledWith(expect.any(Function), 1)

    await waitFor(() => {
      expect(screen.queryByText('Hero Section')).not.toBeInTheDocument()
    })
    // CTA entry remains
    expect(screen.getByText('Call to Action')).toBeInTheDocument()
  })

  it('surfaces toast.error when list() rejects', async () => {
    vi.mocked(clipboardApi.list).mockRejectedValue(new Error('Network error'))

    renderWithCms(
      <ClipboardTab onSelect={vi.fn()} availableSections={[]} />
    )

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalled()
    })
  })

  it('propagates disabled=true to cards whose section_handle is not in availableSections', async () => {
    vi.mocked(clipboardApi.list).mockResolvedValue(fakeEntries)
    mockGetSectionConfig.mockImplementation((handle: string) => {
      if (handle === 'hero') return mockHeroConfig
      if (handle === 'cta') return mockCtaConfig
      return undefined
    })

    // Only 'hero' is in the allowed list — 'cta' card should be disabled
    renderWithCms(
      <ClipboardTab onSelect={vi.fn()} availableSections={[mockHeroConfig]} />
    )

    await waitFor(() => {
      expect(screen.getByText('Hero Section')).toBeInTheDocument()
    })
    expect(screen.getByText('Call to Action')).toBeInTheDocument()

    // Hero card's Paste button should be enabled
    const heroButton = screen.getByRole('button', { name: /paste hero section/i })
    expect(heroButton).not.toBeDisabled()

    // CTA card's Paste button should be disabled (disallowed section)
    const ctaButton = screen.getByRole('button', { name: /paste call to action/i })
    expect(ctaButton).toBeDisabled()
  })

  it('surfaces toast.error when remove() rejects', async () => {
    const user = userEvent.setup()

    vi.mocked(clipboardApi.list).mockResolvedValue([fakeEntries[0]])
    vi.mocked(clipboardApi.remove).mockRejectedValue(new Error('Server error'))
    mockGetSectionConfig.mockImplementation((handle: string) => {
      if (handle === 'hero') return mockHeroConfig
      return undefined
    })

    renderWithCms(
      <ClipboardTab onSelect={vi.fn()} availableSections={[mockHeroConfig]} />
    )

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /remove hero section from clipboard/i })).toBeInTheDocument()
    })

    await user.click(screen.getByRole('button', { name: /remove hero section from clipboard/i }))

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalled()
    })

    // Entry should still be present (remove failed)
    expect(screen.getByText('Hero Section')).toBeInTheDocument()
  })

  // ---------------------------------------------------------------------------
  // Soft-cap tooltip boundary tests (pa-5-5)
  // ---------------------------------------------------------------------------

  // Helper: produces an array of n ClipboardEntry fixtures.
  // Each call returns a fresh array — safe because it's constructing test
  // fixtures (not mock hook return values), so referential stability is
  // not a concern here.
  const entriesOfLength = (n: number): ClipboardEntry[] =>
    Array.from({ length: n }, (_, i) => ({
      id: i + 1,
      user_id: 1,
      section_handle: 'hero',
      section_data: {},
      created_at: '2026-05-01 12:00:00',
    }))

  it('does NOT show the soft-cap info icon when entries.length is below threshold (44)', async () => {
    vi.mocked(clipboardApi.list).mockResolvedValue(entriesOfLength(44))

    renderWithCms(
      <ClipboardTab onSelect={vi.fn()} availableSections={[mockHeroConfig]} />
    )

    await waitFor(() => {
      // Wait for loading to complete — at least one Paste button should be in the DOM
      expect(screen.getAllByRole('button', { name: /paste hero/i }).length).toBeGreaterThan(0)
    })

    expect(screen.queryByLabelText('Clipboard near capacity')).not.toBeInTheDocument()
  })

  it('shows the soft-cap info icon when entries.length is at the threshold (45)', async () => {
    vi.mocked(clipboardApi.list).mockResolvedValue(entriesOfLength(45))

    renderWithCms(
      <ClipboardTab onSelect={vi.fn()} availableSections={[mockHeroConfig]} />
    )

    await waitFor(() => {
      expect(screen.getByLabelText('Clipboard near capacity')).toBeInTheDocument()
    })
  })

  it('shows tooltip text at threshold (45) when the info icon is hovered', async () => {
    const user = userEvent.setup()
    vi.mocked(clipboardApi.list).mockResolvedValue(entriesOfLength(45))

    renderWithCms(
      <ClipboardTab onSelect={vi.fn()} availableSections={[mockHeroConfig]} />
    )

    await waitFor(() => {
      expect(screen.getByLabelText('Clipboard near capacity')).toBeInTheDocument()
    })

    await user.hover(screen.getByLabelText('Clipboard near capacity'))

    await waitFor(() => {
      const tooltipNodes = screen.getAllByText(/Clipboard at 45\/50\. Oldest entries are removed when the limit is reached\./)
      expect(tooltipNodes.length).toBeGreaterThan(0)
    })
  })

  it('shows the soft-cap info icon and tooltip when entries.length is at the cap (50)', async () => {
    const user = userEvent.setup()
    vi.mocked(clipboardApi.list).mockResolvedValue(entriesOfLength(50))

    renderWithCms(
      <ClipboardTab onSelect={vi.fn()} availableSections={[mockHeroConfig]} />
    )

    await waitFor(() => {
      expect(screen.getByLabelText('Clipboard near capacity')).toBeInTheDocument()
    })

    await user.hover(screen.getByLabelText('Clipboard near capacity'))

    await waitFor(() => {
      const tooltipNodes = screen.getAllByText(/Clipboard at 50\/50\. Oldest entries are removed when the limit is reached\./)
      expect(tooltipNodes.length).toBeGreaterThan(0)
    })
  })

  it('shows the soft-cap info icon and tooltip with correct count when entries exceed the cap (51)', async () => {
    const user = userEvent.setup()
    vi.mocked(clipboardApi.list).mockResolvedValue(entriesOfLength(51))

    renderWithCms(
      <ClipboardTab onSelect={vi.fn()} availableSections={[mockHeroConfig]} />
    )

    await waitFor(() => {
      expect(screen.getByLabelText('Clipboard near capacity')).toBeInTheDocument()
    })

    await user.hover(screen.getByLabelText('Clipboard near capacity'))

    await waitFor(() => {
      // Defensive case: server should evict but if state is briefly inconsistent
      // the tooltip should display the actual count (51/50) without breaking.
      const tooltipNodes = screen.getAllByText(/Clipboard at 51\/50\. Oldest entries are removed when the limit is reached\./)
      expect(tooltipNodes.length).toBeGreaterThan(0)
    })
  })
})

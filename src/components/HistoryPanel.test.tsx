import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HistoryPanel } from './HistoryPanel'
import { useHistory } from '@/contexts/HistoryContext'
import type { HistoryEntry } from '@/lib/historyManager'

vi.mock('@/contexts/HistoryContext', () => ({
  useHistory: vi.fn(() => ({
    undo: vi.fn(),
    redo: vi.fn(),
    goToEntry: vi.fn(),
    canUndo: false,
    canRedo: false,
    entries: [],
    pointer: -1,
    getDirtySectionsSince: vi.fn(),
  })),
}))

const mockGoToEntry = vi.fn()

function makeEntry(overrides: Partial<HistoryEntry> = {}): HistoryEntry {
  return {
    patches: [],
    inversePatches: [],
    description: 'Update title',
    timestamp: Date.now(),
    coalescingKey: 'field:0.title',
    affectedPaths: ['content.0'],
    ...overrides,
  }
}

function setHistoryState(overrides: Partial<ReturnType<typeof useHistory>> = {}) {
  vi.mocked(useHistory).mockReturnValue({
    undo: vi.fn(),
    redo: vi.fn(),
    goToEntry: mockGoToEntry,
    canUndo: false,
    canRedo: false,
    entries: [],
    pointer: -1,
    getDirtySectionsSince: vi.fn(),
    ...overrides,
  })
}

describe('HistoryPanel', () => {
  beforeEach(() => {
    mockGoToEntry.mockClear()
    setHistoryState()
  })

  it('renders history button with correct aria-label', () => {
    render(<HistoryPanel />)
    expect(screen.getByRole('button', { name: 'History' })).toBeInTheDocument()
  })

  it('shows "No changes yet" when entries is empty', async () => {
    const user = userEvent.setup()
    render(<HistoryPanel />)

    await user.click(screen.getByRole('button', { name: 'History' }))

    expect(
      screen.getByText('No changes yet. Edits you make appear here, so you can jump back to any point.'),
    ).toBeInTheDocument()
  })

  it('shows history entries with descriptions', async () => {
    const user = userEvent.setup()
    setHistoryState({
      entries: [
        makeEntry({ description: 'Update title' }),
        makeEntry({ description: 'Change color' }),
      ],
      pointer: 1,
    })
    render(<HistoryPanel />)

    await user.click(screen.getByRole('button', { name: 'History' }))

    expect(screen.getByText('Update title')).toBeInTheDocument()
    expect(screen.getByText('Change color')).toBeInTheDocument()
  })

  it('highlights the current pointer entry', async () => {
    const user = userEvent.setup()
    setHistoryState({
      entries: [
        makeEntry({ description: 'First' }),
        makeEntry({ description: 'Second' }),
      ],
      pointer: 0,
    })
    render(<HistoryPanel />)

    await user.click(screen.getByRole('button', { name: 'History' }))

    const firstButton = screen.getByText('First').closest('button')!
    const secondButton = screen.getByText('Second').closest('button')!

    expect(firstButton.className).toContain('bg-accent')
    expect(firstButton.className).toContain('font-medium')
    expect(secondButton.className).not.toContain('font-medium')
  })

  it('applies muted text to entries above pointer (undone entries)', async () => {
    const user = userEvent.setup()
    setHistoryState({
      entries: [
        makeEntry({ description: 'First' }),
        makeEntry({ description: 'Second' }),
        makeEntry({ description: 'Third' }),
      ],
      pointer: 0,
    })
    render(<HistoryPanel />)

    await user.click(screen.getByRole('button', { name: 'History' }))

    const secondButton = screen.getByText('Second').closest('button')!
    const thirdButton = screen.getByText('Third').closest('button')!

    expect(secondButton.className).toContain('text-muted-foreground')
    expect(thirdButton.className).toContain('text-muted-foreground')
  })

  it('calls goToEntry with correct index when entry is clicked', async () => {
    const user = userEvent.setup()
    setHistoryState({
      entries: [
        makeEntry({ description: 'First' }),
        makeEntry({ description: 'Second' }),
        makeEntry({ description: 'Third' }),
      ],
      pointer: 2,
    })
    render(<HistoryPanel />)

    await user.click(screen.getByRole('button', { name: 'History' }))
    await user.click(screen.getByText('First'))

    expect(mockGoToEntry).toHaveBeenCalledWith(0)
  })

  it('renders entries in reverse order (most recent first)', async () => {
    const user = userEvent.setup()
    setHistoryState({
      entries: [
        makeEntry({ description: 'First' }),
        makeEntry({ description: 'Second' }),
        makeEntry({ description: 'Third' }),
      ],
      pointer: 2,
    })
    render(<HistoryPanel />)

    await user.click(screen.getByRole('button', { name: 'History' }))

    const buttons = screen.getAllByRole('button').filter(
      (btn) => btn.closest('[data-slot="popover-content"]')
    )
    expect(buttons[0]).toHaveTextContent('Third')
    expect(buttons[1]).toHaveTextContent('Second')
    expect(buttons[2]).toHaveTextContent('First')
  })
})

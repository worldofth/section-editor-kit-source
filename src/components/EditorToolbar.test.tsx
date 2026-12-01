import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { EditorToolbar } from './EditorToolbar'
import { useHistory } from '@/contexts/HistoryContext'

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

const mockUndo = vi.fn()
const mockRedo = vi.fn()

function setHistoryState(overrides: Partial<ReturnType<typeof useHistory>> = {}) {
  vi.mocked(useHistory).mockReturnValue({
    undo: mockUndo,
    redo: mockRedo,
    goToEntry: vi.fn(),
    canUndo: false,
    canRedo: false,
    entries: [],
    pointer: -1,
    getDirtySectionsSince: vi.fn(),
    ...overrides,
  })
}

describe('EditorToolbar', () => {
  beforeEach(() => {
    mockUndo.mockClear()
    mockRedo.mockClear()
    setHistoryState()
  })

  it('renders "Source View" button when in visual mode', () => {
    render(<EditorToolbar isSourceView={false} onToggleSourceView={() => {}} />)
    expect(screen.getByText('Source View')).toBeInTheDocument()
  })

  it('renders "Visual Editor" button when in source mode', () => {
    render(<EditorToolbar isSourceView={true} onToggleSourceView={() => {}} />)
    expect(screen.getByText('Visual Editor')).toBeInTheDocument()
  })

  it('has correct aria-label in visual mode', () => {
    render(<EditorToolbar isSourceView={false} onToggleSourceView={() => {}} />)
    expect(screen.getByRole('button', { name: 'Switch to source view' })).toBeInTheDocument()
  })

  it('has correct aria-label in source mode', () => {
    render(<EditorToolbar isSourceView={true} onToggleSourceView={() => {}} />)
    expect(screen.getByRole('button', { name: 'Switch to visual editor' })).toBeInTheDocument()
  })

  it('calls onToggleSourceView when button is clicked', async () => {
    const user = userEvent.setup()
    const onToggle = vi.fn()
    render(<EditorToolbar isSourceView={false} onToggleSourceView={onToggle} />)

    await user.click(screen.getByText('Source View'))
    expect(onToggle).toHaveBeenCalledOnce()
  })

  it('calls onToggleSourceView when switching back from source', async () => {
    const user = userEvent.setup()
    const onToggle = vi.fn()
    render(<EditorToolbar isSourceView={true} onToggleSourceView={onToggle} />)

    await user.click(screen.getByText('Visual Editor'))
    expect(onToggle).toHaveBeenCalledOnce()
  })

  it('disables undo button when canUndo is false', () => {
    setHistoryState({ canUndo: false })
    render(<EditorToolbar isSourceView={false} onToggleSourceView={() => {}} />)
    expect(screen.getByRole('button', { name: 'Undo' })).toBeDisabled()
  })

  it('enables undo button when canUndo is true', () => {
    setHistoryState({ canUndo: true })
    render(<EditorToolbar isSourceView={false} onToggleSourceView={() => {}} />)
    expect(screen.getByRole('button', { name: 'Undo' })).toBeEnabled()
  })

  it('disables redo button when canRedo is false', () => {
    setHistoryState({ canRedo: false })
    render(<EditorToolbar isSourceView={false} onToggleSourceView={() => {}} />)
    expect(screen.getByRole('button', { name: 'Redo' })).toBeDisabled()
  })

  it('enables redo button when canRedo is true', () => {
    setHistoryState({ canRedo: true })
    render(<EditorToolbar isSourceView={false} onToggleSourceView={() => {}} />)
    expect(screen.getByRole('button', { name: 'Redo' })).toBeEnabled()
  })

  it('calls undo when undo button is clicked', async () => {
    const user = userEvent.setup()
    setHistoryState({ canUndo: true })
    render(<EditorToolbar isSourceView={false} onToggleSourceView={() => {}} />)

    await user.click(screen.getByRole('button', { name: 'Undo' }))
    expect(mockUndo).toHaveBeenCalledOnce()
  })

  it('calls redo when redo button is clicked', async () => {
    const user = userEvent.setup()
    setHistoryState({ canRedo: true })
    render(<EditorToolbar isSourceView={false} onToggleSourceView={() => {}} />)

    await user.click(screen.getByRole('button', { name: 'Redo' }))
    expect(mockRedo).toHaveBeenCalledOnce()
  })
})

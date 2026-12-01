import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ComponentHeader } from './ComponentHeader'
import type { SectionConfig } from '@/types'

const mockConfig: SectionConfig = {
  label: 'Hero Section',
  handle: 'hero',
  category: 'Layout',
  fields: [],
}

describe('ComponentHeader', () => {
  it('renders the section label', () => {
    render(<ComponentHeader config={mockConfig} />)
    expect(screen.getByText('Hero Section')).toBeInTheDocument()
  })

  it('renders drag handle by default', () => {
    const { container } = render(<ComponentHeader config={mockConfig} />)
    const gripIcons = container.querySelectorAll('.lucide-grip-vertical')
    expect(gripIcons.length).toBe(1)
  })

  it('hides drag handle when showDragHandle is false', () => {
    const { container } = render(<ComponentHeader config={mockConfig} showDragHandle={false} />)
    const gripIcons = container.querySelectorAll('.lucide-grip-vertical')
    expect(gripIcons.length).toBe(0)
  })

  it('renders action buttons by default', () => {
    render(<ComponentHeader config={mockConfig} />)
    expect(screen.getByRole('button', { name: /duplicate hero section/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /remove hero section/i })).toBeInTheDocument()
  })

  it('hides action buttons when showActions is false', () => {
    render(<ComponentHeader config={mockConfig} showActions={false} />)
    expect(screen.queryByRole('button', { name: /duplicate/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /remove/i })).not.toBeInTheDocument()
  })

  it('calls onDuplicate when duplicate button is clicked', async () => {
    const user = userEvent.setup()
    const onDuplicate = vi.fn()
    render(<ComponentHeader config={mockConfig} onDuplicate={onDuplicate} />)

    await user.click(screen.getByRole('button', { name: /duplicate hero section/i }))
    expect(onDuplicate).toHaveBeenCalledTimes(1)
  })

  it('shows confirmation buttons when remove is clicked', async () => {
    const user = userEvent.setup()
    const onRemove = vi.fn()
    render(<ComponentHeader config={mockConfig} onRemove={onRemove} />)

    await user.click(screen.getByRole('button', { name: /remove hero section/i }))

    // Should not call onRemove yet
    expect(onRemove).not.toHaveBeenCalled()

    // Should show confirm and cancel buttons
    expect(screen.getByRole('button', { name: /confirm remove hero section/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /cancel remove hero section/i })).toBeInTheDocument()
  })

  it('calls onRemove when confirm is clicked', async () => {
    const user = userEvent.setup()
    const onRemove = vi.fn()
    render(<ComponentHeader config={mockConfig} onRemove={onRemove} />)

    // Enter confirmation mode
    await user.click(screen.getByRole('button', { name: /remove hero section/i }))

    // Confirm the delete
    await user.click(screen.getByRole('button', { name: /confirm remove hero section/i }))
    expect(onRemove).toHaveBeenCalledTimes(1)
  })

  it('returns to normal state when cancel is clicked', async () => {
    const user = userEvent.setup()
    render(<ComponentHeader config={mockConfig} />)

    // Enter confirmation mode
    await user.click(screen.getByRole('button', { name: /remove hero section/i }))

    // Cancel
    await user.click(screen.getByRole('button', { name: /cancel remove hero section/i }))

    // Should return to normal state
    expect(screen.getByRole('button', { name: /duplicate hero section/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /remove hero section/i })).toBeInTheDocument()
  })

  it('stops click propagation from action buttons', async () => {
    const user = userEvent.setup()
    const onDuplicate = vi.fn()
    const parentClick = vi.fn()

    render(
      <div onClick={parentClick}>
        <ComponentHeader config={mockConfig} onDuplicate={onDuplicate} />
      </div>
    )

    await user.click(screen.getByRole('button', { name: /duplicate hero section/i }))
    expect(onDuplicate).toHaveBeenCalledTimes(1)
    expect(parentClick).not.toHaveBeenCalled()
  })

  it('applies dragHandleProps to the drag handle element', () => {
    const { container } = render(
      <ComponentHeader
        config={mockConfig}
        dragHandleProps={{ id: 'custom-drag-handle' }}
      />
    )
    expect(container.querySelector('#custom-drag-handle')).toBeInTheDocument()
  })

  it('has accessible labels on action buttons', () => {
    const configWithLabel: SectionConfig = {
      ...mockConfig,
      label: 'Call to Action',
    }
    render(<ComponentHeader config={configWithLabel} />)

    expect(screen.getByRole('button', { name: 'Duplicate Call to Action' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Remove Call to Action' })).toBeInTheDocument()
  })
})

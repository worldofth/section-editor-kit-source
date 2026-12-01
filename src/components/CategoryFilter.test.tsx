import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CategoryFilter } from './CategoryFilter'

describe('CategoryFilter', () => {
  const categories = ['Content', 'Layout', 'Interactive']

  it('renders "All" button', () => {
    render(<CategoryFilter categories={categories} selected={null} onSelect={() => {}} />)

    expect(screen.getByRole('button', { name: 'All' })).toBeInTheDocument()
  })

  it('renders all category buttons', () => {
    render(<CategoryFilter categories={categories} selected={null} onSelect={() => {}} />)

    expect(screen.getByRole('button', { name: 'Content' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Layout' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Interactive' })).toBeInTheDocument()
  })

  it('highlights "All" when selected is null', () => {
    render(<CategoryFilter categories={categories} selected={null} onSelect={() => {}} />)

    const allButton = screen.getByRole('button', { name: 'All' })
    // secondary variant adds the ring-1 class when selected
    expect(allButton).toHaveClass('ring-1')
  })

  it('highlights selected category', () => {
    render(<CategoryFilter categories={categories} selected="Layout" onSelect={() => {}} />)

    const layoutButton = screen.getByRole('button', { name: 'Layout' })
    const allButton = screen.getByRole('button', { name: 'All' })

    expect(layoutButton).toHaveClass('ring-1')
    expect(allButton).not.toHaveClass('ring-1')
  })

  it('calls onSelect with null when "All" is clicked', async () => {
    const user = userEvent.setup()
    const handleSelect = vi.fn()

    render(<CategoryFilter categories={categories} selected="Content" onSelect={handleSelect} />)

    await user.click(screen.getByRole('button', { name: 'All' }))

    expect(handleSelect).toHaveBeenCalledWith(null)
  })

  it('calls onSelect with category name when category is clicked', async () => {
    const user = userEvent.setup()
    const handleSelect = vi.fn()

    render(<CategoryFilter categories={categories} selected={null} onSelect={handleSelect} />)

    await user.click(screen.getByRole('button', { name: 'Interactive' }))

    expect(handleSelect).toHaveBeenCalledWith('Interactive')
  })

  it('renders empty when no categories provided', () => {
    render(<CategoryFilter categories={[]} selected={null} onSelect={() => {}} />)

    // Still shows "All" button
    expect(screen.getByRole('button', { name: 'All' })).toBeInTheDocument()
    // Only one button (the "All" button)
    expect(screen.getAllByRole('button')).toHaveLength(1)
  })

  it('has accessible group role with label', () => {
    render(<CategoryFilter categories={categories} selected={null} onSelect={() => {}} />)

    expect(screen.getByRole('group', { name: 'Filter by category' })).toBeInTheDocument()
  })

  it('can select different categories in sequence', async () => {
    const user = userEvent.setup()
    const handleSelect = vi.fn()

    render(<CategoryFilter categories={categories} selected={null} onSelect={handleSelect} />)

    await user.click(screen.getByRole('button', { name: 'Content' }))
    expect(handleSelect).toHaveBeenLastCalledWith('Content')

    await user.click(screen.getByRole('button', { name: 'Layout' }))
    expect(handleSelect).toHaveBeenLastCalledWith('Layout')

    await user.click(screen.getByRole('button', { name: 'All' }))
    expect(handleSelect).toHaveBeenLastCalledWith(null)

    expect(handleSelect).toHaveBeenCalledTimes(3)
  })
})

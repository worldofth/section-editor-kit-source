import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SearchCombobox } from './search-combobox'
import type { SearchResult } from '@/contexts/CmsContext'

const mockResults: SearchResult[] = [
  { id: 1, title: 'First Post', type: 'post' },
  { id: 2, title: 'Second Post', type: 'post' },
  { id: 3, title: 'Third Post', type: 'page' },
]

describe('SearchCombobox', () => {
  it('renders input with placeholder', () => {
    render(
      <SearchCombobox
        onSearch={vi.fn()}
        results={[]}
        loading={false}
        error={null}
        value={null}
        onSelect={vi.fn()}
        placeholder="Search posts..."
      />
    )

    expect(screen.getByPlaceholderText('Search posts...')).toBeInTheDocument()
  })

  it('fires onSearch on typing', async () => {
    const user = userEvent.setup()
    const onSearch = vi.fn()

    render(
      <SearchCombobox
        onSearch={onSearch}
        results={[]}
        loading={false}
        error={null}
        value={null}
        onSelect={vi.fn()}
      />
    )

    const input = screen.getByRole('combobox')
    await user.type(input, 'hello')

    // Focus triggers onSearch(''), then each keystroke triggers onSearch
    expect(onSearch).toHaveBeenCalledWith('')
    expect(onSearch).toHaveBeenCalledWith('h')
    expect(onSearch).toHaveBeenCalledWith('he')
    expect(onSearch).toHaveBeenCalledWith('hel')
    expect(onSearch).toHaveBeenCalledWith('hell')
    expect(onSearch).toHaveBeenCalledWith('hello')
    expect(onSearch).toHaveBeenCalledTimes(6)
  })

  it('shows loading spinner when loading=true', async () => {
    const user = userEvent.setup()

    render(
      <SearchCombobox
        onSearch={vi.fn()}
        results={[]}
        loading={true}
        error={null}
        value={null}
        onSelect={vi.fn()}
      />
    )

    const input = screen.getByRole('combobox')
    await user.type(input, 'a')

    expect(screen.getByTestId('search-loading')).toBeInTheDocument()
  })

  it('shows results when available and calls onSelect when clicked', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()

    render(
      <SearchCombobox
        onSearch={vi.fn()}
        results={mockResults}
        loading={false}
        error={null}
        value={null}
        onSelect={onSelect}
      />
    )

    const input = screen.getByRole('combobox')
    await user.type(input, 'post')

    expect(screen.getByText('First Post')).toBeInTheDocument()
    expect(screen.getByText('Second Post')).toBeInTheDocument()
    expect(screen.getByText('Third Post')).toBeInTheDocument()

    await user.click(screen.getByText('Second Post'))
    expect(onSelect).toHaveBeenCalledWith(mockResults[1])
  })

  it('multi-select mode shows chips for selected items', () => {
    const selectedItems: SearchResult[] = [
      { id: 1, title: 'First Post', type: 'post' },
      { id: 2, title: 'Second Post', type: 'post' },
    ]

    render(
      <SearchCombobox
        onSearch={vi.fn()}
        results={mockResults}
        loading={false}
        error={null}
        value={selectedItems}
        onSelect={vi.fn()}
        onRemove={vi.fn()}
        multiple={true}
      />
    )

    // Chips should be visible without any interaction
    expect(screen.getByText('First Post')).toBeInTheDocument()
    expect(screen.getByText('Second Post')).toBeInTheDocument()

    // Verify remove buttons exist
    expect(screen.getByLabelText('Remove First Post')).toBeInTheDocument()
    expect(screen.getByLabelText('Remove Second Post')).toBeInTheDocument()
  })

  it('remove chip calls onRemove', async () => {
    const user = userEvent.setup()
    const onRemove = vi.fn()
    const selectedItems: SearchResult[] = [
      { id: 1, title: 'First Post', type: 'post' },
    ]

    render(
      <SearchCombobox
        onSearch={vi.fn()}
        results={[]}
        loading={false}
        error={null}
        value={selectedItems}
        onSelect={vi.fn()}
        onRemove={onRemove}
        multiple={true}
      />
    )

    await user.click(screen.getByLabelText('Remove First Post'))
    expect(onRemove).toHaveBeenCalledWith(selectedItems[0])
  })

  it('disabled state shows read-only selection', () => {
    const singleValue: SearchResult = { id: 1, title: 'First Post', type: 'post' }

    render(
      <SearchCombobox
        onSearch={vi.fn()}
        results={[]}
        loading={false}
        error={null}
        value={singleValue}
        onSelect={vi.fn()}
        disabled={true}
      />
    )

    expect(screen.getByTestId('search-combobox-disabled')).toHaveTextContent('First Post')
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
  })

  it('shows "No results found" when results is empty after search', async () => {
    const user = userEvent.setup()

    render(
      <SearchCombobox
        onSearch={vi.fn()}
        results={[]}
        loading={false}
        error={null}
        value={null}
        onSelect={vi.fn()}
      />
    )

    // Before typing, no "No results found" message
    expect(screen.queryByText('No results found.')).not.toBeInTheDocument()

    const input = screen.getByRole('combobox')
    await user.type(input, 'xyz')

    expect(screen.getByText('No results found.')).toBeInTheDocument()
  })

  it('shows error message', async () => {
    const user = userEvent.setup()

    render(
      <SearchCombobox
        onSearch={vi.fn()}
        results={[]}
        loading={false}
        error="Network error"
        value={null}
        onSelect={vi.fn()}
      />
    )

    const input = screen.getByRole('combobox')
    await user.type(input, 'a')

    expect(screen.getByText('Network error')).toBeInTheDocument()
  })

  it('custom renderResult callback is used', async () => {
    const user = userEvent.setup()

    render(
      <SearchCombobox
        onSearch={vi.fn()}
        results={mockResults}
        loading={false}
        error={null}
        value={null}
        onSelect={vi.fn()}
        renderResult={(item) => <span data-testid="custom-result">Custom: {item.title}</span>}
      />
    )

    const input = screen.getByRole('combobox')
    await user.type(input, 'post')

    const customResults = screen.getAllByTestId('custom-result')
    expect(customResults).toHaveLength(3)
    expect(customResults[0]).toHaveTextContent('Custom: First Post')
  })

  it('already-selected items are visually distinct in multi-select mode', async () => {
    const user = userEvent.setup()
    const selectedItems: SearchResult[] = [
      { id: 1, title: 'First Post', type: 'post' },
    ]

    render(
      <SearchCombobox
        onSearch={vi.fn()}
        results={mockResults}
        loading={false}
        error={null}
        value={selectedItems}
        onSelect={vi.fn()}
        onRemove={vi.fn()}
        multiple={true}
      />
    )

    const input = screen.getByRole('combobox')
    await user.type(input, 'post')

    const options = screen.getAllByRole('option')
    // First item (id=1) is selected, should have aria-selected=true and opacity-50
    expect(options[0]).toHaveAttribute('aria-selected', 'true')
    expect(options[0]).toHaveClass('opacity-50')

    // Second item (id=2) is not selected
    expect(options[1]).toHaveAttribute('aria-selected', 'false')
    expect(options[1]).not.toHaveClass('opacity-50')
  })

  it('has correct ARIA combobox attributes', async () => {
    const user = userEvent.setup()

    render(
      <SearchCombobox
        onSearch={vi.fn()}
        results={mockResults}
        loading={false}
        error={null}
        value={null}
        onSelect={vi.fn()}
      />
    )

    const input = screen.getByRole('combobox')
    expect(input).toHaveAttribute('aria-autocomplete', 'list')
    expect(input).toHaveAttribute('aria-expanded', 'false')

    // Type to open dropdown
    await user.type(input, 'post')

    expect(input).toHaveAttribute('aria-expanded', 'true')

    // Verify listbox exists and aria-controls matches its id
    const listbox = screen.getByRole('listbox')
    expect(listbox).toBeInTheDocument()
    expect(input.getAttribute('aria-controls')).toBe(listbox.id)
  })

  it('arrow down navigates through results', async () => {
    const user = userEvent.setup()

    render(
      <SearchCombobox
        onSearch={vi.fn()}
        results={mockResults}
        loading={false}
        error={null}
        value={null}
        onSelect={vi.fn()}
      />
    )

    const input = screen.getByRole('combobox')
    await user.type(input, 'post')

    // Press ArrowDown - first item highlighted
    await user.keyboard('{ArrowDown}')
    const options = screen.getAllByRole('option')
    expect(options[0]).toHaveAttribute('data-highlighted', 'true')
    expect(options[1]).toHaveAttribute('data-highlighted', 'false')

    // Press ArrowDown again - second item highlighted
    await user.keyboard('{ArrowDown}')
    expect(options[0]).toHaveAttribute('data-highlighted', 'false')
    expect(options[1]).toHaveAttribute('data-highlighted', 'true')
  })

  it('arrow up wraps from first to last result', async () => {
    const user = userEvent.setup()

    render(
      <SearchCombobox
        onSearch={vi.fn()}
        results={mockResults}
        loading={false}
        error={null}
        value={null}
        onSelect={vi.fn()}
      />
    )

    const input = screen.getByRole('combobox')
    await user.type(input, 'post')

    // ArrowDown to highlight first, then ArrowUp to wrap to last
    await user.keyboard('{ArrowDown}')
    await user.keyboard('{ArrowUp}')
    const options = screen.getAllByRole('option')
    expect(options[2]).toHaveAttribute('data-highlighted', 'true')
  })

  it('enter selects highlighted item', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()

    render(
      <SearchCombobox
        onSearch={vi.fn()}
        results={mockResults}
        loading={false}
        error={null}
        value={null}
        onSelect={onSelect}
      />
    )

    const input = screen.getByRole('combobox')
    await user.type(input, 'post')

    // ArrowDown to first, then Enter to select
    await user.keyboard('{ArrowDown}')
    await user.keyboard('{Enter}')

    expect(onSelect).toHaveBeenCalledWith(mockResults[0])
  })

  it('escape blurs the input', async () => {
    const user = userEvent.setup()

    render(
      <SearchCombobox
        onSearch={vi.fn()}
        results={[]}
        loading={false}
        error={null}
        value={null}
        onSelect={vi.fn()}
      />
    )

    const input = screen.getByRole('combobox')
    await user.click(input)
    await user.type(input, 'abc')

    expect(input).toHaveFocus()

    await user.keyboard('{Escape}')

    expect(input).not.toHaveFocus()
  })

  it('shows dropdown on focus when results are present even with empty input', async () => {
    const user = userEvent.setup()

    render(
      <SearchCombobox
        onSearch={vi.fn()}
        results={mockResults}
        loading={false}
        error={null}
        value={null}
        onSelect={vi.fn()}
      />
    )

    const input = screen.getByRole('combobox')
    await user.click(input)

    expect(screen.getByRole('listbox')).toBeInTheDocument()
    expect(screen.getByText('First Post')).toBeInTheDocument()
    expect(screen.getByText('Second Post')).toBeInTheDocument()
    expect(screen.getByText('Third Post')).toBeInTheDocument()
  })

  it('single-select re-focus clears input, blur restores selection', async () => {
    const user = userEvent.setup()
    const selectedValue: SearchResult = { id: 1, title: 'First Post', type: 'post' }

    render(
      <SearchCombobox
        onSearch={vi.fn()}
        results={[]}
        loading={false}
        error={null}
        value={selectedValue}
        onSelect={vi.fn()}
      />
    )

    const input = screen.getByRole('combobox')

    // Focus the input - should clear for fresh search
    await user.click(input)
    expect(input).toHaveValue('')

    // Blur without selecting (tab away)
    await user.tab()
    expect(input).toHaveValue('First Post')
  })
})

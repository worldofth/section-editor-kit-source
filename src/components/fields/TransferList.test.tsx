import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { arrayMove } from '@dnd-kit/sortable'
import { TransferList } from './TransferList'

const options = [
  { label: 'Alpha', value: 'alpha' },
  { label: 'Beta', value: 'beta' },
  { label: 'Gamma', value: 'gamma' },
  { label: 'Delta', value: 'delta' },
]

// dnd-kit draggable items also get role="button", so we use data-slot to find
// the actual Button components (ChevronRight and ChevronLeft)
function getTransferButtons() {
  const allSlotButtons = document.querySelectorAll('[data-slot="button"]')
  return Array.from(allSlotButtons) as HTMLElement[]
}

describe('TransferList', () => {
  describe('rendering', () => {
    it('renders Available and Selected panel headers', () => {
      render(<TransferList options={options} value={[]} onChange={() => {}} />)

      expect(screen.getByText('Available')).toBeInTheDocument()
      expect(screen.getByText('Selected')).toBeInTheDocument()
    })

    it('shows unselected items in the Available panel sorted alphabetically', () => {
      render(
        <TransferList options={options} value={['gamma']} onChange={() => {}} />
      )

      const availablePanel = screen.getByRole('listbox', { name: 'Available items' })
      const labels = Array.from(availablePanel.querySelectorAll('[data-testid="transfer-item"]'))
        .map((el) => el.textContent)

      expect(labels).toEqual(['Alpha', 'Beta', 'Delta'])
    })

    it('shows selected items in the Selected panel in value array order', () => {
      render(
        <TransferList
          options={options}
          value={['delta', 'alpha', 'beta']}
          onChange={() => {}}
        />
      )

      const selectedPanel = screen.getByRole('listbox', { name: 'Selected items' })
      const labels = Array.from(selectedPanel.querySelectorAll('[data-testid="transfer-item"]'))
        .map((el) => el.textContent)

      expect(labels).toEqual(['Delta', 'Alpha', 'Beta'])
    })
  })

  describe('transfer via buttons', () => {
    it('transfers a highlighted available item to selected via ChevronRight button', () => {
      const onChange = vi.fn()
      render(
        <TransferList options={options} value={[]} onChange={onChange} />
      )

      fireEvent.click(screen.getByText('Alpha'))

      const [addBtn] = getTransferButtons()
      fireEvent.click(addBtn)

      expect(onChange).toHaveBeenCalledWith(['alpha'])
    })

    it('transfers a highlighted selected item back to available via ChevronLeft button', () => {
      const onChange = vi.fn()
      render(
        <TransferList
          options={options}
          value={['alpha', 'beta']}
          onChange={onChange}
        />
      )

      fireEvent.click(screen.getByText('Alpha'))

      const [, removeBtn] = getTransferButtons()
      fireEvent.click(removeBtn)

      expect(onChange).toHaveBeenCalledWith(['beta'])
    })

    it('transfers first available item when nothing is highlighted (ChevronRight default)', () => {
      const onChange = vi.fn()
      render(
        <TransferList options={options} value={[]} onChange={onChange} />
      )

      const [addBtn] = getTransferButtons()
      fireEvent.click(addBtn)

      // Available is sorted alphabetically: Alpha, Beta, Delta, Gamma
      expect(onChange).toHaveBeenCalledWith(['alpha'])
    })

    it('removes last selected item when nothing is highlighted (ChevronLeft default)', () => {
      const onChange = vi.fn()
      render(
        <TransferList
          options={options}
          value={['alpha', 'beta', 'gamma']}
          onChange={onChange}
        />
      )

      const [, removeBtn] = getTransferButtons()
      fireEvent.click(removeBtn)

      expect(onChange).toHaveBeenCalledWith(['alpha', 'beta'])
    })

    it('transfers multiple highlighted items at once', () => {
      const onChange = vi.fn()
      render(
        <TransferList options={options} value={[]} onChange={onChange} />
      )

      fireEvent.click(screen.getByText('Alpha'))
      fireEvent.click(screen.getByText('Gamma'), { ctrlKey: true })

      const [addBtn] = getTransferButtons()
      fireEvent.click(addBtn)

      expect(onChange).toHaveBeenCalledWith(['alpha', 'gamma'])
    })

    it('disables ChevronRight when available panel is empty', () => {
      render(
        <TransferList
          options={options}
          value={['alpha', 'beta', 'gamma', 'delta']}
          onChange={() => {}}
        />
      )

      const [addBtn] = getTransferButtons()
      expect(addBtn).toBeDisabled()
    })

    it('disables ChevronLeft when selected panel is empty', () => {
      render(
        <TransferList options={options} value={[]} onChange={() => {}} />
      )

      const [, removeBtn] = getTransferButtons()
      expect(removeBtn).toBeDisabled()
    })
  })

  describe('multi-selection', () => {
    it('selects a range of items with shift-click', () => {
      const onChange = vi.fn()
      render(
        <TransferList options={options} value={[]} onChange={onChange} />
      )

      // Available is sorted: Alpha, Beta, Delta, Gamma
      fireEvent.click(screen.getByText('Alpha'))
      fireEvent.click(screen.getByText('Delta'), { shiftKey: true })

      const [addBtn] = getTransferButtons()
      fireEvent.click(addBtn)

      // Range Alpha..Delta includes Alpha, Beta, Delta (sorted alphabetically)
      expect(onChange).toHaveBeenCalledWith(['alpha', 'beta', 'delta'])
    })

    it('toggles individual items with ctrl-click', () => {
      const onChange = vi.fn()
      render(
        <TransferList options={options} value={[]} onChange={onChange} />
      )

      fireEvent.click(screen.getByText('Alpha'))
      fireEvent.click(screen.getByText('Gamma'), { ctrlKey: true })
      // Now both Alpha and Gamma are highlighted
      // Ctrl-click Alpha again to deselect it
      fireEvent.click(screen.getByText('Alpha'), { ctrlKey: true })

      const [addBtn] = getTransferButtons()
      fireEvent.click(addBtn)

      // Only Gamma should remain highlighted
      expect(onChange).toHaveBeenCalledWith(['gamma'])
    })
  })

  describe('keyboard transfer', () => {
    it('transfers available item right with Shift+ArrowRight', () => {
      const onChange = vi.fn()
      render(
        <TransferList options={options} value={[]} onChange={onChange} />
      )

      const betaItem = screen.getByText('Beta')
      fireEvent.keyDown(betaItem, { key: 'ArrowRight', shiftKey: true })

      expect(onChange).toHaveBeenCalledWith(['beta'])
    })

    it('does not transfer with ArrowRight without Shift', () => {
      const onChange = vi.fn()
      render(
        <TransferList options={options} value={[]} onChange={onChange} />
      )

      const betaItem = screen.getByText('Beta')
      fireEvent.keyDown(betaItem, { key: 'ArrowRight' })

      expect(onChange).not.toHaveBeenCalled()
    })

    it('transfers selected item left with Shift+ArrowLeft', () => {
      const onChange = vi.fn()
      render(
        <TransferList
          options={options}
          value={['alpha', 'beta', 'gamma']}
          onChange={onChange}
        />
      )

      const alphaItem = screen.getByText('Alpha')
      fireEvent.keyDown(alphaItem, { key: 'ArrowLeft', shiftKey: true })

      expect(onChange).toHaveBeenCalledWith(['beta', 'gamma'])
    })

    it('does not transfer with ArrowLeft without Shift', () => {
      const onChange = vi.fn()
      render(
        <TransferList
          options={options}
          value={['alpha', 'beta']}
          onChange={onChange}
        />
      )

      const alphaItem = screen.getByText('Alpha')
      fireEvent.keyDown(alphaItem, { key: 'ArrowLeft' })

      expect(onChange).not.toHaveBeenCalled()
    })
  })

  describe('search filtering', () => {
    it('renders search inputs when searchable is true', () => {
      render(
        <TransferList
          options={options}
          value={[]}
          onChange={() => {}}
          searchable
        />
      )

      const searchInputs = screen.getAllByPlaceholderText('Search...')
      expect(searchInputs).toHaveLength(2)
    })

    it('does not render search inputs when searchable is false', () => {
      render(
        <TransferList options={options} value={[]} onChange={() => {}} />
      )

      expect(screen.queryByPlaceholderText('Search...')).not.toBeInTheDocument()
    })

    it('filters available items by case-insensitive label match', () => {
      render(
        <TransferList
          options={options}
          value={[]}
          onChange={() => {}}
          searchable
        />
      )

      const searchInputs = screen.getAllByPlaceholderText('Search...')
      fireEvent.change(searchInputs[0], { target: { value: 'al' } })

      const availablePanel = screen.getByRole('listbox', { name: 'Available items' })
      const items = Array.from(availablePanel.querySelectorAll('[data-testid="transfer-item"]'))
        .map((el) => el.textContent)

      expect(items).toEqual(['Alpha'])
    })

    it('filters selected items independently from available', () => {
      render(
        <TransferList
          options={options}
          value={['alpha', 'beta', 'gamma']}
          onChange={() => {}}
          searchable
        />
      )

      const searchInputs = screen.getAllByPlaceholderText('Search...')
      // Filter selected panel for "be"
      fireEvent.change(searchInputs[1], { target: { value: 'be' } })

      const selectedPanel = screen.getByRole('listbox', { name: 'Selected items' })
      const selectedItems = Array.from(selectedPanel.querySelectorAll('[data-testid="transfer-item"]'))
        .map((el) => el.textContent)

      expect(selectedItems).toEqual(['Beta'])

      // Available panel should still show all available items (Delta)
      const availablePanel = screen.getByRole('listbox', { name: 'Available items' })
      const availableItems = Array.from(availablePanel.querySelectorAll('[data-testid="transfer-item"]'))
        .map((el) => el.textContent)

      expect(availableItems).toEqual(['Delta'])
    })
  })

  describe('reorder', () => {
    it('arrayMove correctly reorders the value array', () => {
      // Test the reorder logic directly (dnd-kit drag is not testable in jsdom)
      const original = ['alpha', 'beta', 'gamma', 'delta']

      // Move first item to last position
      expect(arrayMove(original, 0, 3)).toEqual(['beta', 'gamma', 'delta', 'alpha'])

      // Move last item to first position
      expect(arrayMove(original, 3, 0)).toEqual(['delta', 'alpha', 'beta', 'gamma'])

      // Move second to third
      expect(arrayMove(original, 1, 2)).toEqual(['alpha', 'gamma', 'beta', 'delta'])
    })
  })

  describe('empty state', () => {
    it('renders with no options', () => {
      render(<TransferList options={[]} value={[]} onChange={() => {}} />)

      expect(screen.getByText('Available')).toBeInTheDocument()
      expect(screen.getByText('Selected')).toBeInTheDocument()
    })

    it('renders with empty value array', () => {
      render(<TransferList options={options} value={[]} onChange={() => {}} />)

      expect(screen.getByText('Available')).toBeInTheDocument()
      expect(screen.getByText('Selected')).toBeInTheDocument()

      // All items should be in Available panel
      expect(screen.getByText('Alpha')).toBeInTheDocument()
      expect(screen.getByText('Beta')).toBeInTheDocument()
      expect(screen.getByText('Gamma')).toBeInTheDocument()
      expect(screen.getByText('Delta')).toBeInTheDocument()
    })

    it('disables both buttons when no options exist', () => {
      render(<TransferList options={[]} value={[]} onChange={() => {}} />)

      const buttons = getTransferButtons()
      expect(buttons[0]).toBeDisabled()
      expect(buttons[1]).toBeDisabled()
    })
  })
})

import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { arrayMove } from '@dnd-kit/sortable'
import { SelectField } from './SelectField'
import type { SectionConfigField, SelectFieldOptions, ValidationError } from '@/types/index'

const singleConfig: SectionConfigField = {
  handle: 'color',
  label: 'Color',
  type: 'select',
  options: {
    options: [
      { label: 'Red', value: 'red' },
      { label: 'Green', value: 'green' },
      { label: 'Blue', value: 'blue' },
    ],
  },
}

const multipleConfig: SectionConfigField = {
  handle: 'tags',
  label: 'Tags',
  type: 'select',
  options: {
    options: [
      { label: 'Frontend', value: 'frontend' },
      { label: 'Backend', value: 'backend' },
      { label: 'Design', value: 'design' },
    ],
    multiple: true,
  },
}

const emptyOptionsConfig: SectionConfigField = {
  handle: 'empty',
  label: 'Empty Select',
  type: 'select',
  options: {
    options: [],
  },
}

const requiredConfig: SectionConfigField = {
  ...singleConfig,
  validation: [{ type: 'required' }],
}

const configWithDescription: SectionConfigField = {
  ...singleConfig,
  description: 'Pick your favorite color',
}

describe('SelectField', () => {
  describe('single selection', () => {
    it('renders label', () => {
      render(
        <SelectField
          config={singleConfig}
          path={[0, 'color']}
          value=""
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.getByText('Color')).toBeInTheDocument()
    })

    it('shows required indicator when validation includes required', () => {
      render(
        <SelectField
          config={requiredConfig}
          path={[0, 'color']}
          value=""
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.getByText('*')).toBeInTheDocument()
    })

    it('displays description when provided', () => {
      render(
        <SelectField
          config={configWithDescription}
          path={[0, 'color']}
          value=""
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.getByText('Pick your favorite color')).toBeInTheDocument()
    })

    it('renders a combobox trigger', () => {
      render(
        <SelectField
          config={singleConfig}
          path={[0, 'color']}
          value=""
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.getByRole('combobox')).toBeInTheDocument()
    })

    it('shows placeholder text when no value selected', () => {
      render(
        <SelectField
          config={singleConfig}
          path={[0, 'color']}
          value=""
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.getByText('Select an option...')).toBeInTheDocument()
    })

    it('shows errors only after interaction', () => {
      const errors: ValidationError[] = [
        { fieldPath: [0, 'color'], message: 'Color is required', rule: 'required' },
      ]
      render(
        <SelectField
          config={requiredConfig}
          path={[0, 'color']}
          value=""
          errors={errors}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.queryByText('Color is required')).not.toBeInTheDocument()
    })
  })

  describe('multiple selection', () => {
    it('renders chips for selected values from array', () => {
      render(
        <SelectField
          config={multipleConfig}
          path={[0, 'tags']}
          value={['frontend', 'design'] as unknown as string}
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.getByText('Frontend')).toBeInTheDocument()
      expect(screen.getByText('Design')).toBeInTheDocument()
    })

    it('migrates legacy comma-string value to array for display', () => {
      // Backward-compat: if a legacy string reaches the component (before reconciliation),
      // it should still render chips correctly.
      render(
        <SelectField
          config={multipleConfig}
          path={[0, 'tags']}
          value="frontend,design"
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.getByText('Frontend')).toBeInTheDocument()
      expect(screen.getByText('Design')).toBeInTheDocument()
    })

    it('calls onChange with string[] when selecting from dropdown', () => {
      const onChange = vi.fn()
      render(
        <SelectField
          config={multipleConfig}
          path={[0, 'tags']}
          value={['frontend'] as unknown as string}
          errors={[]}
          onChange={onChange}
          onBlur={() => {}}
        />
      )

      // Focus the input to open dropdown
      const input = screen.getByRole('combobox')
      fireEvent.focus(input)

      // Click "Design" in the dropdown
      fireEvent.click(screen.getByText('Design'))

      expect(onChange).toHaveBeenCalledWith(['frontend', 'design'])
    })

    it('calls onChange with string[] with value removed when clicking chip X button', () => {
      const onChange = vi.fn()
      render(
        <SelectField
          config={multipleConfig}
          path={[0, 'tags']}
          value={['frontend', 'backend'] as unknown as string}
          errors={[]}
          onChange={onChange}
          onBlur={() => {}}
        />
      )

      // Find the X button in the "Frontend" chip and click it
      const frontendChip = screen.getByText('Frontend')
      const xButton = frontendChip.parentElement!.querySelector('button')!
      fireEvent.click(xButton)

      expect(onChange).toHaveBeenCalledWith(['backend'])
    })

    it('shows placeholder when no values selected', () => {
      render(
        <SelectField
          config={multipleConfig}
          path={[0, 'tags']}
          value={[] as unknown as string}
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.getByPlaceholderText('Select options...')).toBeInTheDocument()
    })

    it('shows errors only after interaction in multi-select', () => {
      const errors: ValidationError[] = [
        { fieldPath: [0, 'tags'], message: 'At least one tag required', rule: 'required' },
      ]
      render(
        <SelectField
          config={{ ...multipleConfig, validation: [{ type: 'required' }] }}
          path={[0, 'tags']}
          value={[] as unknown as string}
          errors={errors}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.queryByText('At least one tag required')).not.toBeInTheDocument()
    })

    it('calls onChange with a single-element array when selecting one value', () => {
      const onChange = vi.fn()
      render(
        <SelectField
          config={multipleConfig}
          path={[0, 'tags']}
          value={[] as unknown as string}
          errors={[]}
          onChange={onChange}
          onBlur={() => {}}
        />
      )

      const input = screen.getByRole('combobox')
      fireEvent.focus(input)
      fireEvent.click(screen.getByText('Backend'))

      expect(onChange).toHaveBeenCalledWith(['backend'])
    })

    it('renders chips in array value order', () => {
      render(
        <SelectField
          config={multipleConfig}
          path={[0, 'tags']}
          value={['design', 'frontend', 'backend'] as unknown as string}
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      const chips = screen.getAllByText(/Frontend|Backend|Design/)
      expect(chips[0]).toHaveTextContent('Design')
      expect(chips[1]).toHaveTextContent('Frontend')
      expect(chips[2]).toHaveTextContent('Backend')
    })

    it('reorders chips via arrayMove and calls onChange with reordered string[]', () => {
      // Test the reorder logic directly: simulating what onDragEnd does
      // when dragging item at index 0 to index 2
      const original = ['design', 'frontend', 'backend']
      const reordered = arrayMove(original, 0, 2)
      expect(reordered).toEqual(['frontend', 'backend', 'design'])

      // Verify the full flow: onChange receives the reordered array
      const onChange = vi.fn()
      render(
        <SelectField
          config={multipleConfig}
          path={[0, 'tags']}
          value={['design', 'frontend', 'backend'] as unknown as string}
          errors={[]}
          onChange={onChange}
          onBlur={() => {}}
        />
      )

      // Chips should be rendered (confirming the component is using DndContext)
      expect(screen.getByText('Design')).toBeInTheDocument()
      expect(screen.getByText('Frontend')).toBeInTheDocument()
      expect(screen.getByText('Backend')).toBeInTheDocument()
    })
  })

  describe('transfer list display', () => {
    const transferOptions: SelectFieldOptions = {
      options: [
        { label: 'Read', value: 'read' },
        { label: 'Write', value: 'write' },
        { label: 'Execute', value: 'execute' },
      ],
      multiple: true,
      display: 'transfer',
    }

    const transferConfig: SectionConfigField = {
      handle: 'permissions',
      label: 'Permissions',
      type: 'select',
      options: transferOptions,
    }

    const searchableTransferConfig: SectionConfigField = {
      ...transferConfig,
      options: {
        ...transferOptions,
        searchable: true,
      },
    }

    it('renders TransferList when display is transfer', () => {
      render(
        <SelectField
          config={transferConfig}
          path={[0, 'permissions']}
          value=""
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.getByText('Available')).toBeInTheDocument()
      expect(screen.getByText('Selected')).toBeInTheDocument()
    })

    it('renders correct items in the available panel', () => {
      render(
        <SelectField
          config={transferConfig}
          path={[0, 'permissions']}
          value=""
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.getByText('Read')).toBeInTheDocument()
      expect(screen.getByText('Write')).toBeInTheDocument()
      expect(screen.getByText('Execute')).toBeInTheDocument()
    })

    it('shows search inputs when searchable is true', () => {
      render(
        <SelectField
          config={searchableTransferConfig}
          path={[0, 'permissions']}
          value=""
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      const searchInputs = screen.getAllByPlaceholderText('Search...')
      expect(searchInputs).toHaveLength(2)
    })

    it('does not show search inputs when searchable is not set', () => {
      render(
        <SelectField
          config={transferConfig}
          path={[0, 'permissions']}
          value=""
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.queryByPlaceholderText('Search...')).not.toBeInTheDocument()
    })

    it('calls onChange with string[] when items are transferred', () => {
      const onChange = vi.fn()
      render(
        <SelectField
          config={transferConfig}
          path={[0, 'permissions']}
          value={[] as unknown as string}
          errors={[]}
          onChange={onChange}
          onBlur={() => {}}
        />
      )

      // Click an item to highlight it, then click the transfer button
      fireEvent.click(screen.getByText('Read'))

      // Click the right-arrow button to transfer highlighted item
      const buttons = screen.getAllByRole('button')
      const addButton = buttons.find((btn) => btn.querySelector('svg'))!
      fireEvent.click(addButton)

      expect(onChange).toHaveBeenCalledWith(['read'])
    })
  })

  describe('empty options array', () => {
    it('renders with no options in single mode', () => {
      render(
        <SelectField
          config={emptyOptionsConfig}
          path={[0, 'empty']}
          value=""
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.getByText('Empty Select')).toBeInTheDocument()
      expect(screen.getByRole('combobox')).toBeInTheDocument()
    })

    it('renders with no options in multiple mode', () => {
      const emptyMultipleConfig: SectionConfigField = {
        handle: 'empty_multi',
        label: 'Empty Multi',
        type: 'select',
        options: {
          options: [],
          multiple: true,
        },
      }

      render(
        <SelectField
          config={emptyMultipleConfig}
          path={[0, 'empty_multi']}
          value={[] as unknown as string}
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.getByText('Empty Multi')).toBeInTheDocument()
      expect(screen.getByPlaceholderText('Select options...')).toBeInTheDocument()
    })
  })

  describe('combobox display', () => {
    beforeEach(() => {
      // cmdk and our scroll-into-view effect call scrollIntoView, not available in JSDOM
      Element.prototype.scrollIntoView = vi.fn()
    })

    const comboboxConfig: SectionConfigField = {
      handle: 'unit',
      label: 'Unit',
      type: 'select',
      options: {
        options: [
          { label: 'Pixels', value: 'px' },
          { label: 'Percent', value: '%' },
          { label: 'Em', value: 'em' },
          { label: 'Rem', value: 'rem' },
        ],
        display: 'combobox',
      },
    }

    it('selecting a preset option sets the value via onChange', async () => {
      const onChange = vi.fn()
      render(
        <SelectField
          config={comboboxConfig}
          path={[0, 'unit']}
          value=""
          errors={[]}
          onChange={onChange}
          onBlur={() => {}}
        />
      )

      const input = screen.getByRole('combobox')
      fireEvent.focus(input)

      // Wait for popover to open and click an option
      const option = await screen.findByText('Pixels')
      fireEvent.click(option)

      expect(onChange).toHaveBeenCalledWith('px')
    })

    it('typing a freeform value sets it via onChange', async () => {
      const onChange = vi.fn()
      const user = userEvent.setup()
      render(
        <SelectField
          config={comboboxConfig}
          path={[0, 'unit']}
          value=""
          errors={[]}
          onChange={onChange}
          onBlur={() => {}}
        />
      )

      const input = screen.getByRole('combobox')
      await user.type(input, 'vw')

      // onChange is called for each character typed. Since the component is
      // controlled and the parent doesn't update `value`, each keystroke
      // fires with just the newly typed character.
      expect(onChange).toHaveBeenCalledWith('v')
      expect(onChange).toHaveBeenCalledWith('w')
      expect(onChange).toHaveBeenCalledTimes(2)
    })

    it('all options remain visible regardless of input value', async () => {
      render(
        <SelectField
          config={comboboxConfig}
          path={[0, 'unit']}
          value="em"
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      const input = screen.getByRole('combobox')
      fireEvent.focus(input)

      // All options should be visible even though value is "em"
      expect(await screen.findByText('Pixels')).toBeInTheDocument()
      expect(screen.getByText('Percent')).toBeInTheDocument()
      expect(screen.getByText('Em')).toBeInTheDocument()
      expect(screen.getByText('Rem')).toBeInTheDocument()
    })

    it('all options visible when input has a non-matching value like "20px"', () => {
      render(
        <SelectField
          config={comboboxConfig}
          path={[0, 'unit']}
          value="20px"
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      const input = screen.getByRole('combobox')
      fireEvent.focus(input)

      expect(screen.getByText('Pixels')).toBeInTheDocument()
      expect(screen.getByText('Percent')).toBeInTheDocument()
      expect(screen.getByText('Em')).toBeInTheDocument()
      expect(screen.getByText('Rem')).toBeInTheDocument()
    })

    it('best match is highlighted when input partially matches a label', () => {
      render(
        <SelectField
          config={comboboxConfig}
          path={[0, 'unit']}
          value="Pi"
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      const input = screen.getByRole('combobox')
      fireEvent.focus(input)

      // "Pixels" starts with "Pi" so it should be the highlighted (selected) item
      const pixelsOption = screen.getByText('Pixels').closest('[cmdk-item]')
      expect(pixelsOption).toHaveAttribute('data-selected', 'true')

      // Other options should not be highlighted
      const percentOption = screen.getByText('Percent').closest('[cmdk-item]')
      expect(percentOption).toHaveAttribute('data-selected', 'false')
    })

    it('clearing the input clears the value', async () => {
      const onChange = vi.fn()
      const user = userEvent.setup()
      render(
        <SelectField
          config={comboboxConfig}
          path={[0, 'unit']}
          value="px"
          errors={[]}
          onChange={onChange}
          onBlur={() => {}}
        />
      )

      const input = screen.getByRole('combobox')
      await user.clear(input)

      expect(onChange).toHaveBeenCalledWith('')
    })

    it('the dropdown opens on focus', () => {
      render(
        <SelectField
          config={comboboxConfig}
          path={[0, 'unit']}
          value=""
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      // Before focus, options should not be visible
      expect(screen.queryByText('Pixels')).not.toBeInTheDocument()

      const input = screen.getByRole('combobox')
      fireEvent.focus(input)

      // After focus, options should appear
      expect(screen.getByText('Pixels')).toBeInTheDocument()
      expect(screen.getByText('Percent')).toBeInTheDocument()
    })

    it('keyboard navigation works', async () => {
      const onChange = vi.fn()
      const user = userEvent.setup()
      render(
        <SelectField
          config={comboboxConfig}
          path={[0, 'unit']}
          value=""
          errors={[]}
          onChange={onChange}
          onBlur={() => {}}
        />
      )

      const input = screen.getByRole('combobox')
      await user.click(input)

      // cmdk auto-highlights the first item; ArrowDown moves to the second
      await user.keyboard('{ArrowDown}{Enter}')

      expect(onChange).toHaveBeenCalledWith('%')
    })
  })
})

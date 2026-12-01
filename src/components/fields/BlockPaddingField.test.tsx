import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { BlockPaddingField } from './BlockPaddingField'
import type { SectionConfigField, BlockPaddingEntry } from '@/types/index'

let uuidCounter = 0

beforeEach(() => {
  uuidCounter = 0
  vi.spyOn(crypto, 'randomUUID').mockImplementation(() => {
    uuidCounter++
    return `test-uuid-${uuidCounter}` as `${string}-${string}-${string}-${string}-${string}`
  })
  // cmdk calls scrollIntoView which is not available in JSDOM
  Element.prototype.scrollIntoView = vi.fn()
})

const blockPaddingConfig: SectionConfigField = {
  handle: 'padding',
  label: 'Block Padding',
  type: 'block-padding',
  options: {
    breakpoints: [
      { label: 'Mobile', value: 'sm' },
      { label: 'Tablet', value: 'md' },
      { label: 'Desktop', value: 'lg' },
    ],
    presets: [
      { label: 'None', value: '0' },
      { label: 'Small', value: '1rem' },
      { label: 'Medium', value: '2rem' },
      { label: 'Large', value: '4rem' },
    ],
  },
}

const configWithDefaults: SectionConfigField = {
  handle: 'padding',
  label: 'Block Padding',
  type: 'block-padding',
  options: {
    breakpoints: [
      { label: 'Mobile', value: 'sm' },
      { label: 'Tablet', value: 'md' },
      { label: 'Desktop', value: 'lg' },
    ],
    presets: [
      { label: 'None', value: '0' },
      { label: 'Small', value: '1rem' },
      { label: 'Medium', value: '2rem' },
      { label: 'Large', value: '4rem' },
    ],
    defaults: [
      { breakpoint: 'md', start: '2rem', end: '1rem' },
    ] as BlockPaddingEntry[],
  },
}

const requiredConfig: SectionConfigField = {
  ...blockPaddingConfig,
  validation: [{ type: 'required' }],
}

const configWithDescription: SectionConfigField = {
  ...blockPaddingConfig,
  description: 'Configure responsive padding',
}

describe('BlockPaddingField', () => {
  it('renders label', () => {
    render(
      <BlockPaddingField
        config={blockPaddingConfig}
        path={[0, 'padding']}
        value={undefined}
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByText('Block Padding')).toBeInTheDocument()
  })

  it('renders column headers when entries exist', () => {
    render(
      <BlockPaddingField
        config={blockPaddingConfig}
        path={[0, 'padding']}
        value={[{ breakpoint: 'sm', start: '1rem', end: '0' }]}
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByText('Breakpoint')).toBeInTheDocument()
    expect(screen.getByText('Padding Start')).toBeInTheDocument()
    expect(screen.getByText('Padding End')).toBeInTheDocument()
  })

  it('hides column headers when no entries exist', () => {
    render(
      <BlockPaddingField
        config={blockPaddingConfig}
        path={[0, 'padding']}
        value={undefined}
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.queryByText('Breakpoint')).not.toBeInTheDocument()
    expect(screen.queryByText('Padding Start')).not.toBeInTheDocument()
    expect(screen.queryByText('Padding End')).not.toBeInTheDocument()
  })

  it('renders no entry rows when value is falsy with no defaults', () => {
    render(
      <BlockPaddingField
        config={blockPaddingConfig}
        path={[0, 'padding']}
        value={undefined}
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.queryByTestId('bp-entry-0')).not.toBeInTheDocument()
  })

  it('renders defaults in UI when value is falsy but does NOT emit onChange on mount', () => {
    const onChange = vi.fn()

    render(
      <BlockPaddingField
        config={configWithDefaults}
        path={[0, 'padding']}
        value={undefined}
        errors={[]}
        onChange={onChange}
        onBlur={() => {}}
      />
    )

    // Should render the default entry in the UI
    expect(screen.getByTestId('bp-entry-0')).toBeInTheDocument()

    // Should NOT call onChange on mount — defaults are initialized in createEmptyValues
    expect(onChange).not.toHaveBeenCalled()
  })

  it('renders correct entries from array value', () => {
    render(
      <BlockPaddingField
        config={blockPaddingConfig}
        path={[0, 'padding']}
        value={[
          { breakpoint: 'sm', start: '1rem', end: '0' },
          { breakpoint: 'lg', start: '4rem', end: '2rem' },
        ]}
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByTestId('bp-entry-0')).toBeInTheDocument()
    expect(screen.getByTestId('bp-entry-1')).toBeInTheDocument()

    // Breakpoint selects should be rendered
    const breakpointTriggers = screen.getAllByLabelText(/Breakpoint for entry/)
    expect(breakpointTriggers).toHaveLength(2)

    // Combobox inputs for start/end padding (Radix Select triggers also have role="combobox")
    const comboboxes = screen.getAllByRole('combobox')
    expect(comboboxes).toHaveLength(6) // 2 entries x (1 breakpoint select + 2 padding inputs) each
  })

  it('handles non-array value gracefully with empty entries', () => {
    render(
      <BlockPaddingField
        config={blockPaddingConfig}
        path={[0, 'padding']}
        value="not-an-array"
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.queryByTestId('bp-entry-0')).not.toBeInTheDocument()
  })

  it('adds an entry when clicking Add Breakpoint', () => {
    const onChange = vi.fn()

    render(
      <BlockPaddingField
        config={blockPaddingConfig}
        path={[0, 'padding']}
        value={undefined}
        errors={[]}
        onChange={onChange}
        onBlur={() => {}}
      />
    )

    fireEvent.click(screen.getByText('Add Breakpoint'))

    expect(screen.getByTestId('bp-entry-0')).toBeInTheDocument()
    // First available breakpoint is 'sm'
    expect(onChange).toHaveBeenCalledWith(
      [{ breakpoint: 'sm', start: '', end: '' }]
    )
  })

  it('adds entry with first unused breakpoint', () => {
    const onChange = vi.fn()

    render(
      <BlockPaddingField
        config={blockPaddingConfig}
        path={[0, 'padding']}
        value={[{ breakpoint: 'sm', start: '1rem', end: '0' }]}
        errors={[]}
        onChange={onChange}
        onBlur={() => {}}
      />
    )

    fireEvent.click(screen.getByText('Add Breakpoint'))

    // Should pick 'md' as the first available breakpoint (sm is already used)
    const callArg = onChange.mock.calls[0][0]
    expect(callArg).toHaveLength(2)
    expect(callArg[1].breakpoint).toBe('md')
  })

  it('removes an entry after two-step confirm and calls onChange', () => {
    const onChange = vi.fn()

    render(
      <BlockPaddingField
        config={blockPaddingConfig}
        path={[0, 'padding']}
        value={[
          { breakpoint: 'sm', start: '1rem', end: '0' },
          { breakpoint: 'md', start: '2rem', end: '1rem' },
        ]}
        errors={[]}
        onChange={onChange}
        onBlur={() => {}}
      />
    )

    // Step 1: click trash to enter confirm state
    fireEvent.click(screen.getByLabelText('Remove entry 1'))
    expect(onChange).not.toHaveBeenCalled()

    // Confirm and cancel buttons should appear
    expect(screen.getByLabelText('Confirm remove entry 1')).toBeInTheDocument()
    expect(screen.getByLabelText('Cancel remove entry 1')).toBeInTheDocument()

    // Step 2: click confirm to actually remove
    fireEvent.click(screen.getByLabelText('Confirm remove entry 1'))

    expect(onChange).toHaveBeenCalledWith(
      [{ breakpoint: 'md', start: '2rem', end: '1rem' }]
    )
  })

  it('cancels delete when clicking cancel button', () => {
    const onChange = vi.fn()

    render(
      <BlockPaddingField
        config={blockPaddingConfig}
        path={[0, 'padding']}
        value={[{ breakpoint: 'sm', start: '1rem', end: '0' }]}
        errors={[]}
        onChange={onChange}
        onBlur={() => {}}
      />
    )

    // Click trash then cancel
    fireEvent.click(screen.getByLabelText('Remove entry 1'))
    fireEvent.click(screen.getByLabelText('Cancel remove entry 1'))

    // Entry should still exist, onChange not called
    expect(onChange).not.toHaveBeenCalled()
    expect(screen.getByTestId('bp-entry-0')).toBeInTheDocument()
    // Trash button should be back
    expect(screen.getByLabelText('Remove entry 1')).toBeInTheDocument()
  })

  it('calls onChange with updated array when a padding value changes', async () => {
    const onChange = vi.fn()
    const user = userEvent.setup()

    render(
      <BlockPaddingField
        config={blockPaddingConfig}
        path={[0, 'padding']}
        value={[{ breakpoint: 'sm', start: '1rem', end: '0' }]}
        errors={[]}
        onChange={onChange}
        onBlur={() => {}}
      />
    )

    // With 1 entry: index 0 is the breakpoint Radix Select, index 1 is start padding, index 2 is end padding
    const comboboxes = screen.getAllByRole('combobox')
    const startInput = comboboxes[1]

    // Clear existing value and type new value using userEvent (cmdk responds to onValueChange, not native change)
    await user.clear(startInput)
    await user.type(startInput, '4rem')

    expect(onChange).toHaveBeenCalledWith(
      [{ breakpoint: 'sm', start: '4rem', end: '0' }]
    )
  })

  it('emitted output does NOT include _id field', () => {
    const onChange = vi.fn()

    render(
      <BlockPaddingField
        config={blockPaddingConfig}
        path={[0, 'padding']}
        value={undefined}
        errors={[]}
        onChange={onChange}
        onBlur={() => {}}
      />
    )

    fireEvent.click(screen.getByText('Add Breakpoint'))

    const emitted = onChange.mock.calls[0][0]
    expect(emitted[0]).not.toHaveProperty('_id')
    expect(emitted[0]).toEqual({ breakpoint: 'sm', start: '', end: '' })
  })

  it('shows required indicator when validation includes required', () => {
    render(
      <BlockPaddingField
        config={requiredConfig}
        path={[0, 'padding']}
        value={undefined}
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByText('*')).toBeInTheDocument()
  })

  it('renders description when provided', () => {
    render(
      <BlockPaddingField
        config={configWithDescription}
        path={[0, 'padding']}
        value={undefined}
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByText('Configure responsive padding')).toBeInTheDocument()
  })
})

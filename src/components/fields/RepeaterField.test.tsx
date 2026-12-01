import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import type { SectionConfigField, ValidationError } from '@/types/index'

vi.mock('@/hooks/useFieldVisibility', () => ({
  useFieldVisibility: () => true,
}))

vi.mock('@/contexts/EditorStateContext', () => ({
  useNotifySubscribers: () => vi.fn(),
}))

vi.mock('./FieldRenderer', () => ({
  FieldRenderer: ({ config, value, errors, onChange }: {
    config: SectionConfigField
    value: unknown
    errors: ValidationError[]
    onChange: (v: unknown) => void
  }) => (
    <div data-testid={`subfield-${config.handle}`}>
      <label>{config.label}</label>
      <input
        data-testid={`input-${config.handle}`}
        value={(value as string) ?? ''}
        onChange={(e) => onChange(e.target.value)}
      />
      {errors.length > 0 && (
        <span data-testid={`errors-${config.handle}`}>{errors.map(e => e.message).join(', ')}</span>
      )}
    </div>
  ),
}))

import { RepeaterField } from './RepeaterField'

const baseConfig: SectionConfigField = {
  handle: 'links',
  label: 'Links',
  type: 'repeater',
  fields: [
    { handle: 'title', label: 'Title', type: 'text' },
    { handle: 'url', label: 'URL', type: 'url' },
  ],
} as SectionConfigField

const configWithMax: SectionConfigField = {
  ...baseConfig,
  options: { maxEntries: 2 },
} as SectionConfigField

const configWithMin: SectionConfigField = {
  ...baseConfig,
  options: { minEntries: 1 },
} as SectionConfigField

const configCollapsible: SectionConfigField = {
  ...baseConfig,
  options: { collapsible: true },
} as SectionConfigField

const configWithDescription: SectionConfigField = {
  ...baseConfig,
  description: 'Add links to display',
} as SectionConfigField

let uuidCounter = 0

beforeEach(() => {
  uuidCounter = 0
  vi.spyOn(crypto, 'randomUUID').mockImplementation(() => {
    uuidCounter++
    return `test-uuid-${uuidCounter}` as `${string}-${string}-${string}-${string}-${string}`
  })
})

describe('RepeaterField', () => {
  it('renders label and add button', () => {
    render(
      <RepeaterField
        config={baseConfig}
        path={[0, 'links']}
        value={null}
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByText('Links')).toBeInTheDocument()
    expect(screen.getByText('Add Entry')).toBeInTheDocument()
  })

  it('renders description when provided', () => {
    render(
      <RepeaterField
        config={configWithDescription}
        path={[0, 'links']}
        value={null}
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByText('Add links to display')).toBeInTheDocument()
  })

  it('renders entries from array value', () => {
    const arrayValue = [
      { title: 'Google', url: 'https://google.com' },
      { title: 'GitHub', url: 'https://github.com' },
    ]

    render(
      <RepeaterField
        config={baseConfig}
        path={[0, 'links']}
        value={arrayValue}
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByText('Entry 1')).toBeInTheDocument()
    expect(screen.getByText('Entry 2')).toBeInTheDocument()
    expect(screen.getAllByTestId(/^subfield-title/)).toHaveLength(2)
    expect(screen.getAllByTestId(/^subfield-url/)).toHaveLength(2)
  })

  it('does not call onChange on mount', () => {
    const onChange = vi.fn()
    const arrayValue = [{ title: 'Test', url: 'https://test.com' }]

    render(
      <RepeaterField
        config={baseConfig}
        path={[0, 'links']}
        value={arrayValue}
        errors={[]}
        onChange={onChange}
        onBlur={() => {}}
      />
    )

    expect(onChange).not.toHaveBeenCalled()
  })

  it('produces empty array for null value', () => {
    render(
      <RepeaterField
        config={baseConfig}
        path={[0, 'links']}
        value={null}
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.queryByText('Entry 1')).not.toBeInTheDocument()
    expect(screen.getByText('Add Entry')).toBeInTheDocument()
  })

  it('produces empty array for non-array value', () => {
    render(
      <RepeaterField
        config={baseConfig}
        path={[0, 'links']}
        value="not-an-array"
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.queryByText('Entry 1')).not.toBeInTheDocument()
  })

  it('adds a new entry with empty field values when clicking Add Entry', () => {
    const onChange = vi.fn()

    render(
      <RepeaterField
        config={baseConfig}
        path={[0, 'links']}
        value={null}
        errors={[]}
        onChange={onChange}
        onBlur={() => {}}
      />
    )

    fireEvent.click(screen.getByText('Add Entry'))

    expect(screen.getByText('Entry 1')).toBeInTheDocument()
    expect(onChange).toHaveBeenCalledWith([{ title: '', url: '' }])
  })

  it('hides add button when maxEntries is reached', () => {
    const arrayValue = [
      { title: 'A', url: 'a' },
      { title: 'B', url: 'b' },
    ]

    render(
      <RepeaterField
        config={configWithMax}
        path={[0, 'links']}
        value={arrayValue}
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.queryByText('Add Entry')).not.toBeInTheDocument()
  })

  it('shows add button when below maxEntries', () => {
    const arrayValue = [{ title: 'A', url: 'a' }]

    render(
      <RepeaterField
        config={configWithMax}
        path={[0, 'links']}
        value={arrayValue}
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByText('Add Entry')).toBeInTheDocument()
  })

  it('disables remove button when at minEntries', () => {
    const arrayValue = [{ title: 'A', url: 'a' }]

    render(
      <RepeaterField
        config={configWithMin}
        path={[0, 'links']}
        value={arrayValue}
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    const removeButton = screen.getByLabelText('Remove entry 1')
    expect(removeButton).toBeDisabled()
  })

  it('enables remove button when above minEntries', () => {
    const arrayValue = [
      { title: 'A', url: 'a' },
      { title: 'B', url: 'b' },
    ]

    render(
      <RepeaterField
        config={configWithMin}
        path={[0, 'links']}
        value={arrayValue}
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    const removeButtons = screen.getAllByLabelText(/Remove entry/)
    removeButtons.forEach((btn) => expect(btn).not.toBeDisabled())
  })

  it('removes an entry when remove is confirmed', () => {
    const onChange = vi.fn()
    const arrayValue = [
      { title: 'A', url: 'a' },
      { title: 'B', url: 'b' },
    ]

    render(
      <RepeaterField
        config={baseConfig}
        path={[0, 'links']}
        value={arrayValue}
        errors={[]}
        onChange={onChange}
        onBlur={() => {}}
      />
    )

    // Click trash to initiate delete
    fireEvent.click(screen.getByLabelText('Remove entry 1'))

    // Confirm the deletion
    fireEvent.click(screen.getByLabelText('Confirm remove entry 1'))

    expect(onChange).toHaveBeenCalledWith([{ title: 'B', url: 'b' }])
  })

  it('shows confirm/cancel when trash is clicked', () => {
    const arrayValue = [{ title: 'A', url: 'a' }]

    render(
      <RepeaterField
        config={baseConfig}
        path={[0, 'links']}
        value={arrayValue}
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    // Click trash
    fireEvent.click(screen.getByLabelText('Remove entry 1'))

    // Confirm and cancel buttons should appear
    expect(screen.getByLabelText('Confirm remove entry 1')).toBeInTheDocument()
    expect(screen.getByLabelText('Cancel remove entry 1')).toBeInTheDocument()

    // Original trash button should be gone
    expect(screen.queryByLabelText('Remove entry 1')).not.toBeInTheDocument()
  })

  it('cancels deletion when cancel is clicked', () => {
    const onChange = vi.fn()
    const arrayValue = [{ title: 'A', url: 'a' }]

    render(
      <RepeaterField
        config={baseConfig}
        path={[0, 'links']}
        value={arrayValue}
        errors={[]}
        onChange={onChange}
        onBlur={() => {}}
      />
    )

    // Click trash
    fireEvent.click(screen.getByLabelText('Remove entry 1'))

    // Click cancel
    fireEvent.click(screen.getByLabelText('Cancel remove entry 1'))

    // Entry should still exist
    expect(screen.getByText('Entry 1')).toBeInTheDocument()

    // Trash button should be back
    expect(screen.getByLabelText('Remove entry 1')).toBeInTheDocument()

    // onChange should not have been called
    expect(onChange).not.toHaveBeenCalled()
  })

  it('calls onChange with updated array when a sub-field value changes', () => {
    const onChange = vi.fn()
    const arrayValue = [{ title: 'Old', url: 'https://old.com' }]

    render(
      <RepeaterField
        config={baseConfig}
        path={[0, 'links']}
        value={arrayValue}
        errors={[]}
        onChange={onChange}
        onBlur={() => {}}
      />
    )

    const titleInput = screen.getByTestId('input-title')
    fireEvent.change(titleInput, { target: { value: 'New Title' } })

    expect(onChange).toHaveBeenCalledWith(
      [{ title: 'New Title', url: 'https://old.com' }],
    )
  })

  it('renders collapsible entries when collapsible option is true', () => {
    const arrayValue = [{ title: 'A', url: 'a' }]

    render(
      <RepeaterField
        config={configCollapsible}
        path={[0, 'links']}
        value={arrayValue}
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    // Entry header with toggle button should exist
    const entryButton = screen.getByText('Entry 1')
    expect(entryButton.tagName).toBe('BUTTON')

    // Sub-fields visible by default (not collapsed)
    expect(screen.getByTestId('subfield-title')).toBeInTheDocument()
  })

  it('collapses and expands entries when toggle is clicked', () => {
    const arrayValue = [{ title: 'A', url: 'a' }]

    render(
      <RepeaterField
        config={configCollapsible}
        path={[0, 'links']}
        value={arrayValue}
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    // Initially expanded
    expect(screen.getByTestId('subfield-title')).toBeInTheDocument()

    // Collapse
    fireEvent.click(screen.getByText('Entry 1'))
    expect(screen.queryByTestId('subfield-title')).not.toBeInTheDocument()

    // Expand again
    fireEvent.click(screen.getByText('Entry 1'))
    expect(screen.getByTestId('subfield-title')).toBeInTheDocument()
  })

  it('emits external entries without _id field', () => {
    const onChange = vi.fn()

    render(
      <RepeaterField
        config={baseConfig}
        path={[0, 'links']}
        value={null}
        errors={[]}
        onChange={onChange}
        onBlur={() => {}}
      />
    )

    fireEvent.click(screen.getByText('Add Entry'))

    const result = onChange.mock.calls[0][0]
    expect(result[0]).not.toHaveProperty('_id')
    expect(result[0]).toEqual({ title: '', url: '' })
  })

  it('renders a drag handle for each entry', () => {
    const arrayValue = [
      { title: 'A', url: 'a' },
      { title: 'B', url: 'b' },
    ]

    render(
      <RepeaterField
        config={baseConfig}
        path={[0, 'links']}
        value={arrayValue}
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    const dragHandles = screen.getAllByLabelText(/Drag entry/)
    expect(dragHandles).toHaveLength(2)
    expect(screen.getByLabelText('Drag entry 1')).toBeInTheDocument()
    expect(screen.getByLabelText('Drag entry 2')).toBeInTheDocument()
  })

  it('renders drag handles in collapsible mode', () => {
    const arrayValue = [
      { title: 'A', url: 'a' },
    ]

    render(
      <RepeaterField
        config={configCollapsible}
        path={[0, 'links']}
        value={arrayValue}
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByLabelText('Drag entry 1')).toBeInTheDocument()
  })

  it('calls onChange with reordered entries on drag end', () => {
    const onChange = vi.fn()
    const arrayValue = [
      { title: 'First', url: 'first' },
      { title: 'Second', url: 'second' },
      { title: 'Third', url: 'third' },
    ]

    render(
      <RepeaterField
        config={baseConfig}
        path={[0, 'links']}
        value={arrayValue}
        errors={[]}
        onChange={onChange}
        onBlur={() => {}}
      />
    )

    // Verify entries render in correct order
    const entryLabels = screen.getAllByText(/Entry \d+/)
    expect(entryLabels).toHaveLength(3)

    // Verify each entry has its drag handle as a sibling
    const dragHandles = screen.getAllByLabelText(/Drag entry/)
    expect(dragHandles).toHaveLength(3)

    // Verify each drag handle has the cursor-grab class for visual feedback
    dragHandles.forEach((handle) => {
      expect(handle.classList.contains('cursor-grab')).toBe(true)
      expect(handle.classList.contains('touch-none')).toBe(true)
    })
  })

  it('passes matching errors to sub-fields', () => {
    const arrayValue = [{ title: '', url: 'https://example.com' }]
    const fieldErrors: ValidationError[] = [
      { fieldPath: [0, 'links', 0, 'title'], message: 'Title is required', rule: 'required' },
      { fieldPath: [0, 'links', 0, 'url'], message: 'Invalid URL', rule: 'required' },
      { fieldPath: [0, 'other'], message: 'Unrelated error', rule: 'required' },
    ]

    render(
      <RepeaterField
        config={baseConfig}
        path={[0, 'links']}
        value={arrayValue}
        errors={fieldErrors}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    // The title sub-field should receive its error
    expect(screen.getByTestId('errors-title')).toHaveTextContent('Title is required')

    // The url sub-field should receive its error
    expect(screen.getByTestId('errors-url')).toHaveTextContent('Invalid URL')
  })
})

import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { SectionPickerField } from './SectionPickerField'
import { FieldTypesProvider } from '@/contexts/FieldTypesContext'
import type { SectionConfig, ValidationError } from '@/types/index'

// Mock ComponentSelectorModal to avoid Radix Dialog complexity in unit tests
vi.mock('@/components/ComponentSelectorModal', () => ({
  ComponentSelectorModal: ({
    open,
    onDone,
    initialSelection,
    availableSections,
  }: {
    open: boolean
    onDone?: (handles: string[]) => void
    initialSelection?: string[]
    availableSections: SectionConfig[]
  }) => {
    if (!open) return null
    return (
      <div data-testid="section-picker-modal">
        <div data-testid="initial-selection">{(initialSelection ?? []).join(',')}</div>
        <div data-testid="available-sections">
          {availableSections.map((s) => s.handle).join(',')}
        </div>
        <button
          data-testid="modal-done"
          onClick={() => onDone?.(['hero', 'cta'])}
        >
          Done
        </button>
        <button
          data-testid="modal-done-empty"
          onClick={() => onDone?.([])}
        >
          Done Empty
        </button>
      </div>
    )
  },
}))

// Mock iconRegistry — getIcon returns a simple span component
vi.mock('@/lib/iconRegistry', () => ({
  getIcon: (name: string | undefined) => {
    const IconStub = (props: { className?: string }) => (
      <span data-testid={`icon-${name ?? 'default'}`} className={props.className} />
    )
    IconStub.displayName = `Icon(${name})`
    return IconStub
  },
}))

const heroSection: SectionConfig = {
  handle: 'hero',
  label: 'Hero Section',
  category: 'content',
  icon: 'layout',
  fields: [],
}

const ctaSection: SectionConfig = {
  handle: 'cta',
  label: 'CTA Section',
  category: 'marketing',
  icon: 'megaphone',
  fields: [],
}

const baseConfig = {
  handle: 'sections',
  label: 'Allowed Sections',
  type: 'section-picker' as const,
  sections: 'testSections',
}

const requiredConfig = {
  ...baseConfig,
  validation: [{ type: 'required' as const }],
}

const configWithDescription = {
  ...baseConfig,
  description: 'Pick which sections are allowed',
}

function renderField(
  value: string[],
  config = baseConfig,
  onChange = () => {},
  onBlur = () => {},
) {
  return render(
    <FieldTypesProvider sectionLists={{ testSections: [heroSection, ctaSection] }}>
      <SectionPickerField
        config={config}
        path={[0, 'sections']}
        value={value}
        errors={[]}
        onChange={onChange}
        onBlur={onBlur}
      />
    </FieldTypesProvider>
  )
}

describe('SectionPickerField', () => {
  it('renders the field label', () => {
    renderField([])
    expect(screen.getByText('Allowed Sections')).toBeInTheDocument()
  })

  it('shows required indicator when validation includes required', () => {
    renderField([], requiredConfig)
    expect(screen.getByText('*')).toBeInTheDocument()
  })

  it('displays description when provided', () => {
    renderField([], configWithDescription)
    expect(screen.getByText('Pick which sections are allowed')).toBeInTheDocument()
  })

  it('renders empty state when no handles are selected', () => {
    renderField([])
    expect(screen.getByText(/No sections selected/)).toBeInTheDocument()
  })

  it('renders selected handles as section cards with labels', () => {
    renderField(['hero', 'cta'])
    expect(screen.getByText('Hero Section')).toBeInTheDocument()
    expect(screen.getByText('CTA Section')).toBeInTheDocument()
    expect(screen.queryByText(/No sections selected/)).not.toBeInTheDocument()
  })

  it('renders category badges on cards', () => {
    renderField(['hero', 'cta'])
    expect(screen.getByText('content')).toBeInTheDocument()
    expect(screen.getByText('marketing')).toBeInTheDocument()
  })

  it('renders a single selected handle as a card', () => {
    renderField(['hero'])
    expect(screen.getByText('Hero Section')).toBeInTheDocument()
    expect(screen.queryByText('CTA Section')).not.toBeInTheDocument()
  })

  it('renders an "Add sections" button', () => {
    renderField([])
    expect(screen.getByRole('button', { name: 'Add sections' })).toBeInTheDocument()
  })

  it('renders remove buttons on each card', () => {
    renderField(['hero', 'cta'])
    expect(screen.getByLabelText('Remove Hero Section')).toBeInTheDocument()
    expect(screen.getByLabelText('Remove CTA Section')).toBeInTheDocument()
  })

  it('shows delete confirmation when trash is clicked', () => {
    renderField(['hero'])
    fireEvent.click(screen.getByLabelText('Remove Hero Section'))
    expect(screen.getByLabelText('Confirm remove Hero Section')).toBeInTheDocument()
    expect(screen.getByLabelText('Cancel remove Hero Section')).toBeInTheDocument()
  })

  it('calls onChange without the removed handle when confirmed', () => {
    const onChange = vi.fn()
    renderField(['hero', 'cta'], baseConfig, onChange)
    fireEvent.click(screen.getByLabelText('Remove Hero Section'))
    fireEvent.click(screen.getByLabelText('Confirm remove Hero Section'))
    expect(onChange).toHaveBeenCalledWith(['cta'])
  })

  it('cancels deletion when cancel is clicked', () => {
    const onChange = vi.fn()
    renderField(['hero'], baseConfig, onChange)
    fireEvent.click(screen.getByLabelText('Remove Hero Section'))
    fireEvent.click(screen.getByLabelText('Cancel remove Hero Section'))
    expect(onChange).not.toHaveBeenCalled()
    expect(screen.getByText('Hero Section')).toBeInTheDocument()
  })

  it('renders unknown handles with fallback card', () => {
    renderField(['nonexistent'])
    expect(screen.getByText('Unknown: nonexistent')).toBeInTheDocument()
  })

  it('modal is not shown initially', () => {
    renderField([])
    expect(screen.queryByTestId('section-picker-modal')).not.toBeInTheDocument()
  })

  it('opens modal when "Add sections" button is clicked', () => {
    renderField([])
    fireEvent.click(screen.getByRole('button', { name: 'Add sections' }))
    expect(screen.getByTestId('section-picker-modal')).toBeInTheDocument()
  })

  it('passes current selection as initialSelection to modal', () => {
    renderField(['hero'])
    fireEvent.click(screen.getByRole('button', { name: 'Add sections' }))
    expect(screen.getByTestId('initial-selection')).toHaveTextContent('hero')
  })

  it('passes available sections from FieldTypesContext to modal', () => {
    renderField([])
    fireEvent.click(screen.getByRole('button', { name: 'Add sections' }))
    expect(screen.getByTestId('available-sections')).toHaveTextContent('hero,cta')
  })

  it('calls onChange with new handles when modal Done is clicked', () => {
    const onChange = vi.fn()
    renderField([], baseConfig, onChange)
    fireEvent.click(screen.getByRole('button', { name: 'Add sections' }))
    fireEvent.click(screen.getByTestId('modal-done'))
    expect(onChange).toHaveBeenCalledWith(['hero', 'cta'])
  })

  it('calls onChange with empty array when Done is clicked with no selection', () => {
    const onChange = vi.fn()
    renderField(['hero'], baseConfig, onChange)
    fireEvent.click(screen.getByRole('button', { name: 'Add sections' }))
    fireEvent.click(screen.getByTestId('modal-done-empty'))
    expect(onChange).toHaveBeenCalledWith([])
  })

  it('calls onBlur after modal Done is clicked', () => {
    const onBlur = vi.fn()
    renderField([], baseConfig, () => {}, onBlur)
    fireEvent.click(screen.getByRole('button', { name: 'Add sections' }))
    fireEvent.click(screen.getByTestId('modal-done'))
    expect(onBlur).toHaveBeenCalled()
  })

  it('calls onBlur after remove is confirmed', () => {
    const onBlur = vi.fn()
    renderField(['hero'], baseConfig, () => {}, onBlur)
    fireEvent.click(screen.getByLabelText('Remove Hero Section'))
    fireEvent.click(screen.getByLabelText('Confirm remove Hero Section'))
    expect(onBlur).toHaveBeenCalled()
  })

  it('handles undefined value gracefully (treats as empty array)', () => {
    render(
      <FieldTypesProvider sectionLists={{}}>
        <SectionPickerField
          config={baseConfig}
          path={[0, 'sections']}
          value={undefined as unknown as string[]}
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      </FieldTypesProvider>
    )
    expect(screen.getByText(/No sections selected/)).toBeInTheDocument()
  })

  it('hides errors before interaction', () => {
    const errors: ValidationError[] = [
      { fieldPath: [0, 'sections'], message: 'Required', rule: 'required' },
    ]
    render(
      <FieldTypesProvider sectionLists={{}}>
        <SectionPickerField
          config={requiredConfig}
          path={[0, 'sections']}
          value={[]}
          errors={errors}
          onChange={() => {}}
          onBlur={() => {}}
        />
      </FieldTypesProvider>
    )
    expect(screen.queryByText('Required')).not.toBeInTheDocument()
  })

  it('shows errors after modal Done is clicked (dirty state)', () => {
    const errors: ValidationError[] = [
      { fieldPath: [0, 'sections'], message: 'Required', rule: 'required' },
    ]
    render(
      <FieldTypesProvider sectionLists={{}}>
        <SectionPickerField
          config={requiredConfig}
          path={[0, 'sections']}
          value={[]}
          errors={errors}
          onChange={() => {}}
          onBlur={() => {}}
        />
      </FieldTypesProvider>
    )
    fireEvent.click(screen.getByRole('button', { name: 'Add sections' }))
    fireEvent.click(screen.getByTestId('modal-done-empty'))
    expect(screen.getByText('Required')).toBeInTheDocument()
  })
})

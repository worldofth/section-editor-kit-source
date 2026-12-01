import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { NumberField } from './NumberField'
import type { SectionConfigField, ValidationError } from '@/types/index'

const baseConfig: SectionConfigField = {
  handle: 'quantity',
  label: 'Quantity',
  type: 'number',
}

const configWithOptions: SectionConfigField = {
  handle: 'quantity',
  label: 'Quantity',
  type: 'number',
  options: { min: 0, max: 100, step: 5 },
}

const requiredConfig: SectionConfigField = {
  ...baseConfig,
  validation: [{ type: 'required' }],
}

const configWithDescription: SectionConfigField = {
  ...baseConfig,
  description: 'Enter a quantity between 0 and 100',
}

describe('NumberField', () => {
  it('renders input with label', () => {
    render(
      <NumberField
        config={baseConfig}
        path={[0, 'quantity']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByLabelText('Quantity')).toBeInTheDocument()
    expect(screen.getByRole('spinbutton')).toBeInTheDocument()
  })

  it('renders with type="number"', () => {
    render(
      <NumberField
        config={baseConfig}
        path={[0, 'quantity']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByRole('spinbutton')).toHaveAttribute('type', 'number')
  })

  it('displays current value', () => {
    render(
      <NumberField
        config={baseConfig}
        path={[0, 'quantity']}
        value="42"
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByRole('spinbutton')).toHaveValue(42)
  })

  it('passes min/max/step attributes from config.options', () => {
    render(
      <NumberField
        config={configWithOptions}
        path={[0, 'quantity']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    const input = screen.getByRole('spinbutton')
    expect(input).toHaveAttribute('min', '0')
    expect(input).toHaveAttribute('max', '100')
    expect(input).toHaveAttribute('step', '5')
  })

  it('does not set min/max/step when config has no options', () => {
    render(
      <NumberField
        config={baseConfig}
        path={[0, 'quantity']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    const input = screen.getByRole('spinbutton')
    expect(input).not.toHaveAttribute('min')
    expect(input).not.toHaveAttribute('max')
    expect(input).not.toHaveAttribute('step')
  })

  it('calls onChange when input value changes', () => {
    const onChange = vi.fn()
    render(
      <NumberField
        config={baseConfig}
        path={[0, 'quantity']}
        value=""
        errors={[]}
        onChange={onChange}
        onBlur={() => {}}
      />
    )

    fireEvent.change(screen.getByRole('spinbutton'), { target: { value: '10' } })
    expect(onChange).toHaveBeenCalledWith('10')
  })

  it('calls onBlur when input loses focus', () => {
    const onBlur = vi.fn()
    render(
      <NumberField
        config={baseConfig}
        path={[0, 'quantity']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={onBlur}
      />
    )

    fireEvent.blur(screen.getByRole('spinbutton'))
    expect(onBlur).toHaveBeenCalled()
  })

  it('shows required indicator when field has required validation', () => {
    render(
      <NumberField
        config={requiredConfig}
        path={[0, 'quantity']}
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
      <NumberField
        config={configWithDescription}
        path={[0, 'quantity']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByText('Enter a quantity between 0 and 100')).toBeInTheDocument()
  })

  it('does not display validation errors before field is dirty', () => {
    const errors: ValidationError[] = [
      { fieldPath: [0, 'quantity'], message: 'This field is required', rule: 'required' },
    ]
    render(
      <NumberField
        config={requiredConfig}
        path={[0, 'quantity']}
        value=""
        errors={errors}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.queryByText('This field is required')).not.toBeInTheDocument()
  })

  it('displays validation errors after field is blurred (dirty)', () => {
    const errors: ValidationError[] = [
      { fieldPath: [0, 'quantity'], message: 'This field is required', rule: 'required' },
    ]
    render(
      <NumberField
        config={requiredConfig}
        path={[0, 'quantity']}
        value=""
        errors={errors}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    fireEvent.blur(screen.getByRole('spinbutton'))
    expect(screen.getByText('This field is required')).toBeInTheDocument()
  })

  it('handles null/undefined value gracefully', () => {
    render(
      <NumberField
        config={baseConfig}
        path={[0, 'quantity']}
        value={undefined as unknown as string}
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByRole('spinbutton')).toHaveValue(null)
  })
})

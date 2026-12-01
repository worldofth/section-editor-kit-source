import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { TextField } from './TextField'
import type { SectionConfigField, ValidationError } from '@/types/index'

const baseConfig: SectionConfigField = {
  handle: 'heading',
  label: 'Heading',
  type: 'text',
}

const requiredConfig: SectionConfigField = {
  ...baseConfig,
  validation: [{ type: 'required' }],
}

const configWithDescription: SectionConfigField = {
  ...baseConfig,
  description: 'Enter a descriptive heading',
}

describe('TextField', () => {
  it('renders input with label', () => {
    render(
      <TextField
        config={baseConfig}
        path={[0, 'heading']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByLabelText('Heading')).toBeInTheDocument()
    expect(screen.getByRole('textbox')).toBeInTheDocument()
  })

  it('displays current value', () => {
    render(
      <TextField
        config={baseConfig}
        path={[0, 'heading']}
        value="Hello World"
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByRole('textbox')).toHaveValue('Hello World')
  })

  it('calls onChange when input value changes', () => {
    const onChange = vi.fn()
    render(
      <TextField
        config={baseConfig}
        path={[0, 'heading']}
        value=""
        errors={[]}
        onChange={onChange}
        onBlur={() => {}}
      />
    )

    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'New Value' } })
    expect(onChange).toHaveBeenCalledWith('New Value')
  })

  it('calls onBlur when input loses focus', () => {
    const onBlur = vi.fn()
    render(
      <TextField
        config={baseConfig}
        path={[0, 'heading']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={onBlur}
      />
    )

    fireEvent.blur(screen.getByRole('textbox'))
    expect(onBlur).toHaveBeenCalled()
  })

  it('shows required indicator when field has required validation', () => {
    render(
      <TextField
        config={requiredConfig}
        path={[0, 'heading']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByText('*')).toBeInTheDocument()
  })

  it('does not show required indicator when field is not required', () => {
    render(
      <TextField
        config={baseConfig}
        path={[0, 'heading']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.queryByText('*')).not.toBeInTheDocument()
  })

  it('displays description when provided', () => {
    render(
      <TextField
        config={configWithDescription}
        path={[0, 'heading']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByText('Enter a descriptive heading')).toBeInTheDocument()
  })

  it('does not display validation errors before field is dirty', () => {
    const errors: ValidationError[] = [
      { fieldPath: [0, 'heading'], message: 'This field is required', rule: 'required' },
    ]
    render(
      <TextField
        config={requiredConfig}
        path={[0, 'heading']}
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
      { fieldPath: [0, 'heading'], message: 'This field is required', rule: 'required' },
    ]
    render(
      <TextField
        config={requiredConfig}
        path={[0, 'heading']}
        value=""
        errors={errors}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    fireEvent.blur(screen.getByRole('textbox'))
    expect(screen.getByText('This field is required')).toBeInTheDocument()
  })

  it('displays multiple validation errors after blur', () => {
    const errors: ValidationError[] = [
      { fieldPath: [0, 'heading'], message: 'Error 1', rule: 'required' },
      { fieldPath: [0, 'heading'], message: 'Error 2', rule: 'required' },
    ]
    render(
      <TextField
        config={requiredConfig}
        path={[0, 'heading']}
        value=""
        errors={errors}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    fireEvent.blur(screen.getByRole('textbox'))
    expect(screen.getByText('Error 1')).toBeInTheDocument()
    expect(screen.getByText('Error 2')).toBeInTheDocument()
  })

  it('does not set aria-invalid before field is dirty', () => {
    const errors: ValidationError[] = [
      { fieldPath: [0, 'heading'], message: 'Error', rule: 'required' },
    ]
    render(
      <TextField
        config={requiredConfig}
        path={[0, 'heading']}
        value=""
        errors={errors}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByRole('textbox')).toHaveAttribute('aria-invalid', 'false')
  })

  it('sets aria-invalid after field is blurred with errors', () => {
    const errors: ValidationError[] = [
      { fieldPath: [0, 'heading'], message: 'Error', rule: 'required' },
    ]
    render(
      <TextField
        config={requiredConfig}
        path={[0, 'heading']}
        value=""
        errors={errors}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    fireEvent.blur(screen.getByRole('textbox'))
    expect(screen.getByRole('textbox')).toHaveAttribute('aria-invalid', 'true')
  })

  it('generates unique id from path', () => {
    render(
      <TextField
        config={baseConfig}
        path={[0, 'heading']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    const input = screen.getByRole('textbox')
    expect(input.id).toBe('field-0.heading')
  })

  it('handles null/undefined value gracefully', () => {
    render(
      <TextField
        config={baseConfig}
        path={[0, 'heading']}
        value={undefined as unknown as string}
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByRole('textbox')).toHaveValue('')
  })
})

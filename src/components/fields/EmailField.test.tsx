import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { EmailField } from './EmailField'
import type { SectionConfigField, ValidationError } from '@/types/index'

const baseConfig: SectionConfigField = {
  handle: 'email',
  label: 'Email Address',
  type: 'email',
}

const requiredEmailConfig: SectionConfigField = {
  ...baseConfig,
  validation: [{ type: 'required' }, { type: 'email' }],
}

describe('EmailField', () => {
  it('renders email input with label', () => {
    render(
      <EmailField
        config={baseConfig}
        path={[0, 'email']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByLabelText('Email Address')).toBeInTheDocument()
    expect(screen.getByRole('textbox')).toHaveAttribute('type', 'email')
  })

  it('displays current value', () => {
    render(
      <EmailField
        config={baseConfig}
        path={[0, 'email']}
        value="test@example.com"
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByRole('textbox')).toHaveValue('test@example.com')
  })

  it('calls onChange when input value changes', () => {
    const onChange = vi.fn()
    render(
      <EmailField
        config={baseConfig}
        path={[0, 'email']}
        value=""
        errors={[]}
        onChange={onChange}
        onBlur={() => {}}
      />
    )

    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'new@test.com' } })
    expect(onChange).toHaveBeenCalledWith('new@test.com')
  })

  it('calls onBlur when input loses focus', () => {
    const onBlur = vi.fn()
    render(
      <EmailField
        config={baseConfig}
        path={[0, 'email']}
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
      <EmailField
        config={requiredEmailConfig}
        path={[0, 'email']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByText('*')).toBeInTheDocument()
  })

  it('does not display validation errors before field is dirty', () => {
    const errors: ValidationError[] = [
      { fieldPath: [0, 'email'], message: 'Please enter a valid email address', rule: 'email' },
    ]
    render(
      <EmailField
        config={requiredEmailConfig}
        path={[0, 'email']}
        value="invalid"
        errors={errors}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.queryByText('Please enter a valid email address')).not.toBeInTheDocument()
  })

  it('displays validation errors after field is blurred (dirty)', () => {
    const errors: ValidationError[] = [
      { fieldPath: [0, 'email'], message: 'Please enter a valid email address', rule: 'email' },
    ]
    render(
      <EmailField
        config={requiredEmailConfig}
        path={[0, 'email']}
        value="invalid"
        errors={errors}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    fireEvent.blur(screen.getByRole('textbox'))
    expect(screen.getByText('Please enter a valid email address')).toBeInTheDocument()
  })

  it('does not set aria-invalid before field is dirty', () => {
    const errors: ValidationError[] = [
      { fieldPath: [0, 'email'], message: 'Error', rule: 'email' },
    ]
    render(
      <EmailField
        config={requiredEmailConfig}
        path={[0, 'email']}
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
      { fieldPath: [0, 'email'], message: 'Error', rule: 'email' },
    ]
    render(
      <EmailField
        config={requiredEmailConfig}
        path={[0, 'email']}
        value=""
        errors={errors}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    fireEvent.blur(screen.getByRole('textbox'))
    expect(screen.getByRole('textbox')).toHaveAttribute('aria-invalid', 'true')
  })

  it('renders mail icon adornment by default', () => {
    const { container } = render(
      <EmailField
        config={baseConfig}
        path={[0, 'email']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(container.querySelector('svg')).toBeInTheDocument()
  })

  it('generates unique id from path', () => {
    render(
      <EmailField
        config={baseConfig}
        path={[0, 'email']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    const input = screen.getByRole('textbox')
    expect(input.id).toBe('field-0.email')
  })
})

import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { PasswordField } from './PasswordField'
import type { SectionConfigField, ValidationError } from '@/types/index'

const baseConfig: SectionConfigField = {
  handle: 'secret',
  label: 'Password',
  type: 'password',
}

const requiredConfig: SectionConfigField = {
  ...baseConfig,
  validation: [{ type: 'required' }],
}

const configWithDescription: SectionConfigField = {
  ...baseConfig,
  description: 'Enter a secure password',
}

describe('PasswordField', () => {
  it('renders input with label', () => {
    render(
      <PasswordField
        config={baseConfig}
        path={[0, 'secret']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByLabelText('Password')).toBeInTheDocument()
  })

  it('renders with type="password"', () => {
    render(
      <PasswordField
        config={baseConfig}
        path={[0, 'secret']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    const input = screen.getByLabelText('Password')
    expect(input).toHaveAttribute('type', 'password')
  })

  it('displays current value (masked)', () => {
    render(
      <PasswordField
        config={baseConfig}
        path={[0, 'secret']}
        value="my-secret"
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByLabelText('Password')).toHaveValue('my-secret')
  })

  it('calls onChange when input value changes', () => {
    const onChange = vi.fn()
    render(
      <PasswordField
        config={baseConfig}
        path={[0, 'secret']}
        value=""
        errors={[]}
        onChange={onChange}
        onBlur={() => {}}
      />
    )

    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'new-pass' } })
    expect(onChange).toHaveBeenCalledWith('new-pass')
  })

  it('calls onBlur when input loses focus', () => {
    const onBlur = vi.fn()
    render(
      <PasswordField
        config={baseConfig}
        path={[0, 'secret']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={onBlur}
      />
    )

    fireEvent.blur(screen.getByLabelText('Password'))
    expect(onBlur).toHaveBeenCalled()
  })

  it('shows required indicator when field has required validation', () => {
    render(
      <PasswordField
        config={requiredConfig}
        path={[0, 'secret']}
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
      <PasswordField
        config={configWithDescription}
        path={[0, 'secret']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByText('Enter a secure password')).toBeInTheDocument()
  })

  it('does not display validation errors before field is dirty', () => {
    const errors: ValidationError[] = [
      { fieldPath: [0, 'secret'], message: 'This field is required', rule: 'required' },
    ]
    render(
      <PasswordField
        config={requiredConfig}
        path={[0, 'secret']}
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
      { fieldPath: [0, 'secret'], message: 'This field is required', rule: 'required' },
    ]
    render(
      <PasswordField
        config={requiredConfig}
        path={[0, 'secret']}
        value=""
        errors={errors}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    fireEvent.blur(screen.getByLabelText(/Password/))
    expect(screen.getByText('This field is required')).toBeInTheDocument()
  })
})

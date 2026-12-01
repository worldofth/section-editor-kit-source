import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { SwitchField } from './SwitchField'
import type { SectionConfigField, ValidationError } from '@/types/index'

const baseConfig: SectionConfigField = {
  handle: 'enabled',
  label: 'Enabled',
  type: 'switch',
}

const requiredConfig: SectionConfigField = {
  ...baseConfig,
  validation: [{ type: 'required' }],
}

const configWithDescription: SectionConfigField = {
  ...baseConfig,
  description: 'Toggle this feature on or off',
}

describe('SwitchField', () => {
  it('renders a switch with label', () => {
    render(
      <SwitchField
        config={baseConfig}
        path={[0, 'enabled']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByText('Enabled')).toBeInTheDocument()
    expect(screen.getByRole('switch')).toBeInTheDocument()
  })

  it('defaults to unchecked when value is empty string', () => {
    render(
      <SwitchField
        config={baseConfig}
        path={[0, 'enabled']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByRole('switch')).not.toBeChecked()
  })

  it('defaults to unchecked when value is "false"', () => {
    render(
      <SwitchField
        config={baseConfig}
        path={[0, 'enabled']}
        value="false"
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByRole('switch')).not.toBeChecked()
  })

  it('renders checked when value is "true"', () => {
    render(
      <SwitchField
        config={baseConfig}
        path={[0, 'enabled']}
        value="true"
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByRole('switch')).toBeChecked()
  })

  it('calls onChange with "true" when toggled on', () => {
    const onChange = vi.fn()
    render(
      <SwitchField
        config={baseConfig}
        path={[0, 'enabled']}
        value="false"
        errors={[]}
        onChange={onChange}
        onBlur={() => {}}
      />
    )

    fireEvent.click(screen.getByRole('switch'))
    expect(onChange).toHaveBeenCalledWith('true')
  })

  it('calls onChange with "false" when toggled off', () => {
    const onChange = vi.fn()
    render(
      <SwitchField
        config={baseConfig}
        path={[0, 'enabled']}
        value="true"
        errors={[]}
        onChange={onChange}
        onBlur={() => {}}
      />
    )

    fireEvent.click(screen.getByRole('switch'))
    expect(onChange).toHaveBeenCalledWith('false')
  })

  it('shows required indicator when validation includes required', () => {
    render(
      <SwitchField
        config={requiredConfig}
        path={[0, 'enabled']}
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
      <SwitchField
        config={configWithDescription}
        path={[0, 'enabled']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByText('Toggle this feature on or off')).toBeInTheDocument()
  })

  it('hides errors before interaction', () => {
    const errors: ValidationError[] = [
      { fieldPath: [0, 'enabled'], message: 'This field is required', rule: 'required' },
    ]
    render(
      <SwitchField
        config={requiredConfig}
        path={[0, 'enabled']}
        value=""
        errors={errors}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.queryByText('This field is required')).not.toBeInTheDocument()
  })

  it('shows errors after blur', () => {
    const errors: ValidationError[] = [
      { fieldPath: [0, 'enabled'], message: 'This field is required', rule: 'required' },
    ]
    render(
      <SwitchField
        config={requiredConfig}
        path={[0, 'enabled']}
        value=""
        errors={errors}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    fireEvent.blur(screen.getByRole('switch'))
    expect(screen.getByText('This field is required')).toBeInTheDocument()
  })

  it('has accessible role="switch"', () => {
    render(
      <SwitchField
        config={baseConfig}
        path={[0, 'enabled']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByRole('switch')).toBeInTheDocument()
  })
})

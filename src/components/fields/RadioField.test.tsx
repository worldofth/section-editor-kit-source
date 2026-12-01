import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { RadioField } from './RadioField'
import type { SectionConfigField, ValidationError } from '@/types/index'

const radioConfig: SectionConfigField = {
  handle: 'size',
  label: 'Size',
  type: 'radio',
  options: {
    options: [
      { label: 'Small', value: 'small' },
      { label: 'Medium', value: 'medium' },
      { label: 'Large', value: 'large' },
    ],
  },
}

const requiredConfig: SectionConfigField = {
  ...radioConfig,
  validation: [{ type: 'required' }],
}

const configWithDescription: SectionConfigField = {
  ...radioConfig,
  description: 'Choose a size for the component',
}

describe('RadioField', () => {
  it('renders label', () => {
    render(
      <RadioField
        config={radioConfig}
        path={[0, 'size']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByText('Size')).toBeInTheDocument()
  })

  it('shows required indicator when validation includes required', () => {
    render(
      <RadioField
        config={requiredConfig}
        path={[0, 'size']}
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
      <RadioField
        config={configWithDescription}
        path={[0, 'size']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByText('Choose a size for the component')).toBeInTheDocument()
  })

  it('renders a radiogroup', () => {
    render(
      <RadioField
        config={radioConfig}
        path={[0, 'size']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByRole('radiogroup')).toBeInTheDocument()
  })

  it('renders all options as radio buttons', () => {
    render(
      <RadioField
        config={radioConfig}
        path={[0, 'size']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    const radios = screen.getAllByRole('radio')
    expect(radios).toHaveLength(3)
    expect(screen.getByText('Small')).toBeInTheDocument()
    expect(screen.getByText('Medium')).toBeInTheDocument()
    expect(screen.getByText('Large')).toBeInTheDocument()
  })

  it('reflects selected value', () => {
    render(
      <RadioField
        config={radioConfig}
        path={[0, 'size']}
        value="medium"
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    const mediumRadio = screen.getByRole('radio', { name: 'Medium' })
    expect(mediumRadio).toBeChecked()
  })

  it('calls onChange with selected value when clicking an option', () => {
    const onChange = vi.fn()
    render(
      <RadioField
        config={radioConfig}
        path={[0, 'size']}
        value=""
        errors={[]}
        onChange={onChange}
        onBlur={() => {}}
      />
    )

    fireEvent.click(screen.getByRole('radio', { name: 'Large' }))
    expect(onChange).toHaveBeenCalledWith('large')
  })

  it('shows errors only after interaction', () => {
    const errors: ValidationError[] = [
      { fieldPath: [0, 'size'], message: 'Size is required', rule: 'required' },
    ]
    render(
      <RadioField
        config={requiredConfig}
        path={[0, 'size']}
        value=""
        errors={errors}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.queryByText('Size is required')).not.toBeInTheDocument()
  })

  it('shows errors after blur', () => {
    const errors: ValidationError[] = [
      { fieldPath: [0, 'size'], message: 'Size is required', rule: 'required' },
    ]
    render(
      <RadioField
        config={requiredConfig}
        path={[0, 'size']}
        value=""
        errors={errors}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    fireEvent.blur(screen.getByRole('radiogroup'))
    expect(screen.getByText('Size is required')).toBeInTheDocument()
  })

  it('renders empty when no options provided', () => {
    const emptyConfig: SectionConfigField = {
      handle: 'empty_radio',
      label: 'Empty Radio',
      type: 'radio',
      options: {
        options: [],
      },
    }

    render(
      <RadioField
        config={emptyConfig}
        path={[0, 'empty_radio']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByText('Empty Radio')).toBeInTheDocument()
    expect(screen.getByRole('radiogroup')).toBeInTheDocument()
    expect(screen.queryAllByRole('radio')).toHaveLength(0)
  })
})

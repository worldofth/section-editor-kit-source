import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { CheckboxField } from './CheckboxField'
import type { SectionConfigField, ValidationError } from '@/types/index'

const checkboxConfig: SectionConfigField = {
  handle: 'toppings',
  label: 'Toppings',
  type: 'checkbox',
  options: {
    options: [
      { label: 'Cheese', value: 'cheese' },
      { label: 'Pepperoni', value: 'pepperoni' },
      { label: 'Mushrooms', value: 'mushrooms' },
    ],
  },
}

const requiredConfig: SectionConfigField = {
  ...checkboxConfig,
  validation: [{ type: 'required' }],
}

const configWithDescription: SectionConfigField = {
  ...checkboxConfig,
  description: 'Select your toppings',
}

describe('CheckboxField', () => {
  it('renders label', () => {
    render(
      <CheckboxField
        config={checkboxConfig}
        path={[0, 'toppings']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByText('Toppings')).toBeInTheDocument()
  })

  it('shows required indicator when validation includes required', () => {
    render(
      <CheckboxField
        config={requiredConfig}
        path={[0, 'toppings']}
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
      <CheckboxField
        config={configWithDescription}
        path={[0, 'toppings']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByText('Select your toppings')).toBeInTheDocument()
  })

  it('renders a group with all options as checkboxes', () => {
    render(
      <CheckboxField
        config={checkboxConfig}
        path={[0, 'toppings']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByRole('group')).toBeInTheDocument()
    const checkboxes = screen.getAllByRole('checkbox')
    expect(checkboxes).toHaveLength(3)
    expect(screen.getByText('Cheese')).toBeInTheDocument()
    expect(screen.getByText('Pepperoni')).toBeInTheDocument()
    expect(screen.getByText('Mushrooms')).toBeInTheDocument()
  })

  it('reflects selected values from string[] array', () => {
    render(
      <CheckboxField
        config={checkboxConfig}
        path={[0, 'toppings']}
        value={['cheese', 'mushrooms'] as unknown as string}
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByRole('checkbox', { name: 'Cheese' })).toBeChecked()
    expect(screen.getByRole('checkbox', { name: 'Pepperoni' })).not.toBeChecked()
    expect(screen.getByRole('checkbox', { name: 'Mushrooms' })).toBeChecked()
  })

  it('migrates legacy comma-string value to array for display', () => {
    // Backward-compat: if a legacy string reaches the component (before reconciliation),
    // it should still render the checked state correctly.
    render(
      <CheckboxField
        config={checkboxConfig}
        path={[0, 'toppings']}
        value="cheese,mushrooms"
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByRole('checkbox', { name: 'Cheese' })).toBeChecked()
    expect(screen.getByRole('checkbox', { name: 'Pepperoni' })).not.toBeChecked()
    expect(screen.getByRole('checkbox', { name: 'Mushrooms' })).toBeChecked()
  })

  it('calls onChange with string[] when checking an option', () => {
    const onChange = vi.fn()
    render(
      <CheckboxField
        config={checkboxConfig}
        path={[0, 'toppings']}
        value={['cheese'] as unknown as string}
        errors={[]}
        onChange={onChange}
        onBlur={() => {}}
      />
    )

    fireEvent.click(screen.getByRole('checkbox', { name: 'Pepperoni' }))
    expect(onChange).toHaveBeenCalledWith(['cheese', 'pepperoni'])
  })

  it('calls onChange with string[] with value removed when unchecking an option', () => {
    const onChange = vi.fn()
    render(
      <CheckboxField
        config={checkboxConfig}
        path={[0, 'toppings']}
        value={['cheese', 'pepperoni'] as unknown as string}
        errors={[]}
        onChange={onChange}
        onBlur={() => {}}
      />
    )

    fireEvent.click(screen.getByRole('checkbox', { name: 'Cheese' }))
    expect(onChange).toHaveBeenCalledWith(['pepperoni'])
  })

  it('calls onChange with empty array when all options are unchecked', () => {
    const onChange = vi.fn()
    render(
      <CheckboxField
        config={checkboxConfig}
        path={[0, 'toppings']}
        value={['cheese'] as unknown as string}
        errors={[]}
        onChange={onChange}
        onBlur={() => {}}
      />
    )

    fireEvent.click(screen.getByRole('checkbox', { name: 'Cheese' }))
    expect(onChange).toHaveBeenCalledWith([])
  })

  it('hides errors before interaction', () => {
    const errors: ValidationError[] = [
      { fieldPath: [0, 'toppings'], message: 'Select at least one', rule: 'required' },
    ]
    render(
      <CheckboxField
        config={requiredConfig}
        path={[0, 'toppings']}
        value=""
        errors={errors}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.queryByText('Select at least one')).not.toBeInTheDocument()
  })

  it('shows errors after blur', () => {
    const errors: ValidationError[] = [
      { fieldPath: [0, 'toppings'], message: 'Select at least one', rule: 'required' },
    ]
    render(
      <CheckboxField
        config={requiredConfig}
        path={[0, 'toppings']}
        value=""
        errors={errors}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    fireEvent.blur(screen.getByRole('group'))
    expect(screen.getByText('Select at least one')).toBeInTheDocument()
  })

  it('applies vertical spacing to the group container', () => {
    render(
      <CheckboxField
        config={checkboxConfig}
        path={[0, 'toppings']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByRole('group')).toHaveClass('space-y-2')
  })

  it('renders empty when no options provided', () => {
    const emptyConfig: SectionConfigField = {
      handle: 'empty_checkbox',
      label: 'Empty Checkbox',
      type: 'checkbox',
      options: {
        options: [],
      },
    }

    render(
      <CheckboxField
        config={emptyConfig}
        path={[0, 'empty_checkbox']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByText('Empty Checkbox')).toBeInTheDocument()
    expect(screen.getByRole('group')).toBeInTheDocument()
    expect(screen.queryAllByRole('checkbox')).toHaveLength(0)
  })
})

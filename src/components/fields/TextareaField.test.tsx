import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { TextareaField } from './TextareaField'
import type { SectionConfigField, ValidationError } from '@/types/index'

const baseConfig: SectionConfigField = {
  handle: 'description',
  label: 'Description',
  type: 'textarea',
}

const requiredConfig: SectionConfigField = {
  ...baseConfig,
  validation: [{ type: 'required' }],
}

const configWithDescription: SectionConfigField = {
  ...baseConfig,
  description: 'Enter a detailed description',
}

const configWithMaxLength: SectionConfigField = {
  handle: 'description',
  label: 'Description',
  type: 'textarea',
  options: { maxLength: 200 },
}

describe('TextareaField', () => {
  it('renders textarea with label', () => {
    render(
      <TextareaField
        config={baseConfig}
        path={[0, 'description']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByLabelText('Description')).toBeInTheDocument()
    expect(screen.getByRole('textbox')).toBeInTheDocument()
  })

  it('renders a textarea element (not an input)', () => {
    render(
      <TextareaField
        config={baseConfig}
        path={[0, 'description']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    const element = screen.getByRole('textbox')
    expect(element.tagName).toBe('TEXTAREA')
  })

  it('displays current value', () => {
    render(
      <TextareaField
        config={baseConfig}
        path={[0, 'description']}
        value="Some content here"
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByRole('textbox')).toHaveValue('Some content here')
  })

  it('calls onChange when textarea value changes', () => {
    const onChange = vi.fn()
    render(
      <TextareaField
        config={baseConfig}
        path={[0, 'description']}
        value=""
        errors={[]}
        onChange={onChange}
        onBlur={() => {}}
      />
    )

    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'New content' } })
    expect(onChange).toHaveBeenCalledWith('New content')
  })

  it('calls onBlur when textarea loses focus', () => {
    const onBlur = vi.fn()
    render(
      <TextareaField
        config={baseConfig}
        path={[0, 'description']}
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
      <TextareaField
        config={requiredConfig}
        path={[0, 'description']}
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
      <TextareaField
        config={configWithDescription}
        path={[0, 'description']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByText('Enter a detailed description')).toBeInTheDocument()
  })

  it('does not display validation errors before field is dirty', () => {
    const errors: ValidationError[] = [
      { fieldPath: [0, 'description'], message: 'This field is required', rule: 'required' },
    ]
    render(
      <TextareaField
        config={requiredConfig}
        path={[0, 'description']}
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
      { fieldPath: [0, 'description'], message: 'This field is required', rule: 'required' },
    ]
    render(
      <TextareaField
        config={requiredConfig}
        path={[0, 'description']}
        value=""
        errors={errors}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    fireEvent.blur(screen.getByRole('textbox'))
    expect(screen.getByText('This field is required')).toBeInTheDocument()
  })

  it('sets aria-invalid after field is blurred with errors', () => {
    const errors: ValidationError[] = [
      { fieldPath: [0, 'description'], message: 'Error', rule: 'required' },
    ]
    render(
      <TextareaField
        config={requiredConfig}
        path={[0, 'description']}
        value=""
        errors={errors}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    fireEvent.blur(screen.getByRole('textbox'))
    expect(screen.getByRole('textbox')).toHaveAttribute('aria-invalid', 'true')
  })

  it('handles null/undefined value gracefully', () => {
    render(
      <TextareaField
        config={baseConfig}
        path={[0, 'description']}
        value={undefined as unknown as string}
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByRole('textbox')).toHaveValue('')
  })

  it('shows character count when maxLength is configured', () => {
    render(
      <TextareaField
        config={configWithMaxLength}
        path={[0, 'description']}
        value="Hello"
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByText('5/200')).toBeInTheDocument()
  })

  it('does not show character count when maxLength is not configured', () => {
    render(
      <TextareaField
        config={baseConfig}
        path={[0, 'description']}
        value="Hello"
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.queryByText(/\/\d+/)).not.toBeInTheDocument()
  })

  it('shows 0 character count for empty value with maxLength', () => {
    render(
      <TextareaField
        config={configWithMaxLength}
        path={[0, 'description']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByText('0/200')).toBeInTheDocument()
  })

  it('uses muted color when under character limit', () => {
    render(
      <TextareaField
        config={configWithMaxLength}
        path={[0, 'description']}
        value="Hello"
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    const counter = screen.getByText('5/200')
    expect(counter).toHaveClass('text-muted-foreground')
    expect(counter).not.toHaveClass('bg-orange-100')
    expect(counter).not.toHaveClass('bg-destructive/10')
  })

  it('uses orange color when over limit by 10% or less', () => {
    const configMax100: SectionConfigField = {
      handle: 'description',
      label: 'Description',
      type: 'textarea',
      options: { maxLength: 100 },
    }
    render(
      <TextareaField
        config={configMax100}
        path={[0, 'description']}
        value={'a'.repeat(105)}
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    const counter = screen.getByText('105/100')
    expect(counter).toHaveClass('text-orange-600')
    expect(counter).toHaveClass('bg-orange-100')
  })

  it('uses destructive color when over limit by more than 10%', () => {
    const configMax100: SectionConfigField = {
      handle: 'description',
      label: 'Description',
      type: 'textarea',
      options: { maxLength: 100 },
    }
    render(
      <TextareaField
        config={configMax100}
        path={[0, 'description']}
        value={'a'.repeat(115)}
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    const counter = screen.getByText('115/100')
    expect(counter).toHaveClass('text-destructive')
    expect(counter).toHaveClass('bg-destructive/10')
  })
})

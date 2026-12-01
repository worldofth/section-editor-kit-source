import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { UrlField } from './UrlField'
import type { SectionConfigField, ValidationError } from '@/types/index'

const baseConfig: SectionConfigField = {
  handle: 'website',
  label: 'Website URL',
  type: 'url',
}

const requiredConfig: SectionConfigField = {
  ...baseConfig,
  validation: [{ type: 'required' }],
}

const configWithDescription: SectionConfigField = {
  ...baseConfig,
  description: 'Enter a valid website URL',
}

describe('UrlField', () => {
  it('renders input with label', () => {
    render(
      <UrlField
        config={baseConfig}
        path={[0, 'website']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByLabelText('Website URL')).toBeInTheDocument()
    expect(screen.getByRole('textbox')).toBeInTheDocument()
  })

  it('renders with type="url"', () => {
    render(
      <UrlField
        config={baseConfig}
        path={[0, 'website']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByRole('textbox')).toHaveAttribute('type', 'url')
  })

  it('displays current value', () => {
    render(
      <UrlField
        config={baseConfig}
        path={[0, 'website']}
        value="https://example.com"
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByRole('textbox')).toHaveValue('https://example.com')
  })

  it('calls onChange when input value changes', () => {
    const onChange = vi.fn()
    render(
      <UrlField
        config={baseConfig}
        path={[0, 'website']}
        value=""
        errors={[]}
        onChange={onChange}
        onBlur={() => {}}
      />
    )

    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'https://new.com' } })
    expect(onChange).toHaveBeenCalledWith('https://new.com')
  })

  it('calls onBlur when input loses focus', () => {
    const onBlur = vi.fn()
    render(
      <UrlField
        config={baseConfig}
        path={[0, 'website']}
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
      <UrlField
        config={requiredConfig}
        path={[0, 'website']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByText('*')).toBeInTheDocument()
  })

  it('renders link icon adornment by default', () => {
    const { container } = render(
      <UrlField
        config={baseConfig}
        path={[0, 'website']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(container.querySelector('svg')).toBeInTheDocument()
  })

  it('displays description when provided', () => {
    render(
      <UrlField
        config={configWithDescription}
        path={[0, 'website']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByText('Enter a valid website URL')).toBeInTheDocument()
  })

  it('does not display validation errors before field is dirty', () => {
    const errors: ValidationError[] = [
      { fieldPath: [0, 'website'], message: 'This field is required', rule: 'required' },
    ]
    render(
      <UrlField
        config={requiredConfig}
        path={[0, 'website']}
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
      { fieldPath: [0, 'website'], message: 'This field is required', rule: 'required' },
    ]
    render(
      <UrlField
        config={requiredConfig}
        path={[0, 'website']}
        value=""
        errors={errors}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    fireEvent.blur(screen.getByRole('textbox'))
    expect(screen.getByText('This field is required')).toBeInTheDocument()
  })
})

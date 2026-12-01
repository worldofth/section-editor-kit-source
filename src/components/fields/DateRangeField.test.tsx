import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import type { SectionConfigField, ValidationError } from '@/types/index'

vi.mock('@/components/ui/popover', () => ({
  Popover: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  PopoverTrigger: ({ children, asChild }: { children: React.ReactNode; asChild?: boolean }) => {
    if (asChild) return children
    return <div>{children}</div>
  },
  PopoverContent: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}))

vi.mock('@/components/ui/calendar', () => ({
  Calendar: ({ selected, onSelect, numberOfMonths }: {
    selected?: { from?: Date; to?: Date }
    onSelect?: (range: { from?: Date; to?: Date } | undefined) => void
    numberOfMonths?: number
  }) => (
    <div
      data-testid="calendar-picker"
      data-number-of-months={numberOfMonths}
      data-selected-from={selected?.from?.toISOString()}
      data-selected-to={selected?.to?.toISOString()}
    >
      <button
        data-testid="select-range-btn"
        onClick={() => onSelect?.({ from: new Date('2026-06-10'), to: new Date('2026-06-20') })}
      >
        Select June 10-20
      </button>
      <button
        data-testid="select-partial-btn"
        onClick={() => onSelect?.({ from: new Date('2026-06-10'), to: undefined })}
      >
        Select partial
      </button>
    </div>
  ),
}))

vi.mock('date-fns', () => ({
  format: (date: Date, formatStr: string) => `formatted:${formatStr}:${date.toISOString().split('T')[0]}`,
}))

import { DateRangeField } from './DateRangeField'

const baseConfig: SectionConfigField = {
  handle: 'date_range',
  label: 'Date Range',
  type: 'date-range',
}

describe('DateRangeField', () => {
  it('renders placeholder text when no value is set', () => {
    render(
      <DateRangeField
        config={baseConfig}
        path={[0, 'date_range']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByText('Date Range')).toBeInTheDocument()
    expect(screen.getByText('Pick a date range')).toBeInTheDocument()
  })

  it('displays formatted date range when value is provided', () => {
    render(
      <DateRangeField
        config={baseConfig}
        path={[0, 'date_range']}
        value="2026-01-10,2026-01-20"
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByText(/formatted:PPP:2026-01-10/)).toBeInTheDocument()
    expect(screen.getByText(/formatted:PPP:2026-01-20/)).toBeInTheDocument()
  })

  it('renders two-month calendar inside the popover', () => {
    render(
      <DateRangeField
        config={baseConfig}
        path={[0, 'date_range']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    const calendar = screen.getByTestId('calendar-picker')
    expect(calendar).toBeInTheDocument()
    expect(calendar).toHaveAttribute('data-number-of-months', '2')
  })

  it('selecting a complete range calls onChange with comma-separated ISO dates', () => {
    const onChange = vi.fn()
    render(
      <DateRangeField
        config={baseConfig}
        path={[0, 'date_range']}
        value=""
        errors={[]}
        onChange={onChange}
        onBlur={() => {}}
      />
    )

    fireEvent.click(screen.getByTestId('select-range-btn'))
    expect(onChange).toHaveBeenCalledWith('2026-06-10,2026-06-20')
  })

  it('partial selection (only from date) does NOT call onChange', () => {
    const onChange = vi.fn()
    render(
      <DateRangeField
        config={baseConfig}
        path={[0, 'date_range']}
        value=""
        errors={[]}
        onChange={onChange}
        onBlur={() => {}}
      />
    )

    fireEvent.click(screen.getByTestId('select-partial-btn'))
    expect(onChange).not.toHaveBeenCalled()
  })

  it('renders required indicator when required=true', () => {
    const requiredConfig: SectionConfigField = {
      ...baseConfig,
      validation: [{ type: 'required' }],
    }

    render(
      <DateRangeField
        config={requiredConfig}
        path={[0, 'date_range']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByText('*')).toBeInTheDocument()
  })

  it('renders description text when provided', () => {
    const descConfig: SectionConfigField = {
      ...baseConfig,
      description: 'Select a date range for the event',
    }

    render(
      <DateRangeField
        config={descConfig}
        path={[0, 'date_range']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByText('Select a date range for the event')).toBeInTheDocument()
  })

  it('hides errors before interaction (dirty-state gating)', () => {
    const errors: ValidationError[] = [
      { fieldPath: [0, 'date_range'], message: 'Date range is required', rule: 'required' },
    ]

    render(
      <DateRangeField
        config={{ ...baseConfig, validation: [{ type: 'required' }] }}
        path={[0, 'date_range']}
        value=""
        errors={errors}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.queryByText('Date range is required')).not.toBeInTheDocument()
  })

  it('shows errors after interaction', () => {
    const errors: ValidationError[] = [
      { fieldPath: [0, 'date_range'], message: 'Date range is required', rule: 'required' },
    ]

    render(
      <DateRangeField
        config={{ ...baseConfig, validation: [{ type: 'required' }] }}
        path={[0, 'date_range']}
        value=""
        errors={errors}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    // Clicking the range button triggers handleSelect which sets dirty
    fireEvent.click(screen.getByTestId('select-range-btn'))

    expect(screen.getByText('Date range is required')).toBeInTheDocument()
  })

  it('sets aria-invalid when dirty with errors', () => {
    const errors: ValidationError[] = [
      { fieldPath: [0, 'date_range'], message: 'Required', rule: 'required' },
    ]

    render(
      <DateRangeField
        config={{ ...baseConfig, validation: [{ type: 'required' }] }}
        path={[0, 'date_range']}
        value=""
        errors={errors}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    const trigger = screen.getByRole('button', { name: /pick a date range/i })

    // Before interaction, aria-invalid is false
    expect(trigger).toHaveAttribute('aria-invalid', 'false')

    // Click to select a range (marks dirty)
    fireEvent.click(screen.getByTestId('select-range-btn'))

    // After interaction, aria-invalid is true
    expect(trigger).toHaveAttribute('aria-invalid', 'true')
  })

  it('passes selected range to calendar when value is set', () => {
    render(
      <DateRangeField
        config={baseConfig}
        path={[0, 'date_range']}
        value="2026-03-01,2026-03-15"
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    const calendar = screen.getByTestId('calendar-picker')
    expect(calendar).toHaveAttribute('data-selected-from', new Date('2026-03-01').toISOString())
    expect(calendar).toHaveAttribute('data-selected-to', new Date('2026-03-15').toISOString())
  })
})

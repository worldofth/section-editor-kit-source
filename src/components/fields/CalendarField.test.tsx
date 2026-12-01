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
  Calendar: ({ selected, onSelect }: { selected?: Date; onSelect?: (date: Date | undefined) => void }) => (
    <div data-testid="calendar-picker" data-selected={selected?.toISOString()}>
      <button data-testid="select-date-btn" onClick={() => onSelect?.(new Date('2026-06-15'))}>
        Select June 15
      </button>
    </div>
  ),
}))

vi.mock('date-fns', () => ({
  format: (date: Date, formatStr: string) => `formatted:${formatStr}:${date.toISOString().split('T')[0]}`,
}))

import { CalendarField } from './CalendarField'

const baseConfig: SectionConfigField = {
  handle: 'event_date',
  label: 'Event Date',
  type: 'calendar',
}

describe('CalendarField', () => {
  it('renders label and trigger button with placeholder when empty', () => {
    render(
      <CalendarField
        config={baseConfig}
        path={[0, 'event_date']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByText('Event Date')).toBeInTheDocument()
    expect(screen.getByText('Pick a date')).toBeInTheDocument()
  })

  it('displays formatted date when value is set', () => {
    render(
      <CalendarField
        config={baseConfig}
        path={[0, 'event_date']}
        value="2026-01-15"
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByText('formatted:PPP:2026-01-15')).toBeInTheDocument()
  })

  it('selecting a date calls onChange with ISO date string', () => {
    const onChange = vi.fn()
    render(
      <CalendarField
        config={baseConfig}
        path={[0, 'event_date']}
        value=""
        errors={[]}
        onChange={onChange}
        onBlur={() => {}}
      />
    )

    fireEvent.click(screen.getByTestId('select-date-btn'))
    expect(onChange).toHaveBeenCalledWith('2026-06-15')
  })

  it('shows placeholder when value is empty string', () => {
    render(
      <CalendarField
        config={baseConfig}
        path={[0, 'event_date']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByText('Pick a date')).toBeInTheDocument()
  })

  it('displays required indicator asterisk', () => {
    const requiredConfig: SectionConfigField = {
      ...baseConfig,
      validation: [{ type: 'required' }],
    }

    render(
      <CalendarField
        config={requiredConfig}
        path={[0, 'event_date']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByText('*')).toBeInTheDocument()
  })

  it('renders description text', () => {
    const descConfig: SectionConfigField = {
      ...baseConfig,
      description: 'Select an event date',
    }

    render(
      <CalendarField
        config={descConfig}
        path={[0, 'event_date']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByText('Select an event date')).toBeInTheDocument()
  })

  it('hides errors before interaction (dirty-state gating)', () => {
    const errors: ValidationError[] = [
      { fieldPath: [0, 'event_date'], message: 'Date is required', rule: 'required' },
    ]

    render(
      <CalendarField
        config={{ ...baseConfig, validation: [{ type: 'required' }] }}
        path={[0, 'event_date']}
        value=""
        errors={errors}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.queryByText('Date is required')).not.toBeInTheDocument()
  })

  it('shows errors after interaction', () => {
    const onChange = vi.fn()
    const errors: ValidationError[] = [
      { fieldPath: [0, 'event_date'], message: 'Date is required', rule: 'required' },
    ]

    render(
      <CalendarField
        config={{ ...baseConfig, validation: [{ type: 'required' }] }}
        path={[0, 'event_date']}
        value=""
        errors={errors}
        onChange={onChange}
        onBlur={() => {}}
      />
    )

    // Click the mock select button to trigger handleSelect which sets dirty
    fireEvent.click(screen.getByTestId('select-date-btn'))

    expect(screen.getByText('Date is required')).toBeInTheDocument()
  })

  it('sets aria-invalid when dirty with errors', () => {
    const onChange = vi.fn()
    const errors: ValidationError[] = [
      { fieldPath: [0, 'event_date'], message: 'Required', rule: 'required' },
    ]

    render(
      <CalendarField
        config={{ ...baseConfig, validation: [{ type: 'required' }] }}
        path={[0, 'event_date']}
        value=""
        errors={errors}
        onChange={onChange}
        onBlur={() => {}}
      />
    )

    const trigger = screen.getByRole('button', { name: /pick a date/i })

    // Before interaction, aria-invalid is false
    expect(trigger).toHaveAttribute('aria-invalid', 'false')

    // Click to select a date (marks dirty)
    fireEvent.click(screen.getByTestId('select-date-btn'))

    // After interaction, aria-invalid is true
    expect(trigger).toHaveAttribute('aria-invalid', 'true')
  })

  it('uses custom format option', () => {
    const customFormatConfig: SectionConfigField = {
      ...baseConfig,
      options: { format: 'MM/dd/yyyy' },
    }

    render(
      <CalendarField
        config={customFormatConfig}
        path={[0, 'event_date']}
        value="2026-01-15"
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByText('formatted:MM/dd/yyyy:2026-01-15')).toBeInTheDocument()
  })
})

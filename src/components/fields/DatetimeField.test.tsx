import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import type { SectionConfigField, ValidationError } from '@/types/index'

vi.mock('@/components/ui/popover', () => ({
  Popover: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  PopoverTrigger: ({ children, asChild }: { children: React.ReactNode; asChild?: boolean }) => {
    if (asChild) return children
    return <div>{children}</div>
  },
  PopoverContent: ({ children, className }: { children: React.ReactNode; className?: string }) => (
    <div data-testid="popover-content" data-classname={className}>{children}</div>
  ),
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

vi.mock('@/components/ui/time-picker', () => ({
  TimePicker: ({ value, onChange, use12Hour }: {
    value?: { hours: number; minutes: number }
    onChange?: (time: { hours: number; minutes: number }) => void
    use12Hour?: boolean
  }) => (
    <div
      data-testid="time-picker"
      data-hours={value?.hours}
      data-minutes={value?.minutes}
      data-use12hour={use12Hour}
    >
      <button
        data-testid="change-time-btn"
        onClick={() => onChange?.({ hours: 14, minutes: 30 })}
      >
        Set 2:30 PM
      </button>
    </div>
  ),
}))

import { DatetimeField } from './DatetimeField'

const baseConfig: SectionConfigField = {
  handle: 'event_datetime',
  label: 'Event Date & Time',
  type: 'datetime',
}

describe('DatetimeField', () => {
  it('renders label and trigger button with placeholder when empty', () => {
    render(
      <DatetimeField
        config={baseConfig}
        path={[0, 'event_datetime']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByText('Event Date & Time')).toBeInTheDocument()
    expect(screen.getByText('Pick date & time')).toBeInTheDocument()
  })

  it('displays formatted date and time when value is set', () => {
    render(
      <DatetimeField
        config={baseConfig}
        path={[0, 'event_datetime']}
        value="2026-01-15T10:30:00"
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByText(/formatted:PPP:2026-01-15/)).toBeInTheDocument()
    expect(screen.getByText(/10:30/)).toBeInTheDocument()
  })

  it('selecting a date preserves existing time', () => {
    const onChange = vi.fn()
    render(
      <DatetimeField
        config={baseConfig}
        path={[0, 'event_datetime']}
        value="2026-01-15T10:30:00"
        errors={[]}
        onChange={onChange}
        onBlur={() => {}}
      />
    )

    fireEvent.click(screen.getByTestId('select-date-btn'))
    expect(onChange).toHaveBeenCalledTimes(1)
    const result = onChange.mock.calls[0][0] as string
    expect(result).toContain('T10:30:00')
  })

  it('changing time preserves existing date', () => {
    const onChange = vi.fn()
    render(
      <DatetimeField
        config={baseConfig}
        path={[0, 'event_datetime']}
        value="2026-01-15T10:30:00"
        errors={[]}
        onChange={onChange}
        onBlur={() => {}}
      />
    )

    fireEvent.click(screen.getByTestId('change-time-btn'))
    expect(onChange).toHaveBeenCalledTimes(1)
    const result = onChange.mock.calls[0][0] as string
    expect(result).toContain('2026-01-15')
    expect(result).toContain('T14:30:00')
  })

  it('handles empty/undefined value without crashing', () => {
    render(
      <DatetimeField
        config={baseConfig}
        path={[0, 'event_datetime']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByText('Pick date & time')).toBeInTheDocument()
  })

  it('shows required indicator', () => {
    const requiredConfig: SectionConfigField = {
      ...baseConfig,
      validation: [{ type: 'required' }],
    }

    render(
      <DatetimeField
        config={requiredConfig}
        path={[0, 'event_datetime']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByText('*')).toBeInTheDocument()
  })

  it('shows description text', () => {
    const descConfig: SectionConfigField = {
      ...baseConfig,
      description: 'Select event date and time',
    }

    render(
      <DatetimeField
        config={descConfig}
        path={[0, 'event_datetime']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByText('Select event date and time')).toBeInTheDocument()
  })

  it('hides errors before interaction and shows after (dirty-state gating)', () => {
    const errors: ValidationError[] = [
      { fieldPath: [0, 'event_datetime'], message: 'Date & time is required', rule: 'required' },
    ]

    render(
      <DatetimeField
        config={{ ...baseConfig, validation: [{ type: 'required' }] }}
        path={[0, 'event_datetime']}
        value=""
        errors={errors}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.queryByText('Date & time is required')).not.toBeInTheDocument()

    fireEvent.click(screen.getByTestId('select-date-btn'))

    expect(screen.getByText('Date & time is required')).toBeInTheDocument()
  })

  it('renders both calendar and time picker in popover', () => {
    render(
      <DatetimeField
        config={baseConfig}
        path={[0, 'event_datetime']}
        value="2026-01-15T10:30:00"
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByTestId('calendar-picker')).toBeInTheDocument()
    expect(screen.getByTestId('time-picker')).toBeInTheDocument()
  })

  it('popover uses default width instead of w-auto so time section fills width', () => {
    render(
      <DatetimeField
        config={baseConfig}
        path={[0, 'event_datetime']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    const popover = screen.getByTestId('popover-content')
    const classes = popover.getAttribute('data-classname') ?? ''
    expect(classes).not.toContain('w-auto')
  })
})

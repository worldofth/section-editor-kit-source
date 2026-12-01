import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import type { SectionConfigField, ValidationError } from '@/types/index'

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

import { TimeField } from './TimeField'

const baseConfig: SectionConfigField = {
  handle: 'start_time',
  label: 'Start Time',
  type: 'time',
}

describe('TimeField', () => {
  it('renders label and time picker', () => {
    render(
      <TimeField
        config={baseConfig}
        path={[0, 'start_time']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByText('Start Time')).toBeInTheDocument()
    expect(screen.getByTestId('time-picker')).toBeInTheDocument()
  })

  it('parses time value into hours/minutes', () => {
    render(
      <TimeField
        config={baseConfig}
        path={[0, 'start_time']}
        value="14:30"
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByTestId('time-picker')).toHaveAttribute('data-hours', '14')
    expect(screen.getByTestId('time-picker')).toHaveAttribute('data-minutes', '30')
  })

  it('calls onChange with ISO time string on time change', () => {
    const onChange = vi.fn()
    render(
      <TimeField
        config={baseConfig}
        path={[0, 'start_time']}
        value=""
        errors={[]}
        onChange={onChange}
        onBlur={() => {}}
      />
    )

    fireEvent.click(screen.getByTestId('change-time-btn'))
    expect(onChange).toHaveBeenCalledWith('14:30')
  })

  it('shows placeholder values when empty', () => {
    render(
      <TimeField
        config={baseConfig}
        path={[0, 'start_time']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByTestId('time-picker')).toHaveAttribute('data-hours', '0')
    expect(screen.getByTestId('time-picker')).toHaveAttribute('data-minutes', '0')
  })

  it('displays required indicator asterisk', () => {
    const requiredConfig: SectionConfigField = {
      ...baseConfig,
      validation: [{ type: 'required' }],
    }

    render(
      <TimeField
        config={requiredConfig}
        path={[0, 'start_time']}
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
      description: 'Select a start time',
    }

    render(
      <TimeField
        config={descConfig}
        path={[0, 'start_time']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByText('Select a start time')).toBeInTheDocument()
  })

  it('hides errors before interaction and shows after (dirty-state gating)', () => {
    const errors: ValidationError[] = [
      { fieldPath: [0, 'start_time'], message: 'Time is required', rule: 'required' },
    ]

    render(
      <TimeField
        config={{ ...baseConfig, validation: [{ type: 'required' }] }}
        path={[0, 'start_time']}
        value=""
        errors={errors}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.queryByText('Time is required')).not.toBeInTheDocument()

    fireEvent.click(screen.getByTestId('change-time-btn'))

    expect(screen.getByText('Time is required')).toBeInTheDocument()
  })

  it('uses 12h format by default', () => {
    render(
      <TimeField
        config={baseConfig}
        path={[0, 'start_time']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByTestId('time-picker')).toHaveAttribute('data-use12hour', 'true')
  })

  it('uses 24h format when configured', () => {
    const config24h: SectionConfigField = {
      ...baseConfig,
      options: { format: '24h' },
    }

    render(
      <TimeField
        config={config24h}
        path={[0, 'start_time']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByTestId('time-picker')).toHaveAttribute('data-use12hour', 'false')
  })
})

import * as React from "react"

import { cn } from "@/lib/utils"

interface TimePickerProps {
  /** Current time value */
  value?: { hours: number; minutes: number }
  /** Called when time changes */
  onChange?: (time: { hours: number; minutes: number }) => void
  /** Use 12-hour format with AM/PM toggle. Default: true */
  use12Hour?: boolean
  /** Disabled state */
  disabled?: boolean
}

function to12Hour(hours24: number): { display: number; period: "AM" | "PM" } {
  const period: "AM" | "PM" = hours24 >= 12 ? "PM" : "AM"
  let display = hours24 % 12
  if (display === 0) display = 12
  return { display, period }
}

function to24Hour(display12: number, period: "AM" | "PM"): number {
  if (period === "AM") {
    return display12 === 12 ? 0 : display12
  }
  return display12 === 12 ? 12 : display12 + 12
}

function padZero(n: number): string {
  return n.toString().padStart(2, "0")
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

function TimePicker({
  value = { hours: 0, minutes: 0 },
  onChange,
  use12Hour = true,
  disabled = false,
}: TimePickerProps) {
  const { display, period } = to12Hour(value.hours)
  const displayHour = use12Hour ? display : value.hours
  const minHour = use12Hour ? 1 : 0
  const maxHour = use12Hour ? 12 : 23

  const [hourText, setHourText] = React.useState(padZero(displayHour))
  const [minuteText, setMinuteText] = React.useState(padZero(value.minutes))

  React.useEffect(() => {
    setHourText(padZero(displayHour))
  }, [displayHour])

  React.useEffect(() => {
    setMinuteText(padZero(value.minutes))
  }, [value.minutes])

  function commitHour(raw: string) {
    const parsed = parseInt(raw, 10)
    if (isNaN(parsed)) {
      setHourText(padZero(displayHour))
      return
    }
    const clamped = clamp(parsed, minHour, maxHour)
    const newHours = use12Hour ? to24Hour(clamped, period) : clamped
    setHourText(padZero(clamped))
    onChange?.({ hours: newHours, minutes: value.minutes })
  }

  function commitMinute(raw: string) {
    const parsed = parseInt(raw, 10)
    if (isNaN(parsed)) {
      setMinuteText(padZero(value.minutes))
      return
    }
    const clamped = clamp(parsed, 0, 59)
    setMinuteText(padZero(clamped))
    onChange?.({ hours: value.hours, minutes: clamped })
  }

  function togglePeriod(newPeriod: "AM" | "PM") {
    if (newPeriod === period) return
    const currentDisplay = use12Hour ? display : value.hours
    const newHours = to24Hour(currentDisplay, newPeriod)
    onChange?.({ hours: newHours, minutes: value.minutes })
  }

  const inputClasses =
    "flex h-8 w-12 rounded border border-input bg-card px-1 py-1 text-[13px] text-center shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"

  return (
    <div className="flex items-center gap-1">
      <input
        type="text"
        inputMode="numeric"
        maxLength={2}
        value={hourText}
        disabled={disabled}
        className={cn(inputClasses)}
        onChange={(e) => setHourText(e.target.value)}
        onBlur={(e) => commitHour(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") commitHour(hourText)
        }}
      />
      <span className="text-[13px] text-muted-foreground font-medium">:</span>
      <input
        type="text"
        inputMode="numeric"
        maxLength={2}
        value={minuteText}
        disabled={disabled}
        className={cn(inputClasses)}
        onChange={(e) => setMinuteText(e.target.value)}
        onBlur={(e) => commitMinute(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") commitMinute(minuteText)
        }}
      />
      {use12Hour && (
        <div className="flex ml-1">
          <button
            type="button"
            disabled={disabled}
            onClick={() => togglePeriod("AM")}
            className={cn(
              "h-8 px-2 text-xs font-medium rounded-l border border-input transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
              period === "AM"
                ? "bg-primary text-primary-foreground"
                : "bg-card text-muted-foreground hover:bg-accent hover:text-accent-foreground"
            )}
          >
            AM
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={() => togglePeriod("PM")}
            className={cn(
              "h-8 px-2 text-xs font-medium rounded-r border border-l-0 border-input transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
              period === "PM"
                ? "bg-primary text-primary-foreground"
                : "bg-card text-muted-foreground hover:bg-accent hover:text-accent-foreground"
            )}
          >
            PM
          </button>
        </div>
      )}
    </div>
  )
}

export { TimePicker }

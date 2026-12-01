import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi } from 'vitest'
import { PortalContainerProvider } from '@/contexts/PortalContainerContext'
import { PathPickerDropdown } from './PathPickerDropdown'
import type { PathOption } from '@/lib/migrations/pathOptions'

// ---------------------------------------------------------------------------
// Fixtures
// ---------------------------------------------------------------------------

const options: PathOption[] = [
  { value: 'heading', label: 'heading' },
  { value: 'tabs.seo.meta_title', label: 'tabs.seo.meta_title' },
]

// Wrap in PortalContainerProvider with container=undefined so Radix portals
// render to document.body (accessible by RTL queries in JSDOM).
function renderDropdown(props: Partial<React.ComponentProps<typeof PathPickerDropdown>> & {
  value: string
  onChange: (next: string) => void
  options: PathOption[]
}) {
  return render(
    <PortalContainerProvider container={undefined}>
      <PathPickerDropdown placeholder="Select a path…" ariaLabel="Path picker" {...props} />
    </PortalContainerProvider>
  )
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('PathPickerDropdown', () => {
  it('renders the placeholder when value is empty', () => {
    renderDropdown({ value: '', onChange: vi.fn(), options })

    expect(screen.getByText('Select a path…')).toBeInTheDocument()
  })

  it('renders the selected option label when value matches an option', () => {
    renderDropdown({ value: 'heading', onChange: vi.fn(), options })

    expect(screen.getByText('heading')).toBeInTheDocument()
  })

  it('calls onChange when an option is selected', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()

    renderDropdown({ value: '', onChange, options })

    // Click the trigger to open the dropdown.
    const trigger = screen.getByRole('combobox', { name: 'Path picker' })
    await user.click(trigger)

    // Wait for the option and click it.
    const option = await screen.findByRole('option', { name: 'heading' })
    await user.click(option)

    expect(onChange).toHaveBeenCalledWith('heading')
  })

  it('renders without crashing when options array is empty', () => {
    renderDropdown({ value: '', onChange: vi.fn(), options: [] })

    // Should display the "No destinations available" hint via the placeholder.
    expect(screen.getByText('No destinations available')).toBeInTheDocument()
    // The trigger should be disabled.
    expect(screen.getByRole('combobox')).toBeDisabled()
  })

  it('honours the disabled prop — trigger is non-interactive', () => {
    renderDropdown({ value: '', onChange: vi.fn(), options, disabled: true })

    expect(screen.getByRole('combobox', { name: 'Path picker' })).toBeDisabled()
  })
})

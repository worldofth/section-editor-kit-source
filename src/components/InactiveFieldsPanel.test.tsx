import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { InactiveFieldsPanel } from './InactiveFieldsPanel'
import type { Field } from '@/types/index'

// ---------------------------------------------------------------------------
// Module-level mocks — stable references per mock-referential-stability lesson.
// ---------------------------------------------------------------------------

// Mock sonner toast at module level (stable object reference)
vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}))

// Import after mock registration so we get the mocked version
import { toast } from 'sonner'

// Clipboard: @testing-library/user-event's setup() installs its own
// navigator.clipboard polyfill, overwriting any beforeEach-level
// defineProperty. The mock must be (re-)applied AFTER userEvent.setup() in
// each test that exercises the clipboard path.
const mockClipboardWrite = vi.fn()

/** Apply the clipboard mock AFTER userEvent.setup() so user-event's polyfill
 *  does not overwrite it. Call this at the start of every clipboard test. */
function applyClipboardMock() {
  Object.defineProperty(navigator, 'clipboard', {
    value: { writeText: mockClipboardWrite },
    configurable: true,
    writable: true,
  })
}

// ---------------------------------------------------------------------------
// Fixtures
// ---------------------------------------------------------------------------

const singleEntry: Record<string, Field> = {
  legacy_title: 'Old Title Value',
}

const multipleEntries: Record<string, Field> = {
  legacy_title: 'Old Title Value',
  old_subtitle: 'Removed subtitle',
  orphan_data: { nested: true },
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('InactiveFieldsPanel', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders nothing when entries is empty', () => {
    const { container } = render(
      <InactiveFieldsPanel entries={{}} onDelete={vi.fn()} />
    )
    expect(container.firstChild).toBeNull()
  })

  it('renders the panel collapsed (accordion trigger visible) when entries is non-empty', () => {
    render(<InactiveFieldsPanel entries={singleEntry} onDelete={vi.fn()} />)
    expect(screen.getByText('Inactive Fields')).toBeInTheDocument()
    // Content should not be visible (collapsed by default)
    expect(screen.queryByText('legacy_title')).not.toBeInTheDocument()
  })

  it('AccordionItem has explicit border-b class to prevent last:border-b-0 from removing the bottom border', () => {
    // The shared accordion primitive applies `border-b last:border-b-0`. When the
    // InactiveFieldsPanel accordion contains exactly one item (always the case),
    // the :last-child pseudo-class wins and removes the bottom border unless we
    // explicitly add `[&]:border-b` at the call site. Regression guard for MT-1.
    const { container } = render(
      <InactiveFieldsPanel entries={singleEntry} onDelete={vi.fn()} />
    )
    const accordionItem = container.querySelector('[data-slot="accordion-item"]')
    expect(accordionItem).not.toBeNull()
    expect(accordionItem!.className).toMatch(/\[&\]:border-b/)
  })

  it('expands on click and shows entries', async () => {
    const user = userEvent.setup()
    render(<InactiveFieldsPanel entries={singleEntry} onDelete={vi.fn()} />)

    // Click the accordion trigger to expand
    await user.click(screen.getByRole('button', { name: /Inactive Fields/i }))

    expect(screen.getByText('legacy_title')).toBeInTheDocument()
  })

  it('shows all entry keys after expanding', async () => {
    const user = userEvent.setup()
    render(<InactiveFieldsPanel entries={multipleEntries} onDelete={vi.fn()} />)

    await user.click(screen.getByRole('button', { name: /Inactive Fields/i }))

    expect(screen.getByText('legacy_title')).toBeInTheDocument()
    expect(screen.getByText('old_subtitle')).toBeInTheDocument()
    expect(screen.getByText('orphan_data')).toBeInTheDocument()
  })

  it('copy button writes the raw string (no JSON quotes) for a string value', async () => {
    const user = userEvent.setup()
    // userEvent.setup() installs its own navigator.clipboard polyfill;
    // re-apply our mock immediately after so the component sees it.
    mockClipboardWrite.mockResolvedValue(undefined)
    applyClipboardMock()

    render(<InactiveFieldsPanel entries={singleEntry} onDelete={vi.fn()} />)
    // Expand accordion first so content is no longer hidden
    await user.click(screen.getByRole('button', { name: /Inactive Fields/i }))
    await user.click(
      screen.getByRole('button', { name: /Copy inactive field legacy_title to clipboard/i })
    )
    // waitFor polls until the async clipboard handler completes
    await waitFor(() => {
      // Raw string — no JSON.stringify wrapper, no literal quote characters
      expect(mockClipboardWrite).toHaveBeenCalledWith('Old Title Value')
    })
  })

  // -------------------------------------------------------------------------
  // serialiseForClipboard branches — tested via the component clipboard path.
  // serialiseForClipboard is a module-level private helper; we verify each
  // discriminated branch through handleCopy using the applyClipboardMock helper.
  // -------------------------------------------------------------------------

  it('copy button writes "null" for a null field value', async () => {
    const user = userEvent.setup()
    mockClipboardWrite.mockResolvedValue(undefined)
    applyClipboardMock()

    const nullEntry: Record<string, Field> = { compound_field: null }
    render(<InactiveFieldsPanel entries={nullEntry} onDelete={vi.fn()} />)
    await user.click(screen.getByRole('button', { name: /Inactive Fields/i }))
    await user.click(
      screen.getByRole('button', { name: /Copy inactive field compound_field to clipboard/i })
    )
    await waitFor(() => {
      expect(mockClipboardWrite).toHaveBeenCalledWith('null')
    })
  })

  it('copy button writes JSON string for an object value', async () => {
    const user = userEvent.setup()
    mockClipboardWrite.mockResolvedValue(undefined)
    applyClipboardMock()

    const objectEntry: Record<string, Field> = {
      orphan_data: { nested: true } as unknown as Field,
    }
    render(<InactiveFieldsPanel entries={objectEntry} onDelete={vi.fn()} />)
    await user.click(screen.getByRole('button', { name: /Inactive Fields/i }))
    await user.click(
      screen.getByRole('button', { name: /Copy inactive field orphan_data to clipboard/i })
    )
    await waitFor(() => {
      expect(mockClipboardWrite).toHaveBeenCalledWith('{"nested":true}')
    })
  })

  it('copy button writes JSON string for an array value (string[])', async () => {
    const user = userEvent.setup()
    mockClipboardWrite.mockResolvedValue(undefined)
    applyClipboardMock()

    const arrayEntry: Record<string, Field> = {
      multi_value: ['foo', 'bar'],
    }
    render(<InactiveFieldsPanel entries={arrayEntry} onDelete={vi.fn()} />)
    await user.click(screen.getByRole('button', { name: /Inactive Fields/i }))
    await user.click(
      screen.getByRole('button', { name: /Copy inactive field multi_value to clipboard/i })
    )
    await waitFor(() => {
      expect(mockClipboardWrite).toHaveBeenCalledWith('["foo","bar"]')
    })
  })

  it('copy button writes "42" for a number field value', async () => {
    const user = userEvent.setup()
    mockClipboardWrite.mockResolvedValue(undefined)
    applyClipboardMock()

    const numberEntry: Record<string, Field> = {
      count_field: 42 as unknown as Field,
    }
    render(<InactiveFieldsPanel entries={numberEntry} onDelete={vi.fn()} />)
    await user.click(screen.getByRole('button', { name: /Inactive Fields/i }))
    await user.click(
      screen.getByRole('button', { name: /Copy inactive field count_field to clipboard/i })
    )
    await waitFor(() => {
      expect(mockClipboardWrite).toHaveBeenCalledWith('42')
    })
  })

  it('copy button writes "true" for a boolean field value', async () => {
    const user = userEvent.setup()
    mockClipboardWrite.mockResolvedValue(undefined)
    applyClipboardMock()

    const boolEntry: Record<string, Field> = {
      flag_field: true as unknown as Field,
    }
    render(<InactiveFieldsPanel entries={boolEntry} onDelete={vi.fn()} />)
    await user.click(screen.getByRole('button', { name: /Inactive Fields/i }))
    await user.click(
      screen.getByRole('button', { name: /Copy inactive field flag_field to clipboard/i })
    )
    await waitFor(() => {
      expect(mockClipboardWrite).toHaveBeenCalledWith('true')
    })
  })

  it('copy success fires toast.success', async () => {
    const user = userEvent.setup()
    mockClipboardWrite.mockResolvedValue(undefined)
    applyClipboardMock()

    render(<InactiveFieldsPanel entries={singleEntry} onDelete={vi.fn()} />)
    await user.click(screen.getByRole('button', { name: /Inactive Fields/i }))
    await user.click(
      screen.getByRole('button', { name: /Copy inactive field legacy_title to clipboard/i })
    )
    await waitFor(() => {
      expect(toast.success).toHaveBeenCalledWith('Copied to clipboard')
    })
  })

  it('copy failure fires toast.error', async () => {
    const user = userEvent.setup()
    mockClipboardWrite.mockRejectedValue(new Error('Permission denied'))
    applyClipboardMock()

    render(<InactiveFieldsPanel entries={singleEntry} onDelete={vi.fn()} />)
    await user.click(screen.getByRole('button', { name: /Inactive Fields/i }))
    await user.click(
      screen.getByRole('button', { name: /Copy inactive field legacy_title to clipboard/i })
    )
    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith("Couldn't copy to clipboard")
    })
  })

  it('delete button shows confirm (Check/X) state', async () => {
    const user = userEvent.setup()
    render(<InactiveFieldsPanel entries={singleEntry} onDelete={vi.fn()} />)
    await user.click(screen.getByRole('button', { name: /Inactive Fields/i }))

    await user.click(
      screen.getByRole('button', { name: /Remove inactive field legacy_title/i })
    )

    // Confirm and cancel buttons should now appear
    expect(
      screen.getByRole('button', { name: /Confirm remove inactive field legacy_title/i })
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /Cancel remove inactive field legacy_title/i })
    ).toBeInTheDocument()
  })

  it('confirming delete calls onDelete with the correct key', async () => {
    const user = userEvent.setup()
    const onDelete = vi.fn()
    render(<InactiveFieldsPanel entries={singleEntry} onDelete={onDelete} />)
    await user.click(screen.getByRole('button', { name: /Inactive Fields/i }))

    await user.click(
      screen.getByRole('button', { name: /Remove inactive field legacy_title/i })
    )
    await user.click(
      screen.getByRole('button', { name: /Confirm remove inactive field legacy_title/i })
    )

    expect(onDelete).toHaveBeenCalledTimes(1)
    expect(onDelete).toHaveBeenCalledWith('legacy_title')
  })

  it('cancelling delete does NOT call onDelete', async () => {
    const user = userEvent.setup()
    const onDelete = vi.fn()
    render(<InactiveFieldsPanel entries={singleEntry} onDelete={onDelete} />)
    await user.click(screen.getByRole('button', { name: /Inactive Fields/i }))

    await user.click(
      screen.getByRole('button', { name: /Remove inactive field legacy_title/i })
    )
    await user.click(
      screen.getByRole('button', { name: /Cancel remove inactive field legacy_title/i })
    )

    expect(onDelete).not.toHaveBeenCalled()
  })

  describe('arrival stagger (sba-5-3 motion ladder)', () => {
    it('applies increasing per-row stagger delays, capped at index 8, on first expand', async () => {
      const user = userEvent.setup()
      const manyEntries: Record<string, Field> = Object.fromEntries(
        Array.from({ length: 10 }, (_, i) => [`field_${i}`, `value ${i}`])
      )

      const { container } = render(
        <InactiveFieldsPanel entries={manyEntries} onDelete={vi.fn()} />
      )
      await user.click(screen.getByRole('button', { name: /Inactive Fields/i }))

      const rows = container.querySelectorAll('[data-slot="inactive-field-row"]')
      expect(rows).toHaveLength(10)

      rows.forEach((row, index) => {
        const expectedIndex = Math.min(index, 8)
        expect(row.className).toContain('animate-in')
        expect(row.className).toContain('fill-mode-backwards')
        expect((row as HTMLElement).style.animationDelay).toBe(
          `calc(var(--sek-motion-stagger-xs) * ${expectedIndex})`
        )
      })

      // 9th (index 8) and 10th (index 9) rows share the capped max delay.
      expect((rows[8] as HTMLElement).style.animationDelay).toBe(
        (rows[9] as HTMLElement).style.animationDelay
      )
    })

    it('does not re-stagger existing rows or stagger a row added after mount', async () => {
      const user = userEvent.setup()
      const onDelete = vi.fn()

      const { container, rerender } = render(
        <InactiveFieldsPanel entries={singleEntry} onDelete={onDelete} />
      )
      await user.click(screen.getByRole('button', { name: /Inactive Fields/i }))

      let rows = container.querySelectorAll('[data-slot="inactive-field-row"]')
      expect(rows).toHaveLength(1)
      expect((rows[0] as HTMLElement).style.animationDelay).toBe(
        'calc(var(--sek-motion-stagger-xs) * 0)'
      )

      // A new entry appears later (e.g. another field became orphaned) — this
      // re-renders the same InactiveFieldsPanel instance with a changed
      // `entries` prop, mirroring a real reconciliation update.
      rerender(
        <InactiveFieldsPanel
          entries={{ ...singleEntry, newly_orphaned: 'fresh value' }}
          onDelete={onDelete}
        />
      )

      rows = container.querySelectorAll('[data-slot="inactive-field-row"]')
      expect(rows).toHaveLength(2)

      // legacy_title keeps its original mount-time stagger delay.
      expect((rows[0] as HTMLElement).style.animationDelay).toBe(
        'calc(var(--sek-motion-stagger-xs) * 0)'
      )
      // newly_orphaned did not exist at mount — no stagger classes/delay at all.
      expect(rows[1].className).not.toContain('animate-in')
      expect((rows[1] as HTMLElement).style.animationDelay).toBe('')
    })
  })
})

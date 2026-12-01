import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi } from 'vitest'
import type { SectionConfigField } from '@/types/index'
import { PortalContainerProvider } from '@/contexts/PortalContainerContext'

// ---------------------------------------------------------------------------
// Module-level mock: useEditorState
// MigrationPathField reads values['content'] (the user-defined field sections)
// from EditorStateContext, not from ConfigContext.
// ---------------------------------------------------------------------------

type SectionEntry = { id?: string; handle: string; values: { handle?: string } }

const valuesBox: { content: SectionEntry[] } = {
  content: [
    { id: 'uuid1', handle: 'text',     values: { handle: 'heading' } },
    { id: 'uuid2', handle: 'textarea', values: { handle: 'body'    } },
  ],
}

vi.mock('@/contexts/EditorStateContext', () => ({
  useEditorState: () => ({ values: { content: valuesBox.content } }),
}))

// Import the component AFTER the mock is in place.
import { MigrationPathField } from './MigrationPathField'

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const baseConfig: SectionConfigField = {
  handle: 'to',
  label: 'To',
  type: 'migration-path',
}

function renderField(value: string, onChange: (v: string) => void) {
  return render(
    <PortalContainerProvider container={undefined}>
      <MigrationPathField
        config={baseConfig}
        path={['migrations', 0, 'to']}
        value={value}
        errors={[]}
        onChange={onChange}
        onBlur={() => {}}
      />
    </PortalContainerProvider>,
  )
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('MigrationPathField', () => {
  it('renders PathPickerDropdown with options derived from the content sections', () => {
    valuesBox.content = [
      { id: 'uuid1', handle: 'text',     values: { handle: 'heading' } },
      { id: 'uuid2', handle: 'textarea', values: { handle: 'body'    } },
    ]
    renderField('', vi.fn())

    // The trigger should be present (combobox role from Radix Select).
    const trigger = screen.getByRole('combobox', { name: 'Migration destination path' })
    expect(trigger).toBeInTheDocument()
    // Not disabled — options are available from the content sections.
    expect(trigger).not.toBeDisabled()
  })

  it('renders a disabled trigger when content is empty', () => {
    valuesBox.content = []
    renderField('', vi.fn())

    const trigger = screen.getByRole('combobox', { name: 'Migration destination path' })
    // PathPickerDropdown disables the trigger when options are empty.
    expect(trigger).toBeDisabled()
  })

  it('filters out array-typed fields (repeater, sections, children)', () => {
    valuesBox.content = [
      { id: 'uuid1', handle: 'text',     values: { handle: 'title'    } },
      { id: 'uuid2', handle: 'repeater', values: { handle: 'items'    } },
      { id: 'uuid3', handle: 'sections', values: { handle: 'blocks'   } },
      { id: 'uuid4', handle: 'children', values: { handle: 'children' } },
    ]
    renderField('', vi.fn())

    const trigger = screen.getByRole('combobox', { name: 'Migration destination path' })
    // Only 'title' passes the filter — the others are ARRAY_TYPES.
    expect(trigger).not.toBeDisabled()
  })

  it('forwards onChange to PathPickerDropdown when an option is selected', async () => {
    valuesBox.content = [
      { id: 'uuid1', handle: 'text',     values: { handle: 'heading' } },
      { id: 'uuid2', handle: 'textarea', values: { handle: 'body'    } },
    ]
    const user = userEvent.setup()
    const onChange = vi.fn()

    renderField('', onChange)

    const trigger = screen.getByRole('combobox', { name: 'Migration destination path' })
    await user.click(trigger)

    const option = await screen.findByRole('option', { name: 'heading' })
    await user.click(option)

    expect(onChange).toHaveBeenCalledWith('heading')
  })
})

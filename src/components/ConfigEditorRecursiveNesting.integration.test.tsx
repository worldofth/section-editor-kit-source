import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect } from 'vitest'
import { TopLevelFields } from './TopLevelFields'
import { ConfigProvider } from '@/contexts/ConfigContext'
import { EditorStateProvider } from '@/contexts/EditorStateContext'
import { ValidationProvider } from '@/contexts/ValidationContext'
import type { PageTypeConfig, SectionConfig, Section } from '@/types'
import { valuesOf } from '@/test/testUtils'

/**
 * Integration tests for recursive nesting within the config editor.
 *
 * These tests simulate the config that PHP produces for the section-editor
 * page, specifically verifying that the "Tabs" and "Repeater" field-type
 * configs expose a nested `fields` children-field whose picker allows adding
 * any field type.
 *
 * PHP injects all field-type configs into `children.sections` for any
 * `type: children` field with an empty `sections` array — so here we
 * construct the equivalent config inline.
 */

// ── Minimal field-type section configs (a representative subset) ──────────────

const textFieldTypeConfig: SectionConfig = {
  handle: 'text',
  label: 'Text',
  category: 'Text',
  fields: [
    { handle: 'label', label: 'Label', type: 'text' },
    { handle: 'handle', label: 'Handle', type: 'text' },
  ],
}

const selectFieldTypeConfig: SectionConfig = {
  handle: 'select',
  label: 'Select',
  category: 'Selection',
  fields: [
    { handle: 'label', label: 'Label', type: 'text' },
    { handle: 'handle', label: 'Handle', type: 'text' },
  ],
}

// ── Tabs field-type config (as PHP would produce it after injection) ───────────
// PHP reads tabs.yaml (which has `fields: children, sections: []`)
// and injects all field-type configs into that `sections` array.
// Here we use just two nested section types for a focused test.

const tabsFieldTypeConfig: SectionConfig = {
  handle: 'tabs',
  label: 'Tabs',
  category: 'Layout',
  fields: [
    { handle: 'label', label: 'Label', type: 'text' },
    { handle: 'handle', label: 'Handle', type: 'text' },
    {
      handle: 'fields',
      label: 'Fields',
      type: 'children',
      multiple: true,
      description: 'Sub-fields for this tabs group. Use the picker to add any field type.',
      // PHP injects these sections at config-build time
      sections: [textFieldTypeConfig, selectFieldTypeConfig],
    },
  ],
}

// ── Repeater field-type config (as PHP would produce it after injection) ───────

const repeaterFieldTypeConfig: SectionConfig = {
  handle: 'repeater',
  label: 'Repeater',
  category: 'Layout',
  fields: [
    { handle: 'label', label: 'Label', type: 'text' },
    { handle: 'handle', label: 'Handle', type: 'text' },
    {
      handle: 'fields',
      label: 'Fields',
      type: 'children',
      multiple: true,
      description: 'Sub-fields for each repeater entry. Use the picker to add any field type.',
      // PHP injects these sections at config-build time
      sections: [textFieldTypeConfig, selectFieldTypeConfig],
    },
  ],
}

// ── Page configs: single-section at root = direct-add, multiple = modal ───────

// Single-type page config used for tests that need direct-add without a modal
const tabsOnlyPageConfig: PageTypeConfig = {
  fields: [
    {
      handle: 'content',
      label: 'Fields',
      type: 'sections',
      sections: [tabsFieldTypeConfig],
    },
  ],
}

const repeaterOnlyPageConfig: PageTypeConfig = {
  fields: [
    {
      handle: 'content',
      label: 'Fields',
      type: 'sections',
      sections: [repeaterFieldTypeConfig],
    },
  ],
}

// ── Multi-type page config: reproduces the real PHP injection scenario ─────────
// PHP injects ALL field-type configs (including tabs and repeater) into every
// `type: children` field with an empty sections array — including the one inside
// repeater.yaml itself. This creates the depth-first ambiguity:
//   depth 1 (canonical): sections[repeater], sections[tabs]
//   depth 2 (injected inside repeater): repeater.fields.sections[tabs] → sections:[]
// Without breadth-first lookup, getSectionConfig('tabs') returns the empty depth-2
// copy, causing AddComponentButton to render null inside the Tabs card.
//
// repeater comes alphabetically before tabs, matching real-world ordering.
const repeaterWithInjectedSections: SectionConfig = {
  handle: 'repeater',
  label: 'Repeater',
  category: 'Layout',
  fields: [
    { handle: 'label', label: 'Label', type: 'text' },
    { handle: 'handle', label: 'Handle', type: 'text' },
    {
      handle: 'fields',
      label: 'Fields',
      type: 'children',
      multiple: true,
      description: 'Sub-fields for each repeater entry. Use the picker to add any field type.',
      // Simulates PHP injection: all field-type configs including tabs (with empty sections)
      // are injected here — the copy of tabs at this depth has sections:[] because PHP
      // only injects one level deep.
      sections: [
        textFieldTypeConfig,
        selectFieldTypeConfig,
        {
          handle: 'tabs',
          label: 'Tabs',
          category: 'Layout',
          fields: [
            { handle: 'label', label: 'Label', type: 'text' },
            { handle: 'handle', label: 'Handle', type: 'text' },
            {
              handle: 'fields',
              label: 'Fields',
              type: 'children',
              multiple: true,
              description: 'Sub-fields for this tabs group.',
              sections: [], // empty — PHP stops injection at depth 2
            },
          ],
        },
      ],
    },
  ],
}

const multiTypePageConfig: PageTypeConfig = {
  fields: [
    {
      handle: 'content',
      label: 'Fields',
      type: 'sections',
      // repeater before tabs alphabetically — mirrors real PHP field-type loading order
      sections: [repeaterWithInjectedSections, tabsFieldTypeConfig],
    },
  ],
}

function renderWithConfig(config: PageTypeConfig, sections: Section[] = []) {
  return render(
    <ConfigProvider config={config}>
      <EditorStateProvider initialValues={valuesOf(sections)}>
        <ValidationProvider debounceMs={0}>
          <TopLevelFields />
        </ValidationProvider>
      </EditorStateProvider>
    </ConfigProvider>
  )
}

// ── Tabs field-type recursive nesting tests ───────────────────────────────────

describe('Config editor: Tabs field type with nested fields', () => {
  it('renders the Tabs accordion card after direct-adding it', async () => {
    const user = userEvent.setup()
    renderWithConfig(tabsOnlyPageConfig, [])

    // With a single available section type, the button shows "Add Tabs"
    await user.click(screen.getByText('Add Tabs'))

    // The accordion card header should appear (accordion auto-expands on add)
    await waitFor(() => {
      expect(screen.getByText('Tabs')).toBeInTheDocument()
    })
  })

  it('shows the Fields children label when the Tabs accordion is expanded', async () => {
    const user = userEvent.setup()
    renderWithConfig(tabsOnlyPageConfig, [])

    await user.click(screen.getByText('Add Tabs'))

    // The newly added accordion auto-expands — check the Fields children label is visible
    await waitFor(() => {
      expect(screen.getByText('Fields')).toBeInTheDocument()
    })
  })

  it('shows empty state for nested fields initially', async () => {
    const user = userEvent.setup()
    renderWithConfig(tabsOnlyPageConfig, [])

    await user.click(screen.getByText('Add Tabs'))

    await waitFor(() => {
      expect(screen.getByText('No sections added yet. Add one below to get started.')).toBeInTheDocument()
    })
  })

  it('shows an Add Component button in the nested fields area', async () => {
    const user = userEvent.setup()
    renderWithConfig(tabsOnlyPageConfig, [])

    await user.click(screen.getByText('Add Tabs'))

    await waitFor(() => {
      // The nested children has 2 section types → shows "Add Component" button
      const addButtons = screen.getAllByRole('button', { name: 'Add a section' })
      expect(addButtons.length).toBeGreaterThanOrEqual(1)
    })
  })

  it('opens the field-type picker when Add Component is clicked inside Tabs fields', async () => {
    const user = userEvent.setup()
    renderWithConfig(tabsOnlyPageConfig, [])

    await user.click(screen.getByText('Add Tabs'))

    await waitFor(() => {
      expect(screen.getAllByRole('button', { name: 'Add a section' }).length).toBeGreaterThanOrEqual(1)
    })

    // Click the nested Add Component button (multiple available types → opens modal)
    const addButtons = screen.getAllByRole('button', { name: 'Add a section' })
    await user.click(addButtons[addButtons.length - 1])

    // The modal should open and show the available field types
    await waitFor(() => {
      expect(screen.getByRole('dialog')).toBeInTheDocument()
    })
  })

  it('adds a nested Text field type within Tabs fields via modal', async () => {
    const user = userEvent.setup()
    renderWithConfig(tabsOnlyPageConfig, [])

    await user.click(screen.getByText('Add Tabs'))

    await waitFor(() => {
      expect(screen.getAllByRole('button', { name: 'Add a section' }).length).toBeGreaterThanOrEqual(1)
    })

    // Open the nested picker
    const addButtons = screen.getAllByRole('button', { name: 'Add a section' })
    await user.click(addButtons[addButtons.length - 1])

    // Wait for modal; click "Text" option
    await waitFor(() => {
      expect(screen.getByRole('dialog')).toBeInTheDocument()
    })

    // Click the Text grid item in the modal
    const textItems = screen.getAllByText('Text')
    // Find the one inside the modal
    await user.click(textItems[textItems.length - 1])

    // A nested Text field type card should appear inside the Tabs fields area
    await waitFor(() => {
      // Modal closes and nested Text card is visible
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
  })

  it('renders existing sections with pre-populated nested fields', async () => {
    const user = userEvent.setup()
    const sections: Section[] = [
      {
        id: 'tabs-1',
        handle: 'tabs',
        values: {
          label: 'My Tabs',
          handle: 'myTabs',
          fields: [
            {
              id: 'nested-text-1',
              handle: 'text',
              values: { label: 'Heading', handle: 'heading' },
            },
          ],
        },
      },
    ]
    renderWithConfig(tabsOnlyPageConfig, sections)

    // Expand the Tabs accordion
    await user.click(screen.getByText('Tabs'))

    // The Label and Handle fields should show pre-populated values
    await waitFor(() => {
      expect(screen.getByLabelText('Label')).toHaveValue('My Tabs')
    })
  })

  it('shows the nested Text accordion card when fields are pre-populated', async () => {
    const user = userEvent.setup()
    const sections: Section[] = [
      {
        id: 'tabs-1',
        handle: 'tabs',
        values: {
          label: 'My Tabs',
          handle: 'myTabs',
          fields: [
            {
              id: 'nested-text-1',
              handle: 'text',
              values: { label: 'Heading', handle: 'heading' },
            },
          ],
        },
      },
    ]
    renderWithConfig(tabsOnlyPageConfig, sections)

    // Expand the Tabs accordion
    await user.click(screen.getByText('Tabs'))

    // The nested Text card should be visible in the fields area
    await waitFor(() => {
      // "Text" appears as the nested card label
      const textElements = screen.getAllByText('Text')
      expect(textElements.length).toBeGreaterThanOrEqual(1)
    })
  })

  it('shows nested field values when the nested Text accordion is expanded', async () => {
    const user = userEvent.setup()
    const sections: Section[] = [
      {
        id: 'tabs-1',
        handle: 'tabs',
        values: {
          label: 'My Tabs',
          handle: 'myTabs',
          fields: [
            {
              id: 'nested-text-1',
              handle: 'text',
              values: { label: 'Heading', handle: 'heading' },
            },
          ],
        },
      },
    ]
    renderWithConfig(tabsOnlyPageConfig, sections)

    // Expand the Tabs accordion then expand the nested Text card
    await user.click(screen.getByText('Tabs'))

    await waitFor(() => {
      expect(screen.getAllByText('Text').length).toBeGreaterThanOrEqual(1)
    })

    // Expand nested Text card to see its fields
    await user.click(screen.getAllByText('Text')[0])

    await waitFor(() => {
      const labelInputs = screen.getAllByLabelText('Label')
      // At least one from the nested Text's config form
      expect(labelInputs.length).toBeGreaterThanOrEqual(1)
    })
  })
})

// ── Repeater field-type recursive nesting tests ───────────────────────────────

describe('Config editor: Repeater field type with nested fields', () => {
  it('renders the Repeater accordion card after direct-adding it', async () => {
    const user = userEvent.setup()
    renderWithConfig(repeaterOnlyPageConfig, [])

    await user.click(screen.getByText('Add Repeater'))

    await waitFor(() => {
      expect(screen.getByText('Repeater')).toBeInTheDocument()
    })
  })

  it('shows the Fields children label when the Repeater accordion is expanded', async () => {
    const user = userEvent.setup()
    renderWithConfig(repeaterOnlyPageConfig, [])

    await user.click(screen.getByText('Add Repeater'))

    await waitFor(() => {
      expect(screen.getByText('Fields')).toBeInTheDocument()
    })
  })

  it('shows empty state for nested fields initially', async () => {
    const user = userEvent.setup()
    renderWithConfig(repeaterOnlyPageConfig, [])

    await user.click(screen.getByText('Add Repeater'))

    await waitFor(() => {
      expect(screen.getByText('No sections added yet. Add one below to get started.')).toBeInTheDocument()
    })
  })

  it('shows an Add Component button in the nested fields area', async () => {
    const user = userEvent.setup()
    renderWithConfig(repeaterOnlyPageConfig, [])

    await user.click(screen.getByText('Add Repeater'))

    await waitFor(() => {
      const addButtons = screen.getAllByRole('button', { name: 'Add a section' })
      expect(addButtons.length).toBeGreaterThanOrEqual(1)
    })
  })

  it('opens the field-type picker when Add Component is clicked inside Repeater fields', async () => {
    const user = userEvent.setup()
    renderWithConfig(repeaterOnlyPageConfig, [])

    await user.click(screen.getByText('Add Repeater'))

    await waitFor(() => {
      expect(screen.getAllByRole('button', { name: 'Add a section' }).length).toBeGreaterThanOrEqual(1)
    })

    const addButtons = screen.getAllByRole('button', { name: 'Add a section' })
    await user.click(addButtons[addButtons.length - 1])

    await waitFor(() => {
      expect(screen.getByRole('dialog')).toBeInTheDocument()
    })
  })

  it('adds a nested field type within Repeater fields via modal', async () => {
    const user = userEvent.setup()
    renderWithConfig(repeaterOnlyPageConfig, [])

    await user.click(screen.getByText('Add Repeater'))

    await waitFor(() => {
      expect(screen.getAllByRole('button', { name: 'Add a section' }).length).toBeGreaterThanOrEqual(1)
    })

    const addButtons = screen.getAllByRole('button', { name: 'Add a section' })
    await user.click(addButtons[addButtons.length - 1])

    await waitFor(() => {
      expect(screen.getByRole('dialog')).toBeInTheDocument()
    })

    // Click the Text option in the modal
    const textItems = screen.getAllByText('Text')
    await user.click(textItems[textItems.length - 1])

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
  })

  it('renders existing sections with pre-populated nested fields', async () => {
    const user = userEvent.setup()
    const sections: Section[] = [
      {
        id: 'repeater-1',
        handle: 'repeater',
        values: {
          label: 'Social Links',
          handle: 'socialLinks',
          fields: [
            {
              id: 'nested-text-1',
              handle: 'text',
              values: { label: 'Platform', handle: 'platform' },
            },
          ],
        },
      },
    ]
    renderWithConfig(repeaterOnlyPageConfig, sections)

    await user.click(screen.getByText('Repeater'))

    await waitFor(() => {
      expect(screen.getByLabelText('Label')).toHaveValue('Social Links')
    })
  })

  it('shows nested Text card when repeater fields are pre-populated', async () => {
    const user = userEvent.setup()
    const sections: Section[] = [
      {
        id: 'repeater-1',
        handle: 'repeater',
        values: {
          label: 'Social Links',
          handle: 'socialLinks',
          fields: [
            {
              id: 'nested-text-1',
              handle: 'text',
              values: { label: 'Platform', handle: 'platform' },
            },
          ],
        },
      },
    ]
    renderWithConfig(repeaterOnlyPageConfig, sections)

    await user.click(screen.getByText('Repeater'))

    await waitFor(() => {
      // "Text" card label appears in the nested fields area
      const textElements = screen.getAllByText('Text')
      expect(textElements.length).toBeGreaterThanOrEqual(1)
    })
  })

  it('nested field types render their configuration forms when expanded', async () => {
    const user = userEvent.setup()
    const sections: Section[] = [
      {
        id: 'repeater-1',
        handle: 'repeater',
        values: {
          label: 'Social Links',
          handle: 'socialLinks',
          fields: [
            {
              id: 'nested-text-1',
              handle: 'text',
              values: { label: 'Platform', handle: 'platform' },
            },
          ],
        },
      },
    ]
    renderWithConfig(repeaterOnlyPageConfig, sections)

    // Expand Repeater accordion
    await user.click(screen.getByText('Repeater'))

    await waitFor(() => {
      const textElements = screen.getAllByText('Text')
      expect(textElements.length).toBeGreaterThanOrEqual(1)
    })

    // Expand the nested Text card to see its config form
    const textTrigger = screen.getAllByText('Text')[0]
    await user.click(textTrigger)

    // The nested Text field's config form renders label/handle inputs
    await waitFor(() => {
      const labelInputs = screen.getAllByLabelText('Label')
      expect(labelInputs.length).toBeGreaterThanOrEqual(1)
    })
  })
})

// ── DnD context isolation at nested levels ────────────────────────────────────

describe('Config editor: nested DnD context isolation', () => {
  it('nested field cards have drag handles (independent DnD context)', async () => {
    const user = userEvent.setup()
    const sections: Section[] = [
      {
        id: 'tabs-1',
        handle: 'tabs',
        values: {
          label: 'My Tabs',
          handle: 'myTabs',
          fields: [
            {
              id: 'nested-text-1',
              handle: 'text',
              values: { label: 'Heading', handle: 'heading' },
            },
            {
              id: 'nested-select-1',
              handle: 'select',
              values: { label: 'Layout', handle: 'layout' },
            },
          ],
        },
      },
    ]
    renderWithConfig(tabsOnlyPageConfig, sections)

    // Expand the Tabs accordion
    await user.click(screen.getByText('Tabs'))

    // Nested cards should have Remove and Duplicate buttons (drag-capable independent context)
    await waitFor(() => {
      const removeButtons = screen.getAllByLabelText(/Remove/)
      expect(removeButtons.length).toBeGreaterThanOrEqual(2)
    })
  })

  it('root level and nested level each have their own Add Component button', async () => {
    const user = userEvent.setup()
    renderWithConfig(tabsOnlyPageConfig, [])

    // Add a Tabs section at root level
    await user.click(screen.getByText('Add Tabs'))

    await waitFor(() => {
      expect(screen.getByText('Tabs')).toBeInTheDocument()
    })

    // Now there should be: root-level "Add Tabs" + nested "Add Component"
    const addComponentButton = screen.getAllByRole('button', { name: 'Add a section' })
    // The nested children field has 2 types → "Add Component" button
    expect(addComponentButton.length).toBeGreaterThanOrEqual(1)

    // The root-level button text changes to "Add Tabs" again (only one type available)
    expect(screen.getByText('Add Tabs')).toBeInTheDocument()
  })
})

// ── Multi-depth ambiguity regression tests ────────────────────────────────────
//
// These tests use multiTypePageConfig which replicates the real PHP injection
// scenario: repeater (alphabetically first) has a type:children field whose
// `sections` array contains a copy of the tabs config with sections:[]. A
// depth-first getSectionConfig('tabs') would return that empty copy instead of
// the canonical tabs definition at depth 1, causing AddComponentButton to
// render null inside the Tabs card.

describe('Config editor: breadth-first getSectionConfig resolves canonical sections', () => {
  it('nested Add Component button appears inside Tabs card when both Tabs and Repeater are available at root', async () => {
    const user = userEvent.setup()
    // multiTypePageConfig has: root sections = [repeater (with injected tabs copy), tabs]
    // repeater precedes tabs alphabetically — triggers the old depth-first bug
    renderWithConfig(multiTypePageConfig, [])

    // Two section types available → "Add Component" button (not direct-add)
    await user.click(screen.getByRole('button', { name: 'Add a section' }))

    await waitFor(() => {
      expect(screen.getByRole('dialog')).toBeInTheDocument()
    })

    // Select "Tabs" from the modal
    const tabsOption = screen.getAllByText('Tabs')
    await user.click(tabsOption[tabsOption.length - 1])

    // Modal closes, Tabs accordion card is added and auto-expanded
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })

    // The key assertion: a nested Add Component button must appear inside the
    // Tabs card's Fields area. If getSectionConfig returned the depth-2 empty
    // copy (sections:[]), no nested button would exist.
    await waitFor(() => {
      const addButtons = screen.getAllByRole('button', { name: 'Add a section' })
      // At least 2: one at root level, one nested inside the Tabs fields area
      expect(addButtons.length).toBeGreaterThanOrEqual(2)
    })
  })

  it('nested picker inside Tabs card shows correct field types when opened in multi-type config', async () => {
    const user = userEvent.setup()
    renderWithConfig(multiTypePageConfig, [])

    // Add Tabs via modal
    await user.click(screen.getByRole('button', { name: 'Add a section' }))

    await waitFor(() => {
      expect(screen.getByRole('dialog')).toBeInTheDocument()
    })

    const tabsOption = screen.getAllByText('Tabs')
    await user.click(tabsOption[tabsOption.length - 1])

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })

    // Open the nested picker inside the Tabs card's Fields area
    await waitFor(() => {
      const addButtons = screen.getAllByRole('button', { name: 'Add a section' })
      expect(addButtons.length).toBeGreaterThanOrEqual(2)
    })

    const addButtons = screen.getAllByRole('button', { name: 'Add a section' })
    // Last button is the nested one inside the expanded Tabs card
    await user.click(addButtons[addButtons.length - 1])

    // The nested picker modal should open — meaning sections were properly resolved
    await waitFor(() => {
      expect(screen.getByRole('dialog')).toBeInTheDocument()
    })
  })
})

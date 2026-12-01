import { describe, it, expect, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ChildrenField } from './ChildrenField'
import { ConfigProvider } from '@/contexts/ConfigContext'
import { EditorStateProvider } from '@/contexts/EditorStateContext'
import { ValidationProvider } from '@/contexts/ValidationContext'
import { FieldTypesProvider } from '@/contexts/FieldTypesContext'
import type { SectionConfigField, Section, PageTypeConfig } from '@/types/index'
import { valuesOf, configOf, CONFIG_EDITOR_FIELD_TYPES, SECTION_CONFIG_EDITOR_FIELDS } from '@/test/testUtils'

// --- Configs for multiple: true tests ---

const tabSectionConfig = {
  handle: 'tab',
  label: 'Tab',
  category: 'Layout',
  fields: [
    { handle: 'tab_title', label: 'Tab Title', type: 'text' as const },
  ],
}

const multipleConfig: SectionConfigField = {
  handle: 'tabs',
  label: 'Tab Items',
  type: 'children',
  description: 'Add tab panels to this component',
  sections: [tabSectionConfig],
}

const configWithValidation: SectionConfigField = {
  ...multipleConfig,
  validation: [{ type: 'required' }],
}

// Parent section that contains the tabs children field
const multipleParentSection = {
  handle: 'tabbed_content',
  label: 'Tabbed Content',
  category: 'content',
  fields: [multipleConfig],
}

const multiplePageConfig = configOf([multipleParentSection])

// Helper to render ChildrenField with providers for multiple mode
function renderMultipleWithProviders(
  sections: Section[],
  fieldConfig: SectionConfigField = multipleConfig,
  path: (string | number)[] = ['content', 0, 'tabs'],
  pageConfigOverride: PageTypeConfig = multiplePageConfig,
) {
  return render(
    <ConfigProvider config={pageConfigOverride}>
      <EditorStateProvider initialValues={valuesOf(sections)}>
        <ValidationProvider debounceMs={0}>
          <ChildrenField
            config={fieldConfig}
            path={path}
            value={undefined}
            errors={[]}
            onChange={() => {}}
            onBlur={() => {}}
            multiple={true}
          />
        </ValidationProvider>
      </EditorStateProvider>
    </ConfigProvider>
  )
}

// --- Configs for multiple: false tests ---

const singleConfig: SectionConfigField = {
  handle: 'cta_button',
  label: 'Call to Action',
  type: 'children',
  description: 'Button settings for the CTA',
  sections: [
    {
      handle: 'button',
      label: 'Button',
      category: 'Actions',
      fields: [
        { handle: 'btn_text', label: 'Button Text', type: 'text' as const },
        { handle: 'btn_url', label: 'Button URL', type: 'text' as const },
      ],
    },
  ],
}

const singleConfigWithValidation: SectionConfigField = {
  ...singleConfig,
  validation: [{ type: 'required' }],
}

// PageTypeConfig that includes the parent section with the single children field
const parentSectionConfig = {
  handle: 'cta',
  label: 'CTA',
  category: 'content',
  fields: [
    { handle: 'text', label: 'CTA Text', type: 'text' as const },
    singleConfig,
  ],
}

const pageConfig = configOf([parentSectionConfig])

// Helper to render ChildrenField with required providers for single mode
function renderSingleWithProviders(
  sections: Section[],
  fieldConfig: SectionConfigField = singleConfig,
  path: (string | number)[] = ['content', 0, 'cta_button'],
) {
  return render(
    <ConfigProvider config={pageConfig}>
      <EditorStateProvider initialValues={valuesOf(sections)}>
        <ValidationProvider debounceMs={0}>
          <ChildrenField
            config={fieldConfig}
            path={path}
            value={undefined}
            errors={[]}
            onChange={() => {}}
            onBlur={() => {}}
            multiple={false}
          />
        </ValidationProvider>
      </EditorStateProvider>
    </ConfigProvider>
  )
}

// --- multiple: true tests ---

describe('ChildrenField (multiple: true)', () => {
  it('renders label', () => {
    const sections: Section[] = [
      { id: 'p-1', handle: 'tabbed_content', values: { tabs: [] } },
    ]
    renderMultipleWithProviders(sections)
    expect(screen.getByText('Tab Items')).toBeInTheDocument()
  })

  it('displays description when provided', () => {
    const sections: Section[] = [
      { id: 'p-1', handle: 'tabbed_content', values: { tabs: [] } },
    ]
    renderMultipleWithProviders(sections)
    expect(screen.getByText('Add tab panels to this component')).toBeInTheDocument()
  })

  it('shows empty state when no child sections exist', () => {
    const sections: Section[] = [
      { id: 'p-1', handle: 'tabbed_content', values: { tabs: [] } },
    ]
    renderMultipleWithProviders(sections)
    expect(screen.getByText('No sections added yet. Add one below to get started.')).toBeInTheDocument()
  })

  it('shows required indicator when field has required validation', () => {
    const sections: Section[] = [
      { id: 'p-1', handle: 'tabbed_content', values: { tabs: [] } },
    ]
    renderMultipleWithProviders(sections, configWithValidation)
    expect(screen.getByText('*')).toBeInTheDocument()
  })

  it('shows depth-limit message when no section configs are available', () => {
    const emptyConfig: SectionConfigField = {
      handle: 'nested_tabs',
      label: 'Nested Fields',
      type: 'children',
      sections: [], // empty at depth 2+ due to PHP injection limit
    }

    const parentSection = {
      handle: 'wrapper',
      label: 'Wrapper',
      category: 'content',
      fields: [emptyConfig],
    }

    const sections: Section[] = [
      { id: 'w-1', handle: 'wrapper', values: { nested_tabs: [] } },
    ]

    renderMultipleWithProviders(
      sections,
      emptyConfig,
      ['content', 0, 'nested_tabs'],
      configOf([parentSection]),
    )

    expect(screen.getByRole('status')).toHaveTextContent(
      'Further nesting is not available at this depth'
    )
    expect(screen.queryByText('No sections added yet. Add one below to get started.')).not.toBeInTheDocument()
    expect(screen.queryByText(/Add/)).not.toBeInTheDocument()
  })

  it('renders add button for available section type', () => {
    const sections: Section[] = [
      { id: 'p-1', handle: 'tabbed_content', values: { tabs: [] } },
    ]
    renderMultipleWithProviders(sections)
    expect(screen.getByText('Add Tab')).toBeInTheDocument()
  })

  it('renders child sections as accordion cards', () => {
    const sections: Section[] = [
      {
        id: 'p-1',
        handle: 'tabbed_content',
        values: {
          tabs: [
            { id: 'tab-1', handle: 'tab', values: { tab_title: 'First' } },
            { id: 'tab-2', handle: 'tab', values: { tab_title: 'Second' } },
          ],
        },
      },
    ]
    renderMultipleWithProviders(sections)
    const tabLabels = screen.getAllByText('Tab')
    expect(tabLabels.length).toBe(2)
  })

  it('shows nested field content when accordion is expanded', async () => {
    const user = userEvent.setup()
    const sections: Section[] = [
      {
        id: 'p-1',
        handle: 'tabbed_content',
        values: {
          tabs: [
            { id: 'tab-1', handle: 'tab', values: { tab_title: 'My Tab' } },
          ],
        },
      },
    ]
    renderMultipleWithProviders(sections)

    await user.click(screen.getByText('Tab'))
    expect(screen.getByLabelText(/Tab Title/)).toHaveValue('My Tab')
  })

  it('adds a new section when add button is clicked', async () => {
    const user = userEvent.setup()
    const sections: Section[] = [
      { id: 'p-1', handle: 'tabbed_content', values: { tabs: [] } },
    ]
    renderMultipleWithProviders(sections)

    await user.click(screen.getByText('Add Tab'))

    await waitFor(() => {
      expect(screen.getByText('Tab')).toBeInTheDocument()
    })
    expect(screen.queryByText('No sections added yet. Add one below to get started.')).not.toBeInTheDocument()
  })

  it('generates unique id from path', () => {
    const sections: Section[] = [
      { id: 'p-1', handle: 'tabbed_content', values: { tabs: [] } },
    ]
    renderMultipleWithProviders(sections)
    const container = document.getElementById('field-content.0.tabs')
    expect(container).toBeInTheDocument()
  })

  it('shows drag handles and action buttons on cards', () => {
    const sections: Section[] = [
      {
        id: 'p-1',
        handle: 'tabbed_content',
        values: {
          tabs: [
            { id: 'tab-1', handle: 'tab', values: { tab_title: 'First' } },
          ],
        },
      },
    ]
    renderMultipleWithProviders(sections)
    expect(screen.getByLabelText('Duplicate Tab')).toBeInTheDocument()
    expect(screen.getByLabelText('Remove Tab')).toBeInTheDocument()
  })
})

// --- multiple: false tests ---

describe('ChildrenField (multiple: false)', () => {
  it('renders the field label', () => {
    const sections: Section[] = [
      {
        id: 'cta-1',
        handle: 'cta',
        values: {
          text: 'Get started',
          cta_button: [{
            id: 'btn-1',
            handle: 'button',
            values: { btn_text: 'Click', btn_url: '/go' },
          }],
        },
      },
    ]

    renderSingleWithProviders(sections)
    expect(screen.getByText('Call to Action')).toBeInTheDocument()
  })

  it('displays description when provided', () => {
    const sections: Section[] = [
      {
        id: 'cta-1',
        handle: 'cta',
        values: {
          text: 'Get started',
          cta_button: [{
            id: 'btn-1',
            handle: 'button',
            values: { btn_text: '', btn_url: '' },
          }],
        },
      },
    ]

    renderSingleWithProviders(sections)
    expect(screen.getByText('Button settings for the CTA')).toBeInTheDocument()
  })

  it('renders nested fields directly (always expanded, no accordion)', () => {
    const sections: Section[] = [
      {
        id: 'cta-1',
        handle: 'cta',
        values: {
          text: 'Get started',
          cta_button: [{
            id: 'btn-1',
            handle: 'button',
            values: { btn_text: 'Sign Up', btn_url: '/signup' },
          }],
        },
      },
    ]

    renderSingleWithProviders(sections)

    // Single mode renders ComponentBody directly — fields are always visible
    expect(screen.getByLabelText(/Button Text/)).toBeInTheDocument()
    expect(screen.getByLabelText(/Button URL/)).toBeInTheDocument()
  })

  it('displays nested field values', () => {
    const sections: Section[] = [
      {
        id: 'cta-1',
        handle: 'cta',
        values: {
          text: 'Get started',
          cta_button: [{
            id: 'btn-1',
            handle: 'button',
            values: { btn_text: 'Sign Up', btn_url: '/signup' },
          }],
        },
      },
    ]

    renderSingleWithProviders(sections)

    expect(screen.getByLabelText(/Button Text/)).toHaveValue('Sign Up')
    expect(screen.getByLabelText(/Button URL/)).toHaveValue('/signup')
  })

  it('does not render drag handles or action buttons', () => {
    const sections: Section[] = [
      {
        id: 'cta-1',
        handle: 'cta',
        values: {
          text: 'Get started',
          cta_button: [{
            id: 'btn-1',
            handle: 'button',
            values: { btn_text: '', btn_url: '' },
          }],
        },
      },
    ]

    renderSingleWithProviders(sections)

    // No drag handle, duplicate, or remove buttons
    expect(screen.queryByLabelText(/Duplicate/)).not.toBeInTheDocument()
    expect(screen.queryByLabelText(/Remove/)).not.toBeInTheDocument()
  })

  it('auto-creates empty section when value is missing', async () => {
    const sections: Section[] = [
      {
        id: 'cta-1',
        handle: 'cta',
        values: {
          text: 'Get started',
          // cta_button is missing - should be auto-created
        },
      },
    ]

    renderSingleWithProviders(sections)

    // After auto-creation, the nested fields should appear (always expanded)
    await waitFor(() => {
      expect(screen.getByLabelText(/Button Text/)).toBeInTheDocument()
    })
  })

  it('shows required indicator when field has required validation', () => {
    const sections: Section[] = [
      {
        id: 'cta-1',
        handle: 'cta',
        values: {
          text: 'Get started',
          cta_button: [{
            id: 'btn-1',
            handle: 'button',
            values: { btn_text: '', btn_url: '' },
          }],
        },
      },
    ]

    renderSingleWithProviders(sections, singleConfigWithValidation)
    expect(screen.getByText('*')).toBeInTheDocument()
  })

  it('generates unique id for label from path', () => {
    const sections: Section[] = [
      {
        id: 'cta-1',
        handle: 'cta',
        values: {
          text: 'Get started',
          cta_button: [{
            id: 'btn-1',
            handle: 'button',
            values: { btn_text: '', btn_url: '' },
          }],
        },
      },
    ]

    renderSingleWithProviders(sections)
    // The label uses the field path as htmlFor
    const label = screen.getByText('Call to Action')
    expect(label).toHaveAttribute('for', 'field-content.0.cta_button')
  })
})

// pds-4-review M2a: a nested Fields list inside a field-type config (repeater,
// tabs and children reference `sections: "fieldTypes"`) lists field types, so
// its add button reads "Add a field".
describe('ChildrenField — field-type list (sections: "fieldTypes")', () => {
  it('labels the nested add button "Add a field"', () => {
    const textFieldType = {
      handle: 'text',
      label: 'Text',
      category: 'Text',
      fields: [{ handle: 'label', label: 'Label', type: 'text' as const }],
    }
    const numberFieldType = { ...textFieldType, handle: 'number', label: 'Number' }
    const nestedFieldsConfig: SectionConfigField = {
      handle: 'fields',
      label: 'Fields',
      type: 'children',
      multiple: true,
      sections: 'fieldTypes',
    }
    const repeaterFieldType = {
      handle: 'repeater',
      label: 'Repeater',
      category: 'Layout',
      fields: [nestedFieldsConfig],
    }
    const sectionLists = { fieldTypes: [textFieldType, numberFieldType, repeaterFieldType] }
    const sections: Section[] = [{ id: 'r1', handle: 'repeater', values: { fields: [] } }]

    render(
      <FieldTypesProvider sectionLists={sectionLists}>
        <ConfigProvider config={configOf([repeaterFieldType])} sectionLists={sectionLists}>
          <EditorStateProvider initialValues={valuesOf(sections)}>
            <ValidationProvider debounceMs={0}>
              <ChildrenField
                config={nestedFieldsConfig}
                path={['content', 0, 'fields']}
                value={undefined}
                errors={[]}
                onChange={() => {}}
                onBlur={() => {}}
                multiple={true}
              />
            </ValidationProvider>
          </EditorStateProvider>
        </ConfigProvider>
      </FieldTypesProvider>
    )

    expect(screen.getByRole('button', { name: 'Add a field' })).toBeInTheDocument()
    expect(screen.getByText('No fields added yet. Add one below to get started.')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Add a section' })).not.toBeInTheDocument()
  })
})

// pds-4.5-3: reconcile now keeps a children field's handle references
// ({_id, sectionHandle}, no id or handle) and a nested field whose type has no
// editor form (a lost-value stub). Neither may break the list.
describe('ChildrenField — kept handle references and lost-value stubs (pds-4.5-3)', () => {
  it('renders handle references as read-only cards beside an inline section, without a console error', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    const sectionLists = { fieldTypes: CONFIG_EDITOR_FIELD_TYPES }
    const childrenForm = CONFIG_EDITOR_FIELD_TYPES.find((c) => c.handle === 'children')
    const childrenSectionsField = childrenForm?.fields.find((f) => f.handle === 'childrenSections')
    if (!childrenSectionsField) throw new Error('children form mirror lost its childrenSections field')
    const sections = [
      {
        id: 'kids',
        handle: 'children',
        values: {
          label: 'Kids',
          handle: 'kids',
          childrenSections: [
            { _id: 'ref-hero', sectionHandle: 'sek-hero' },
            {
              id: 'card',
              handle: 'child-section',
              values: { label: 'Card', handle: 'card', category: 'content', description: '', fields: [] },
            },
            { _id: 'ref-features', sectionHandle: 'sek-feature-highlights' },
          ],
        },
      },
    ] as unknown as Section[]

    try {
      render(
        <FieldTypesProvider sectionLists={sectionLists}>
          <ConfigProvider config={{ fields: SECTION_CONFIG_EDITOR_FIELDS }} sectionLists={sectionLists}>
            <EditorStateProvider initialValues={valuesOf(sections)}>
              <ValidationProvider debounceMs={0}>
                <ChildrenField
                  config={childrenSectionsField}
                  path={['content', 0, 'childrenSections']}
                  value={undefined}
                  errors={[]}
                  onChange={() => {}}
                  onBlur={() => {}}
                  multiple={true}
                />
              </ValidationProvider>
            </EditorStateProvider>
          </ConfigProvider>
        </FieldTypesProvider>
      )

      expect(screen.getByText('Referenced section: sek-hero')).toBeInTheDocument()
      expect(screen.getByText('Referenced section: sek-feature-highlights')).toBeInTheDocument()
      expect(screen.queryByText(/Unknown section type/)).not.toBeInTheDocument()
      expect(screen.getByText('Inline')).toBeInTheDocument()
      expect(consoleError).not.toHaveBeenCalled()
    } finally {
      consoleError.mockRestore()
    }
  })

  it('renders a nested lost-value stub as an unknown-type card (locks the existing card; passes without the fix)', () => {
    const sectionLists = { fieldTypes: CONFIG_EDITOR_FIELD_TYPES }
    const repeaterForm = CONFIG_EDITOR_FIELD_TYPES.find((c) => c.handle === 'repeater')
    const fieldsField = repeaterForm?.fields.find((f) => f.handle === 'fields')
    if (!fieldsField) throw new Error('repeater form mirror lost its fields field')
    const sections = [
      {
        id: 'rows',
        handle: 'repeater',
        values: { label: 'Rows', handle: 'rows', fields: [{ id: 'item-id', handle: 'auto-uuid', lostValues: { label: 'Item Id', handle: 'itemId' } }] },
      },
    ] as unknown as Section[]

    render(
      <FieldTypesProvider sectionLists={sectionLists}>
        <ConfigProvider config={{ fields: SECTION_CONFIG_EDITOR_FIELDS }} sectionLists={sectionLists}>
          <EditorStateProvider initialValues={valuesOf(sections)}>
            <ValidationProvider debounceMs={0}>
              <ChildrenField
                config={fieldsField}
                path={['content', 0, 'fields']}
                value={undefined}
                errors={[]}
                onChange={() => {}}
                onBlur={() => {}}
                multiple={true}
              />
            </ValidationProvider>
          </EditorStateProvider>
        </ConfigProvider>
      </FieldTypesProvider>
    )

    expect(screen.getByText('Unknown section type: auto-uuid')).toBeInTheDocument()
  })
})

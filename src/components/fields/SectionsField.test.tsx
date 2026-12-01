import { describe, it, expect, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SectionsField } from './SectionsField'
import { ConfigProvider } from '@/contexts/ConfigContext'
import { EditorStateProvider, useEditorState } from '@/contexts/EditorStateContext'
import { ValidationProvider } from '@/contexts/ValidationContext'
import { PreviewScrollProvider } from '@/contexts/PreviewScrollContext'
import { FieldTypesProvider } from '@/contexts/FieldTypesContext'
import type { SectionConfig, Section, PageTypeConfig, BaseFieldConfig } from '@/types/index'
import { valuesOf, sectionsOf, configOf } from '@/test/testUtils'

const heroConfig: SectionConfig = {
  handle: 'hero',
  label: 'Hero Section',
  category: 'content',
  fields: [
    { handle: 'heading', label: 'Heading', type: 'text' },
    { handle: 'subheading', label: 'Subheading', type: 'text' },
  ],
}

const ctaConfig: SectionConfig = {
  handle: 'cta',
  label: 'CTA Section',
  category: 'content',
  fields: [
    { handle: 'button_text', label: 'Button Text', type: 'text' },
  ],
}

type SectionsConfig = BaseFieldConfig & { type: 'sections'; sections: SectionConfig[] }

const sectionsFieldConfig: SectionsConfig = {
  handle: 'content',
  label: 'Content Sections',
  type: 'sections',
  sections: [heroConfig, ctaConfig],
}

const singleSectionFieldConfig: SectionsConfig = {
  handle: 'content',
  label: 'Content Sections',
  type: 'sections',
  sections: [heroConfig],
}

const pageConfig = configOf([heroConfig, ctaConfig])

function Wrapper({
  children,
  config = pageConfig,
  initialSections = [],
}: {
  children: React.ReactNode
  config?: PageTypeConfig
  initialSections?: Section[]
}) {
  return (
    <ConfigProvider config={config}>
      <EditorStateProvider initialValues={valuesOf(initialSections)}>
        <ValidationProvider debounceMs={0}>
          {children}
        </ValidationProvider>
      </EditorStateProvider>
    </ConfigProvider>
  )
}

function renderSectionsField(
  sections: Section[],
  fieldConfig: SectionsConfig = sectionsFieldConfig,
  pageConfigOverride: PageTypeConfig = pageConfig,
) {
  const value = sections
  return render(
    <Wrapper config={pageConfigOverride} initialSections={sections}>
      <SectionsField
        config={fieldConfig}
        path={['content']}
        value={value}
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    </Wrapper>
  )
}

describe('SectionsField', () => {
  it('renders empty state when no sections exist', () => {
    renderSectionsField([])
    expect(screen.getByText('No sections added yet. Add one below to get started.')).toBeInTheDocument()
  })

  it('renders sections as accordion items', () => {
    const sections: Section[] = [
      { id: 'hero-1', handle: 'hero', values: { heading: 'Welcome' } },
      { id: 'cta-1', handle: 'cta', values: { button_text: 'Click' } },
    ]
    renderSectionsField(sections)

    expect(screen.getByText('Hero Section')).toBeInTheDocument()
    expect(screen.getByText('CTA Section')).toBeInTheDocument()
  })

  it('renders AddComponentButton when multiple section types available', () => {
    renderSectionsField([])
    expect(screen.getByRole('button', { name: 'Add a section' })).toBeInTheDocument()
  })

  it('renders single-type add button when only one section type available', () => {
    renderSectionsField([], singleSectionFieldConfig)
    expect(screen.getByRole('button', { name: 'Add Hero Section' })).toBeInTheDocument()
  })

  it('shows expand/collapse all buttons when 2+ sections exist', () => {
    const sections: Section[] = [
      { id: 'hero-1', handle: 'hero', values: {} },
      { id: 'cta-1', handle: 'cta', values: {} },
    ]
    renderSectionsField(sections)

    expect(screen.getByRole('button', { name: 'Expand all sections' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Collapse all sections' })).toBeInTheDocument()
  })

  it('does not show expand/collapse buttons with only 1 section', () => {
    const sections: Section[] = [
      { id: 'hero-1', handle: 'hero', values: {} },
    ]
    renderSectionsField(sections)

    expect(screen.queryByRole('button', { name: 'Expand all sections' })).not.toBeInTheDocument()
  })

  it('expands accordion to show fields when clicked', async () => {
    const user = userEvent.setup()
    const sections: Section[] = [
      { id: 'hero-1', handle: 'hero', values: { heading: 'Welcome', subheading: 'Sub' } },
    ]
    renderSectionsField(sections)

    expect(screen.queryByLabelText('Heading')).not.toBeInTheDocument()

    await user.click(screen.getByText('Hero Section'))

    expect(screen.getByLabelText('Heading')).toBeInTheDocument()
    expect(screen.getByLabelText('Subheading')).toBeInTheDocument()
  })

  it('expands all sections when expand all is clicked', async () => {
    const user = userEvent.setup()
    const sections: Section[] = [
      { id: 'hero-1', handle: 'hero', values: {} },
      { id: 'cta-1', handle: 'cta', values: {} },
    ]
    renderSectionsField(sections)

    expect(screen.queryByLabelText('Heading')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Expand all sections' }))

    expect(screen.getByLabelText('Heading')).toBeInTheDocument()
    expect(screen.getByLabelText('Button Text')).toBeInTheDocument()
  })

  it('collapses all sections when collapse all is clicked', async () => {
    const user = userEvent.setup()
    const sections: Section[] = [
      { id: 'hero-1', handle: 'hero', values: {} },
      { id: 'cta-1', handle: 'cta', values: {} },
    ]
    renderSectionsField(sections)

    await user.click(screen.getByRole('button', { name: 'Expand all sections' }))
    expect(screen.getByLabelText('Heading')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Collapse all sections' }))
    expect(screen.queryByLabelText('Heading')).not.toBeInTheDocument()
  })

  it('renders drag handles for sections', () => {
    const sections: Section[] = [
      { id: 'hero-1', handle: 'hero', values: {} },
      { id: 'cta-1', handle: 'cta', values: {} },
    ]
    const { container } = renderSectionsField(sections)

    const dragHandles = container.querySelectorAll('.lucide-grip-vertical')
    expect(dragHandles).toHaveLength(2)
  })

  it('adds a section via context when add button is clicked', async () => {
    const user = userEvent.setup()

    function TestHarness() {
      const { values } = useEditorState()
      const sections = sectionsOf(values)
      return (
        <>
          <div data-testid="count">{sections.length}</div>
          <SectionsField
            config={singleSectionFieldConfig}
            path={['content']}
            value={sections}
            errors={[]}
            onChange={() => {}}
            onBlur={() => {}}
          />
        </>
      )
    }

    render(
      <Wrapper>
        <TestHarness />
      </Wrapper>
    )

    expect(screen.getByTestId('count')).toHaveTextContent('0')

    await user.click(screen.getByRole('button', { name: 'Add Hero Section' }))

    await waitFor(() => {
      expect(screen.getByTestId('count')).toHaveTextContent('1')
    })
  })

  it('opens component selector modal when multiple types and add is clicked', async () => {
    const user = userEvent.setup()
    const sections: Section[] = []
    renderSectionsField(sections)

    await user.click(screen.getByRole('button', { name: 'Add a section' }))

    // Modal should open showing available section types
    await waitFor(() => {
      expect(screen.getByText('Hero Section')).toBeInTheDocument()
      expect(screen.getByText('CTA Section')).toBeInTheDocument()
    })
  })

  it('passes field handle as the path to ComponentList', async () => {
    const user = userEvent.setup()

    function TestHarness() {
      const { values, moveSection } = useEditorState()
      const sections = sectionsOf(values)
      return (
        <>
          <button onClick={() => moveSection(['content'], 0, 1)}>Move first to second</button>
          <div data-testid="order">
            {sections.map((s) => s.handle).join(',')}
          </div>
          <SectionsField
            config={sectionsFieldConfig}
            path={['content']}
            value={sections}
            errors={[]}
            onChange={() => {}}
            onBlur={() => {}}
          />
        </>
      )
    }

    const initialSections: Section[] = [
      { id: 'hero-1', handle: 'hero', values: {} },
      { id: 'cta-1', handle: 'cta', values: {} },
    ]

    render(
      <Wrapper initialSections={initialSections}>
        <TestHarness />
      </Wrapper>
    )

    expect(screen.getByTestId('order')).toHaveTextContent('hero,cta')

    await user.click(screen.getByText('Move first to second'))

    expect(screen.getByTestId('order')).toHaveTextContent('cta,hero')
  })

  it('does not call onChange — mutations go through EditorStateContext', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()

    function TestHarness() {
      const { values } = useEditorState()
      const sections = sectionsOf(values)
      return (
        <SectionsField
          config={singleSectionFieldConfig}
          path={['content']}
          value={sections}
          errors={[]}
          onChange={onChange}
          onBlur={() => {}}
        />
      )
    }

    render(
      <Wrapper>
        <TestHarness />
      </Wrapper>
    )

    await user.click(screen.getByRole('button', { name: 'Add Hero Section' }))

    await waitFor(() => {
      expect(screen.getByText('Hero Section')).toBeInTheDocument()
    })

    expect(onChange).not.toHaveBeenCalled()
  })

  it('handles undefined value gracefully', () => {
    render(
      <Wrapper>
        <SectionsField
          config={sectionsFieldConfig}
          path={['content']}
          value={undefined as unknown as Section[]}
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      </Wrapper>
    )

    expect(screen.getByText('No sections added yet. Add one below to get started.')).toBeInTheDocument()
  })

  it('auto-expands newly added sections', async () => {
    const user = userEvent.setup()

    function TestHarness() {
      const { values } = useEditorState()
      const sections = sectionsOf(values)
      return (
        <SectionsField
          config={singleSectionFieldConfig}
          path={['content']}
          value={sections}
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )
    }

    render(
      <Wrapper>
        <TestHarness />
      </Wrapper>
    )

    await user.click(screen.getByRole('button', { name: 'Add Hero Section' }))

    // The newly added section should be auto-expanded, showing its fields
    await waitFor(() => {
      expect(screen.getByLabelText('Heading')).toBeInTheDocument()
    })
  })
})

describe('SectionsField preview scroll integration', () => {
  function ScrollWrapper({
    children,
    scrollToSection,
    initialSections = [],
  }: {
    children: React.ReactNode
    scrollToSection: (sectionId: string) => void
    initialSections?: Section[]
  }) {
    return (
      <ConfigProvider config={pageConfig}>
        <EditorStateProvider initialValues={valuesOf(initialSections)}>
          <ValidationProvider debounceMs={0}>
            <PreviewScrollProvider scrollToSection={scrollToSection}>
              {children}
            </PreviewScrollProvider>
          </ValidationProvider>
        </EditorStateProvider>
      </ConfigProvider>
    )
  }

  it('sends scroll message when a section is expanded', async () => {
    const user = userEvent.setup()
    const mockScroll = vi.fn()
    const sections: Section[] = [
      { id: 'hero-1', handle: 'hero', values: {} },
      { id: 'cta-1', handle: 'cta', values: {} },
    ]

    render(
      <ScrollWrapper scrollToSection={mockScroll} initialSections={sections}>
        <SectionsField
          config={sectionsFieldConfig}
          path={['content']}
          value={sections}
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      </ScrollWrapper>
    )

    await user.click(screen.getByText('Hero Section'))

    expect(mockScroll).toHaveBeenCalledTimes(1)
    expect(mockScroll).toHaveBeenCalledWith('hero-1')
  })

  it('does not send scroll message for expand all', async () => {
    const user = userEvent.setup()
    const mockScroll = vi.fn()
    const sections: Section[] = [
      { id: 'hero-1', handle: 'hero', values: {} },
      { id: 'cta-1', handle: 'cta', values: {} },
    ]

    render(
      <ScrollWrapper scrollToSection={mockScroll} initialSections={sections}>
        <SectionsField
          config={sectionsFieldConfig}
          path={['content']}
          value={sections}
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      </ScrollWrapper>
    )

    await user.click(screen.getByRole('button', { name: 'Expand all sections' }))

    expect(mockScroll).not.toHaveBeenCalled()
  })

  // pds-4-review M2a: the config editor's Fields list (`sections: "fieldTypes"`,
  // AdminPages.php) lists field types, so its chrome names them "field". The
  // same list in the page editor names them "section" (tests above).
  describe('field-type list (sections: "fieldTypes")', () => {
    const textFieldType: SectionConfig = {
      handle: 'text',
      label: 'Text',
      category: 'Text',
      fields: [{ handle: 'label', label: 'Label', type: 'text' }],
    }
    const numberFieldType: SectionConfig = {
      handle: 'number',
      label: 'Number',
      category: 'Number',
      fields: [{ handle: 'label', label: 'Label', type: 'text' }],
    }
    const sectionLists = { fieldTypes: [textFieldType, numberFieldType] }
    const fieldsFieldConfig = {
      handle: 'content',
      label: 'Fields',
      type: 'sections' as const,
      sections: 'fieldTypes',
    }
    const fieldsPageConfig: PageTypeConfig = { fields: [fieldsFieldConfig] }

    function renderFieldList(sections: Section[]) {
      return render(
        <FieldTypesProvider sectionLists={sectionLists}>
          <ConfigProvider config={fieldsPageConfig} sectionLists={sectionLists}>
            <EditorStateProvider initialValues={valuesOf(sections)}>
              <ValidationProvider debounceMs={0}>
                <SectionsField
                  config={fieldsFieldConfig}
                  path={['content']}
                  value={sections}
                  errors={[]}
                  onChange={() => {}}
                  onBlur={() => {}}
                />
              </ValidationProvider>
            </EditorStateProvider>
          </ConfigProvider>
        </FieldTypesProvider>
      )
    }

    it('labels the add button, empty state and picker title "field"', async () => {
      const user = userEvent.setup()
      renderFieldList([])

      expect(screen.getByText('No fields added yet. Add one below to get started.')).toBeInTheDocument()
      expect(screen.queryByRole('button', { name: 'Add a section' })).not.toBeInTheDocument()

      await user.click(screen.getByRole('button', { name: 'Add a field' }))
      const dialog = await screen.findByRole('dialog')
      expect(dialog).toHaveAccessibleName('Add a field')
    })

    it('labels the insertion points and expand/collapse buttons "field"', () => {
      renderFieldList([
        { id: 'f1', handle: 'text', values: { label: 'Title' } },
        { id: 'f2', handle: 'number', values: { label: 'Count' } },
      ])

      expect(screen.getByRole('group', { name: 'Insert field at position 1' })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Insert field at position 2' })).toHaveTextContent('Add a field')
      expect(screen.getByRole('button', { name: 'Expand all fields' })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Collapse all fields' })).toBeInTheDocument()
      expect(screen.queryByRole('group', { name: /Insert section/ })).not.toBeInTheDocument()
    })
  })
})

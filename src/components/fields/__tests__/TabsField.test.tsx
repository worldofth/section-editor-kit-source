import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { TabsField } from '../TabsField'
import { FieldRenderer } from '../FieldRenderer'
import { ConfigProvider } from '@/contexts/ConfigContext'
import { EditorStateProvider } from '@/contexts/EditorStateContext'
import { ValidationProvider } from '@/contexts/ValidationContext'
import type { SectionConfigField, Section, PageTypeConfig, TaggedTabsValue } from '@/types/index'
import { valuesOf, configOf } from '@/test/testUtils'

const tabsConfig: SectionConfigField = {
  handle: 'my_tabs',
  label: 'My Tabs',
  type: 'tabs',
  description: 'Organize fields into tabs',
  fields: [
    {
      handle: 'content',
      label: 'Content',
      type: 'tab',
      fields: [
        { handle: 'heading', label: 'Heading', type: 'text' },
        { handle: 'body', label: 'Body', type: 'textarea' },
      ],
    },
    {
      handle: 'settings',
      label: 'Settings',
      type: 'tab',
      fields: [
        { handle: 'bg_color', label: 'Background Color', type: 'text' },
      ],
    },
  ],
}

const tabsConfigNoTitle: SectionConfigField = {
  ...tabsConfig,
  options: { showTitle: false },
}

const tabsConfigWithRequired: SectionConfigField = {
  ...tabsConfig,
  validation: [{ type: 'required' }],
}

const parentSectionConfig = {
  handle: 'hero',
  label: 'Hero',
  category: 'content',
  fields: [tabsConfig],
}

const pageConfig = configOf([parentSectionConfig])

const tabsValue: TaggedTabsValue = {
  content: { heading: 'Welcome', body: 'Lorem ipsum' },
  settings: { bg_color: '#fff' },
}

function renderTabsField(
  sections: Section[],
  fieldConfig: SectionConfigField = tabsConfig,
  path: (string | number)[] = [0, 'my_tabs'],
  fieldValue: unknown = tabsValue,
  pageConfigOverride: PageTypeConfig = pageConfig,
) {
  return {
    ...render(
      <ConfigProvider config={pageConfigOverride}>
        <EditorStateProvider initialValues={valuesOf(sections)}>
          <ValidationProvider debounceMs={0}>
            <TabsField
              config={fieldConfig}
              path={path}
              value={fieldValue}
              errors={[]}
              onChange={() => {}}
              onBlur={() => {}}
            />
          </ValidationProvider>
        </EditorStateProvider>
      </ConfigProvider>
    ),
  }
}

function renderFieldRenderer(
  sections: Section[],
  fieldConfig: SectionConfigField,
  path: (string | number)[] = [0, 'my_tabs'],
  fieldValue: unknown = tabsValue,
  pageConfigOverride: PageTypeConfig = pageConfig,
) {
  return render(
    <ConfigProvider config={pageConfigOverride}>
      <EditorStateProvider initialValues={valuesOf(sections)}>
        <ValidationProvider debounceMs={0}>
          <FieldRenderer
            config={fieldConfig}
            path={path}
            value={fieldValue}
            errors={[]}
            onChange={() => {}}
            onBlur={() => {}}
          />
        </ValidationProvider>
      </EditorStateProvider>
    </ConfigProvider>
  )
}

const baseSections: Section[] = [
  {
    id: 'hero-1',
    handle: 'hero',
    values: {
      my_tabs: tabsValue,
    },
  },
]

describe('TabsField', () => {
  it('renders tab triggers for each tab config', () => {
    renderTabsField(baseSections)

    expect(screen.getByRole('tab', { name: 'Content' })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Settings' })).toBeInTheDocument()
  })

  it('renders label and description by default', () => {
    renderTabsField(baseSections)

    expect(screen.getByText('My Tabs')).toBeInTheDocument()
    expect(screen.getByText('Organize fields into tabs')).toBeInTheDocument()
  })

  it('shows the first tab fields by default', () => {
    renderTabsField(baseSections)

    expect(screen.getByLabelText('Heading')).toBeInTheDocument()
    expect(screen.getByLabelText('Body')).toBeInTheDocument()
  })

  it('shows field values from the active tab', () => {
    renderTabsField(baseSections)

    expect(screen.getByLabelText('Heading')).toHaveValue('Welcome')
    expect(screen.getByLabelText('Body')).toHaveValue('Lorem ipsum')
  })

  it('switches tabs and shows different fields', async () => {
    const user = userEvent.setup()
    renderTabsField(baseSections)

    // First tab is active by default
    expect(screen.getByLabelText('Heading')).toBeInTheDocument()

    // Click the Settings tab
    await user.click(screen.getByRole('tab', { name: 'Settings' }))

    // Settings tab fields should now be visible
    expect(screen.getByLabelText('Background Color')).toBeInTheDocument()
    expect(screen.getByLabelText('Background Color')).toHaveValue('#fff')
  })

  it('computes correct paths for sub-fields', () => {
    renderTabsField(baseSections)

    // The heading field inside content tab should have path [0, 'my_tabs', 'content', 'heading']
    // which produces id field-0.my_tabs.content.heading
    const headingInput = screen.getByLabelText('Heading')
    expect(headingInput.id).toBe('field-0.my_tabs.content.heading')

    const bodyInput = screen.getByLabelText('Body')
    expect(bodyInput.id).toBe('field-0.my_tabs.content.body')
  })

  it('handles empty tabs value gracefully', () => {
    const emptySections: Section[] = [
      {
        id: 'hero-1',
        handle: 'hero',
        values: { my_tabs: {} },
      },
    ]
    const emptyTaggedTabsValue = {} as TaggedTabsValue
    renderTabsField(emptySections, tabsConfig, [0, 'my_tabs'], emptyTaggedTabsValue)

    // Should still render tabs and fields, just with empty values
    expect(screen.getByRole('tab', { name: 'Content' })).toBeInTheDocument()
    expect(screen.getByLabelText('Heading')).toHaveValue('')
  })

  it('shows required indicator when field has required validation', () => {
    renderTabsField(baseSections, tabsConfigWithRequired)

    expect(screen.getByText('*')).toBeInTheDocument()
  })

  it('hides label when showTitle is false', () => {
    renderTabsField(baseSections, tabsConfigNoTitle)

    expect(screen.queryByText('My Tabs')).not.toBeInTheDocument()
    expect(screen.queryByText('Organize fields into tabs')).not.toBeInTheDocument()
    // But tabs themselves should still render
    expect(screen.getByRole('tab', { name: 'Content' })).toBeInTheDocument()
  })

  it('shows label when showTitle is true (default)', () => {
    renderTabsField(baseSections)

    expect(screen.getByText('My Tabs')).toBeInTheDocument()
  })

  it('generates unique id from path', () => {
    renderTabsField(baseSections)

    const tabsContainer = document.getElementById('field-0.my_tabs')
    expect(tabsContainer).toBeInTheDocument()
  })
})

describe('FieldRenderer integration with TabsField', () => {
  it('renders TabsField for config with type="tabs"', () => {
    renderFieldRenderer(baseSections, tabsConfig)

    expect(screen.getByRole('tab', { name: 'Content' })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Settings' })).toBeInTheDocument()
    expect(screen.getByText('My Tabs')).toBeInTheDocument()
  })

  it('renders nothing for config with type="tab"', () => {
    const tabConfig: SectionConfigField = {
      handle: 'content',
      label: 'Content',
      type: 'tab',
      fields: [
        { handle: 'heading', label: 'Heading', type: 'text' },
      ],
    }

    const { container } = renderFieldRenderer(
      baseSections,
      tabConfig,
      [0, 'my_tabs', 'content'],
      { heading: 'Test' },
    )

    expect(container.innerHTML).toBe('')
  })
})

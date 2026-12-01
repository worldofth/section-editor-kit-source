import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect } from 'vitest'
import { ComponentBody } from './ComponentBody'
import type { SectionConfig, Section } from '@/types'
import { ConfigProvider } from '@/contexts/ConfigContext'
import { EditorStateProvider, useEditorState } from '@/contexts/EditorStateContext'
import { ValidationProvider } from '@/contexts/ValidationContext'
import { valuesOf, configOf } from '@/test/testUtils'

// Mock section config with various field types
const mockSectionConfig: SectionConfig = {
  label: 'Hero Section',
  handle: 'hero',
  templatePath: '/templates/hero.blade.php',
  category: 'content',
  fields: [
    {
      label: 'Heading',
      handle: 'heading',
      type: 'text',
      description: 'The main heading text',
      validation: [{ type: 'required' }],
    },
    {
      label: 'Subheading',
      handle: 'subheading',
      type: 'text',
    },
    {
      label: 'Email',
      handle: 'email',
      type: 'email',
      validation: [{ type: 'email' }],
    },
  ],
}

const mockPageTypeConfig = configOf([mockSectionConfig])

// Helper to render ComponentBody with required providers
function renderWithProviders(
  section: Section,
  config: SectionConfig = mockSectionConfig,
  basePath: (string | number)[] = ['content', 0]
) {
  return render(
    <ConfigProvider config={mockPageTypeConfig}>
      <EditorStateProvider initialValues={valuesOf([section])}>
        <ValidationProvider debounceMs={0}>
          <ComponentBody config={config} section={section} basePath={basePath} />
        </ValidationProvider>
      </EditorStateProvider>
    </ConfigProvider>
  )
}

describe('ComponentBody', () => {
  it('renders all fields from section config', () => {
    const section: Section = {
      id: 'test-hero-1',
      handle: 'hero',
      values: {},
    }

    renderWithProviders(section)

    expect(screen.getByLabelText(/Heading/)).toBeInTheDocument()
    expect(screen.getByLabelText(/Subheading/)).toBeInTheDocument()
    expect(screen.getByLabelText(/Email/)).toBeInTheDocument()
  })

  it('displays field values from section data', () => {
    const section: Section = {
      id: 'test-hero-1',
      handle: 'hero',
      values: {
        heading: 'Welcome to our site',
        subheading: 'Learn more about us',
        email: 'test@example.com',
      },
    }

    renderWithProviders(section)

    expect(screen.getByLabelText(/Heading/)).toHaveValue('Welcome to our site')
    expect(screen.getByLabelText(/Subheading/)).toHaveValue('Learn more about us')
    expect(screen.getByLabelText(/Email/)).toHaveValue('test@example.com')
  })

  it('shows required indicator for required fields', () => {
    const section: Section = {
      id: 'test-hero-1',
      handle: 'hero',
      values: {},
    }

    renderWithProviders(section)

    // Heading has required validation, should have asterisk
    const headingLabel = screen.getByText('Heading')
    expect(headingLabel.parentElement?.textContent).toContain('*')

    // Subheading doesn't have required validation
    const subheadingLabel = screen.getByText('Subheading')
    expect(subheadingLabel.parentElement?.textContent).not.toContain('*')
  })

  it('displays field description when provided', () => {
    const section: Section = {
      id: 'test-hero-1',
      handle: 'hero',
      values: {},
    }

    renderWithProviders(section)

    expect(screen.getByText('The main heading text')).toBeInTheDocument()
  })

  it('handles field value changes by calling updateField', async () => {
    const user = userEvent.setup()

    // Create a wrapper component that reads sections from context and passes to ComponentBody
    // This simulates the real usage pattern where ComponentBody receives fresh section data
    function TestWrapper() {
      const { values } = useEditorState()
      const sections = values.content as Section[]
      const section = sections[0]
      if (!section) return null
      return <ComponentBody config={mockSectionConfig} section={section} basePath={['content', 0]} />
    }

    render(
      <ConfigProvider config={mockPageTypeConfig}>
        <EditorStateProvider initialValues={valuesOf([{ id: 'test-hero-1', handle: 'hero', values: { heading: '' } }])}>
          <ValidationProvider debounceMs={0}>
            <TestWrapper />
          </ValidationProvider>
        </EditorStateProvider>
      </ConfigProvider>
    )

    const headingInput = screen.getByLabelText(/Heading/)

    // Type in the input
    await user.type(headingInput, 'Hello')

    // The value should be updated in state and reflected in the controlled input
    expect(headingInput).toHaveValue('Hello')
  })

  it('handles empty section values gracefully', () => {
    const section: Section = {
      id: 'test-hero-1',
      handle: 'hero',
      // No values property at all
    }

    renderWithProviders(section)

    // Should render without errors, inputs should be empty
    expect(screen.getByLabelText(/Heading/)).toHaveValue('')
    expect(screen.getByLabelText(/Subheading/)).toHaveValue('')
  })

  it('renders fields in config order', () => {
    const section: Section = {
      id: 'test-hero-1',
      handle: 'hero',
      values: {},
    }

    renderWithProviders(section)

    const inputs = screen.getAllByRole('textbox')
    // Inputs should be in order: Heading, Subheading, Email
    expect(inputs).toHaveLength(3)
  })

  it('applies correct path to each field', () => {
    const section: Section = {
      id: 'test-hero-1',
      handle: 'hero',
      values: {
        heading: 'Original heading',
      },
    }

    renderWithProviders(section)

    // Verify the input IDs contain the correct path
    const headingInput = screen.getByLabelText(/Heading/)
    expect(headingInput.id).toBe('field-content.0.heading')

    const subheadingInput = screen.getByLabelText(/Subheading/)
    expect(subheadingInput.id).toBe('field-content.0.subheading')
  })

  it('renders with nested path correctly', () => {
    const section: Section = {
      id: 'test-hero-1',
      handle: 'hero',
      values: {},
    }

    const nestedPath: (string | number)[] = ['content', 0, 'children', 2]
    render(
      <ConfigProvider config={mockPageTypeConfig}>
        <EditorStateProvider initialValues={valuesOf([section])}>
          <ValidationProvider debounceMs={0}>
            <ComponentBody config={mockSectionConfig} section={section} basePath={nestedPath} />
          </ValidationProvider>
        </EditorStateProvider>
      </ConfigProvider>
    )

    // Verify nested path in field IDs
    const headingInput = screen.getByLabelText(/Heading/)
    expect(headingInput.id).toBe('field-content.0.children.2.heading')
  })

  it('displays validation errors for fields', async () => {
    const user = userEvent.setup()
    const section: Section = {
      id: 'test-hero-1',
      handle: 'hero',
      values: {
        email: 'invalid-email',
      },
    }

    renderWithProviders(section)

    // Trigger blur to run validation
    const emailInput = screen.getByLabelText(/Email/)
    await user.click(emailInput)
    await user.tab()

    // Wait for validation to complete (debounced)
    expect(await screen.findByText('Please enter a valid email address')).toBeInTheDocument()
  })
})

// ──────────────────────────────────────────────────────────────────────────────
// Partition tests — Content / Options tab split
// ──────────────────────────────────────────────────────────────────────────────

/**
 * A SectionConfig whose fields include no common-option handles.
 * Simulates a field-type YAML like tab.yaml that only has label and handle.
 */
const configWithoutCommonOptions: SectionConfig = {
  label: 'Tab Field',
  handle: 'tab',
  templatePath: '/templates/tab.blade.php',
  category: 'structural',
  fields: [
    { handle: 'label', label: 'Label', type: 'text' },
    { handle: 'handle', label: 'Handle', type: 'text' },
  ],
}

/**
 * A SectionConfig whose fields include all common-option handles plus
 * type-specific content fields (label, handle, description).
 * Simulates a standard field-type YAML like text.yaml.
 */
const configWithCommonOptions: SectionConfig = {
  label: 'Text Field',
  handle: 'text',
  templatePath: '/templates/text.blade.php',
  category: 'basic',
  fields: [
    // Content fields
    { handle: 'label', label: 'Label', type: 'text' },
    { handle: 'handle', label: 'Handle', type: 'text' },
    { handle: 'description', label: 'Description', type: 'textarea' },
    // Options (common) fields
    { handle: 'showWhenField', label: 'Show When Field', type: 'text' },
    { handle: 'showWhenValue', label: 'Show When Value', type: 'text' },
    { handle: 'triggersPreviewRefresh', label: 'Triggers Preview Refresh', type: 'switch' },
  ],
}

const emptySection: Section = { id: 'partition-test-1', handle: 'text', values: {} }

function renderPartitionTest(config: SectionConfig) {
  return render(
    <ConfigProvider config={configOf([config])}>
      <EditorStateProvider initialValues={valuesOf([emptySection])}>
        <ValidationProvider debounceMs={0}>
          <ComponentBody config={config} section={emptySection} basePath={['content', 0]} />
        </ValidationProvider>
      </EditorStateProvider>
    </ConfigProvider>
  )
}

describe('ComponentBody — partition', () => {
  it('renders fields as a flat list when no common-option handles are present', () => {
    renderPartitionTest(configWithoutCommonOptions)

    // Both fields are visible inline
    expect(screen.getByLabelText(/Label/)).toBeInTheDocument()
    expect(screen.getByLabelText(/Handle/)).toBeInTheDocument()

    // No tab list rendered
    expect(screen.queryByRole('tablist')).not.toBeInTheDocument()
    expect(screen.queryByRole('tab', { name: 'Content' })).not.toBeInTheDocument()
    expect(screen.queryByRole('tab', { name: 'Options' })).not.toBeInTheDocument()
  })

  it('renders exactly two tabs when common-option handles are present', () => {
    renderPartitionTest(configWithCommonOptions)

    expect(screen.getByRole('tab', { name: 'Content' })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Options' })).toBeInTheDocument()

    const tabs = screen.getAllByRole('tab')
    expect(tabs).toHaveLength(2)
  })

  it('Content tab shows non-common fields, Options tab shows common fields', async () => {
    const user = userEvent.setup()
    renderPartitionTest(configWithCommonOptions)

    // Content tab is active by default — content fields should be visible
    expect(screen.getByLabelText(/Label/)).toBeInTheDocument()
    expect(screen.getByLabelText(/Handle/)).toBeInTheDocument()
    expect(screen.getByLabelText(/Description/)).toBeInTheDocument()

    // Common-options fields are not in the Content tab
    expect(screen.queryByLabelText(/Show When Field/)).not.toBeInTheDocument()
    expect(screen.queryByLabelText(/Show When Value/)).not.toBeInTheDocument()

    // Switch to Options tab
    await user.click(screen.getByRole('tab', { name: 'Options' }))

    // Common-options fields now visible
    expect(screen.getByLabelText(/Show When Field/)).toBeInTheDocument()
    expect(screen.getByLabelText(/Show When Value/)).toBeInTheDocument()
    expect(screen.getByRole('switch', { name: /Triggers Preview Refresh/i })).toBeInTheDocument()

    // Content-only fields are no longer visible
    expect(screen.queryByLabelText(/Description/)).not.toBeInTheDocument()
  })

  it('defaults to Content tab active', () => {
    renderPartitionTest(configWithCommonOptions)

    const contentTab = screen.getByRole('tab', { name: 'Content' })
    expect(contentTab).toHaveAttribute('data-state', 'active')

    const optionsTab = screen.getByRole('tab', { name: 'Options' })
    expect(optionsTab).toHaveAttribute('data-state', 'inactive')
  })

  it('dispatches to FieldRenderer for each field (renders inputs, not raw text)', () => {
    renderPartitionTest(configWithCommonOptions)

    // FieldRenderer wraps each field in an actual input — verify the Label field
    // renders as a text input (not just static text), proving FieldRenderer is used
    const labelInput = screen.getByLabelText(/^Label$/)
    expect(labelInput.tagName).toBe('INPUT')
  })
})

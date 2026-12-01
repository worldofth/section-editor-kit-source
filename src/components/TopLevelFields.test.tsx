import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { TopLevelFields } from './TopLevelFields'
import { ConfigProvider } from '@/contexts/ConfigContext'
import { EditorStateProvider } from '@/contexts/EditorStateContext'
import { ValidationProvider } from '@/contexts/ValidationContext'
import type { PageTypeConfig } from '@/types'

/**
 * A PageTypeConfig whose fields include no common-option handles.
 * Simulates a structural field-type YAML (like tab.yaml or sections.yaml)
 * that has only label, handle, and a type-specific field.
 */
const configWithoutCommonOptions: PageTypeConfig = {
  fields: [
    { handle: 'label', label: 'Label', type: 'text' },
    { handle: 'handle', label: 'Handle', type: 'text' },
    { handle: 'showTitle', label: 'Show Title', type: 'switch' },
  ],
}

/**
 * A PageTypeConfig whose fields include all five common-option handles.
 * Simulates a standard field-type YAML (like text.yaml).
 */
const configWithCommonOptions: PageTypeConfig = {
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

function renderWithProviders(config: PageTypeConfig) {
  return render(
    <ConfigProvider config={config}>
      <EditorStateProvider initialValues={{}}>
        <ValidationProvider debounceMs={0}>
          <TopLevelFields />
        </ValidationProvider>
      </EditorStateProvider>
    </ConfigProvider>
  )
}

describe('TopLevelFields — partition', () => {
  it('renders fields as a flat list when no common-option handles are present', () => {
    renderWithProviders(configWithoutCommonOptions)

    // All fields visible inline
    expect(screen.getByLabelText(/Label/)).toBeInTheDocument()
    expect(screen.getByLabelText(/Handle/)).toBeInTheDocument()
    expect(screen.getByRole('switch', { name: /Show Title/i })).toBeInTheDocument()

    // No tab list rendered
    expect(screen.queryByRole('tablist')).not.toBeInTheDocument()
    expect(screen.queryByRole('tab', { name: 'Content' })).not.toBeInTheDocument()
    expect(screen.queryByRole('tab', { name: 'Options' })).not.toBeInTheDocument()
  })

  it('renders exactly two tabs when common-option handles are present', () => {
    renderWithProviders(configWithCommonOptions)

    expect(screen.getByRole('tab', { name: 'Content' })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Options' })).toBeInTheDocument()

    const tabs = screen.getAllByRole('tab')
    expect(tabs).toHaveLength(2)
  })

  it('Content tab shows non-common fields, Options tab shows common fields', async () => {
    const user = userEvent.setup()
    renderWithProviders(configWithCommonOptions)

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
    renderWithProviders(configWithCommonOptions)

    const contentTab = screen.getByRole('tab', { name: 'Content' })
    expect(contentTab).toHaveAttribute('data-state', 'active')

    const optionsTab = screen.getByRole('tab', { name: 'Options' })
    expect(optionsTab).toHaveAttribute('data-state', 'inactive')
  })

  it('dispatches to FieldRenderer for each field (renders inputs, not raw text)', () => {
    renderWithProviders(configWithCommonOptions)

    // FieldRenderer wraps each field in an actual input — verify the Label field
    // renders as a text input (not just static text), proving FieldRenderer is used
    const labelInput = screen.getByLabelText(/^Label$/)
    expect(labelInput.tagName).toBe('INPUT')
  })
})

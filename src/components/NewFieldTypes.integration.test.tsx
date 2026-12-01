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
 * Integration test for new field types.
 *
 * Uses a simplified showcase config with a representative subset of field types:
 *   - text (pageTitle) — standard input
 *   - email (contactEmail) — standard input with validation
 *   - textarea (description) — multi-line with maxLength character count
 *   - switch (showNavigation) — boolean toggle
 *   - select (layoutStyle) — dropdown
 *
 * This exercises the rendering pipeline for new field types without
 * exhaustively testing every single one (unit tests cover individual fields).
 */

const showcaseSectionConfig: SectionConfig = {
  handle: 'showcase',
  label: 'Field Showcase',
  category: 'examples',
  fields: [
    {
      handle: 'pageTitle',
      label: 'Page Title',
      type: 'text',
      description: 'The main title displayed at the top of the page',
      validation: [{ type: 'required', message: 'Page title is required' }],
    },
    {
      handle: 'contactEmail',
      label: 'Contact Email',
      type: 'email',
      description: 'Public contact email shown in the footer',
      validation: [
        { type: 'required' },
        { type: 'email', message: 'Please enter a valid email address' },
      ],
    },
    {
      handle: 'description',
      label: 'Description',
      type: 'textarea',
      description: 'Detailed description with a 500 character limit',
      options: { maxLength: 500 },
    },
    {
      handle: 'showNavigation',
      label: 'Show Navigation',
      type: 'switch',
      description: 'Display the navigation bar above this section',
    },
    {
      handle: 'layoutStyle',
      label: 'Layout Style',
      type: 'select',
      description: 'Choose how the content is arranged on the page',
      options: {
        options: [
          { label: 'Single Column', value: 'single' },
          { label: 'Two Columns', value: 'two-col' },
          { label: 'Three Columns', value: 'three-col' },
          { label: 'Grid', value: 'grid' },
        ],
      },
    },
  ],
}

const pageConfig: PageTypeConfig = {
  fields: [
    { handle: 'content', label: 'Content', type: 'sections' as const, sections: [showcaseSectionConfig] },
  ],
}

function renderWithProviders(sections: Section[] = []) {
  return render(
    <ConfigProvider config={pageConfig}>
      <EditorStateProvider initialValues={valuesOf(sections)}>
        <ValidationProvider debounceMs={0}>
          <TopLevelFields />
        </ValidationProvider>
      </EditorStateProvider>
    </ConfigProvider>
  )
}

function createShowcaseSection(): Section[] {
  return [
    {
      id: 'showcase-1',
      handle: 'showcase',
      values: {
        pageTitle: 'Welcome Page',
        contactEmail: 'hello@example.com',
        description: 'A sample description for testing purposes.',
        showNavigation: 'true',
        layoutStyle: 'two-col',
      },
    },
  ]
}

describe('New field types integration', () => {
  describe('rendering with showcase config', () => {
    it('renders the showcase section label', () => {
      renderWithProviders(createShowcaseSection())
      expect(screen.getByText('Field Showcase')).toBeInTheDocument()
    })

    it('shows text field with pre-populated value when expanded', async () => {
      const user = userEvent.setup()
      renderWithProviders(createShowcaseSection())

      await user.click(screen.getByText('Field Showcase'))
      expect(screen.getByLabelText(/Page Title/)).toHaveValue('Welcome Page')
    })

    it('shows email field with pre-populated value when expanded', async () => {
      const user = userEvent.setup()
      renderWithProviders(createShowcaseSection())

      await user.click(screen.getByText('Field Showcase'))
      expect(screen.getByLabelText(/Contact Email/)).toHaveValue('hello@example.com')
    })

    it('shows textarea with pre-populated value when expanded', async () => {
      const user = userEvent.setup()
      renderWithProviders(createShowcaseSection())

      await user.click(screen.getByText('Field Showcase'))
      expect(screen.getByLabelText('Description')).toHaveValue(
        'A sample description for testing purposes.'
      )
    })

    it('shows switch field with its label when expanded', async () => {
      const user = userEvent.setup()
      renderWithProviders(createShowcaseSection())

      await user.click(screen.getByText('Field Showcase'))
      expect(screen.getByLabelText('Show Navigation')).toBeInTheDocument()
    })
  })

  describe('add section and verify empty defaults', () => {
    it('adds a showcase section from empty state', async () => {
      const user = userEvent.setup()
      renderWithProviders([])

      expect(screen.getByText('No sections added yet. Add one below to get started.')).toBeInTheDocument()

      await user.click(screen.getByText('Add Field Showcase'))

      await waitFor(() => {
        expect(screen.queryByText('No sections added yet. Add one below to get started.')).not.toBeInTheDocument()
        expect(screen.getByText('Field Showcase')).toBeInTheDocument()
      })
    })

    it('new section has empty field values', async () => {
      const user = userEvent.setup()
      renderWithProviders([])

      await user.click(screen.getByText('Add Field Showcase'))

      // Newly added sections auto-expand (ComponentList auto-expand logic)
      await waitFor(() => {
        expect(screen.getByLabelText(/Page Title/)).toHaveValue('')
      })

      expect(screen.getByLabelText(/Contact Email/)).toHaveValue('')
      expect(screen.getByLabelText('Description')).toHaveValue('')
    })
  })

  describe('fill various field types and verify state', () => {
    it('edits text field and reflects new value', async () => {
      const user = userEvent.setup()
      renderWithProviders(createShowcaseSection())

      await user.click(screen.getByText('Field Showcase'))

      const pageTitleInput = screen.getByLabelText(/Page Title/)
      await user.clear(pageTitleInput)
      await user.type(pageTitleInput, 'Updated Title')

      expect(pageTitleInput).toHaveValue('Updated Title')
    })

    it('edits email field and reflects new value', async () => {
      const user = userEvent.setup()
      renderWithProviders(createShowcaseSection())

      await user.click(screen.getByText('Field Showcase'))

      const emailInput = screen.getByLabelText(/Contact Email/)
      await user.clear(emailInput)
      await user.type(emailInput, 'new@example.com')

      expect(emailInput).toHaveValue('new@example.com')
    })

    it('edits textarea and reflects new value', async () => {
      const user = userEvent.setup()
      renderWithProviders(createShowcaseSection())

      await user.click(screen.getByText('Field Showcase'))

      const descriptionInput = screen.getByLabelText('Description')
      await user.clear(descriptionInput)
      await user.type(descriptionInput, 'New description text')

      expect(descriptionInput).toHaveValue('New description text')
    })
  })

  describe('textarea maxLength character count', () => {
    it('shows character count for empty textarea', async () => {
      const user = userEvent.setup()
      const sections: Section[] = [
        {
          id: 'showcase-1',
          handle: 'showcase',
          values: {
            pageTitle: '',
            contactEmail: '',
            description: '',
            showNavigation: 'false',
            layoutStyle: '',
          },
        },
      ]
      renderWithProviders(sections)

      await user.click(screen.getByText('Field Showcase'))
      expect(screen.getByText('0/500')).toBeInTheDocument()
    })

    it('shows character count matching pre-populated value length', async () => {
      const user = userEvent.setup()
      renderWithProviders(createShowcaseSection())

      await user.click(screen.getByText('Field Showcase'))

      // "A sample description for testing purposes." is 42 characters
      expect(screen.getByText('42/500')).toBeInTheDocument()
    })

    it('updates character count as user types', async () => {
      const user = userEvent.setup()
      const sections: Section[] = [
        {
          id: 'showcase-1',
          handle: 'showcase',
          values: {
            pageTitle: '',
            contactEmail: '',
            description: '',
            showNavigation: 'false',
            layoutStyle: '',
          },
        },
      ]
      renderWithProviders(sections)

      await user.click(screen.getByText('Field Showcase'))

      expect(screen.getByText('0/500')).toBeInTheDocument()

      const descriptionInput = screen.getByLabelText('Description')
      await user.type(descriptionInput, 'Hello')

      expect(screen.getByText('5/500')).toBeInTheDocument()
    })
  })
})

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
 * Integration test for recursive nesting.
 *
 * Uses a 3-level config structure:
 *   Hero (root)
 *     heading: text
 *     tabs: children (multiple: true)
 *       Tab (nested)
 *         tab_title: text
 *         cta: children (multiple: false)
 *           Button (nested, single)
 *             btn_text: text
 *             btn_url: text
 *
 * This exercises the full recursion path:
 *   TopLevelFields -> SectionsField -> ComponentList -> ComponentCard -> ComponentBody -> FieldRenderer
 *     -> ChildrenField (multiple) -> ComponentList -> ComponentCard -> ComponentBody
 *     -> FieldRenderer -> ChildrenField (single) -> SingleChildrenField -> ComponentBody
 *     -> FieldRenderer -> TextField
 */

const buttonSectionConfig: SectionConfig = {
  handle: 'button',
  label: 'Button',
  category: 'Actions',
  fields: [
    { handle: 'btn_text', label: 'Button Text', type: 'text' },
    { handle: 'btn_url', label: 'Button URL', type: 'text' },
  ],
}

const tabSectionConfig: SectionConfig = {
  handle: 'tab',
  label: 'Tab',
  category: 'Layout',
  fields: [
    { handle: 'tab_title', label: 'Tab Title', type: 'text' },
    {
      handle: 'cta',
      label: 'Call to Action',
      type: 'children',
      multiple: false,
      sections: [buttonSectionConfig],
    },
  ],
}

const heroSectionConfig: SectionConfig = {
  handle: 'hero',
  label: 'Hero Section',
  category: 'Content',
  fields: [
    { handle: 'heading', label: 'Heading', type: 'text' },
    {
      handle: 'tabs',
      label: 'Tab Items',
      type: 'children',
      multiple: true,
      sections: [tabSectionConfig],
    },
  ],
}

const pageConfig: PageTypeConfig = {
  fields: [
    { handle: 'content', label: 'Content', type: 'sections' as const, sections: [heroSectionConfig] },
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

// 3-level deep section data: Hero -> Tab (with Button)
function createFullSectionData(): Section[] {
  return [
    {
      id: 'hero-1',
      handle: 'hero',
      values: {
        heading: 'Welcome to our site',
        tabs: [
          {
            id: 'tab-1',
            handle: 'tab',
            values: {
              tab_title: 'Getting Started',
              cta: [{
                id: 'btn-1',
                handle: 'button',
                values: { btn_text: 'Learn More', btn_url: '/learn' },
              }],
            },
          },
          {
            id: 'tab-2',
            handle: 'tab',
            values: {
              tab_title: 'Advanced',
              cta: [{
                id: 'btn-2',
                handle: 'button',
                values: { btn_text: 'Explore', btn_url: '/explore' },
              }],
            },
          },
        ],
      },
    },
  ]
}

describe('Recursive nesting integration', () => {
  describe('rendering 3 levels deep', () => {
    it('renders the root Hero section', () => {
      renderWithProviders(createFullSectionData())
      expect(screen.getByText('Hero Section')).toBeInTheDocument()
    })

    it('shows root-level text field when hero accordion is expanded', async () => {
      const user = userEvent.setup()
      renderWithProviders(createFullSectionData())

      await user.click(screen.getByText('Hero Section'))
      expect(screen.getByLabelText('Heading')).toHaveValue('Welcome to our site')
    })

    it('shows nested Tab Items label and tab accordions inside hero', async () => {
      const user = userEvent.setup()
      renderWithProviders(createFullSectionData())

      await user.click(screen.getByText('Hero Section'))

      expect(screen.getByText('Tab Items')).toBeInTheDocument()
      const tabLabels = screen.getAllByText('Tab')
      expect(tabLabels.length).toBe(2)
    })

    it('shows tab fields when a nested tab accordion is expanded', async () => {
      const user = userEvent.setup()
      renderWithProviders(createFullSectionData())

      // Expand hero
      await user.click(screen.getByText('Hero Section'))

      // Expand first tab
      const tabTriggers = screen.getAllByText('Tab')
      await user.click(tabTriggers[0])

      expect(screen.getByLabelText('Tab Title')).toHaveValue('Getting Started')
    })

    it('shows the single-child fields directly inside a tab', async () => {
      const user = userEvent.setup()
      renderWithProviders(createFullSectionData())

      await user.click(screen.getByText('Hero Section'))

      const tabTriggers = screen.getAllByText('Tab')
      await user.click(tabTriggers[0])

      // The single children field label
      expect(screen.getByText('Call to Action')).toBeInTheDocument()
      // Single mode renders fields directly (no accordion to click)
      expect(screen.getByLabelText('Button Text')).toBeInTheDocument()
    })

    it('shows 3rd-level button fields when tab accordion is expanded', async () => {
      const user = userEvent.setup()
      renderWithProviders(createFullSectionData())

      // Expand hero
      await user.click(screen.getByText('Hero Section'))

      // Expand first tab
      const tabTriggers = screen.getAllByText('Tab')
      await user.click(tabTriggers[0])

      // Single child fields are always visible (no accordion to expand)
      expect(screen.getByLabelText('Button Text')).toHaveValue('Learn More')
      expect(screen.getByLabelText('Button URL')).toHaveValue('/learn')
    })
  })

  describe('editing at each level', () => {
    it('edits a root-level field', async () => {
      const user = userEvent.setup()
      renderWithProviders(createFullSectionData())

      await user.click(screen.getByText('Hero Section'))

      const headingInput = screen.getByLabelText('Heading')
      await user.clear(headingInput)
      await user.type(headingInput, 'New Heading')

      expect(headingInput).toHaveValue('New Heading')
    })

    it('edits a 2nd-level field in a tab', async () => {
      const user = userEvent.setup()
      renderWithProviders(createFullSectionData())

      await user.click(screen.getByText('Hero Section'))
      const tabTriggers = screen.getAllByText('Tab')
      await user.click(tabTriggers[0])

      const tabTitleInput = screen.getByLabelText('Tab Title')
      await user.clear(tabTitleInput)
      await user.type(tabTitleInput, 'Updated Tab')

      expect(tabTitleInput).toHaveValue('Updated Tab')
    })

    it('edits a 3rd-level field in a button', async () => {
      const user = userEvent.setup()
      renderWithProviders(createFullSectionData())

      await user.click(screen.getByText('Hero Section'))
      const tabTriggers = screen.getAllByText('Tab')
      await user.click(tabTriggers[0])

      // Single child fields are always visible (no accordion to expand)
      const btnTextInput = screen.getByLabelText('Button Text')
      await user.clear(btnTextInput)
      await user.type(btnTextInput, 'Click Here')

      expect(btnTextInput).toHaveValue('Click Here')
    })
  })

  describe('add/remove at nested levels', () => {
    it('adds a new tab to the multiple children field', async () => {
      const user = userEvent.setup()
      renderWithProviders(createFullSectionData())

      await user.click(screen.getByText('Hero Section'))

      // Initially 2 tabs
      expect(screen.getAllByText('Tab').length).toBe(2)

      // Click Add Tab (single section type => direct add)
      await user.click(screen.getByText('Add Tab'))

      // Now 3 tabs
      await waitFor(() => {
        expect(screen.getAllByText('Tab').length).toBe(3)
      })
    })

    it('removes a tab from the multiple children field', async () => {
      const user = userEvent.setup()
      renderWithProviders(createFullSectionData())

      await user.click(screen.getByText('Hero Section'))

      // 2 tabs initially
      expect(screen.getAllByText('Tab').length).toBe(2)

      // Click remove on first tab, then confirm
      const removeButtons = screen.getAllByLabelText('Remove Tab')
      await user.click(removeButtons[0])

      // Confirm removal
      const confirmButton = screen.getByLabelText('Confirm remove Tab')
      await user.click(confirmButton)

      // Now only 1 tab
      await waitFor(() => {
        expect(screen.getAllByText('Tab').length).toBe(1)
      })
    })

    it('duplicates a tab in the multiple children field', async () => {
      const user = userEvent.setup()
      renderWithProviders(createFullSectionData())

      await user.click(screen.getByText('Hero Section'))

      expect(screen.getAllByText('Tab').length).toBe(2)

      const duplicateButtons = screen.getAllByLabelText('Duplicate Tab')
      await user.click(duplicateButtons[0])

      await waitFor(() => {
        expect(screen.getAllByText('Tab').length).toBe(3)
      })
    })

    it('starts with empty tabs and adds a first tab', async () => {
      const user = userEvent.setup()
      const sections: Section[] = [
        {
          id: 'hero-1',
          handle: 'hero',
          values: { heading: 'Test', tabs: [] },
        },
      ]
      renderWithProviders(sections)

      await user.click(screen.getByText('Hero Section'))

      expect(screen.getByText('No sections added yet. Add one below to get started.')).toBeInTheDocument()

      await user.click(screen.getByText('Add Tab'))

      await waitFor(() => {
        expect(screen.queryByText('No sections added yet. Add one below to get started.')).not.toBeInTheDocument()
        expect(screen.getByText('Tab')).toBeInTheDocument()
      })
    })
  })

  describe('single child auto-creation', () => {
    it('auto-creates button section when tab has no cta value', async () => {
      const user = userEvent.setup()
      const sections: Section[] = [
        {
          id: 'hero-1',
          handle: 'hero',
          values: {
            heading: 'Test',
            tabs: [
              {
                id: 'tab-1',
                handle: 'tab',
                values: { tab_title: 'My Tab' },
                // cta is missing - should be auto-created
              },
            ],
          },
        },
      ]
      renderWithProviders(sections)

      await user.click(screen.getByText('Hero Section'))
      const tabTrigger = screen.getByText('Tab')
      await user.click(tabTrigger)

      // Button fields should be auto-created and rendered directly
      await waitFor(() => {
        expect(screen.getByLabelText('Button Text')).toBeInTheDocument()
      })
    })
  })

  describe('multiple tabs with independent content', () => {
    it('each tab has its own field values', async () => {
      const user = userEvent.setup()
      renderWithProviders(createFullSectionData())

      await user.click(screen.getByText('Hero Section'))

      // Expand first tab
      const tabTriggers = screen.getAllByText('Tab')
      await user.click(tabTriggers[0])

      // First tab has "Getting Started"
      const tabTitleInputs = screen.getAllByLabelText('Tab Title')
      expect(tabTitleInputs[0]).toHaveValue('Getting Started')

      // Expand second tab
      await user.click(tabTriggers[1])

      // Second tab has "Advanced"
      const allTabTitleInputs = screen.getAllByLabelText('Tab Title')
      expect(allTabTitleInputs[0]).toHaveValue('Getting Started')
      expect(allTabTitleInputs[1]).toHaveValue('Advanced')
    })

    it('each tab button has independent values', async () => {
      const user = userEvent.setup()
      renderWithProviders(createFullSectionData())

      await user.click(screen.getByText('Hero Section'))

      // Expand both tabs
      const tabTriggers = screen.getAllByText('Tab')
      await user.click(tabTriggers[0])
      await user.click(tabTriggers[1])

      // Single child fields are always visible (no accordion to expand)
      const btnTextInputs = screen.getAllByLabelText('Button Text')
      expect(btnTextInputs[0]).toHaveValue('Learn More')
      expect(btnTextInputs[1]).toHaveValue('Explore')

      const btnUrlInputs = screen.getAllByLabelText('Button URL')
      expect(btnUrlInputs[0]).toHaveValue('/learn')
      expect(btnUrlInputs[1]).toHaveValue('/explore')
    })
  })

  describe('nested DnD context isolation', () => {
    it('renders drag handles at the tab level (nested ComponentList)', async () => {
      const user = userEvent.setup()
      renderWithProviders(createFullSectionData())

      await user.click(screen.getByText('Hero Section'))

      // Tab-level cards should have drag handles
      const duplicateButtons = screen.getAllByLabelText('Duplicate Tab')
      expect(duplicateButtons.length).toBe(2)
    })

    it('does not render drag handles on single children (Button)', async () => {
      const user = userEvent.setup()
      renderWithProviders(createFullSectionData())

      await user.click(screen.getByText('Hero Section'))
      const tabTriggers = screen.getAllByText('Tab')
      await user.click(tabTriggers[0])

      // The Button accordion (single children) should NOT have duplicate/remove buttons
      expect(screen.queryByLabelText('Duplicate Button')).not.toBeInTheDocument()
      expect(screen.queryByLabelText('Remove Button')).not.toBeInTheDocument()
    })
  })
})

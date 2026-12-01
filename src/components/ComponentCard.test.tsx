import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { DndContext } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { ComponentCard } from './ComponentCard'
import { Accordion } from '@/components/ui/accordion'
import type { SectionConfig, Section } from '@/types'
import { ConfigProvider } from '@/contexts/ConfigContext'
import { EditorStateProvider } from '@/contexts/EditorStateContext'
import { ValidationProvider } from '@/contexts/ValidationContext'
import { valuesOf, sectionsOf, configOf } from '@/test/testUtils'
import { TestCmsProvider } from '@/test/TestCmsProvider'
import { toast } from 'sonner'

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
  },
}))

const mockApiFetch = vi.fn()

const mockHeroConfig: SectionConfig = {
  label: 'Hero Section',
  handle: 'hero',
  templatePath: '/templates/hero.blade.php',
  category: 'content',
  fields: [
    {
      label: 'Heading',
      handle: 'heading',
      type: 'text',
    },
    {
      label: 'Subheading',
      handle: 'subheading',
      type: 'text',
    },
  ],
}

const mockPageTypeConfig = configOf([mockHeroConfig])

beforeEach(() => {
  mockApiFetch.mockReset()
  vi.mocked(toast.success).mockReset()
  vi.mocked(toast.error).mockReset()
  vi.mocked(toast.info).mockReset()
})

function renderWithProviders(
  section: Section,
  index: number = 0,
  parentPath: (string | number)[] = ['content'],
  initialSections: Section[] = [section],
  options?: {
    showDragHandle?: boolean
    showActions?: boolean
  }
) {
  const items = initialSections.map((s) => s.id)
  return render(
    <TestCmsProvider apiFetch={mockApiFetch}>
      <ConfigProvider config={mockPageTypeConfig}>
        <EditorStateProvider initialValues={valuesOf(initialSections)}>
          <ValidationProvider debounceMs={0}>
            <DndContext>
              <SortableContext items={items} strategy={verticalListSortingStrategy}>
                <Accordion type="multiple" defaultValue={[section.id]}>
                  <ComponentCard
                    section={section}
                    index={index}
                    parentPath={parentPath}
                    {...options}
                  />
                </Accordion>
              </SortableContext>
            </DndContext>
          </ValidationProvider>
        </EditorStateProvider>
      </ConfigProvider>
    </TestCmsProvider>
  )
}

describe('ComponentCard', () => {
  it('renders section label in accordion trigger', () => {
    const section: Section = {
      id: 'test-hero-1',
      handle: 'hero',
      values: {},
    }

    renderWithProviders(section)

    expect(screen.getByText('Hero Section')).toBeInTheDocument()
  })

  it('renders fields when accordion is expanded', () => {
    const section: Section = {
      id: 'test-hero-1',
      handle: 'hero',
      values: {
        heading: 'Welcome',
        subheading: 'Learn more',
      },
    }

    renderWithProviders(section)

    expect(screen.getByLabelText(/Heading/)).toHaveValue('Welcome')
    expect(screen.getByLabelText(/Subheading/)).toHaveValue('Learn more')
  })

  it('renders error state for unknown section handle', () => {
    const section: Section = {
      id: 'test-unknown-1',
      handle: 'unknown-section',
      values: {},
    }

    renderWithProviders(section)

    expect(screen.getByText(/Unknown section type: unknown-section/)).toBeInTheDocument()
  })

  it('shows drag handle by default', () => {
    const section: Section = {
      id: 'test-hero-1',
      handle: 'hero',
      values: {},
    }

    const { container } = renderWithProviders(section)

    expect(container.querySelector('.lucide-grip-vertical')).toBeInTheDocument()
  })

  it('hides drag handle when showDragHandle is false', () => {
    const section: Section = {
      id: 'test-hero-1',
      handle: 'hero',
      values: {},
    }

    const { container } = renderWithProviders(section, 0, [], [section], {
      showDragHandle: false,
    })

    expect(container.querySelector('.lucide-grip-vertical')).not.toBeInTheDocument()
  })

  it('shows action buttons by default', () => {
    const section: Section = {
      id: 'test-hero-1',
      handle: 'hero',
      values: {},
    }

    renderWithProviders(section)

    expect(screen.getByRole('button', { name: /duplicate hero section/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /remove hero section/i })).toBeInTheDocument()
  })

  it('hides action buttons when showActions is false', () => {
    const section: Section = {
      id: 'test-hero-1',
      handle: 'hero',
      values: {},
    }

    renderWithProviders(section, 0, [], [section], {
      showActions: false,
    })

    expect(screen.queryByRole('button', { name: /duplicate/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /remove/i })).not.toBeInTheDocument()
  })

  it('applies sortable transform style to the accordion item', () => {
    const section: Section = {
      id: 'test-hero-1',
      handle: 'hero',
      values: {},
    }

    // useSortable applies ref and style to the AccordionItem.
    // When not dragging, transform should be null (no inline transform).
    const { container } = renderWithProviders(section)

    const accordionItem = container.querySelector('[data-state]')
    expect(accordionItem).toBeInTheDocument()
  })

  it('calculates basePath correctly as parentPath + index', () => {
    const section: Section = {
      id: 'test-hero-1',
      handle: 'hero',
      values: {},
    }

    // Using a nested path: parentPath = [0, 'tabs'], index = 2
    // Expected basePath = [0, 'tabs', 2]
    // Field path would then be [0, 'tabs', 2, 'heading']
    renderWithProviders(section, 2, [0, 'tabs'])

    const headingInput = screen.getByLabelText(/Heading/)
    expect(headingInput.id).toBe('field-0.tabs.2.heading')
  })

  it('calls duplicateSection with correct path and index', async () => {
    const user = userEvent.setup()
    const section: Section = {
      id: 'test-hero-1',
      handle: 'hero',
      values: { heading: 'Test' },
    }

    // Start with one section, clicking duplicate should add another
    render(
      <ConfigProvider config={mockPageTypeConfig}>
        <EditorStateProvider initialValues={valuesOf([section])}>
          <ValidationProvider debounceMs={0}>
            <DndContext>
              <TestDuplicateWrapper section={section} />
            </DndContext>
          </ValidationProvider>
        </EditorStateProvider>
      </ConfigProvider>
    )

    // Initially should have 1 item
    expect(screen.getByText('Section count: 1')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /duplicate hero section/i }))

    // After duplicate, should have 2 items
    expect(screen.getByText('Section count: 2')).toBeInTheDocument()
  })

  it('shows inline delete confirmation when remove is clicked', async () => {
    const user = userEvent.setup()
    const section: Section = {
      id: 'test-hero-1',
      handle: 'hero',
      values: {},
    }

    renderWithProviders(section)

    // Click the remove button to trigger confirmation
    await user.click(screen.getByRole('button', { name: /remove hero section/i }))

    // Should show confirm and cancel buttons instead of duplicate/remove
    expect(screen.getByRole('button', { name: /confirm remove hero section/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /cancel remove hero section/i })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^duplicate hero section$/i })).not.toBeInTheDocument()
  })

  it('cancels delete confirmation and returns to normal state', async () => {
    const user = userEvent.setup()
    const section: Section = {
      id: 'test-hero-1',
      handle: 'hero',
      values: {},
    }

    renderWithProviders(section)

    // Enter confirmation mode
    await user.click(screen.getByRole('button', { name: /remove hero section/i }))

    // Cancel
    await user.click(screen.getByRole('button', { name: /cancel remove hero section/i }))

    // Should return to normal state
    expect(screen.getByRole('button', { name: /duplicate hero section/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /remove hero section/i })).toBeInTheDocument()
  })

  it('removes section after confirming delete', async () => {
    const user = userEvent.setup()
    const section: Section = {
      id: 'test-hero-1',
      handle: 'hero',
      values: { heading: 'Test' },
    }

    render(
      <ConfigProvider config={mockPageTypeConfig}>
        <EditorStateProvider initialValues={valuesOf([section, { ...section, id: 'test-hero-2' }])}>
          <ValidationProvider debounceMs={0}>
            <DndContext>
              <TestRemoveWrapper />
            </DndContext>
          </ValidationProvider>
        </EditorStateProvider>
      </ConfigProvider>
    )

    // Initially should have 2 items
    expect(screen.getByText('Section count: 2')).toBeInTheDocument()

    // Click remove on the first one (enters confirmation mode)
    const removeButtons = screen.getAllByRole('button', { name: /remove hero section/i })
    await user.click(removeButtons[0])

    // Confirm the delete
    await user.click(screen.getByRole('button', { name: /confirm remove hero section/i }))

    // After confirmed remove, should have 1 item
    expect(screen.getByText('Section count: 1')).toBeInTheDocument()
  })

  it('generates unique accordion value for each card', () => {
    const section1: Section = { id: 'test-hero-1', handle: 'hero', values: {} }
    const section2: Section = { id: 'test-hero-2', handle: 'hero', values: {} }

    render(
      <ConfigProvider config={mockPageTypeConfig}>
        <EditorStateProvider initialValues={valuesOf([section1, section2])}>
          <ValidationProvider debounceMs={0}>
            <DndContext>
              <SortableContext items={[section1.id, section2.id]} strategy={verticalListSortingStrategy}>
                <Accordion type="multiple" defaultValue={[section1.id, section2.id]}>
                  <ComponentCard section={section1} index={0} parentPath={['content']} />
                  <ComponentCard section={section2} index={1} parentPath={['content']} />
                </Accordion>
              </SortableContext>
            </DndContext>
          </ValidationProvider>
        </EditorStateProvider>
      </ConfigProvider>
    )

    // Both sections should be visible (both expanded by default)
    const headingInputs = screen.getAllByLabelText(/Heading/)
    expect(headingInputs).toHaveLength(2)
  })

  describe('inline section visual distinction (isInline prop)', () => {
    it('does NOT render "Inline" badge when isInline is false (default)', () => {
      const section: Section = {
        id: 'test-hero-1',
        handle: 'hero',
        values: {},
      }

      renderWithProviders(section)

      expect(screen.queryByText('Inline')).not.toBeInTheDocument()
    })

    it('renders "Inline" badge when isInline is true', () => {
      const section: Section = {
        id: 'test-hero-1',
        handle: 'hero',
        values: {},
      }

      const items = [section.id]
      render(
        <ConfigProvider config={mockPageTypeConfig}>
          <EditorStateProvider initialValues={valuesOf([section])}>
            <ValidationProvider debounceMs={0}>
              <DndContext>
                <SortableContext items={items} strategy={verticalListSortingStrategy}>
                  <Accordion type="multiple" defaultValue={[section.id]}>
                    <ComponentCard
                      section={section}
                      index={0}
                      parentPath={['content']}
                      isInline={true}
                    />
                  </Accordion>
                </SortableContext>
              </DndContext>
            </ValidationProvider>
          </EditorStateProvider>
        </ConfigProvider>
      )

      expect(screen.getByText('Inline')).toBeInTheDocument()
    })

    it('does NOT show nested field count warning in delete confirm for non-inline section', async () => {
      const user = userEvent.setup()
      const section: Section = {
        id: 'test-hero-1',
        handle: 'hero',
        values: {},
      }

      renderWithProviders(section)

      await user.click(screen.getByRole('button', { name: /remove hero section/i }))

      // Non-inline: no field-count warning should appear
      expect(screen.queryByText(/fields? lost/i)).not.toBeInTheDocument()
    })

    it('shows nested field count warning in delete confirm for inline section with fields', async () => {
      const user = userEvent.setup()
      const section: Section = {
        id: 'test-hero-1',
        handle: 'hero',
        values: {},
      }

      const items = [section.id]
      render(
        <ConfigProvider config={mockPageTypeConfig}>
          <EditorStateProvider initialValues={valuesOf([section])}>
            <ValidationProvider debounceMs={0}>
              <DndContext>
                <SortableContext items={items} strategy={verticalListSortingStrategy}>
                  <Accordion type="multiple" defaultValue={[section.id]}>
                    <ComponentCard
                      section={section}
                      index={0}
                      parentPath={['content']}
                      isInline={true}
                    />
                  </Accordion>
                </SortableContext>
              </DndContext>
            </ValidationProvider>
          </EditorStateProvider>
        </ConfigProvider>
      )

      await user.click(screen.getByRole('button', { name: /remove hero section/i }))

      // mockHeroConfig has 2 fields — should show "+2 fields lost"
      expect(screen.getByText(/\+2 fields? lost/i)).toBeInTheDocument()
    })
  })

  describe('Copy to clipboard button', () => {
    it('calls apiFetch with correct shape and shows info toast on successful copy', async () => {
      const user = userEvent.setup()
      const section: Section = {
        id: 'test-hero-1',
        handle: 'hero',
        values: { heading: 'Hello', subheading: 'World' },
      }

      const fakeEntry = {
        id: 1,
        user_id: 2,
        section_handle: 'hero',
        section_data: { heading: 'Hello', subheading: 'World' },
        created_at: '2026-05-01 12:00:00',
      }
      mockApiFetch.mockResolvedValue(fakeEntry)

      renderWithProviders(section)

      await user.click(screen.getByRole('button', { name: /copy hero section to clipboard/i }))

      expect(mockApiFetch).toHaveBeenCalledWith({
        path: '/sekeditor/v1/clipboard',
        method: 'POST',
        data: {
          section_handle: 'hero',
          section_data: { heading: 'Hello', subheading: 'World' },
        },
      })
      expect(vi.mocked(toast.info)).toHaveBeenCalledWith('Section copied to clipboard')
    })

    it('shows error toast when apiFetch rejects', async () => {
      const user = userEvent.setup()
      const section: Section = {
        id: 'test-hero-1',
        handle: 'hero',
        values: {},
      }

      mockApiFetch.mockRejectedValue(new Error('Network failure'))

      renderWithProviders(section)

      await user.click(screen.getByRole('button', { name: /copy hero section to clipboard/i }))

      expect(vi.mocked(toast.error)).toHaveBeenCalledWith("Couldn't copy section", {
        description: 'Network failure',
      })
    })
  })

})

// Helper component to test duplicate functionality with state updates
import { useEditorState } from '@/contexts/EditorStateContext'

function TestDuplicateWrapper({ section }: { section: Section }) {
  const { values } = useEditorState()
  const sections = sectionsOf(values)
  const items = sections.map((s) => s.id)

  return (
    <>
      <div>Section count: {sections.length}</div>
      <SortableContext items={items} strategy={verticalListSortingStrategy}>
        <Accordion type="multiple" defaultValue={[section.id]}>
          <ComponentCard section={section} index={0} parentPath={['content']} />
        </Accordion>
      </SortableContext>
    </>
  )
}

function TestRemoveWrapper() {
  const { values } = useEditorState()
  const sections = sectionsOf(values)
  const items = sections.map((s) => s.id)

  return (
    <>
      <div>Section count: {sections.length}</div>
      <SortableContext items={items} strategy={verticalListSortingStrategy}>
        <Accordion type="multiple" defaultValue={sections.map((s) => s.id)}>
          {sections.map((section, index) => (
            <ComponentCard
              key={section.id}
              section={section}
              index={index}
              parentPath={['content']}
            />
          ))}
        </Accordion>
      </SortableContext>
    </>
  )
}

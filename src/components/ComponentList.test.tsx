import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ComponentList } from './ComponentList'
import { TopLevelFields } from './TopLevelFields'
import { ConfigProvider } from '@/contexts/ConfigContext'
import { EditorStateProvider, useEditorState } from '@/contexts/EditorStateContext'
import { ValidationProvider } from '@/contexts/ValidationContext'
import { PreviewScrollProvider } from '@/contexts/PreviewScrollContext'
import type { PageTypeConfig, SectionConfig, Section } from '@/types'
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

const buttonConfig: SectionConfig = {
  handle: 'button',
  label: 'Button',
  category: 'interactive',
  fields: [
    { handle: 'text', label: 'Button Text', type: 'text' },
  ],
}

const mockConfig = configOf([heroConfig, buttonConfig])

function Wrapper({
  children,
  config = mockConfig,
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

describe('ComponentList', () => {
  it('renders empty state when no sections', () => {
    render(
      <Wrapper>
        <ComponentList
          sections={[]}
          availableSections={[heroConfig, buttonConfig]}
          path={[]}
        />
      </Wrapper>
    )

    expect(screen.getByText('No sections added yet. Add one below to get started.')).toBeInTheDocument()
  })

  it('renders sections as accordion items', () => {
    const sections: Section[] = [
      { id: 'test-hero-1', handle: 'hero', values: { heading: 'Welcome' } },
      { id: 'test-button-1', handle: 'button', values: { text: 'Click me' } },
    ]

    render(
      <Wrapper>
        <ComponentList
          sections={sections}
          availableSections={[heroConfig, buttonConfig]}
          path={[]}
        />
      </Wrapper>
    )

    expect(screen.getByText('Hero Section')).toBeInTheDocument()
    expect(screen.getByText('Button')).toBeInTheDocument()
  })

  it('renders AddComponentButton at bottom', () => {
    render(
      <Wrapper>
        <ComponentList
          sections={[]}
          availableSections={[heroConfig, buttonConfig]}
          path={[]}
        />
      </Wrapper>
    )

    expect(screen.getByRole('button', { name: 'Add a section' })).toBeInTheDocument()
  })

  it('does not render AddComponentButton when no sections available', () => {
    render(
      <Wrapper>
        <ComponentList
          sections={[]}
          availableSections={[]}
          path={[]}
        />
      </Wrapper>
    )

    expect(screen.queryByRole('button', { name: /add/i })).not.toBeInTheDocument()
  })

  it('expands accordion to show fields when clicked', async () => {
    const user = userEvent.setup()
    const sections: Section[] = [
      { id: 'test-hero-1', handle: 'hero', values: { heading: 'Welcome' } },
    ]

    render(
      <Wrapper>
        <ComponentList
          sections={sections}
          availableSections={[heroConfig]}
          path={[]}
        />
      </Wrapper>
    )

    // Fields should not be visible initially
    expect(screen.queryByLabelText('Heading')).not.toBeInTheDocument()

    // Click to expand
    await user.click(screen.getByText('Hero Section'))

    // Fields should now be visible
    expect(screen.getByLabelText('Heading')).toBeInTheDocument()
    expect(screen.getByLabelText('Subheading')).toBeInTheDocument()
  })

  it('allows multiple accordions to be open', async () => {
    const user = userEvent.setup()
    const sections: Section[] = [
      { id: 'test-hero-1', handle: 'hero', values: {} },
      { id: 'test-button-1', handle: 'button', values: {} },
    ]

    render(
      <Wrapper>
        <ComponentList
          sections={sections}
          availableSections={[heroConfig, buttonConfig]}
          path={[]}
        />
      </Wrapper>
    )

    // Expand first section
    await user.click(screen.getByText('Hero Section'))
    expect(screen.getByLabelText('Heading')).toBeInTheDocument()

    // Expand second section - first should stay open
    await user.click(screen.getByText('Button'))
    expect(screen.getByLabelText('Heading')).toBeInTheDocument()
    expect(screen.getByLabelText('Button Text')).toBeInTheDocument()
  })

  it('shows expand/collapse all buttons when 2+ sections exist', () => {
    const sections: Section[] = [
      { id: 'test-hero-1', handle: 'hero', values: {} },
      { id: 'test-button-1', handle: 'button', values: {} },
    ]

    render(
      <Wrapper>
        <ComponentList
          sections={sections}
          availableSections={[heroConfig, buttonConfig]}
          path={[]}
        />
      </Wrapper>
    )

    expect(screen.getByRole('button', { name: 'Expand all sections' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Collapse all sections' })).toBeInTheDocument()
  })

  it('does not show expand/collapse buttons with only 1 section', () => {
    const sections: Section[] = [
      { id: 'test-hero-1', handle: 'hero', values: {} },
    ]

    render(
      <Wrapper>
        <ComponentList
          sections={sections}
          availableSections={[heroConfig]}
          path={[]}
        />
      </Wrapper>
    )

    expect(screen.queryByRole('button', { name: 'Expand all sections' })).not.toBeInTheDocument()
  })

  it('expands all sections when expand all is clicked', async () => {
    const user = userEvent.setup()
    const sections: Section[] = [
      { id: 'test-hero-1', handle: 'hero', values: {} },
      { id: 'test-button-1', handle: 'button', values: {} },
    ]

    render(
      <Wrapper>
        <ComponentList
          sections={sections}
          availableSections={[heroConfig, buttonConfig]}
          path={[]}
        />
      </Wrapper>
    )

    // Fields should not be visible initially
    expect(screen.queryByLabelText('Heading')).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Button Text')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Expand all sections' }))

    // All fields should now be visible
    expect(screen.getByLabelText('Heading')).toBeInTheDocument()
    expect(screen.getByLabelText('Button Text')).toBeInTheDocument()
  })

  it('collapses all sections when collapse all is clicked', async () => {
    const user = userEvent.setup()
    const sections: Section[] = [
      { id: 'test-hero-1', handle: 'hero', values: {} },
      { id: 'test-button-1', handle: 'button', values: {} },
    ]

    render(
      <Wrapper>
        <ComponentList
          sections={sections}
          availableSections={[heroConfig, buttonConfig]}
          path={[]}
        />
      </Wrapper>
    )

    // Expand all first
    await user.click(screen.getByRole('button', { name: 'Expand all sections' }))
    expect(screen.getByLabelText('Heading')).toBeInTheDocument()

    // Collapse all
    await user.click(screen.getByRole('button', { name: 'Collapse all sections' }))
    expect(screen.queryByLabelText('Heading')).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Button Text')).not.toBeInTheDocument()
  })

  it('passes showDragHandle=false to cards when specified', () => {
    const sections: Section[] = [
      { id: 'test-hero-1', handle: 'hero', values: {} },
    ]

    render(
      <Wrapper>
        <ComponentList
          sections={sections}
          availableSections={[heroConfig]}
          path={[]}
          showDragHandles={false}
        />
      </Wrapper>
    )

    // Drag handle should not be present
    expect(document.querySelector('.lucide-grip-vertical')).not.toBeInTheDocument()
  })

  it('passes showActions=false to cards when specified', () => {
    const sections: Section[] = [
      { id: 'test-hero-1', handle: 'hero', values: {} },
    ]

    render(
      <Wrapper>
        <ComponentList
          sections={sections}
          availableSections={[heroConfig]}
          path={[]}
          showActions={false}
        />
      </Wrapper>
    )

    // Action buttons should not be present
    expect(screen.queryByLabelText(/duplicate/i)).not.toBeInTheDocument()
    expect(screen.queryByLabelText(/remove/i)).not.toBeInTheDocument()
  })

  it('uses unique keys for sections', () => {
    const sections: Section[] = [
      { id: 'test-hero-1', handle: 'hero', values: {} },
      { id: 'test-hero-2', handle: 'hero', values: {} }, // Same handle, different id
    ]

    // Should not throw duplicate key warning
    render(
      <Wrapper>
        <ComponentList
          sections={sections}
          availableSections={[heroConfig]}
          path={[]}
        />
      </Wrapper>
    )

    // Both sections should render
    expect(screen.getAllByText('Hero Section')).toHaveLength(2)
  })

  it('wraps sections in DndContext and SortableContext for drag-and-drop', () => {
    const sections: Section[] = [
      { id: 'test-hero-1', handle: 'hero', values: {} },
      { id: 'test-button-1', handle: 'button', values: {} },
    ]

    const { container } = render(
      <Wrapper>
        <ComponentList
          sections={sections}
          availableSections={[heroConfig, buttonConfig]}
          path={[]}
        />
      </Wrapper>
    )

    // Drag handles should be present (sortable is enabled by default)
    const dragHandles = container.querySelectorAll('.lucide-grip-vertical')
    expect(dragHandles).toHaveLength(2)
  })

  it('calls moveSection when reordering via context', async () => {
    const user = userEvent.setup()

    // Test that moveSection correctly reorders sections using a helper component
    function MoveTestWrapper() {
      const { values, moveSection } = useEditorState()
      const sections = sectionsOf(values)
      return (
        <>
          <button onClick={() => moveSection(['content'], 0, 1)}>Move first to second</button>
          <div data-testid="order">
            {sections.map((s) => s.handle).join(',')}
          </div>
          <ComponentList
            sections={sections}
            availableSections={[heroConfig, buttonConfig]}
            path={['content']}
          />
        </>
      )
    }

    const initialSections: Section[] = [
      { id: 'test-hero-1', handle: 'hero', values: {} },
      { id: 'test-button-1', handle: 'button', values: {} },
    ]

    render(
      <Wrapper initialSections={initialSections}>
        <MoveTestWrapper />
      </Wrapper>
    )

    expect(screen.getByTestId('order')).toHaveTextContent('hero,button')

    await user.click(screen.getByText('Move first to second'))

    expect(screen.getByTestId('order')).toHaveTextContent('button,hero')
  })
})

describe('TopLevelFields', () => {
  it('connects to EditorStateContext for sections', () => {
    const initialSections: Section[] = [
      { id: 'test-hero-1', handle: 'hero', values: { heading: 'Test' } },
    ]

    render(
      <Wrapper initialSections={initialSections}>
        <TopLevelFields />
      </Wrapper>
    )

    expect(screen.getByText('Hero Section')).toBeInTheDocument()
  })

  it('updates when state changes', async () => {
    const user = userEvent.setup()

    // Helper to trigger state change
    function AddHeroButton() {
      const { addSection } = useEditorState()
      return (
        <button onClick={() => addSection(['content'], 'hero')}>
          Add via context
        </button>
      )
    }

    render(
      <Wrapper>
        <AddHeroButton />
        <TopLevelFields />
      </Wrapper>
    )

    expect(screen.getByText('No sections added yet. Add one below to get started.')).toBeInTheDocument()

    await user.click(screen.getByText('Add via context'))

    expect(screen.queryByText('No sections added yet. Add one below to get started.')).not.toBeInTheDocument()
    expect(screen.getByText('Hero Section')).toBeInTheDocument()
  })

  it('auto-expands newly added components', async () => {
    const user = userEvent.setup()

    function AddHeroButton() {
      const { addSection } = useEditorState()
      return (
        <button onClick={() => addSection(['content'], 'hero')}>
          Add via context
        </button>
      )
    }

    render(
      <Wrapper>
        <AddHeroButton />
        <TopLevelFields />
      </Wrapper>
    )

    // Add a component
    await user.click(screen.getByText('Add via context'))

    // The new component should be auto-expanded, showing its fields
    expect(screen.getByLabelText('Heading')).toBeInTheDocument()
    expect(screen.getByLabelText('Subheading')).toBeInTheDocument()
  })
})

describe('Preview scroll messages', () => {
  function ScrollWrapper({
    children,
    scrollToSection,
    config = mockConfig,
    initialSections = [],
  }: {
    children: React.ReactNode
    scrollToSection: (sectionId: string) => void
    config?: PageTypeConfig
    initialSections?: Section[]
  }) {
    return (
      <ConfigProvider config={config}>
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

  it('sends scroll message when a single section is expanded', async () => {
    const user = userEvent.setup()
    const mockScroll = vi.fn()
    const sections: Section[] = [
      { id: 'hero-1', handle: 'hero', values: {} },
      { id: 'button-1', handle: 'button', values: {} },
    ]

    render(
      <ScrollWrapper scrollToSection={mockScroll} initialSections={sections}>
        <ComponentList
          sections={sections}
          availableSections={[heroConfig, buttonConfig]}
          path={[]}
        />
      </ScrollWrapper>
    )

    await user.click(screen.getByText('Hero Section'))

    expect(mockScroll).toHaveBeenCalledTimes(1)
    expect(mockScroll).toHaveBeenCalledWith('hero-1')
  })

  it('does not send scroll message when a section is collapsed', async () => {
    const user = userEvent.setup()
    const mockScroll = vi.fn()
    const sections: Section[] = [
      { id: 'hero-1', handle: 'hero', values: {} },
    ]

    render(
      <ScrollWrapper scrollToSection={mockScroll} initialSections={sections}>
        <ComponentList
          sections={sections}
          availableSections={[heroConfig]}
          path={[]}
        />
      </ScrollWrapper>
    )

    // Expand
    await user.click(screen.getByText('Hero Section'))
    mockScroll.mockClear()

    // Collapse
    await user.click(screen.getByText('Hero Section'))

    expect(mockScroll).not.toHaveBeenCalled()
  })

  it('does not send scroll message for Expand All (bulk expand)', async () => {
    const user = userEvent.setup()
    const mockScroll = vi.fn()
    const sections: Section[] = [
      { id: 'hero-1', handle: 'hero', values: {} },
      { id: 'button-1', handle: 'button', values: {} },
    ]

    render(
      <ScrollWrapper scrollToSection={mockScroll} initialSections={sections}>
        <ComponentList
          sections={sections}
          availableSections={[heroConfig, buttonConfig]}
          path={[]}
        />
      </ScrollWrapper>
    )

    await user.click(screen.getByRole('button', { name: 'Expand all sections' }))

    expect(mockScroll).not.toHaveBeenCalled()
  })

  it('does not send scroll message for nested ComponentList (path.length > 0)', async () => {
    const user = userEvent.setup()
    const mockScroll = vi.fn()
    const sections: Section[] = [
      { id: 'hero-1', handle: 'hero', values: {} },
    ]

    render(
      <ScrollWrapper scrollToSection={mockScroll} initialSections={sections}>
        <ComponentList
          sections={sections}
          availableSections={[heroConfig]}
          path={[0, 'children']}
        />
      </ScrollWrapper>
    )

    await user.click(screen.getByText('Hero Section'))

    expect(mockScroll).not.toHaveBeenCalled()
  })

  it('sends scroll message when a new section is added (auto-expanded)', async () => {
    const user = userEvent.setup()
    const mockScroll = vi.fn()

    function AddHeroButton() {
      const { addSection } = useEditorState()
      return (
        <button onClick={() => addSection(['content'], 'hero')}>Add hero</button>
      )
    }

    render(
      <ScrollWrapper scrollToSection={mockScroll}>
        <AddHeroButton />
        <TopLevelFields />
      </ScrollWrapper>
    )

    await user.click(screen.getByText('Add hero'))

    expect(mockScroll).toHaveBeenCalledTimes(1)
    // The section ID is auto-generated, so just verify it was called with a string
    expect(typeof mockScroll.mock.calls[0][0]).toBe('string')
  })

  it('does not send scroll message when preview is disabled (noop context)', async () => {
    const user = userEvent.setup()
    const sections: Section[] = [
      { id: 'hero-1', handle: 'hero', values: {} },
    ]

    // Without PreviewScrollProvider, the default noop is used
    render(
      <Wrapper initialSections={sections}>
        <ComponentList
          sections={sections}
          availableSections={[heroConfig]}
          path={[]}
        />
      </Wrapper>
    )

    // This should not throw - the noop default handles the case
    await user.click(screen.getByText('Hero Section'))

    // No error means the noop default works correctly
    expect(screen.getByLabelText('Heading')).toBeInTheDocument()
  })
})

describe('ComponentList arrival stagger (sba-5-3 motion ladder)', () => {
  it('applies increasing per-item stagger delays on first render, capped at index 8', () => {
    const sections: Section[] = Array.from({ length: 10 }, (_, i) => ({
      id: `sec-${i}`,
      handle: 'hero',
      values: {},
    }))

    const { container } = render(
      <Wrapper initialSections={sections}>
        <ComponentList
          sections={sections}
          availableSections={[heroConfig]}
          path={[]}
        />
      </Wrapper>
    )

    const items = container.querySelectorAll('[data-slot="component-list-item"]')
    expect(items).toHaveLength(10)

    items.forEach((item, index) => {
      const expectedIndex = Math.min(index, 8)
      expect(item.className).toContain('animate-in')
      expect(item.className).toContain('fade-in-0')
      expect(item.className).toContain('fill-mode-backwards')
      expect((item as HTMLElement).style.animationDelay).toBe(
        `calc(var(--sek-motion-stagger-xs) * ${expectedIndex})`
      )
    })

    // The 9th (index 8) and 10th (index 9) items share the capped max delay.
    expect((items[8] as HTMLElement).style.animationDelay).toBe(
      (items[9] as HTMLElement).style.animationDelay
    )
  })

  it('does not re-stagger items present at mount, and does not stagger an item added on a later render', () => {
    const initialSections: Section[] = [
      { id: 'sec-a', handle: 'hero', values: {} },
      { id: 'sec-b', handle: 'hero', values: {} },
    ]

    function Wrapped({ sections }: { sections: Section[] }) {
      return (
        <Wrapper initialSections={initialSections}>
          <ComponentList
            sections={sections}
            availableSections={[heroConfig]}
            path={[]}
          />
        </Wrapper>
      )
    }

    const { container, rerender } = render(<Wrapped sections={initialSections} />)

    let items = container.querySelectorAll('[data-slot="component-list-item"]')
    expect((items[0] as HTMLElement).style.animationDelay).toBe(
      'calc(var(--sek-motion-stagger-xs) * 0)'
    )
    expect((items[1] as HTMLElement).style.animationDelay).toBe(
      'calc(var(--sek-motion-stagger-xs) * 1)'
    )

    // Simulate a reorder (sec-a/sec-b swap) plus a newly added sec-c — the same
    // component instance re-renders with a changed `sections` prop, mirroring
    // what moveSection (drag reorder) / addSection would produce.
    const reorderedPlusNew: Section[] = [
      { id: 'sec-b', handle: 'hero', values: {} },
      { id: 'sec-a', handle: 'hero', values: {} },
      { id: 'sec-c', handle: 'hero', values: {} },
    ]
    rerender(<Wrapped sections={reorderedPlusNew} />)

    items = container.querySelectorAll('[data-slot="component-list-item"]')
    expect(items).toHaveLength(3)

    // sec-b (now first) keeps the delay captured for its ORIGINAL mount index (1),
    // not its new position (0) — the guard is keyed by section id, not array index.
    expect((items[0] as HTMLElement).style.animationDelay).toBe(
      'calc(var(--sek-motion-stagger-xs) * 1)'
    )
    // sec-a (now second) keeps its original mount-time delay (0).
    expect((items[1] as HTMLElement).style.animationDelay).toBe(
      'calc(var(--sek-motion-stagger-xs) * 0)'
    )
    // sec-c did not exist at mount — it renders with no stagger classes/delay at all.
    expect(items[2].className).not.toContain('animate-in')
    expect((items[2] as HTMLElement).style.animationDelay).toBe('')
  })
})

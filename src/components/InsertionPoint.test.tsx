import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { InsertionPoint } from './InsertionPoint'
import { ConfigProvider } from '@/contexts/ConfigContext'
import { EditorStateProvider, useEditorState } from '@/contexts/EditorStateContext'
import { ValidationProvider } from '@/contexts/ValidationContext'
import type { PageTypeConfig, SectionConfig, Section } from '@/types'
import { valuesOf, sectionsOf, configOf } from '@/test/testUtils'

const heroConfig: SectionConfig = {
  handle: 'hero',
  label: 'Hero Section',
  category: 'content',
  fields: [
    { handle: 'heading', label: 'Heading', type: 'text' },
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

function SectionCount() {
  const { values } = useEditorState()
  return <div data-testid="section-count">{sectionsOf(values).length}</div>
}

function SectionHandles() {
  const { values } = useEditorState()
  return <div data-testid="section-handles">{sectionsOf(values).map(s => s.handle).join(',')}</div>
}

describe('InsertionPoint', () => {
  it('renders nothing when no sections available', () => {
    const { container } = render(
      <Wrapper>
        <InsertionPoint availableSections={[]} path={['content']} insertAtIndex={0} />
      </Wrapper>
    )

    expect(container.firstChild).toBeNull()
  })

  it('renders a plus button with aria-label', () => {
    render(
      <Wrapper>
        <InsertionPoint
          availableSections={[heroConfig]}
          path={['content']}
          insertAtIndex={0}
        />
      </Wrapper>
    )

    expect(screen.getByRole('button', { name: 'Insert section at position 1' })).toBeInTheDocument()
  })

  it('auto-adds single section on click', async () => {
    const user = userEvent.setup()

    render(
      <Wrapper>
        <SectionCount />
        <InsertionPoint
          availableSections={[heroConfig]}
          path={['content']}
          insertAtIndex={0}
        />
      </Wrapper>
    )

    expect(screen.getByTestId('section-count')).toHaveTextContent('0')

    await user.click(screen.getByRole('button', { name: 'Insert section at position 1' }))

    expect(screen.getByTestId('section-count')).toHaveTextContent('1')
  })

  it('opens modal when multiple sections available', async () => {
    const user = userEvent.setup()

    render(
      <Wrapper>
        <InsertionPoint
          availableSections={[heroConfig, buttonConfig]}
          path={['content']}
          insertAtIndex={0}
        />
      </Wrapper>
    )

    await user.click(screen.getByRole('button', { name: 'Insert section at position 1' }))

    // Modal should open with title and section options. Scoped to the dialog
    // because the InsertionPoint trigger button's own visible text also reads
    // "Add a section" (editorStrings.addSectionText) once both strings converged
    // to the ddp-05 wording in the sba-7-1 voice pass.
    const dialog = screen.getByRole('dialog')
    expect(within(dialog).getByText('Add a section')).toBeInTheDocument()
  })

  it('inserts at the beginning when insertAtIndex is 0', async () => {
    const user = userEvent.setup()
    const initialSections: Section[] = [
      { id: 'existing-1', handle: 'button', values: { text: 'Click' } },
    ]

    render(
      <Wrapper initialSections={initialSections}>
        <SectionHandles />
        <InsertionPoint
          availableSections={[heroConfig]}
          path={['content']}
          insertAtIndex={0}
        />
      </Wrapper>
    )

    expect(screen.getByTestId('section-handles')).toHaveTextContent('button')

    await user.click(screen.getByRole('button', { name: 'Insert section at position 1' }))

    // Hero should be inserted before button
    expect(screen.getByTestId('section-handles')).toHaveTextContent('hero,button')
  })

  it('inserts between items when insertAtIndex is between sections', async () => {
    const user = userEvent.setup()
    const initialSections: Section[] = [
      { id: 'existing-1', handle: 'hero', values: {} },
      { id: 'existing-2', handle: 'hero', values: {} },
    ]

    render(
      <Wrapper initialSections={initialSections}>
        <SectionHandles />
        <InsertionPoint
          availableSections={[buttonConfig]}
          path={['content']}
          insertAtIndex={1}
        />
      </Wrapper>
    )

    expect(screen.getByTestId('section-handles')).toHaveTextContent('hero,hero')

    await user.click(screen.getByRole('button', { name: 'Insert section at position 2' }))

    // Button should be inserted between the two hero sections
    expect(screen.getByTestId('section-handles')).toHaveTextContent('hero,button,hero')
  })

  it('selects from modal and inserts at correct position', async () => {
    const user = userEvent.setup()
    const initialSections: Section[] = [
      { id: 'existing-1', handle: 'hero', values: {} },
      { id: 'existing-2', handle: 'hero', values: {} },
    ]

    render(
      <Wrapper initialSections={initialSections}>
        <SectionHandles />
        <InsertionPoint
          availableSections={[heroConfig, buttonConfig]}
          path={['content']}
          insertAtIndex={1}
        />
      </Wrapper>
    )

    // Open modal
    await user.click(screen.getByRole('button', { name: 'Insert section at position 2' }))

    // Select button from modal
    await user.click(screen.getByRole('button', { name: 'Add Button section' }))

    expect(screen.getByTestId('section-handles')).toHaveTextContent('hero,button,hero')
  })

  it('has accessible group role', () => {
    render(
      <Wrapper>
        <InsertionPoint
          availableSections={[heroConfig]}
          path={['content']}
          insertAtIndex={2}
        />
      </Wrapper>
    )

    expect(screen.getByRole('group', { name: 'Insert section at position 3' })).toBeInTheDocument()
  })
})

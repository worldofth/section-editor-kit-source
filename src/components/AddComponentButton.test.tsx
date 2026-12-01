import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AddComponentButton } from './AddComponentButton'
import { ConfigProvider } from '@/contexts/ConfigContext'
import { EditorStateProvider, useEditorState } from '@/contexts/EditorStateContext'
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
        {children}
      </EditorStateProvider>
    </ConfigProvider>
  )
}

// Helper component to display section count from context
function SectionCounter() {
  const { values } = useEditorState()
  return <div data-testid="count">{sectionsOf(values).length}</div>
}

describe('AddComponentButton', () => {
  it('renders with default label when multiple sections available', () => {
    render(
      <Wrapper>
        <AddComponentButton availableSections={[heroConfig, buttonConfig]} path={['content']} />
      </Wrapper>
    )

    expect(screen.getByRole('button', { name: 'Add a section' })).toBeInTheDocument()
    expect(screen.getByText('Add a section')).toBeInTheDocument()
  })

  it('renders with custom label when provided', () => {
    render(
      <Wrapper>
        <AddComponentButton
          availableSections={[heroConfig, buttonConfig]}
          path={['content']}
          label="Add Item"
        />
      </Wrapper>
    )

    expect(screen.getByRole('button', { name: 'Add Item' })).toBeInTheDocument()
  })

  it('renders section-specific label when single section available', () => {
    render(
      <Wrapper>
        <AddComponentButton availableSections={[heroConfig]} path={['content']} />
      </Wrapper>
    )

    expect(screen.getByRole('button', { name: 'Add Hero Section' })).toBeInTheDocument()
    expect(screen.getByText('Add Hero Section')).toBeInTheDocument()
  })

  it('does not render when no sections available', () => {
    const { container } = render(
      <Wrapper>
        <AddComponentButton availableSections={[]} path={['content']} />
      </Wrapper>
    )

    expect(container.firstChild).toBeNull()
  })

  it('includes Plus icon', () => {
    render(
      <Wrapper>
        <AddComponentButton availableSections={[heroConfig]} path={['content']} />
      </Wrapper>
    )

    const button = screen.getByRole('button')
    expect(button.querySelector('.lucide-plus')).toBeInTheDocument()
  })

  it('adds section immediately when single section available and clicked', async () => {
    const user = userEvent.setup()

    render(
      <Wrapper>
        <SectionCounter />
        <AddComponentButton availableSections={[heroConfig]} path={['content']} />
      </Wrapper>
    )

    expect(screen.getByTestId('count')).toHaveTextContent('0')

    await user.click(screen.getByRole('button', { name: 'Add Hero Section' }))

    expect(screen.getByTestId('count')).toHaveTextContent('1')
  })

  it('opens modal when multiple sections available and clicked', async () => {
    const user = userEvent.setup()

    render(
      <Wrapper>
        <AddComponentButton availableSections={[heroConfig, buttonConfig]} path={['content']} />
      </Wrapper>
    )

    // Modal should not be open initially
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Add a section' }))

    // Modal should now be open with both available sections
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByText('Choose a section to add to your page.')).toBeInTheDocument()
  })

  it('adds section when selected from modal', async () => {
    const user = userEvent.setup()

    render(
      <Wrapper>
        <SectionCounter />
        <AddComponentButton availableSections={[heroConfig, buttonConfig]} path={['content']} />
      </Wrapper>
    )

    expect(screen.getByTestId('count')).toHaveTextContent('0')

    // Open modal
    await user.click(screen.getByRole('button', { name: 'Add a section' }))

    // Select a section
    await user.click(screen.getByRole('button', { name: /add hero section/i }))

    // Section should be added and modal should close
    expect(screen.getByTestId('count')).toHaveTextContent('1')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('uses outline button variant', () => {
    render(
      <Wrapper>
        <AddComponentButton availableSections={[heroConfig]} path={['content']} />
      </Wrapper>
    )

    const button = screen.getByRole('button')
    // outline variant includes border class
    expect(button).toHaveClass('border')
  })

  it('has full width styling', () => {
    render(
      <Wrapper>
        <AddComponentButton availableSections={[heroConfig]} path={['content']} />
      </Wrapper>
    )

    const button = screen.getByRole('button')
    expect(button).toHaveClass('w-full')
  })

  it('adds multiple sections when clicked multiple times', async () => {
    const user = userEvent.setup()

    render(
      <Wrapper>
        <SectionCounter />
        <AddComponentButton availableSections={[heroConfig]} path={['content']} />
      </Wrapper>
    )

    expect(screen.getByTestId('count')).toHaveTextContent('0')

    await user.click(screen.getByRole('button', { name: 'Add Hero Section' }))
    expect(screen.getByTestId('count')).toHaveTextContent('1')

    await user.click(screen.getByRole('button', { name: 'Add Hero Section' }))
    expect(screen.getByTestId('count')).toHaveTextContent('2')
  })
})

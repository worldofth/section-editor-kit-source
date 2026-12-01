import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { SourceView } from './SourceView'
import { ConfigProvider } from '@/contexts/ConfigContext'
import { EditorStateProvider } from '@/contexts/EditorStateContext'
import type { Section } from '@/types/index'
import { valuesOf, configOf } from '@/test/testUtils'

const mockConfig = configOf([
  {
    handle: 'hero',
    label: 'Hero',
    category: 'sections',
    templatePath: 'sections/hero.blade.php',
    fields: [{ handle: 'heading', label: 'Heading', type: 'text' }],
  },
])

function renderWithProviders(initialSections: Section[] = []) {
  return render(
    <ConfigProvider config={mockConfig}>
      <EditorStateProvider initialValues={valuesOf(initialSections)}>
        <SourceView />
      </EditorStateProvider>
    </ConfigProvider>
  )
}

describe('SourceView', () => {
  it('renders a readonly textarea', () => {
    renderWithProviders()
    const textarea = screen.getByRole('textbox', { name: 'Source JSON' })
    expect(textarea).toBeInTheDocument()
    expect(textarea).toHaveAttribute('readonly')
  })

  it('displays empty values record JSON when no sections exist', () => {
    renderWithProviders()
    const textarea = screen.getByRole('textbox', { name: 'Source JSON' })
    const parsed = JSON.parse((textarea as HTMLTextAreaElement).value)
    expect(parsed).toEqual({ content: [] })
  })

  it('displays pretty-printed JSON for values record', () => {
    const sections: Section[] = [
      {
        id: 'hero-1',
        handle: 'hero',
        templatePath: 'sections/hero.blade.php',
        values: { heading: 'Hello World' },
      },
    ]
    renderWithProviders(sections)
    const textarea = screen.getByRole('textbox', { name: 'Source JSON' }) as HTMLTextAreaElement
    const parsed = JSON.parse(textarea.value)
    expect(parsed.content).toHaveLength(1)
    expect(parsed.content[0].handle).toBe('hero')
    expect(parsed.content[0].values.heading).toBe('Hello World')
  })

  it('uses 2-space indentation in JSON output', () => {
    const sections: Section[] = [
      {
        id: 'hero-1',
        handle: 'hero',
        templatePath: 'sections/hero.blade.php',
        values: { heading: 'Test' },
      },
    ]
    renderWithProviders(sections)
    const textarea = screen.getByRole('textbox', { name: 'Source JSON' })
    expect(textarea).toHaveValue(JSON.stringify(valuesOf(sections), null, 2))
  })

  it('has monospace font class', () => {
    renderWithProviders()
    const textarea = screen.getByRole('textbox', { name: 'Source JSON' })
    expect(textarea.className).toContain('font-mono')
  })
})

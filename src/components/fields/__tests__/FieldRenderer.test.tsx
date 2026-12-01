import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { FieldRenderer } from '../FieldRenderer'
import { ConfigProvider } from '@/contexts/ConfigContext'
import { EditorStateProvider } from '@/contexts/EditorStateContext'
import type { PageTypeConfig, Section, SectionConfig, SectionConfigField } from '@/types/index'
import { valuesOf } from '@/test/testUtils'

const heroSection: SectionConfig = {
  handle: 'hero',
  label: 'Hero',
  category: 'content',
  fields: [
    {
      handle: 'layout',
      label: 'Layout',
      type: 'select',
      options: { options: [{ label: 'Simple', value: 'simple' }, { label: 'Advanced', value: 'advanced' }] },
    },
    {
      handle: 'subtitle',
      label: 'Subtitle',
      type: 'text',
      showWhen: { field: 'layout', value: 'advanced' },
    },
    { handle: 'heading', label: 'Heading', type: 'text' },
  ],
}

const config: PageTypeConfig = {
  fields: [
    { handle: 'content', label: 'Content', type: 'sections' as const, sections: [heroSection] },
  ],
}

function renderField(
  fieldConfig: SectionConfigField,
  sections: Section[],
  path: (string | number)[] = ['content', 0, fieldConfig.handle],
  value: unknown = '',
) {
  return render(
    <ConfigProvider config={config}>
      <EditorStateProvider initialValues={valuesOf(sections)}>
        <FieldRenderer
          config={fieldConfig}
          path={path}
          value={value}
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      </EditorStateProvider>
    </ConfigProvider>,
  )
}

describe('FieldRenderer showWhen integration', () => {
  it('renders nothing when showWhen condition is not met', () => {
    const sections: Section[] = [
      { id: 'hero-1', handle: 'hero', values: { layout: 'simple', subtitle: '' } },
    ]

    const subtitleField = heroSection.fields[1]
    const { container } = renderField(subtitleField, sections)

    expect(container.innerHTML).toBe('')
  })

  it('renders normally when showWhen condition is met', () => {
    const sections: Section[] = [
      { id: 'hero-1', handle: 'hero', values: { layout: 'advanced', subtitle: 'Hello' } },
    ]

    const subtitleField = heroSection.fields[1]
    renderField(subtitleField, sections, ['content', 0, 'subtitle'], 'Hello')

    expect(screen.getByLabelText('Subtitle')).toBeInTheDocument()
  })

  it('always renders a field without showWhen', () => {
    const sections: Section[] = [
      { id: 'hero-1', handle: 'hero', values: { layout: 'simple', heading: 'Title' } },
    ]

    const headingField = heroSection.fields[2]
    renderField(headingField, sections, ['content', 0, 'heading'], 'Title')

    expect(screen.getByLabelText('Heading')).toBeInTheDocument()
  })
})

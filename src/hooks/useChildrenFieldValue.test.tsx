import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { resolvePathValue, useChildrenFieldValue } from './useChildrenFieldValue'
import type { Section, Path } from '@/types/index'
import { ConfigProvider } from '@/contexts/ConfigContext'
import { EditorStateProvider } from '@/contexts/EditorStateContext'
import { valuesOf, configOf } from '@/test/testUtils'

// Minimal config for provider wrapping
const minimalConfig = configOf([
  {
    handle: 'hero',
    label: 'Hero',
    category: 'content',
    fields: [
      { handle: 'heading', label: 'Heading', type: 'text' },
    ],
  },
  {
    handle: 'tabs_container',
    label: 'Tabs Container',
    category: 'layout',
    fields: [
      { handle: 'title', label: 'Title', type: 'text' },
      {
        handle: 'tabs',
        label: 'Tabs',
        type: 'children',
        multiple: true,
        sections: [
          {
            handle: 'tab',
            label: 'Tab',
            category: 'layout',
            fields: [
              { handle: 'tab_title', label: 'Tab Title', type: 'text' },
            ],
          },
        ],
      },
    ],
  },
  {
    handle: 'cta',
    label: 'CTA',
    category: 'content',
    fields: [
      { handle: 'text', label: 'CTA Text', type: 'text' },
      {
        handle: 'button',
        label: 'Button',
        type: 'children',
        multiple: false,
        sections: [
          {
            handle: 'button_config',
            label: 'Button Config',
            category: 'content',
            fields: [
              { handle: 'btn_text', label: 'Button Text', type: 'text' },
              { handle: 'btn_url', label: 'Button URL', type: 'text' },
            ],
          },
        ],
      },
    ],
  },
])

// Test component that renders hook results
function HookDisplay({ path }: { path: Path }) {
  const { value, childSections } = useChildrenFieldValue(path)
  return (
    <div>
      <span data-testid="value-type">
        {value === undefined ? 'undefined' : Array.isArray(value) ? 'array' : typeof value}
      </span>
      <span data-testid="child-count">{childSections.length}</span>
    </div>
  )
}

function renderHook(sections: Section[], path: Path) {
  return render(
    <ConfigProvider config={minimalConfig}>
      <EditorStateProvider initialValues={valuesOf(sections)}>
        <HookDisplay path={path} />
      </EditorStateProvider>
    </ConfigProvider>
  )
}

// --- Pure function tests ---

describe('resolvePathValue', () => {
  const sections: Section[] = [
    {
      id: 'hero-1',
      handle: 'hero',
      values: {
        heading: 'Welcome',
      },
    },
    {
      id: 'tabs-1',
      handle: 'tabs_container',
      values: {
        title: 'Features',
        tabs: [
          {
            id: 'tab-1',
            handle: 'tab',
            values: { tab_title: 'Tab One' },
          },
          {
            id: 'tab-2',
            handle: 'tab',
            values: { tab_title: 'Tab Two' },
          },
        ],
      },
    },
    {
      id: 'cta-1',
      handle: 'cta',
      values: {
        text: 'Get started',
        button: [{
          id: 'btn-1',
          handle: 'button_config',
          values: {
            btn_text: 'Sign Up',
            btn_url: '/signup',
          },
        }],
      },
    },
  ]

  it('returns undefined for empty path', () => {
    expect(resolvePathValue(sections, [])).toBeUndefined()
  })

  it('resolves a section at a numeric index', () => {
    const result = resolvePathValue(sections, [0])
    expect(result).toBeDefined()
    expect((result as unknown as Section).handle).toBe('hero')
  })

  it('resolves a primitive field value', () => {
    const result = resolvePathValue(sections, [0, 'heading'])
    expect(result).toBe('Welcome')
  })

  it('resolves a children field with multiple sections (Section[])', () => {
    const result = resolvePathValue(sections, [1, 'tabs'])
    expect(Array.isArray(result)).toBe(true)
    expect((result as Section[]).length).toBe(2)
    expect((result as Section[])[0].handle).toBe('tab')
  })

  it('resolves a children field with single section (Section[])', () => {
    const result = resolvePathValue(sections, [2, 'button'])
    expect(Array.isArray(result)).toBe(true)
    expect((result as Section[]).length).toBe(1)
    expect((result as Section[])[0].handle).toBe('button_config')
  })

  it('resolves a deeply nested field value', () => {
    const result = resolvePathValue(sections, [1, 'tabs', 0, 'tab_title'])
    expect(result).toBe('Tab One')
  })

  it('resolves a field inside a single nested section', () => {
    const result = resolvePathValue(sections, [2, 'button', 0, 'btn_text'])
    // Navigate: sections[2] -> values['button'] -> [0] -> values['btn_text']
    expect(result).toBe('Sign Up')

    const urlResult = resolvePathValue(sections, [2, 'button', 0, 'btn_url'])
    expect(urlResult).toBe('/signup')
  })

  it('returns undefined for out-of-bounds index', () => {
    expect(resolvePathValue(sections, [99])).toBeUndefined()
  })

  it('returns undefined for negative index', () => {
    expect(resolvePathValue(sections, [-1])).toBeUndefined()
  })

  it('returns undefined for non-existent field handle', () => {
    expect(resolvePathValue(sections, [0, 'nonexistent'])).toBeUndefined()
  })

  it('returns undefined when navigating through missing values', () => {
    const sparse: Section[] = [{ id: 's1', handle: 'hero' }]
    expect(resolvePathValue(sparse, [0, 'heading'])).toBeUndefined()
  })

  it('returns undefined when section has no values and string key is used', () => {
    const noValues: Section[] = [{ id: 'x', handle: 'test' }]
    expect(resolvePathValue(noValues, [0, 'field'])).toBeUndefined()
  })

  it('returns undefined when path goes deeper than data exists', () => {
    expect(resolvePathValue(sections, [0, 'heading', 'deeper'])).toBeUndefined()
  })

  it('handles null/undefined values gracefully', () => {
    const withNull: Section[] = [
      { id: 'n1', handle: 'test', values: { field: '' } },
    ]
    expect(resolvePathValue(withNull, [0, 'field'])).toBe('')
  })
})

// --- Hook tests ---

describe('useChildrenFieldValue', () => {
  it('returns childSections for a multiple children field', () => {
    const sections: Section[] = [
      {
        id: 'tabs-1',
        handle: 'tabs_container',
        values: {
          title: 'Features',
          tabs: [
            { id: 'tab-1', handle: 'tab', values: { tab_title: 'First' } },
            { id: 'tab-2', handle: 'tab', values: { tab_title: 'Second' } },
          ],
        },
      },
    ]

    renderHook(sections, ['content', 0, 'tabs'])

    expect(screen.getByTestId('value-type')).toHaveTextContent('array')
    expect(screen.getByTestId('child-count')).toHaveTextContent('2')
  })

  it('returns childSections for a multiple: false children field', () => {
    const sections: Section[] = [
      {
        id: 'cta-1',
        handle: 'cta',
        values: {
          text: 'Get started',
          button: [{
            id: 'btn-1',
            handle: 'button_config',
            values: { btn_text: 'Click', btn_url: '/go' },
          }],
        },
      },
    ]

    renderHook(sections, ['content', 0, 'button'])

    expect(screen.getByTestId('value-type')).toHaveTextContent('array')
    expect(screen.getByTestId('child-count')).toHaveTextContent('1')
  })

  it('returns empty childSections when field has no value', () => {
    const sections: Section[] = [
      {
        id: 'tabs-1',
        handle: 'tabs_container',
        values: { title: 'Empty' },
      },
    ]

    renderHook(sections, ['content', 0, 'tabs'])

    expect(screen.getByTestId('value-type')).toHaveTextContent('undefined')
    expect(screen.getByTestId('child-count')).toHaveTextContent('0')
  })

  it('returns undefined value when path does not resolve', () => {
    const sections: Section[] = [
      { id: 'h1', handle: 'hero', values: { heading: 'Hello' } },
    ]

    renderHook(sections, ['content', 5, 'nonexistent'])

    expect(screen.getByTestId('value-type')).toHaveTextContent('undefined')
    expect(screen.getByTestId('child-count')).toHaveTextContent('0')
  })

  it('returns empty childSections for empty array value', () => {
    const sections: Section[] = [
      {
        id: 'tabs-1',
        handle: 'tabs_container',
        values: { title: 'Empty', tabs: [] },
      },
    ]

    renderHook(sections, ['content', 0, 'tabs'])

    expect(screen.getByTestId('value-type')).toHaveTextContent('array')
    expect(screen.getByTestId('child-count')).toHaveTextContent('0')
  })
})

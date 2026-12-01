import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ConfigProvider, useConfig, getSectionConfigAtPath, extractSectionConfigs } from './ConfigContext'
import type { PageTypeConfig, SectionConfig, SectionConfigField } from '@/types/index'

const mockButtonSection: SectionConfig = {
  handle: 'button',
  label: 'Button',
  category: 'elements',
  fields: [
    { handle: 'text', label: 'Button Text', type: 'text' },
    { handle: 'url', label: 'Button URL', type: 'text' },
  ],
}

const mockTabSection: SectionConfig = {
  handle: 'tab',
  label: 'Tab',
  category: 'containers',
  fields: [
    { handle: 'title', label: 'Tab Title', type: 'text' },
    {
      handle: 'content',
      label: 'Tab Content',
      type: 'children',
      sections: [mockButtonSection],
      multiple: true,
    },
  ],
}

const mockHeroSection: SectionConfig = {
  handle: 'hero',
  label: 'Hero',
  category: 'sections',
  templatePath: 'sections/hero.blade.php',
  fields: [
    { handle: 'heading', label: 'Heading', type: 'text', validation: [{ type: 'required' }] },
    { handle: 'email', label: 'Contact Email', type: 'email', validation: [{ type: 'email' }] },
    {
      handle: 'tabs',
      label: 'Tabs',
      type: 'children',
      sections: [mockTabSection],
      multiple: true,
    },
  ],
}

const mockConfig: PageTypeConfig = {
  fields: [
    {
      handle: 'content',
      label: 'Content',
      type: 'sections',
      sections: [mockHeroSection, mockButtonSection],
    },
  ],
}

function TestConsumer() {
  const { config, getSectionConfig, getFieldConfig } = useConfig()
  return (
    <div>
      <span data-testid="field-count">{config.fields.length}</span>
      <span data-testid="hero-label">{getSectionConfig('hero')?.label}</span>
      <span data-testid="button-label">{getSectionConfig('button')?.label}</span>
      <span data-testid="nested-tab-label">{getSectionConfig('tab')?.label}</span>
      <span data-testid="unknown-section">{getSectionConfig('unknown')?.label ?? 'not-found'}</span>
      <span data-testid="heading-field">{getFieldConfig(['content', 0, 'heading'])?.label ?? 'no-field'}</span>
    </div>
  )
}

describe('ConfigProvider', () => {
  it('provides config to children', () => {
    render(
      <ConfigProvider config={mockConfig}>
        <TestConsumer />
      </ConfigProvider>
    )

    expect(screen.getByTestId('field-count')).toHaveTextContent('1')
  })

  it('getSectionConfig finds top-level sections by handle', () => {
    render(
      <ConfigProvider config={mockConfig}>
        <TestConsumer />
      </ConfigProvider>
    )

    expect(screen.getByTestId('hero-label')).toHaveTextContent('Hero')
    expect(screen.getByTestId('button-label')).toHaveTextContent('Button')
  })

  it('getSectionConfig finds nested sections within children fields', () => {
    render(
      <ConfigProvider config={mockConfig}>
        <TestConsumer />
      </ConfigProvider>
    )

    expect(screen.getByTestId('nested-tab-label')).toHaveTextContent('Tab')
  })

  it('getSectionConfig returns undefined for unknown handle', () => {
    render(
      <ConfigProvider config={mockConfig}>
        <TestConsumer />
      </ConfigProvider>
    )

    expect(screen.getByTestId('unknown-section')).toHaveTextContent('not-found')
  })
})

describe('useConfig', () => {
  it('throws when used outside ConfigProvider', () => {
    const consoleError = console.error
    console.error = () => {}

    expect(() => {
      render(<TestConsumer />)
    }).toThrow('useConfig must be used within a ConfigProvider')

    console.error = consoleError
  })
})

describe('getSectionConfigAtPath', () => {
  it('finds section via sections-type field path', () => {
    const result = getSectionConfigAtPath(mockConfig, ['content'], 'hero')
    expect(result?.handle).toBe('hero')
    expect(result?.label).toBe('Hero')
  })

  it('finds nested section within children field path', () => {
    const result = getSectionConfigAtPath(mockConfig, ['content', 0, 'tabs'], 'tab')
    expect(result?.handle).toBe('tab')
    expect(result?.label).toBe('Tab')
  })

  it('finds deeply nested section', () => {
    const result = getSectionConfigAtPath(mockConfig, ['content', 0, 'tabs', 1, 'content'], 'button')
    expect(result?.handle).toBe('button')
  })

  it('returns undefined for unknown section handle', () => {
    const result = getSectionConfigAtPath(mockConfig, ['content'], 'unknown')
    expect(result).toBeUndefined()
  })

  it('handles path with numeric indices (skips them)', () => {
    const result = getSectionConfigAtPath(mockConfig, ['content', 0, 'tabs', 1, 'content'], 'button')
    expect(result?.handle).toBe('button')
  })
})

// ============================================================================
// Fields-based root config tests
// ============================================================================

const mockCardSection: SectionConfig = {
  handle: 'card',
  label: 'Card',
  category: 'elements',
  fields: [
    { handle: 'title', label: 'Card Title', type: 'text' },
    { handle: 'description', label: 'Card Description', type: 'textarea' },
  ],
}

const mockSlideSection: SectionConfig = {
  handle: 'slide',
  label: 'Slide',
  category: 'content',
  fields: [
    { handle: 'caption', label: 'Caption', type: 'text' },
  ],
}

const mockFieldsConfig: PageTypeConfig = {
  fields: [
    { handle: 'pageTitle', label: 'Page Title', type: 'text' },
    {
      handle: 'mainSections',
      label: 'Main Sections',
      type: 'sections',
      sections: [mockHeroSection, mockCardSection],
    },
    {
      handle: 'sidebar',
      label: 'Sidebar',
      type: 'children',
      sections: [mockButtonSection],
      multiple: true,
    },
  ],
}

const mockFieldsWithTabsConfig: PageTypeConfig = {
  fields: [
    {
      handle: 'layout',
      label: 'Layout',
      type: 'tabs',
      fields: [
        {
          handle: 'content',
          label: 'Content',
          type: 'tab',
          fields: [
            {
              handle: 'contentSections',
              label: 'Content Sections',
              type: 'sections',
              sections: [mockSlideSection],
            },
          ] satisfies SectionConfigField[],
        },
        {
          handle: 'settings',
          label: 'Settings',
          type: 'tab',
          fields: [
            { handle: 'bgColor', label: 'Background Color', type: 'color' },
          ] satisfies SectionConfigField[],
        },
      ],
    },
  ],
}

function FieldsTestConsumer() {
  const { getSectionConfig, getFieldConfig } = useConfig()
  return (
    <div>
      <span data-testid="hero-from-fields">{getSectionConfig('hero')?.label ?? 'not-found'}</span>
      <span data-testid="card-from-fields">{getSectionConfig('card')?.label ?? 'not-found'}</span>
      <span data-testid="button-from-children">{getSectionConfig('button')?.label ?? 'not-found'}</span>
      <span data-testid="unknown-from-fields">{getSectionConfig('unknown')?.label ?? 'not-found'}</span>
      <span data-testid="page-title-field">{getFieldConfig(['pageTitle'])?.label ?? 'no-field'}</span>
      <span data-testid="main-sections-field">{getFieldConfig(['mainSections'])?.label ?? 'no-field'}</span>
      <span data-testid="nested-heading-field">{getFieldConfig(['mainSections', 0, 'heading'])?.label ?? 'no-field'}</span>
      <span data-testid="sidebar-field">{getFieldConfig(['sidebar'])?.label ?? 'no-field'}</span>
    </div>
  )
}

describe('ConfigProvider with fields-based root', () => {
  it('getSectionConfig finds sections in sections-type, children-type, and returns undefined for unknown', () => {
    render(
      <ConfigProvider config={mockFieldsConfig}>
        <FieldsTestConsumer />
      </ConfigProvider>
    )

    expect(screen.getByTestId('hero-from-fields')).toHaveTextContent('Hero')
    expect(screen.getByTestId('card-from-fields')).toHaveTextContent('Card')
    expect(screen.getByTestId('button-from-children')).toHaveTextContent('Button')
    expect(screen.getByTestId('unknown-from-fields')).toHaveTextContent('not-found')
  })

  it('getFieldConfig finds top-level fields and fields nested inside sections-type field', () => {
    render(
      <ConfigProvider config={mockFieldsConfig}>
        <FieldsTestConsumer />
      </ConfigProvider>
    )

    expect(screen.getByTestId('page-title-field')).toHaveTextContent('Page Title')
    expect(screen.getByTestId('main-sections-field')).toHaveTextContent('Main Sections')
    expect(screen.getByTestId('sidebar-field')).toHaveTextContent('Sidebar')
    expect(screen.getByTestId('nested-heading-field')).toHaveTextContent('Heading')
  })

  it('rejects fields-based config with sections inside children', () => {
    const consoleError = console.error
    console.error = () => {}

    const invalidConfig: PageTypeConfig = {
      fields: [
        {
          handle: 'myChildren',
          label: 'My Children',
          type: 'children',
          sections: [
            {
              handle: 'child',
              label: 'Child',
              category: 'nested',
              fields: [
                {
                  handle: 'nested',
                  label: 'Nested',
                  type: 'sections',
                  sections: [],
                },
              ],
            },
          ],
          multiple: true,
        },
      ],
    }

    expect(() => {
      render(
        <ConfigProvider config={invalidConfig}>
          <FieldsTestConsumer />
        </ConfigProvider>
      )
    }).toThrow("Field 'sections' type cannot be nested inside a 'children' field")

    console.error = consoleError
  })
})

describe('getSectionConfig with tabs containing sections fields', () => {
  it('finds sections inside tabs > tab > sections-type field', () => {
    function TabsConsumer() {
      const { getSectionConfig } = useConfig()
      return (
        <span data-testid="slide-from-tabs">{getSectionConfig('slide')?.label ?? 'not-found'}</span>
      )
    }

    render(
      <ConfigProvider config={mockFieldsWithTabsConfig}>
        <TabsConsumer />
      </ConfigProvider>
    )

    expect(screen.getByTestId('slide-from-tabs')).toHaveTextContent('Slide')
  })
})

describe('extractSectionConfigs', () => {
  it('finds sections in top-level sections-type fields', () => {
    const result = extractSectionConfigs(mockFieldsConfig.fields)
    const handles = result.map(s => s.handle)
    expect(handles).toContain('hero')
    expect(handles).toContain('card')
    expect(handles).toContain('button')
  })

  it('finds sections nested inside tabs fields', () => {
    const result = extractSectionConfigs(mockFieldsWithTabsConfig.fields)
    const handles = result.map(s => s.handle)
    expect(handles).toContain('slide')
  })

  it('finds sections inside tabs and also recurses into nested section fields', () => {
    // mockFieldsConfig has hero which contains a children field 'tabs'
    // with mockTabSection, which has a children field 'content' with mockButtonSection
    // extractSectionConfigs should find those nested sections too
    const result = extractSectionConfigs(mockFieldsConfig.fields)
    const handles = result.map(s => s.handle)
    // top-level: hero, card (from mainSections), button (from sidebar)
    // nested inside hero: tab (from hero's children 'tabs')
    // nested inside tab: button (from tab's children 'content')
    expect(handles).toContain('tab')
  })

  it('returns empty array when no sections exist', () => {
    const result = extractSectionConfigs([
      { handle: 'title', label: 'Title', type: 'text' },
    ])
    expect(result).toEqual([])
  })

  it('finds sections inside tabs > tab > sections with deeply nested children', () => {
    const deepConfig: SectionConfigField[] = [
      {
        handle: 'page_tabs',
        label: 'Page Tabs',
        type: 'tabs',
        fields: [
          {
            handle: 'content_tab',
            label: 'Content Tab',
            type: 'tab',
            fields: [
              {
                handle: 'content',
                label: 'Content',
                type: 'sections',
                sections: [mockHeroSection, mockCardSection],
              },
            ],
          },
          {
            handle: 'settings_tab',
            label: 'Settings Tab',
            type: 'tab',
            fields: [
              { handle: 'bgColor', label: 'Background Color', type: 'color' },
            ],
          },
        ],
      },
    ]

    const result = extractSectionConfigs(deepConfig)
    const handles = result.map(s => s.handle)
    expect(handles).toContain('hero')
    expect(handles).toContain('card')
    // Also finds nested sections within hero (tab section from hero's children)
    expect(handles).toContain('tab')
  })
})

// ─── Registered section list (getSectionLists merge, pa-8-4) ─────────────────
// A section type that only a registered list provides resolves through
// getSectionConfig once App passes the merged lists to ConfigProvider, which
// unblocks ComponentCard and reconcileValues for saved pages.

const PROBE_WRAPPER_CONFIG: SectionConfig = {
  handle: '__probe_wrapper__',
  label: 'Probe wrapper',
  category: '__internal__',
  fields: [{ handle: 'reference', label: 'Reference', type: 'text' }],
}

describe('getSectionConfig with a registered section list entry (pa-8-4 merge)', () => {
  // Simulates what App does at runtime: getSectionLists(sectionLists) adds each
  // registered list beside the base lists.
  const enrichedSectionLists = { __probeList: [PROBE_WRAPPER_CONFIG] }

  function WrapperConsumer() {
    const { getSectionConfig } = useConfig()
    const cfg = getSectionConfig('__probe_wrapper__')
    return (
      <div>
        <span data-testid="wrapper-handle">{cfg?.handle ?? 'not-found'}</span>
        <span data-testid="wrapper-label">{cfg?.label ?? 'not-found'}</span>
        <span data-testid="wrapper-field-count">{cfg ? String(cfg.fields.length) : '0'}</span>
        <span data-testid="wrapper-field-handle">{cfg?.fields[0]?.handle ?? 'none'}</span>
      </div>
    )
  }

  it('getSectionConfig("__probe_wrapper__") returns the registered config when injected via sectionLists', () => {
    render(
      <ConfigProvider config={mockFieldsConfig} sectionLists={enrichedSectionLists}>
        <WrapperConsumer />
      </ConfigProvider>
    )

    expect(screen.getByTestId('wrapper-handle')).toHaveTextContent('__probe_wrapper__')
    expect(screen.getByTestId('wrapper-label')).toHaveTextContent('Probe wrapper')
    expect(screen.getByTestId('wrapper-field-count')).toHaveTextContent('1')
    expect(screen.getByTestId('wrapper-field-handle')).toHaveTextContent('reference')
  })

  it('getSectionConfig("__probe_wrapper__") returns undefined without the enriched list', () => {
    render(
      <ConfigProvider config={mockFieldsConfig}>
        {/* no sectionLists — vanilla config */}
        <WrapperConsumer />
      </ConfigProvider>
    )

    expect(screen.getByTestId('wrapper-handle')).toHaveTextContent('not-found')
  })

  it('enriched list does not shadow existing section handles', () => {
    function MultiConsumer() {
      const { getSectionConfig } = useConfig()
      return (
        <div>
          <span data-testid="hero">{getSectionConfig('hero')?.label ?? 'not-found'}</span>
          <span data-testid="wrapper">{getSectionConfig('__probe_wrapper__')?.handle ?? 'not-found'}</span>
        </div>
      )
    }

    render(
      <ConfigProvider config={mockFieldsConfig} sectionLists={enrichedSectionLists}>
        <MultiConsumer />
      </ConfigProvider>
    )

    // Both resolve independently
    expect(screen.getByTestId('hero')).toHaveTextContent('Hero')
    expect(screen.getByTestId('wrapper')).toHaveTextContent('__probe_wrapper__')
  })
})

describe('getSectionConfigAtPath with fields-based root', () => {
  it('finds section via sections-type field path', () => {
    const result = getSectionConfigAtPath(mockFieldsConfig, ['mainSections'], 'hero')
    expect(result?.handle).toBe('hero')
    expect(result?.label).toBe('Hero')
  })

  it('finds section via sections-type field path with numeric index', () => {
    const result = getSectionConfigAtPath(mockFieldsConfig, ['mainSections', 0], 'card')
    expect(result?.handle).toBe('card')
  })

  it('finds section via children-type field path', () => {
    const result = getSectionConfigAtPath(mockFieldsConfig, ['sidebar'], 'button')
    expect(result?.handle).toBe('button')
  })

  it('returns undefined for unknown handle in fields-based config', () => {
    const result = getSectionConfigAtPath(mockFieldsConfig, ['mainSections'], 'unknown')
    expect(result).toBeUndefined()
  })

  it('finds deeply nested section inside sections-type field', () => {
    // hero has a children field 'tabs' that contains mockTabSection,
    // which has a children field 'content' that contains mockButtonSection
    const result = getSectionConfigAtPath(
      mockFieldsConfig,
      ['mainSections', 0, 'tabs', 1, 'content'],
      'button'
    )
    expect(result?.handle).toBe('button')
  })
})

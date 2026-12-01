/**
 * Cross-field integration tests for compound fields (block-padding, link,
 * address, map, location) working alongside existing field types and within
 * layout features (tabs, showWhen).
 *
 * Scenarios:
 * 1. Mixed section with compound and simple fields
 * 2. Compound fields inside tabs
 * 3. Compound fields with showWhen conditions
 * 4. Reconciliation handles compound fields
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import { renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { ConfigProvider } from '@/contexts/ConfigContext'
import { EditorStateProvider, useEditorState } from '@/contexts/EditorStateContext'
import { ValidationProvider, useValidation } from '@/contexts/ValidationContext'
import { useFieldVisibility } from '@/hooks/useFieldVisibility'
import { updateField, reconcileSections } from '@/lib/sectionsDataLayer'
import type { PageTypeConfig, SectionConfig, Section, TaggedTabsValue } from '@/types/index'
import { valuesOf, sectionsOf, configOf } from '@/test/testUtils'

// ---------------------------------------------------------------------------
// Shared test helpers
// ---------------------------------------------------------------------------

function TestConsumer({
  onRender,
}: {
  onRender?: (state: {
    validation: ReturnType<typeof useValidation>
    editor: ReturnType<typeof useEditorState>
  }) => void
}) {
  const validation = useValidation()
  const editor = useEditorState()
  onRender?.({ validation, editor })
  return (
    <div>
      <span data-testid="error-count">{validation.errors.length}</span>
      <span data-testid="errors-json">{JSON.stringify(validation.errors)}</span>
    </div>
  )
}

function renderWithProviders(
  ui: React.ReactElement,
  {
    initialSections = [],
    debounceMs = 0,
    config,
  }: { initialSections?: Section[]; debounceMs?: number; config: PageTypeConfig },
) {
  return render(
    <ConfigProvider config={config}>
      <EditorStateProvider initialValues={valuesOf(initialSections)}>
        <ValidationProvider debounceMs={debounceMs}>{ui}</ValidationProvider>
      </EditorStateProvider>
    </ConfigProvider>,
  )
}

// ---------------------------------------------------------------------------
// Compound field value helpers
// ---------------------------------------------------------------------------

const PADDING_VALUE = [
  { breakpoint: 'mobile', start: '16px', end: '16px' },
]

const LINK_VALUE = {
  label: 'Click here',
  type: 'url',
  value: 'https://example.com',
  target: '_self',
}

const ADDRESS_VALUE = {
  formattedAddress: '123 Main St',
  placeId: 'ChIJ_test',
  lat: 40.7128,
  lng: -74.006,
}

const MAP_VALUE = {
  lat: 51.5074,
  lng: -0.1278,
  address: 'London, UK',
}

const EMPTY_PADDING: never[] = []
const EMPTY_LINK = null
const EMPTY_ADDRESS = null

// ===========================================================================
// Scenario 1: Mixed section with compound and simple fields
// ===========================================================================

describe('Compound fields: mixed section with compound and simple fields', () => {
  it('renders all fields and allows independent updates via updateField', () => {
    const sections: Section[] = [
      {
        id: 'hero-1',
        handle: 'hero',
        templatePath: 'sections/hero.blade.php',
        values: {
          title: 'Hello',
          style: 'default',
          padding: EMPTY_PADDING,
          cta_link: EMPTY_LINK,
          office: EMPTY_ADDRESS,
        },
      },
    ]

    // Update compound field: block-padding
    const afterPadding = updateField(valuesOf(sections), ['content', 0, 'padding'], PADDING_VALUE)
    const ap = sectionsOf(afterPadding)
    expect(ap[0].values!.padding).toEqual(PADDING_VALUE)
    expect(ap[0].values!.title).toBe('Hello')
    expect(ap[0].values!.style).toBe('default')
    expect(ap[0].values!.cta_link).toBeNull()
    expect(ap[0].values!.office).toBeNull()

    // Update compound field: link
    const afterLink = updateField(afterPadding, ['content', 0, 'cta_link'], LINK_VALUE)
    const al = sectionsOf(afterLink)
    expect(al[0].values!.cta_link).toEqual(LINK_VALUE)
    expect(al[0].values!.padding).toEqual(PADDING_VALUE)
    expect(al[0].values!.title).toBe('Hello')

    // Update compound field: address
    const afterAddress = updateField(afterLink, ['content', 0, 'office'], ADDRESS_VALUE)
    const aa = sectionsOf(afterAddress)
    expect(aa[0].values!.office).toEqual(ADDRESS_VALUE)
    expect(aa[0].values!.cta_link).toEqual(LINK_VALUE)
    expect(aa[0].values!.padding).toEqual(PADDING_VALUE)

    // Update simple field: title - compound fields remain untouched
    const afterTitle = updateField(afterAddress, ['content', 0, 'title'], 'Updated Title')
    const at = sectionsOf(afterTitle)
    expect(at[0].values!.title).toBe('Updated Title')
    expect(at[0].values!.office).toEqual(ADDRESS_VALUE)
    expect(at[0].values!.cta_link).toEqual(LINK_VALUE)
    expect(at[0].values!.padding).toEqual(PADDING_VALUE)
  })

  it('compound fields store independent values that do not interfere', () => {
    const sections: Section[] = [
      {
        id: 'hero-1',
        handle: 'hero',
        templatePath: 'sections/hero.blade.php',
        values: {
          title: 'Test',
          style: 'bold',
          padding: PADDING_VALUE,
          cta_link: LINK_VALUE,
          office: ADDRESS_VALUE,
        },
      },
    ]

    // Verify each compound field stores its own independent value
    const padding = sections[0].values!.padding as { breakpoint: string; start: string; end: string }[]
    const link = sections[0].values!.cta_link as { type: string }
    const address = sections[0].values!.office as { placeId: string }

    expect(padding[0].breakpoint).toBe('mobile')
    expect(link.type).toBe('url')
    expect(address.placeId).toBe('ChIJ_test')

    // Updating one compound value does not affect the others
    const updatedPadding = [{ ...padding[0], start: '32px' }]
    const result = sectionsOf(updateField(valuesOf(sections), ['content', 0, 'padding'], updatedPadding))

    expect(result[0].values!.padding).toEqual(updatedPadding)
    expect(result[0].values!.cta_link).toEqual(LINK_VALUE)
    expect(result[0].values!.office).toEqual(ADDRESS_VALUE)
  })

  it('does not mutate original sections when updating compound fields', () => {
    const sections: Section[] = [
      {
        id: 'hero-1',
        handle: 'hero',
        templatePath: 'sections/hero.blade.php',
        values: {
          title: 'Test',
          style: 'default',
          padding: EMPTY_PADDING,
          cta_link: EMPTY_LINK,
          office: EMPTY_ADDRESS,
        },
      },
    ]

    const original = JSON.parse(JSON.stringify(sections))
    updateField(valuesOf(sections), ['content', 0, 'padding'], PADDING_VALUE)
    updateField(valuesOf(sections), ['content', 0, 'cta_link'], LINK_VALUE)
    updateField(valuesOf(sections), ['content', 0, 'office'], ADDRESS_VALUE)

    expect(sections).toEqual(original)
  })
})

// ===========================================================================
// Scenario 2: Compound fields inside tabs
// ===========================================================================

describe('Compound fields: inside tabs', () => {
  it('updateField stores compound values at correct tab-scoped paths', () => {
    const sections: Section[] = [
      {
        id: 'page-1',
        handle: 'page',
        templatePath: 'sections/page.blade.php',
        values: {
          my_tabs: {
            design: { padding: '', cta: '' },
            location: { office_map: '', office_address: '' },
          },
        },
      },
    ]

    // Update block-padding inside design tab
    const afterPadding = updateField(
      valuesOf(sections),
      ['content', 0, 'my_tabs', 'design', 'padding'],
      PADDING_VALUE,
    )
    const tabs1 = sectionsOf(afterPadding)[0].values!.my_tabs as TaggedTabsValue
    expect(tabs1.design.padding).toEqual(PADDING_VALUE)
    expect(tabs1.design.cta).toBe('')
    expect(tabs1.location.office_map).toBe('')

    // Update link inside design tab
    const afterLink = updateField(
      afterPadding,
      ['content', 0, 'my_tabs', 'design', 'cta'],
      LINK_VALUE,
    )
    const tabs2 = sectionsOf(afterLink)[0].values!.my_tabs as TaggedTabsValue
    expect(tabs2.design.cta).toEqual(LINK_VALUE)
    expect(tabs2.design.padding).toEqual(PADDING_VALUE)

    // Update map inside location tab
    const afterMap = updateField(
      afterLink,
      ['content', 0, 'my_tabs', 'location', 'office_map'],
      MAP_VALUE,
    )
    const tabs3 = sectionsOf(afterMap)[0].values!.my_tabs as TaggedTabsValue
    expect(tabs3.location.office_map).toEqual(MAP_VALUE)
    expect(tabs3.design.padding).toEqual(PADDING_VALUE)
    expect(tabs3.design.cta).toEqual(LINK_VALUE)
  })

  it('compound fields in different tabs are fully independent', () => {
    const sections: Section[] = [
      {
        id: 'page-1',
        handle: 'page',
        templatePath: 'sections/page.blade.php',
        values: {
          my_tabs: {
            design: { padding: PADDING_VALUE, cta: LINK_VALUE },
            location: { office_map: MAP_VALUE, office_address: ADDRESS_VALUE },
          },
        },
      },
    ]

    // Update address in location tab - design tab untouched
    const newAddress = {
      formattedAddress: '456 Oak Ave',
      placeId: 'ChIJ_new',
      lat: 34.0522,
      lng: -118.2437,
    }
    const result = sectionsOf(updateField(
      valuesOf(sections),
      ['content', 0, 'my_tabs', 'location', 'office_address'],
      newAddress,
    ))

    const tabs = result[0].values!.my_tabs as TaggedTabsValue
    expect(tabs.location.office_address).toEqual(newAddress)
    expect(tabs.design.padding).toEqual(PADDING_VALUE)
    expect(tabs.design.cta).toEqual(LINK_VALUE)
    expect(tabs.location.office_map).toEqual(MAP_VALUE)
  })
})

// ===========================================================================
// Scenario 3: Compound fields with showWhen conditions
// ===========================================================================

describe('Compound fields: showWhen conditions', () => {
  const showWhenConfig: SectionConfig = {
    handle: 'hero',
    label: 'Hero',
    category: 'content',
    templatePath: 'sections/hero.blade.php',
    fields: [
      {
        handle: 'show_padding',
        label: 'Show Padding?',
        type: 'select',
        options: {
          options: [
            { label: 'Yes', value: 'yes' },
            { label: 'No', value: 'no' },
          ],
        },
      },
      {
        handle: 'padding',
        label: 'Padding',
        type: 'block-padding',
        options: {
          breakpoints: [{ label: 'Mobile', value: 'mobile' }],
          presets: [{ label: 'Small', value: '8px' }],
        },
        validation: [{ type: 'required' }],
        showWhen: { field: 'show_padding', value: 'yes' },
      },
      {
        handle: 'show_link',
        label: 'Show Link?',
        type: 'select',
        options: {
          options: [
            { label: 'Yes', value: 'yes' },
            { label: 'No', value: 'no' },
          ],
        },
      },
      {
        handle: 'cta_link',
        label: 'CTA Link',
        type: 'link',
        validation: [{ type: 'required' }],
        showWhen: { field: 'show_link', value: 'yes' },
      },
    ],
  }

  const config = configOf([showWhenConfig])

  beforeEach(() => { vi.useFakeTimers() })
  afterEach(() => { vi.useRealTimers() })

  it('hides compound field when showWhen condition is not met', () => {
    const sections: Section[] = [
      {
        id: 'hero-1',
        handle: 'hero',
        templatePath: 'sections/hero.blade.php',
        values: {
          show_padding: 'no',
          padding: [],
          show_link: 'no',
          cta_link: null,
        },
      },
    ]

    renderWithProviders(<TestConsumer />, { initialSections: sections, debounceMs: 0, config })
    act(() => { vi.runAllTimers() })

    // Both compound fields are hidden, so no required errors
    expect(screen.getByTestId('error-count')).toHaveTextContent('0')
  })

  it('shows and validates compound field when showWhen condition is met', () => {
    const sections: Section[] = [
      {
        id: 'hero-1',
        handle: 'hero',
        templatePath: 'sections/hero.blade.php',
        values: {
          show_padding: 'yes',
          padding: [],
          show_link: 'no',
          cta_link: null,
        },
      },
    ]

    renderWithProviders(<TestConsumer />, { initialSections: sections, debounceMs: 0, config })
    act(() => { vi.runAllTimers() })

    const errors = JSON.parse(screen.getByTestId('errors-json').textContent || '[]')
    // Only padding is visible and empty -> 1 required error
    expect(errors.length).toBe(1)
    expect(errors[0].fieldPath).toEqual(['content', 0, 'padding'])
    expect(errors[0].rule).toBe('required')
  })

  it('validates both compound fields when both showWhen conditions are met', () => {
    const sections: Section[] = [
      {
        id: 'hero-1',
        handle: 'hero',
        templatePath: 'sections/hero.blade.php',
        values: {
          show_padding: 'yes',
          padding: [],
          show_link: 'yes',
          cta_link: null,
        },
      },
    ]

    renderWithProviders(<TestConsumer />, { initialSections: sections, debounceMs: 0, config })
    act(() => { vi.runAllTimers() })

    const errors = JSON.parse(screen.getByTestId('errors-json').textContent || '[]')
    expect(errors.length).toBe(2)

    const paths = errors.map((e: { fieldPath: (string | number)[] }) => e.fieldPath)
    expect(paths).toContainEqual(['content', 0, 'padding'])
    expect(paths).toContainEqual(['content', 0, 'cta_link'])
  })

  it('compound field value is preserved when hidden and restored when shown', () => {
    const sections: Section[] = [
      {
        id: 'hero-1',
        handle: 'hero',
        templatePath: 'sections/hero.blade.php',
        values: {
          show_padding: 'yes',
          padding: PADDING_VALUE,
          show_link: 'no',
          cta_link: LINK_VALUE,
        },
      },
    ]

    // Hide padding by toggling the select
    const afterHide = updateField(valuesOf(sections), ['content', 0, 'show_padding'], 'no')
    // The padding value is still in sections data - showWhen only controls visibility
    expect(sectionsOf(afterHide)[0].values!.padding).toEqual(PADDING_VALUE)

    // Show padding again
    const afterShow = updateField(afterHide, ['content', 0, 'show_padding'], 'yes')
    expect(sectionsOf(afterShow)[0].values!.padding).toEqual(PADDING_VALUE)

    // Link value also preserved through all operations
    expect(sectionsOf(afterShow)[0].values!.cta_link).toEqual(LINK_VALUE)
  })

  it('useFieldVisibility returns correct visibility for compound fields', () => {
    const sections: Section[] = [
      {
        id: 'hero-1',
        handle: 'hero',
        templatePath: 'sections/hero.blade.php',
        values: {
          show_padding: 'no',
          padding: PADDING_VALUE,
          show_link: 'yes',
          cta_link: LINK_VALUE,
        },
      },
    ]

    function Wrapper({ children }: { children: ReactNode }) {
      return (
        <ConfigProvider config={config}>
          <EditorStateProvider initialValues={valuesOf(sections)}>
            {children}
          </EditorStateProvider>
        </ConfigProvider>
      )
    }

    // Test padding visibility (condition not met)
    const { result: paddingResult } = renderHook(
      () => useFieldVisibility({ field: 'show_padding', value: 'yes' }, ['content', 0]),
      { wrapper: Wrapper },
    )
    expect(paddingResult.current).toBe(false)

    // Test link visibility (condition met)
    const { result: linkResult } = renderHook(
      () => useFieldVisibility({ field: 'show_link', value: 'yes' }, ['content', 0]),
      { wrapper: Wrapper },
    )
    expect(linkResult.current).toBe(true)
  })

  it('useFieldVisibility reacts to changes that toggle compound field visibility', () => {
    const sections: Section[] = [
      {
        id: 'hero-1',
        handle: 'hero',
        templatePath: 'sections/hero.blade.php',
        values: {
          show_padding: 'no',
          padding: PADDING_VALUE,
          show_link: 'no',
          cta_link: null,
        },
      },
    ]

    function Wrapper({ children }: { children: ReactNode }) {
      return (
        <ConfigProvider config={config}>
          <EditorStateProvider initialValues={valuesOf(sections)}>
            {children}
          </EditorStateProvider>
        </ConfigProvider>
      )
    }

    const { result } = renderHook(
      () => ({
        visible: useFieldVisibility({ field: 'show_padding', value: 'yes' }, ['content', 0]),
        updateField: useEditorState().updateField,
      }),
      { wrapper: Wrapper },
    )

    expect(result.current.visible).toBe(false)

    act(() => {
      result.current.updateField(['content', 0, 'show_padding'], 'yes')
    })

    expect(result.current.visible).toBe(true)
  })
})

// ===========================================================================
// Scenario 4: Reconciliation handles compound fields
// ===========================================================================

describe('Compound fields: reconciliation', () => {
  it('preserves existing compound field values across config changes', () => {
    const initialData: Section[] = [
      {
        id: 'hero-1',
        handle: 'hero',
        templatePath: 'sections/hero.blade.php',
        values: {
          title: 'Hello',
          padding: PADDING_VALUE,
          cta_link: LINK_VALUE,
          office: ADDRESS_VALUE,
        },
      },
    ]

    // Config still has the same fields
    const sectionConfigs: SectionConfig[] = [
      {
        handle: 'hero',
        label: 'Hero',
        category: 'content',
        templatePath: 'sections/hero.blade.php',
        fields: [
          { handle: 'title', label: 'Title', type: 'text' },
          {
            handle: 'padding',
            label: 'Padding',
            type: 'block-padding',
            options: {
              breakpoints: [{ label: 'Mobile', value: 'mobile' }],
              presets: [{ label: 'Small', value: '8px' }],
            },
          },
          { handle: 'cta_link', label: 'CTA Link', type: 'link' },
          { handle: 'office', label: 'Office Address', type: 'address' },
        ],
      },
    ]

    const result = reconcileSections(initialData, sectionConfigs, true)

    expect(result[0].values!.title).toBe('Hello')
    expect(result[0].values!.padding).toEqual(PADDING_VALUE)
    expect(result[0].values!.cta_link).toEqual(LINK_VALUE)
    expect(result[0].values!.office).toEqual(ADDRESS_VALUE)
    expect(result[0].lostValues).toBeUndefined()
  })

  it('new compound fields get type-appropriate empty defaults', () => {
    const initialData: Section[] = [
      {
        id: 'hero-1',
        handle: 'hero',
        templatePath: 'sections/hero.blade.php',
        values: {
          title: 'Hello',
        },
      },
    ]

    // Config adds new compound fields
    const sectionConfigs: SectionConfig[] = [
      {
        handle: 'hero',
        label: 'Hero',
        category: 'content',
        templatePath: 'sections/hero.blade.php',
        fields: [
          { handle: 'title', label: 'Title', type: 'text' },
          {
            handle: 'padding',
            label: 'Padding',
            type: 'block-padding',
            options: {
              breakpoints: [{ label: 'Mobile', value: 'mobile' }],
              presets: [{ label: 'Small', value: '8px' }],
            },
          },
          { handle: 'cta_link', label: 'CTA Link', type: 'link' },
          { handle: 'office', label: 'Office', type: 'address' },
          { handle: 'hq_map', label: 'HQ Map', type: 'map' },
          { handle: 'hq_location', label: 'HQ Location', type: 'location' },
        ],
      },
    ]

    const result = reconcileSections(initialData, sectionConfigs, true)

    expect(result[0].values!.title).toBe('Hello')
    expect(result[0].values!.padding).toEqual([])
    expect(result[0].values!.cta_link).toBeNull()
    expect(result[0].values!.office).toBeNull()
    expect(result[0].values!.hq_map).toBeNull()
    expect(result[0].values!.hq_location).toBeNull()
  })

  it('removed compound fields go to lostValues', () => {
    const initialData: Section[] = [
      {
        id: 'hero-1',
        handle: 'hero',
        templatePath: 'sections/hero.blade.php',
        values: {
          title: 'Hello',
          padding: PADDING_VALUE,
          cta_link: LINK_VALUE,
          office: ADDRESS_VALUE,
          old_map: MAP_VALUE,
        },
      },
    ]

    // Config removes padding, office, and old_map
    const sectionConfigs: SectionConfig[] = [
      {
        handle: 'hero',
        label: 'Hero',
        category: 'content',
        templatePath: 'sections/hero.blade.php',
        fields: [
          { handle: 'title', label: 'Title', type: 'text' },
          { handle: 'cta_link', label: 'CTA Link', type: 'link' },
        ],
      },
    ]

    const result = reconcileSections(initialData, sectionConfigs, true)

    // Remaining fields preserved
    expect(result[0].values!.title).toBe('Hello')
    expect(result[0].values!.cta_link).toEqual(LINK_VALUE)

    // Removed compound fields moved to lostValues
    expect(result[0].lostValues!.padding).toEqual(PADDING_VALUE)
    expect(result[0].lostValues!.office).toEqual(ADDRESS_VALUE)
    expect(result[0].lostValues!.old_map).toEqual(MAP_VALUE)
  })

  it('lost compound field values are restored when field is re-added to config', () => {
    const initialData: Section[] = [
      {
        id: 'hero-1',
        handle: 'hero',
        templatePath: 'sections/hero.blade.php',
        values: {
          title: 'Hello',
        },
        lostValues: {
          padding: PADDING_VALUE,
          cta_link: LINK_VALUE,
        },
      },
    ]

    // Config re-adds the previously removed compound fields
    const sectionConfigs: SectionConfig[] = [
      {
        handle: 'hero',
        label: 'Hero',
        category: 'content',
        templatePath: 'sections/hero.blade.php',
        fields: [
          { handle: 'title', label: 'Title', type: 'text' },
          {
            handle: 'padding',
            label: 'Padding',
            type: 'block-padding',
            options: {
              breakpoints: [{ label: 'Mobile', value: 'mobile' }],
              presets: [{ label: 'Small', value: '8px' }],
            },
          },
          { handle: 'cta_link', label: 'CTA Link', type: 'link' },
        ],
      },
    ]

    const result = reconcileSections(initialData, sectionConfigs, true)

    // Lost values are restored
    expect(result[0].values!.padding).toEqual(PADDING_VALUE)
    expect(result[0].values!.cta_link).toEqual(LINK_VALUE)
    // No lost values remaining
    expect(result[0].lostValues).toBeUndefined()
  })

  it('reconciliation handles compound fields inside tabs', () => {
    const initialData: Section[] = [
      {
        id: 'page-1',
        handle: 'page',
        templatePath: 'sections/page.blade.php',
        values: {
          my_tabs: {
            design: { padding: PADDING_VALUE, cta: LINK_VALUE },
          },
        },
      },
    ]

    // Config changes: remove cta, add map_link inside design tab
    const sectionConfigs: SectionConfig[] = [
      {
        handle: 'page',
        label: 'Page',
        category: 'layout',
        templatePath: 'sections/page.blade.php',
        fields: [
          {
            handle: 'my_tabs',
            label: 'Tabs',
            type: 'tabs',
            fields: [
              {
                handle: 'design',
                label: 'Design',
                type: 'tab',
                fields: [
                  {
                    handle: 'padding',
                    label: 'Padding',
                    type: 'block-padding',
                    options: {
                      breakpoints: [{ label: 'Mobile', value: 'mobile' }],
                      presets: [{ label: 'Small', value: '8px' }],
                    },
                  },
                  { handle: 'map_link', label: 'Map Link', type: 'map' },
                ],
              },
            ],
          },
        ],
      },
    ]

    const result = reconcileSections(initialData, sectionConfigs, true)

    const tabs = result[0].values!.my_tabs as TaggedTabsValue
    // Existing compound field preserved
    expect(tabs.design.padding).toEqual(PADDING_VALUE)
    // New compound field gets type-appropriate default (map -> null)
    expect(tabs.design.map_link).toBeNull()
    // Removed compound field goes to lostValues (dotted-prefix format)
    expect(result[0].lostValues!['my_tabs.design.cta']).toEqual(LINK_VALUE)
  })

  it('reconciliation without preserveLostValues drops compound fields', () => {
    const initialData: Section[] = [
      {
        id: 'hero-1',
        handle: 'hero',
        templatePath: 'sections/hero.blade.php',
        values: {
          title: 'Hello',
          padding: PADDING_VALUE,
          old_map: MAP_VALUE,
        },
      },
    ]

    const sectionConfigs: SectionConfig[] = [
      {
        handle: 'hero',
        label: 'Hero',
        category: 'content',
        templatePath: 'sections/hero.blade.php',
        fields: [
          { handle: 'title', label: 'Title', type: 'text' },
        ],
      },
    ]

    const result = reconcileSections(initialData, sectionConfigs, false)

    expect(result[0].values!.title).toBe('Hello')
    // Compound fields not in config are silently dropped
    expect(result[0].lostValues).toBeUndefined()
    expect(result[0].values!.padding).toBeUndefined()
    expect(result[0].values!.old_map).toBeUndefined()
  })
})

/**
 * Cross-feature integration tests for layout-and-fields spec.
 *
 * Verifies that the three features (tabs, showWhen, repeater) compose
 * correctly in scenarios that span multiple features:
 *
 * 1. showWhen inside a tab (visibility + validation scoping)
 * 2. Validation of required fields inside tabs (correct tab-scoped paths)
 * 3. Repeater field inside a tab (JSON storage at tab path)
 * 4. Tabs inside nested children (full depth path handling)
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import { renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { ConfigProvider } from '@/contexts/ConfigContext'
import { EditorStateProvider, useEditorState } from '@/contexts/EditorStateContext'
import { ValidationProvider, useValidation } from '@/contexts/ValidationContext'
import { useFieldVisibility } from '@/hooks/useFieldVisibility'
import { updateField } from '@/lib/sectionsDataLayer'
import type { PageTypeConfig, SectionConfig, Section, TaggedTabsValue } from '@/types/index'
import { valuesOf, sectionsOf, configOf } from '@/test/testUtils'

// ---------------------------------------------------------------------------
// Shared test consumer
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

// ===========================================================================
// Scenario 1: showWhen inside a tab
// ===========================================================================

describe('Cross-feature: showWhen inside a tab', () => {
  const showWhenTabConfig: SectionConfig = {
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
            handle: 'content',
            label: 'Content',
            type: 'tab',
            fields: [
              {
                handle: 'layout',
                label: 'Layout',
                type: 'select',
                options: {
                  options: [
                    { label: 'Simple', value: 'simple' },
                    { label: 'Advanced', value: 'advanced' },
                  ],
                },
              },
              {
                handle: 'subtitle',
                label: 'Subtitle',
                type: 'text',
                validation: [{ type: 'required' }],
                showWhen: { field: 'layout', value: 'advanced' },
              },
              { handle: 'heading', label: 'Heading', type: 'text', validation: [{ type: 'required' }] },
            ],
          },
        ],
      },
    ],
  }

  const config = configOf([showWhenTabConfig])

  beforeEach(() => { vi.useFakeTimers() })
  afterEach(() => { vi.useRealTimers() })

  it('skips validation for hidden field when showWhen condition is not met inside a tab', () => {
    const initialSections: Section[] = [
      {
        id: 'page-1',
        handle: 'page',
        templatePath: 'sections/page.blade.php',
        values: {
          my_tabs: {
            content: { layout: 'simple', subtitle: '', heading: 'Title' },
          },
        },
      },
    ]

    renderWithProviders(<TestConsumer />, { initialSections, debounceMs: 0, config })
    act(() => { vi.runAllTimers() })

    // subtitle is required but layout='simple', so showWhen hides it -> no error
    expect(screen.getByTestId('error-count')).toHaveTextContent('0')
  })

  it('validates visible field when showWhen condition is met inside a tab', () => {
    const initialSections: Section[] = [
      {
        id: 'page-1',
        handle: 'page',
        templatePath: 'sections/page.blade.php',
        values: {
          my_tabs: {
            content: { layout: 'advanced', subtitle: '', heading: 'Title' },
          },
        },
      },
    ]

    renderWithProviders(<TestConsumer />, { initialSections, debounceMs: 0, config })
    act(() => { vi.runAllTimers() })

    const errors = JSON.parse(screen.getByTestId('errors-json').textContent || '[]')
    expect(errors.length).toBe(1)
    expect(errors[0].fieldPath).toEqual(['content', 0, 'my_tabs', 'content', 'subtitle'])
    expect(errors[0].rule).toBe('required')
  })

  it('showWhen inside a tab references sibling within the same tab, not top-level fields', () => {
    // Config has a top-level field with the same handle as the tab sibling
    const ambiguousConfig: SectionConfig = {
      handle: 'page',
      label: 'Page',
      category: 'layout',
      templatePath: 'sections/page.blade.php',
      fields: [
        // Top-level field named 'layout' with value 'advanced'
        { handle: 'layout', label: 'Top Layout', type: 'text' },
        {
          handle: 'my_tabs',
          label: 'Tabs',
          type: 'tabs',
          fields: [
            {
              handle: 'content',
              label: 'Content',
              type: 'tab',
              fields: [
                {
                  handle: 'layout',
                  label: 'Tab Layout',
                  type: 'select',
                  options: { options: [{ label: 'Simple', value: 'simple' }, { label: 'Advanced', value: 'advanced' }] },
                },
                {
                  handle: 'subtitle',
                  label: 'Subtitle',
                  type: 'text',
                  validation: [{ type: 'required' }],
                  showWhen: { field: 'layout', value: 'advanced' },
                },
              ],
            },
          ],
        },
      ],
    }
    const ambiguousPageConfig = configOf([ambiguousConfig])

    const initialSections: Section[] = [
      {
        id: 'page-1',
        handle: 'page',
        templatePath: 'sections/page.blade.php',
        values: {
          layout: 'advanced', // top-level has 'advanced'
          my_tabs: {
            content: { layout: 'simple', subtitle: '' }, // tab-level has 'simple'
          },
        },
      },
    ]

    renderWithProviders(<TestConsumer />, { initialSections, debounceMs: 0, config: ambiguousPageConfig })
    act(() => { vi.runAllTimers() })

    // showWhen should reference the tab sibling (layout='simple'), NOT the
    // top-level field (layout='advanced'). So subtitle should be hidden -> no error.
    expect(screen.getByTestId('error-count')).toHaveTextContent('0')
  })
})

// ===========================================================================
// Scenario 1b: useFieldVisibility hook with tab-scoped paths
// ===========================================================================

describe('Cross-feature: useFieldVisibility inside tab context', () => {
  const tabConfig = configOf([
    {
      handle: 'page',
      label: 'Page',
      category: 'layout',
      fields: [
        {
          handle: 'my_tabs',
          label: 'Tabs',
          type: 'tabs',
          fields: [
            {
              handle: 'content',
              label: 'Content',
              type: 'tab',
              fields: [
                {
                  handle: 'mode',
                  label: 'Mode',
                  type: 'select',
                  options: { options: [{ label: 'A', value: 'a' }, { label: 'B', value: 'b' }] },
                },
                {
                  handle: 'detail',
                  label: 'Detail',
                  type: 'text',
                  showWhen: { field: 'mode', value: 'b' },
                },
              ],
            },
          ],
        },
      ],
    },
  ])

  it('returns false when tab sibling does not match', () => {
    const sections: Section[] = [
      {
        id: 'p-1',
        handle: 'page',
        values: {
          my_tabs: {
            content: { mode: 'a', detail: '' },
          },
        },
      },
    ]

    function Wrapper({ children }: { children: ReactNode }) {
      return (
        <ConfigProvider config={tabConfig}>
          <EditorStateProvider initialValues={valuesOf(sections)}>
            {children}
          </EditorStateProvider>
        </ConfigProvider>
      )
    }

    // sectionPath for a field inside a tab is [sectionIndex, tabsHandle, tabHandle]
    const { result } = renderHook(
      () => useFieldVisibility({ field: 'mode', value: 'b' }, ['content', 0, 'my_tabs', 'content']),
      { wrapper: Wrapper },
    )

    expect(result.current).toBe(false)
  })

  it('returns true when tab sibling matches', () => {
    const sections: Section[] = [
      {
        id: 'p-1',
        handle: 'page',
        values: {
          my_tabs: {
            content: { mode: 'b', detail: '' },
          },
        },
      },
    ]

    function Wrapper({ children }: { children: ReactNode }) {
      return (
        <ConfigProvider config={tabConfig}>
          <EditorStateProvider initialValues={valuesOf(sections)}>
            {children}
          </EditorStateProvider>
        </ConfigProvider>
      )
    }

    const { result } = renderHook(
      () => useFieldVisibility({ field: 'mode', value: 'b' }, ['content', 0, 'my_tabs', 'content']),
      { wrapper: Wrapper },
    )

    expect(result.current).toBe(true)
  })

  it('reacts to tab sibling changes via subscription', () => {
    const sections: Section[] = [
      {
        id: 'p-1',
        handle: 'page',
        values: {
          my_tabs: {
            content: { mode: 'a', detail: '' },
          },
        },
      },
    ]

    function Wrapper({ children }: { children: ReactNode }) {
      return (
        <ConfigProvider config={tabConfig}>
          <EditorStateProvider initialValues={valuesOf(sections)}>
            {children}
          </EditorStateProvider>
        </ConfigProvider>
      )
    }

    const { result } = renderHook(
      () => ({
        visible: useFieldVisibility({ field: 'mode', value: 'b' }, ['content', 0, 'my_tabs', 'content']),
        updateField: useEditorState().updateField,
      }),
      { wrapper: Wrapper },
    )

    expect(result.current.visible).toBe(false)

    act(() => {
      result.current.updateField(['content', 0, 'my_tabs', 'content', 'mode'], 'b')
    })

    expect(result.current.visible).toBe(true)
  })
})

// ===========================================================================
// Scenario 2: Validation of required fields inside tabs with correct paths
// ===========================================================================

describe('Cross-feature: validation paths inside tabs', () => {
  const tabsValidationConfig: SectionConfig = {
    handle: 'hero',
    label: 'Hero',
    category: 'content',
    templatePath: 'sections/hero.blade.php',
    fields: [
      { handle: 'title', label: 'Title', type: 'text', validation: [{ type: 'required' }] },
      {
        handle: 'tabs',
        label: 'Tabs',
        type: 'tabs',
        fields: [
          {
            handle: 'content',
            label: 'Content',
            type: 'tab',
            fields: [
              { handle: 'heading', label: 'Heading', type: 'text', validation: [{ type: 'required' }] },
              { handle: 'email', label: 'Email', type: 'email', validation: [{ type: 'email' }] },
            ],
          },
          {
            handle: 'settings',
            label: 'Settings',
            type: 'tab',
            fields: [
              { handle: 'bg', label: 'Background', type: 'text', validation: [{ type: 'required' }] },
            ],
          },
        ],
      },
    ],
  }

  const config = configOf([tabsValidationConfig])

  beforeEach(() => { vi.useFakeTimers() })
  afterEach(() => { vi.useRealTimers() })

  it('produces errors for both top-level and tab-scoped required fields', () => {
    const initialSections: Section[] = [
      {
        id: 'hero-1',
        handle: 'hero',
        templatePath: 'sections/hero.blade.php',
        values: {
          title: '',
          tabs: {
            content: { heading: '', email: '' },
            settings: { bg: '' },
          },
        },
      },
    ]

    renderWithProviders(<TestConsumer />, { initialSections, debounceMs: 0, config })
    act(() => { vi.runAllTimers() })

    const errors = JSON.parse(screen.getByTestId('errors-json').textContent || '[]')

    // 3 required errors: title, heading, bg
    expect(errors.length).toBe(3)

    // Verify the paths are tab-scoped
    const paths = errors.map((e: { fieldPath: (string | number)[] }) => e.fieldPath)
    expect(paths).toContainEqual(['content', 0, 'title'])
    expect(paths).toContainEqual(['content', 0, 'tabs', 'content', 'heading'])
    expect(paths).toContainEqual(['content', 0, 'tabs', 'settings', 'bg'])
  })

  it('produces email format error with correct tab-scoped path', () => {
    const initialSections: Section[] = [
      {
        id: 'hero-1',
        handle: 'hero',
        templatePath: 'sections/hero.blade.php',
        values: {
          title: 'Valid',
          tabs: {
            content: { heading: 'Valid', email: 'not-an-email' },
            settings: { bg: 'white' },
          },
        },
      },
    ]

    renderWithProviders(<TestConsumer />, { initialSections, debounceMs: 0, config })
    act(() => { vi.runAllTimers() })

    const errors = JSON.parse(screen.getByTestId('errors-json').textContent || '[]')
    expect(errors.length).toBe(1)
    expect(errors[0].fieldPath).toEqual(['content', 0, 'tabs', 'content', 'email'])
    expect(errors[0].rule).toBe('email')
  })

  it('getErrorsForPath returns errors scoped to a tab field path', () => {
    let state: { validation: ReturnType<typeof useValidation> } | undefined

    const initialSections: Section[] = [
      {
        id: 'hero-1',
        handle: 'hero',
        templatePath: 'sections/hero.blade.php',
        values: {
          title: 'Valid',
          tabs: {
            content: { heading: '', email: '' },
            settings: { bg: '' },
          },
        },
      },
    ]

    renderWithProviders(
      <TestConsumer onRender={(s) => (state = s)} />,
      { initialSections, debounceMs: 0, config },
    )
    act(() => { vi.runAllTimers() })

    const headingErrors = state?.validation.getErrorsForPath(['content', 0, 'tabs', 'content', 'heading']) ?? []
    expect(headingErrors.length).toBe(1)
    expect(headingErrors[0].rule).toBe('required')

    const bgErrors = state?.validation.getErrorsForPath(['content', 0, 'tabs', 'settings', 'bg']) ?? []
    expect(bgErrors.length).toBe(1)
    expect(bgErrors[0].rule).toBe('required')

    // No errors for the email (no required rule, value is empty)
    const emailErrors = state?.validation.getErrorsForPath(['content', 0, 'tabs', 'content', 'email']) ?? []
    expect(emailErrors.length).toBe(0)
  })
})

// ===========================================================================
// Scenario 3: Repeater field inside a tab
// ===========================================================================

describe('Cross-feature: repeater field inside a tab', () => {
  it('updateField stores repeater JSON at the correct tab-scoped path', () => {
    const sections: Section[] = [
      {
        id: 'page-1',
        handle: 'page',
        values: {
          my_tabs: {
            content: { items: '' },
          } as TaggedTabsValue,
        },
      },
    ]

    const newJson = JSON.stringify([{ name: 'Item 1' }])

    // updateField path: [fieldHandle, sectionIndex, tabsHandle, tabHandle, fieldHandle]
    const resultValues = updateField(valuesOf(sections), ['content', 0, 'my_tabs', 'content', 'items'], newJson)
    const result = sectionsOf(resultValues)

    const tabsValue = result[0].values!.my_tabs as TaggedTabsValue
    expect(tabsValue.content.items).toBe(newJson)
    // Other tab fields untouched
    expect(Object.keys(tabsValue).filter(k => k !== '__kind')).toEqual(['content'])
  })

  it('updateField preserves other fields in the same tab when updating repeater', () => {
    const sections: Section[] = [
      {
        id: 'page-1',
        handle: 'page',
        values: {
          my_tabs: {
            content: {
              heading: 'Welcome',
              items: JSON.stringify([{ name: 'Old' }]),
            },
            settings: { bg: '#fff' },
          } as TaggedTabsValue,
        },
      },
    ]

    const newJson = JSON.stringify([{ name: 'New' }])
    const resultValues = updateField(valuesOf(sections), ['content', 0, 'my_tabs', 'content', 'items'], newJson)
    const result = sectionsOf(resultValues)

    const tabsValue = result[0].values!.my_tabs as TaggedTabsValue
    expect(tabsValue.content.items).toBe(newJson)
    expect(tabsValue.content.heading).toBe('Welcome')
    expect(tabsValue.settings.bg).toBe('#fff')
  })

  it('does not mutate the original sections when updating repeater inside tab', () => {
    const sections: Section[] = [
      {
        id: 'page-1',
        handle: 'page',
        values: {
          my_tabs: {
            content: { items: '' },
          } as TaggedTabsValue,
        },
      },
    ]

    const original = JSON.parse(JSON.stringify(sections))
    updateField(valuesOf(sections), ['content', 0, 'my_tabs', 'content', 'items'], JSON.stringify([{ name: 'New' }]))

    expect(sections).toEqual(original)
  })

  it('validation runs through repeater-style validation scoping', () => {
    vi.useFakeTimers()

    // A repeater field stores a JSON string, so it has string-based validation
    // (not sub-field validation). Verify that the required check works for
    // a repeater field nested inside a tab.
    const repeaterTabConfig: SectionConfig = {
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
              handle: 'content',
              label: 'Content',
              type: 'tab',
              fields: [
                {
                  handle: 'items',
                  label: 'Items',
                  type: 'repeater',
                  fields: [{ handle: 'name', label: 'Name', type: 'text' }],
                  validation: [{ type: 'required' }],
                },
              ],
            },
          ],
        },
      ],
    }

    const pageConfig = configOf([repeaterTabConfig])

    const initialSections: Section[] = [
      {
        id: 'page-1',
        handle: 'page',
        templatePath: 'sections/page.blade.php',
        values: {
          my_tabs: {
            content: { items: '' }, // empty repeater
          },
        },
      },
    ]

    renderWithProviders(<TestConsumer />, { initialSections, debounceMs: 0, config: pageConfig })
    act(() => { vi.runAllTimers() })

    const errors = JSON.parse(screen.getByTestId('errors-json').textContent || '[]')
    expect(errors.length).toBe(1)
    expect(errors[0].fieldPath).toEqual(['content', 0, 'my_tabs', 'content', 'items'])
    expect(errors[0].rule).toBe('required')

    vi.useRealTimers()
  })
})

// ===========================================================================
// Scenario 4: Tabs inside nested children
// ===========================================================================

describe('Cross-feature: tabs inside nested children', () => {
  const innerSectionConfig: SectionConfig = {
    handle: 'card',
    label: 'Card',
    category: 'content',
    fields: [
      {
        handle: 'card_tabs',
        label: 'Card Tabs',
        type: 'tabs',
        fields: [
          {
            handle: 'main',
            label: 'Main',
            type: 'tab',
            fields: [
              { handle: 'card_title', label: 'Card Title', type: 'text', validation: [{ type: 'required' }] },
            ],
          },
          {
            handle: 'style',
            label: 'Style',
            type: 'tab',
            fields: [
              { handle: 'card_bg', label: 'Background', type: 'text' },
            ],
          },
        ],
      },
    ],
  }

  const outerSectionConfig: SectionConfig = {
    handle: 'page',
    label: 'Page',
    category: 'layout',
    templatePath: 'sections/page.blade.php',
    fields: [
      { handle: 'title', label: 'Title', type: 'text' },
      {
        handle: 'cards',
        label: 'Cards',
        type: 'children',
        sections: [innerSectionConfig],
      },
    ],
  }

  const config = configOf([outerSectionConfig])

  it('updateField navigates children -> tabs path correctly', () => {
    const sections: Section[] = [
      {
        id: 'page-1',
        handle: 'page',
        templatePath: 'sections/page.blade.php',
        values: {
          title: 'My Page',
          cards: [
            {
              id: 'card-1',
              handle: 'card',
              values: {
                card_tabs: {
                  main: { card_title: 'Old' },
                  style: { card_bg: '#fff' },
                } as TaggedTabsValue,
              },
            },
          ],
        },
      },
    ]

    // Full path: [rootKey, sectionIdx, childrenHandle, childIdx, tabsHandle, tabHandle, fieldHandle]
    const resultValues = updateField(
      valuesOf(sections),
      ['content', 0, 'cards', 0, 'card_tabs', 'main', 'card_title'],
      'New Title',
    )
    const result = sectionsOf(resultValues)

    const cards = result[0].values!.cards as Section[]
    const cardTabs = cards[0].values!.card_tabs as TaggedTabsValue
    expect(cardTabs.main.card_title).toBe('New Title')
    expect(cardTabs.style.card_bg).toBe('#fff')
  })

  it('validates required field inside tabs inside children with correct full path', () => {
    vi.useFakeTimers()

    const initialSections: Section[] = [
      {
        id: 'page-1',
        handle: 'page',
        templatePath: 'sections/page.blade.php',
        values: {
          title: 'My Page',
          cards: [
            {
              id: 'card-1',
              handle: 'card',
              values: {
                card_tabs: {
                  main: { card_title: '' },
                  style: { card_bg: '#fff' },
                },
              },
            },
          ],
        },
      },
    ]

    renderWithProviders(<TestConsumer />, { initialSections, debounceMs: 0, config })
    act(() => { vi.runAllTimers() })

    const errors = JSON.parse(screen.getByTestId('errors-json').textContent || '[]')

    // The card_title is required and empty -> should produce an error
    // The validation context recurses: sections -> children -> tabs
    expect(errors.length).toBe(1)
    expect(errors[0].fieldPath).toEqual(['content', 0, 'cards', 0, 'card_tabs', 'main', 'card_title'])
    expect(errors[0].rule).toBe('required')

    vi.useRealTimers()
  })

  it('validates multiple children with tabs, each producing independent errors', () => {
    vi.useFakeTimers()

    const initialSections: Section[] = [
      {
        id: 'page-1',
        handle: 'page',
        templatePath: 'sections/page.blade.php',
        values: {
          title: 'My Page',
          cards: [
            {
              id: 'card-1',
              handle: 'card',
              values: {
                card_tabs: {
                  main: { card_title: '' },
                  style: { card_bg: '' },
                },
              },
            },
            {
              id: 'card-2',
              handle: 'card',
              values: {
                card_tabs: {
                  main: { card_title: '' },
                  style: { card_bg: '' },
                },
              },
            },
          ],
        },
      },
    ]

    renderWithProviders(<TestConsumer />, { initialSections, debounceMs: 0, config })
    act(() => { vi.runAllTimers() })

    const errors = JSON.parse(screen.getByTestId('errors-json').textContent || '[]')
    expect(errors.length).toBe(2)

    const paths = errors.map((e: { fieldPath: (string | number)[] }) => e.fieldPath)
    expect(paths).toContainEqual(['content', 0, 'cards', 0, 'card_tabs', 'main', 'card_title'])
    expect(paths).toContainEqual(['content', 0, 'cards', 1, 'card_tabs', 'main', 'card_title'])
  })

  it('no errors when all tab fields inside children are valid', () => {
    vi.useFakeTimers()

    const initialSections: Section[] = [
      {
        id: 'page-1',
        handle: 'page',
        templatePath: 'sections/page.blade.php',
        values: {
          title: 'My Page',
          cards: [
            {
              id: 'card-1',
              handle: 'card',
              values: {
                card_tabs: {
                  main: { card_title: 'Valid Title' },
                  style: { card_bg: '#000' },
                },
              },
            },
          ],
        },
      },
    ]

    renderWithProviders(<TestConsumer />, { initialSections, debounceMs: 0, config })
    act(() => { vi.runAllTimers() })

    expect(screen.getByTestId('error-count')).toHaveTextContent('0')

    vi.useRealTimers()
  })
})

// ===========================================================================
// Scenario 4b: Tabs inside children inside tabs (deeply nested)
// ===========================================================================

describe('Cross-feature: deeply nested tabs-in-children-in-tabs', () => {
  const deepChildConfig: SectionConfig = {
    handle: 'widget',
    label: 'Widget',
    category: 'content',
    fields: [
      {
        handle: 'widget_tabs',
        label: 'Widget Tabs',
        type: 'tabs',
        fields: [
          {
            handle: 'info',
            label: 'Info',
            type: 'tab',
            fields: [
              { handle: 'widget_name', label: 'Name', type: 'text', validation: [{ type: 'required' }] },
            ],
          },
        ],
      },
    ],
  }

  const outerConfig: SectionConfig = {
    handle: 'page',
    label: 'Page',
    category: 'layout',
    templatePath: 'sections/page.blade.php',
    fields: [
      {
        handle: 'outer_tabs',
        label: 'Outer Tabs',
        type: 'tabs',
        fields: [
          {
            handle: 'content',
            label: 'Content',
            type: 'tab',
            fields: [
              {
                handle: 'widgets',
                label: 'Widgets',
                type: 'children',
                sections: [deepChildConfig],
              },
            ],
          },
        ],
      },
    ],
  }

  const config = configOf([outerConfig])

  it('updateField traverses tabs -> children -> tabs path', () => {
    const sections: Section[] = [
      {
        id: 'page-1',
        handle: 'page',
        templatePath: 'sections/page.blade.php',
        values: {
          outer_tabs: {
            content: {
              widgets: [
                {
                  id: 'w-1',
                  handle: 'widget',
                  values: {
                    widget_tabs: {
                      info: { widget_name: 'Old' },
                    },
                  },
                },
              ],
            },
          } as TaggedTabsValue,
        },
      },
    ]

    // Full path: ['content', 0, 'outer_tabs', 'content', 'widgets', 0, 'widget_tabs', 'info', 'widget_name']
    const resultValues = updateField(
      valuesOf(sections),
      ['content', 0, 'outer_tabs', 'content', 'widgets', 0, 'widget_tabs', 'info', 'widget_name'],
      'New Name',
    )
    const result = sectionsOf(resultValues)

    const outerTabs = result[0].values!.outer_tabs as TaggedTabsValue
    const widgets = outerTabs.content.widgets as unknown as Section[]
    const widgetTabs = widgets[0].values!.widget_tabs as TaggedTabsValue
    expect(widgetTabs.info.widget_name).toBe('New Name')
  })

  it('validates through tabs -> children -> tabs recursion', () => {
    vi.useFakeTimers()

    const initialSections: Section[] = [
      {
        id: 'page-1',
        handle: 'page',
        templatePath: 'sections/page.blade.php',
        values: {
          outer_tabs: {
            content: {
              widgets: [
                {
                  id: 'w-1',
                  handle: 'widget',
                  values: {
                    widget_tabs: {
                      info: { widget_name: '' },
                    },
                  },
                },
              ],
            },
          },
        },
      },
    ]

    renderWithProviders(<TestConsumer />, { initialSections, debounceMs: 0, config })
    act(() => { vi.runAllTimers() })

    const errors = JSON.parse(screen.getByTestId('errors-json').textContent || '[]')

    // The validation recurses: outer_tabs -> content tab -> widgets children -> widget -> widget_tabs -> info tab -> widget_name
    expect(errors.length).toBe(1)
    expect(errors[0].fieldPath).toEqual([
      'content', 0, 'outer_tabs', 'content', 'widgets', 0, 'widget_tabs', 'info', 'widget_name',
    ])
    expect(errors[0].rule).toBe('required')

    vi.useRealTimers()
  })
})

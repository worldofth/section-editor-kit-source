import { describe, it, expect, vi } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import { ConfigProvider } from './ConfigContext'
import { EditorStateProvider, useEditorState, type MutationCallback } from './EditorStateContext'
import { FieldTypesProvider } from './FieldTypesContext'
import type { SectionConfig, SectionConfigField, Section, Field, PageTypeConfig, TaggedTabsValue } from '@/types'
import { valuesOf, sectionsOf, configOf } from '@/test/testUtils'

const mockButtonSection: SectionConfig = {
  handle: 'button',
  label: 'Button',
  category: 'elements',
  templatePath: 'sections/button.blade.php',
  fields: [
    { handle: 'text', label: 'Button Text', type: 'text' },
    { handle: 'url', label: 'Button URL', type: 'text' },
  ],
}

const mockHeroSection: SectionConfig = {
  handle: 'hero',
  label: 'Hero',
  category: 'sections',
  templatePath: 'sections/hero.blade.php',
  fields: [
    { handle: 'heading', label: 'Heading', type: 'text' },
    { handle: 'subheading', label: 'Subheading', type: 'text' },
  ],
}

const mockConfig = configOf([mockHeroSection, mockButtonSection])

function TestConsumer({ onRender }: { onRender?: (state: ReturnType<typeof useEditorState>) => void }) {
  const state = useEditorState()
  onRender?.(state)
  const sections = sectionsOf(state.values)
  return (
    <div>
      <span data-testid="section-count">{sections.length}</span>
      <span data-testid="sections-json">{JSON.stringify(sections)}</span>
    </div>
  )
}

function renderWithProviders(
  ui: React.ReactElement,
  { initialSections = [] }: { initialSections?: Section[] } = {}
) {
  return render(
    <ConfigProvider config={mockConfig}>
      <EditorStateProvider initialValues={valuesOf(initialSections)}>{ui}</EditorStateProvider>
    </ConfigProvider>
  )
}

describe('EditorStateProvider', () => {
  it('provides initial empty sections by default', () => {
    renderWithProviders(<TestConsumer />)
    expect(screen.getByTestId('section-count')).toHaveTextContent('0')
  })

  it('provides initial sections when passed', () => {
    const initialSections: Section[] = [
      { id: 'test-hero-1', handle: 'hero', templatePath: 'sections/hero.blade.php', values: { heading: 'Hello' } },
    ]
    renderWithProviders(<TestConsumer />, { initialSections })
    expect(screen.getByTestId('section-count')).toHaveTextContent('1')
  })
})

describe('useEditorState', () => {
  it('throws when used outside EditorStateProvider', () => {
    const consoleError = console.error
    console.error = () => {}

    expect(() => {
      render(
        <ConfigProvider config={mockConfig}>
          <TestConsumer />
        </ConfigProvider>
      )
    }).toThrow('useEditorState must be used within an EditorStateProvider')

    console.error = consoleError
  })
})

describe('addSection', () => {
  it('adds a section at root level', () => {
    let state: ReturnType<typeof useEditorState> | undefined
    renderWithProviders(<TestConsumer onRender={(s) => (state = s)} />)

    act(() => {
      state?.addSection(['content'], 'hero')
    })

    expect(screen.getByTestId('section-count')).toHaveTextContent('1')
    const sections = JSON.parse(screen.getByTestId('sections-json').textContent || '[]')
    expect(sections[0].handle).toBe('hero')
    expect(sections[0].templatePath).toBe('sections/hero.blade.php')
  })

  it('adds a section after specific index', () => {
    const initialSections: Section[] = [
      { id: 'test-hero-1', handle: 'hero', templatePath: 'sections/hero.blade.php', order: 0, values: {} },
      { id: 'test-hero-2', handle: 'hero', templatePath: 'sections/hero.blade.php', order: 1, values: {} },
    ]

    let state: ReturnType<typeof useEditorState> | undefined
    renderWithProviders(<TestConsumer onRender={(s) => (state = s)} />, { initialSections })

    act(() => {
      state?.addSection(['content'], 'button', 0)
    })

    expect(screen.getByTestId('section-count')).toHaveTextContent('3')
    const sections = JSON.parse(screen.getByTestId('sections-json').textContent || '[]')
    expect(sections[0].handle).toBe('hero')
    expect(sections[1].handle).toBe('button')
    expect(sections[2].handle).toBe('hero')
  })

  // ---------------------------------------------------------------------------
  // sectionLists-threading regression guard.
  //
  // Regression coverage for the cef-5-2 iteration-2 crash: EditorStateContext
  // previously did not read `useSectionLists()` and did not pass `sectionLists`
  // to `addSectionWithPatches`. When a children field's config uses a
  // handle-string `sections:` reference (e.g. `sections: "child-section"`),
  // `findSectionConfigByPath` needs `sectionLists` to resolve the handle via
  // `resolveSections`'s handle-fallback branch — without it, the fallback
  // returns `[]` and the recipe throws "Section config not found for handle:
  // child-section", crashing the React root.
  //
  // This test exercises the exact path that crashed in browser testing:
  // - A parent sections field with `sections: [parentSection]`
  // - parentSection has a `children` field whose `sections: "child-section"`
  //   (a handle-string that must resolve via sectionLists)
  // - Add a parent section, then add a nested child section through that path
  //
  // If `sectionLists` is not threaded through to `addSectionWithPatches`, the
  // second `addSection` call throws and this test fails. See the
  // `mutation-context-wiring` lesson.
  // ---------------------------------------------------------------------------
  it('threads sectionLists through addSection for handle-string section references', () => {
    const childSection: SectionConfig = {
      handle: 'child-section',
      label: 'Child Section',
      category: 'internal',
      fields: [
        { handle: 'label', label: 'Label', type: 'text' },
      ],
    }

    const parentSection: SectionConfig = {
      handle: 'parent',
      label: 'Parent',
      category: 'layout',
      templatePath: 'sections/parent.blade.php',
      fields: [
        {
          handle: 'items',
          label: 'Items',
          type: 'children' as const,
          multiple: true,
          sections: 'child-section',
        } as SectionConfigField,
      ],
    }

    const config: PageTypeConfig = {
      fields: [
        { handle: 'content', label: 'Content', type: 'sections' as const, sections: [parentSection] },
      ] as SectionConfigField[],
    }

    let state: ReturnType<typeof useEditorState> | undefined
    render(
      <ConfigProvider config={config}>
        <FieldTypesProvider sectionLists={{ 'child-section': [childSection] }}>
          <EditorStateProvider initialValues={{ content: [] as unknown as Field }}>
            <TabsTestConsumer onRender={(s) => (state = s)} />
          </EditorStateProvider>
        </FieldTypesProvider>
      </ConfigProvider>
    )

    // Add the parent section first. Its config declares a children field
    // `items` with `sections: "child-section"` (a handle-string ref).
    act(() => {
      state?.addSection(['content'], 'parent')
    })

    // Now add a child section via the handle-string ref path — this is the
    // exact call that crashed pre-fix. If sectionLists is not threaded
    // through, findSectionConfigByPath cannot resolve 'child-section' and
    // throws before any state update completes.
    expect(() => {
      act(() => {
        state?.addSection(['content', 0, 'items'], 'child-section')
      })
    }).not.toThrow()

    // Verify the nested section was actually created
    const nested = state?.getFieldValue(['content', 0, 'items']) as Section[] | undefined
    expect(Array.isArray(nested)).toBe(true)
    expect(nested?.[0]?.handle).toBe('child-section')
  })
})

describe('removeSection', () => {
  it('removes a section at root level', () => {
    const initialSections: Section[] = [
      { id: 'test-hero-1', handle: 'hero', templatePath: 'sections/hero.blade.php', values: {} },
      { id: 'test-button-1', handle: 'button', templatePath: 'sections/button.blade.php', values: {} },
    ]

    let state: ReturnType<typeof useEditorState> | undefined
    renderWithProviders(<TestConsumer onRender={(s) => (state = s)} />, { initialSections })

    act(() => {
      state?.removeSection(['content'], 0)
    })

    expect(screen.getByTestId('section-count')).toHaveTextContent('1')
    const sections = JSON.parse(screen.getByTestId('sections-json').textContent || '[]')
    expect(sections[0].handle).toBe('button')
  })
})

describe('duplicateSection', () => {
  it('duplicates a section at root level', () => {
    const initialSections: Section[] = [
      { id: 'test-hero-1', handle: 'hero', templatePath: 'sections/hero.blade.php', order: 0, values: { heading: 'Original' } },
    ]

    let state: ReturnType<typeof useEditorState> | undefined
    renderWithProviders(<TestConsumer onRender={(s) => (state = s)} />, { initialSections })

    act(() => {
      state?.duplicateSection(['content'], 0)
    })

    expect(screen.getByTestId('section-count')).toHaveTextContent('2')
    const sections = JSON.parse(screen.getByTestId('sections-json').textContent || '[]')
    expect(sections[0].values.heading).toBe('Original')
    expect(sections[1].values.heading).toBe('Original')
    expect(sections[1].order).toBe(1)
  })
})

describe('moveSection', () => {
  it('moves a section within root level', () => {
    const initialSections: Section[] = [
      { id: 'test-hero-1', handle: 'hero', templatePath: 'sections/hero.blade.php', order: 0, values: { heading: 'First' } },
      { id: 'test-button-1', handle: 'button', templatePath: 'sections/button.blade.php', order: 1, values: { text: 'Second' } },
      { id: 'test-hero-2', handle: 'hero', templatePath: 'sections/hero.blade.php', order: 2, values: { heading: 'Third' } },
    ]

    let state: ReturnType<typeof useEditorState> | undefined
    renderWithProviders(<TestConsumer onRender={(s) => (state = s)} />, { initialSections })

    act(() => {
      state?.moveSection(['content'], 0, 2)
    })

    const sections = JSON.parse(screen.getByTestId('sections-json').textContent || '[]')
    expect(sections[0].values.text).toBe('Second')
    expect(sections[1].values.heading).toBe('Third')
    expect(sections[2].values.heading).toBe('First')
  })
})

describe('updateField', () => {
  it('updates a field value at root section', () => {
    const initialSections: Section[] = [
      { id: 'test-hero-1', handle: 'hero', templatePath: 'sections/hero.blade.php', values: { heading: 'Old' } },
    ]

    let state: ReturnType<typeof useEditorState> | undefined
    renderWithProviders(<TestConsumer onRender={(s) => (state = s)} />, { initialSections })

    act(() => {
      state?.updateField(['content', 0, 'heading'], 'New Heading')
    })

    const sections = JSON.parse(screen.getByTestId('sections-json').textContent || '[]')
    expect(sections[0].values.heading).toBe('New Heading')
  })
})

describe('setValues', () => {
  it('replaces sections entirely', () => {
    const initialSections: Section[] = [
      { id: 'test-hero-1', handle: 'hero', templatePath: 'sections/hero.blade.php', values: {} },
    ]

    let state: ReturnType<typeof useEditorState> | undefined
    renderWithProviders(<TestConsumer onRender={(s) => (state = s)} />, { initialSections })

    act(() => {
      state?.setValues(valuesOf([
        { id: 'test-button-1', handle: 'button', templatePath: 'sections/button.blade.php', values: { text: 'New' } },
        { id: 'test-button-2', handle: 'button', templatePath: 'sections/button.blade.php', values: { text: 'Another' } },
      ]))
    })

    expect(screen.getByTestId('section-count')).toHaveTextContent('2')
    const sections = JSON.parse(screen.getByTestId('sections-json').textContent || '[]')
    expect(sections[0].handle).toBe('button')
    expect(sections[1].handle).toBe('button')
  })
})

describe('subscribe', () => {
  it('fires callback on matching updateField', () => {
    const initialSections: Section[] = [
      { id: 'test-hero-1', handle: 'hero', templatePath: 'sections/hero.blade.php', values: { heading: 'Old' } },
    ]

    let state: ReturnType<typeof useEditorState> | undefined
    renderWithProviders(<TestConsumer onRender={(s) => (state = s)} />, { initialSections })

    const callback = vi.fn()
    act(() => {
      state?.subscribe(['content', 0, 'heading'], callback)
    })

    act(() => {
      state?.updateField(['content', 0, 'heading'], 'New Heading')
    })

    expect(callback).toHaveBeenCalledTimes(1)
    expect(callback).toHaveBeenCalledWith('New Heading')
  })

  it('does not fire callback after unsubscribe', () => {
    const initialSections: Section[] = [
      { id: 'test-hero-1', handle: 'hero', templatePath: 'sections/hero.blade.php', values: { heading: 'Old' } },
    ]

    let state: ReturnType<typeof useEditorState> | undefined
    renderWithProviders(<TestConsumer onRender={(s) => (state = s)} />, { initialSections })

    const callback = vi.fn()
    let unsubscribe: (() => void) | undefined
    act(() => {
      unsubscribe = state?.subscribe(['content', 0, 'heading'], callback)
    })

    act(() => {
      unsubscribe?.()
    })

    act(() => {
      state?.updateField(['content', 0, 'heading'], 'New Heading')
    })

    expect(callback).not.toHaveBeenCalled()
  })

  it('fires multiple subscribers on the same path', () => {
    const initialSections: Section[] = [
      { id: 'test-hero-1', handle: 'hero', templatePath: 'sections/hero.blade.php', values: { heading: 'Old' } },
    ]

    let state: ReturnType<typeof useEditorState> | undefined
    renderWithProviders(<TestConsumer onRender={(s) => (state = s)} />, { initialSections })

    const callback1 = vi.fn()
    const callback2 = vi.fn()
    act(() => {
      state?.subscribe(['content', 0, 'heading'], callback1)
      state?.subscribe(['content', 0, 'heading'], callback2)
    })

    act(() => {
      state?.updateField(['content', 0, 'heading'], 'New Heading')
    })

    expect(callback1).toHaveBeenCalledTimes(1)
    expect(callback1).toHaveBeenCalledWith('New Heading')
    expect(callback2).toHaveBeenCalledTimes(1)
    expect(callback2).toHaveBeenCalledWith('New Heading')
  })

  it('does not fire subscriber for a different path', () => {
    const initialSections: Section[] = [
      { id: 'test-hero-1', handle: 'hero', templatePath: 'sections/hero.blade.php', values: { heading: 'Old', subheading: 'Sub' } },
    ]

    let state: ReturnType<typeof useEditorState> | undefined
    renderWithProviders(<TestConsumer onRender={(s) => (state = s)} />, { initialSections })

    const callback = vi.fn()
    act(() => {
      state?.subscribe(['content', 0, 'heading'], callback)
    })

    act(() => {
      state?.updateField(['content', 0, 'subheading'], 'New Sub')
    })

    expect(callback).not.toHaveBeenCalled()
  })
})

describe('getFieldValue', () => {
  it('reads a field value from a root section', () => {
    const initialSections: Section[] = [
      { id: 'test-hero-1', handle: 'hero', templatePath: 'sections/hero.blade.php', values: { heading: 'Hello World' } },
    ]

    let state: ReturnType<typeof useEditorState> | undefined
    renderWithProviders(<TestConsumer onRender={(s) => (state = s)} />, { initialSections })

    expect(state?.getFieldValue(['content', 0, 'heading'])).toBe('Hello World')
  })

  it('returns undefined for a nonexistent path', () => {
    const initialSections: Section[] = [
      { id: 'test-hero-1', handle: 'hero', templatePath: 'sections/hero.blade.php', values: { heading: 'Hello' } },
    ]

    let state: ReturnType<typeof useEditorState> | undefined
    renderWithProviders(<TestConsumer onRender={(s) => (state = s)} />, { initialSections })

    expect(state?.getFieldValue(['content', 0, 'nonexistent'])).toBeUndefined()
  })

  it('reads a deep value through tabs structure', () => {
    const initialSections: Section[] = [
      {
        id: 'test-hero-1',
        handle: 'hero',
        templatePath: 'sections/hero.blade.php',
        values: {
          my_tabs: {
            content: { title: 'Welcome' },
            settings: { bgColor: '#fff' },
          },
        },
      },
    ]

    let state: ReturnType<typeof useEditorState> | undefined
    renderWithProviders(<TestConsumer onRender={(s) => (state = s)} />, { initialSections })

    expect(state?.getFieldValue(['content', 0, 'my_tabs'])).toEqual({
      content: { title: 'Welcome' },
      settings: { bgColor: '#fff' },
    })
  })

  it('reflects updated values after updateField', () => {
    const initialSections: Section[] = [
      { id: 'test-hero-1', handle: 'hero', templatePath: 'sections/hero.blade.php', values: { heading: 'Old' } },
    ]

    let state: ReturnType<typeof useEditorState> | undefined
    renderWithProviders(<TestConsumer onRender={(s) => (state = s)} />, { initialSections })

    act(() => {
      state?.updateField(['content', 0, 'heading'], 'Updated')
    })

    expect(state?.getFieldValue(['content', 0, 'heading'])).toBe('Updated')
  })

  // Regression coverage for the repeater-entry branch of getFieldValue.
  // The fix distinguishes Section arrays (element.values holds field data) from
  // repeater entry arrays (element is itself the plain field record). This test
  // exercises the repeater path with a plain object at index 0.
  it('reads a nested field value from a plain-object repeater entry', () => {
    const repeaterConfig: PageTypeConfig = {
      fields: [
        {
          handle: 'items',
          label: 'Items',
          type: 'repeater',
          fields: [
            { handle: 'type', label: 'Type', type: 'text' },
            { handle: 'label', label: 'Label', type: 'text' },
          ],
        },
      ] as SectionConfigField[],
    }

    // Repeater entries are stored as plain objects (no `.values` wrapper).
    const initialValues: Record<string, Field> = {
      items: [
        { type: 'select', label: 'First' },
        { type: 'text', label: 'Second' },
      ] as unknown as Field,
    }

    let state: ReturnType<typeof useEditorState> | undefined
    render(
      <ConfigProvider config={repeaterConfig}>
        <EditorStateProvider initialValues={initialValues}>
          <TabsTestConsumer onRender={(s) => (state = s)} />
        </EditorStateProvider>
      </ConfigProvider>
    )

    expect(state?.getFieldValue(['items', 0, 'type'])).toBe('select')
    expect(state?.getFieldValue(['items', 1, 'label'])).toBe('Second')
  })
})

// ---------------------------------------------------------------------------
// notifySubscribers — fires subscription callbacks without mutating state.
// Used by RepeaterField so that showWhen watchers subscribed at sub-entry
// paths (e.g. ["items", 0, "type"]) receive updates when a repeater entry
// field changes, since the parent onChange(wholeArray) only fires the
// top-level repeater subscription.
// ---------------------------------------------------------------------------

describe('notifySubscribers', () => {
  it('fires subscribers registered at the given path with the given value', () => {
    const initialSections: Section[] = [
      { id: 'test-hero-1', handle: 'hero', templatePath: 'sections/hero.blade.php', values: { heading: 'Initial' } },
    ]

    let state: ReturnType<typeof useEditorState> | undefined
    renderWithProviders(<TestConsumer onRender={(s) => (state = s)} />, { initialSections })

    const callback = vi.fn()
    act(() => {
      state?.subscribe(['content', 0, 'heading'], callback)
    })

    act(() => {
      state?.notifySubscribers(['content', 0, 'heading'], 'Notified')
    })

    expect(callback).toHaveBeenCalledTimes(1)
    expect(callback).toHaveBeenCalledWith('Notified')
  })

  it('does not mutate state and does not create a history entry', () => {
    const initialSections: Section[] = [
      { id: 'test-hero-1', handle: 'hero', templatePath: 'sections/hero.blade.php', values: { heading: 'Original' } },
    ]

    let state: ReturnType<typeof useEditorState> | undefined
    renderWithProviders(<TestConsumer onRender={(s) => (state = s)} />, { initialSections })

    const mutationSpy = vi.fn()
    act(() => {
      state!._onMutationRef.current = mutationSpy as MutationCallback
    })

    act(() => {
      state?.notifySubscribers(['content', 0, 'heading'], 'Phantom')
    })

    // The underlying value is untouched.
    expect(state?.getFieldValue(['content', 0, 'heading'])).toBe('Original')
    // No mutation callback fired — nothing flows into history.
    expect(mutationSpy).not.toHaveBeenCalled()
  })

  it('does nothing when no subscribers are registered at the path', () => {
    const initialSections: Section[] = [
      { id: 'test-hero-1', handle: 'hero', templatePath: 'sections/hero.blade.php', values: { heading: 'Hello' } },
    ]

    let state: ReturnType<typeof useEditorState> | undefined
    renderWithProviders(<TestConsumer onRender={(s) => (state = s)} />, { initialSections })

    // No throw, no side effect.
    expect(() => {
      act(() => {
        state?.notifySubscribers(['content', 0, 'nonexistent'], 'anything')
      })
    }).not.toThrow()
  })
})

// ---------------------------------------------------------------------------
// affectedPaths — verifies that buildAffectedPath correctly identifies
// the sections field handle + section index for both root and nested paths.
// ---------------------------------------------------------------------------

const nestedHeroSection: SectionConfig = {
  handle: 'hero',
  label: 'Hero',
  category: 'sections',
  templatePath: 'sections/hero.blade.php',
  fields: [
    { handle: 'heading', label: 'Heading', type: 'text' },
    { handle: 'subheading', label: 'Subheading', type: 'text' },
  ],
}

const tabsConfig: PageTypeConfig = {
  fields: [
    {
      handle: 'page_tabs',
      label: 'Page Tabs',
      type: 'tabs',
      fields: [
        {
          handle: 'content_tab',
          label: 'Content Tab',
          type: 'tab' as const,
          fields: [
            {
              handle: 'content',
              label: 'Content',
              type: 'sections' as const,
              sections: [nestedHeroSection],
            },
          ],
        },
        {
          handle: 'settings_tab',
          label: 'Settings Tab',
          type: 'tab' as const,
          fields: [
            { handle: 'bg_color', label: 'BG Color', type: 'color' },
          ],
        },
      ],
    },
  ] as SectionConfigField[],
}

function tabsInitialValues(sections: Section[]): Record<string, Field> {
  const tabsValue = {
    content_tab: {
      content: sections,
    },
    settings_tab: {
      bg_color: '',
    },
  } as TaggedTabsValue
  ;(tabsValue as Record<string, unknown>).__kind = 'tabs'
  return { page_tabs: tabsValue }
}

function TabsTestConsumer({ onRender }: { onRender?: (state: ReturnType<typeof useEditorState>) => void }) {
  const state = useEditorState()
  onRender?.(state)
  return <div data-testid="tabs-consumer">ready</div>
}

function renderWithTabsProviders(
  ui: React.ReactElement,
  { initialValues }: { initialValues: Record<string, Field> }
) {
  return render(
    <ConfigProvider config={tabsConfig}>
      <EditorStateProvider initialValues={initialValues}>{ui}</EditorStateProvider>
    </ConfigProvider>
  )
}

describe('affectedPaths — root paths', () => {
  it('updateField produces "content.0" for path [content, 0, heading]', () => {
    const initialSections: Section[] = [
      { id: 'h-1', handle: 'hero', templatePath: 'sections/hero.blade.php', values: { heading: 'Old' } },
    ]

    let state: ReturnType<typeof useEditorState> | undefined
    renderWithProviders(<TestConsumer onRender={(s) => (state = s)} />, { initialSections })

    const mutationSpy = vi.fn()
    act(() => {
      state!._onMutationRef.current = mutationSpy as MutationCallback
    })

    act(() => {
      state?.updateField(['content', 0, 'heading'], 'New')
    })

    expect(mutationSpy).toHaveBeenCalledTimes(1)
    const affectedPaths = mutationSpy.mock.calls[0][4]
    expect(affectedPaths).toEqual(['content.0'])
  })

  it('addSection produces "content.0" for path [content]', () => {
    let state: ReturnType<typeof useEditorState> | undefined
    renderWithProviders(<TestConsumer onRender={(s) => (state = s)} />)

    const mutationSpy = vi.fn()
    act(() => {
      state!._onMutationRef.current = mutationSpy as MutationCallback
    })

    act(() => {
      state?.addSection(['content'], 'hero')
    })

    expect(mutationSpy).toHaveBeenCalledTimes(1)
    const affectedPaths = mutationSpy.mock.calls[0][4]
    expect(affectedPaths).toEqual(['content.0'])
  })

  it('removeSection produces "content.1" for path [content], index 1', () => {
    const initialSections: Section[] = [
      { id: 'h-1', handle: 'hero', templatePath: 'sections/hero.blade.php', values: {} },
      { id: 'h-2', handle: 'hero', templatePath: 'sections/hero.blade.php', values: {} },
    ]

    let state: ReturnType<typeof useEditorState> | undefined
    renderWithProviders(<TestConsumer onRender={(s) => (state = s)} />, { initialSections })

    const mutationSpy = vi.fn()
    act(() => {
      state!._onMutationRef.current = mutationSpy as MutationCallback
    })

    act(() => {
      state?.removeSection(['content'], 1)
    })

    expect(mutationSpy).toHaveBeenCalledTimes(1)
    const affectedPaths = mutationSpy.mock.calls[0][4]
    expect(affectedPaths).toEqual(['content.1'])
  })

  it('duplicateSection produces "content.0" for path [content], index 0', () => {
    const initialSections: Section[] = [
      { id: 'h-1', handle: 'hero', templatePath: 'sections/hero.blade.php', order: 0, values: { heading: 'A' } },
    ]

    let state: ReturnType<typeof useEditorState> | undefined
    renderWithProviders(<TestConsumer onRender={(s) => (state = s)} />, { initialSections })

    const mutationSpy = vi.fn()
    act(() => {
      state!._onMutationRef.current = mutationSpy as MutationCallback
    })

    act(() => {
      state?.duplicateSection(['content'], 0)
    })

    expect(mutationSpy).toHaveBeenCalledTimes(1)
    const affectedPaths = mutationSpy.mock.calls[0][4]
    expect(affectedPaths).toEqual(['content.0'])
  })

  it('moveSection produces "content.0" and "content.2" for path [content]', () => {
    const initialSections: Section[] = [
      { id: 'h-1', handle: 'hero', templatePath: 'sections/hero.blade.php', order: 0, values: {} },
      { id: 'h-2', handle: 'hero', templatePath: 'sections/hero.blade.php', order: 1, values: {} },
      { id: 'h-3', handle: 'hero', templatePath: 'sections/hero.blade.php', order: 2, values: {} },
    ]

    let state: ReturnType<typeof useEditorState> | undefined
    renderWithProviders(<TestConsumer onRender={(s) => (state = s)} />, { initialSections })

    const mutationSpy = vi.fn()
    act(() => {
      state!._onMutationRef.current = mutationSpy as MutationCallback
    })

    act(() => {
      state?.moveSection(['content'], 0, 2)
    })

    expect(mutationSpy).toHaveBeenCalledTimes(1)
    const affectedPaths = mutationSpy.mock.calls[0][4]
    expect(affectedPaths).toEqual(['content.0', 'content.2'])
  })
})

describe('affectedPaths — nested paths (tabs)', () => {
  it('updateField produces "content.0" for path [page_tabs, content_tab, content, 0, heading]', () => {
    const initialValues = tabsInitialValues([
      { id: 'h-1', handle: 'hero', templatePath: 'sections/hero.blade.php', values: { heading: 'Old' } },
    ])

    let state: ReturnType<typeof useEditorState> | undefined
    renderWithTabsProviders(<TabsTestConsumer onRender={(s) => (state = s)} />, { initialValues })

    const mutationSpy = vi.fn()
    act(() => {
      state!._onMutationRef.current = mutationSpy as MutationCallback
    })

    act(() => {
      state?.updateField(['page_tabs', 'content_tab', 'content', 0, 'heading'], 'New')
    })

    expect(mutationSpy).toHaveBeenCalledTimes(1)
    const affectedPaths = mutationSpy.mock.calls[0][4]
    expect(affectedPaths).toEqual(['content.0'])
  })

  it('addSection produces "content.0" for nested path [page_tabs, content_tab, content]', () => {
    const initialValues = tabsInitialValues([])

    let state: ReturnType<typeof useEditorState> | undefined
    renderWithTabsProviders(<TabsTestConsumer onRender={(s) => (state = s)} />, { initialValues })

    const mutationSpy = vi.fn()
    act(() => {
      state!._onMutationRef.current = mutationSpy as MutationCallback
    })

    act(() => {
      state?.addSection(['page_tabs', 'content_tab', 'content'], 'hero')
    })

    expect(mutationSpy).toHaveBeenCalledTimes(1)
    const affectedPaths = mutationSpy.mock.calls[0][4]
    expect(affectedPaths).toEqual(['content.0'])
  })

  it('removeSection produces "content.0" for nested path', () => {
    const initialValues = tabsInitialValues([
      { id: 'h-1', handle: 'hero', templatePath: 'sections/hero.blade.php', values: { heading: 'A' } },
      { id: 'h-2', handle: 'hero', templatePath: 'sections/hero.blade.php', values: { heading: 'B' } },
    ])

    let state: ReturnType<typeof useEditorState> | undefined
    renderWithTabsProviders(<TabsTestConsumer onRender={(s) => (state = s)} />, { initialValues })

    const mutationSpy = vi.fn()
    act(() => {
      state!._onMutationRef.current = mutationSpy as MutationCallback
    })

    act(() => {
      state?.removeSection(['page_tabs', 'content_tab', 'content'], 0)
    })

    expect(mutationSpy).toHaveBeenCalledTimes(1)
    const affectedPaths = mutationSpy.mock.calls[0][4]
    expect(affectedPaths).toEqual(['content.0'])
  })

  it('duplicateSection produces "content.0" for nested path', () => {
    const initialValues = tabsInitialValues([
      { id: 'h-1', handle: 'hero', templatePath: 'sections/hero.blade.php', order: 0, values: { heading: 'A' } },
    ])

    let state: ReturnType<typeof useEditorState> | undefined
    renderWithTabsProviders(<TabsTestConsumer onRender={(s) => (state = s)} />, { initialValues })

    const mutationSpy = vi.fn()
    act(() => {
      state!._onMutationRef.current = mutationSpy as MutationCallback
    })

    act(() => {
      state?.duplicateSection(['page_tabs', 'content_tab', 'content'], 0)
    })

    expect(mutationSpy).toHaveBeenCalledTimes(1)
    const affectedPaths = mutationSpy.mock.calls[0][4]
    expect(affectedPaths).toEqual(['content.0'])
  })

  it('moveSection produces "content.0" and "content.1" for nested path', () => {
    const initialValues = tabsInitialValues([
      { id: 'h-1', handle: 'hero', templatePath: 'sections/hero.blade.php', order: 0, values: { heading: 'First' } },
      { id: 'h-2', handle: 'hero', templatePath: 'sections/hero.blade.php', order: 1, values: { heading: 'Second' } },
    ])

    let state: ReturnType<typeof useEditorState> | undefined
    renderWithTabsProviders(<TabsTestConsumer onRender={(s) => (state = s)} />, { initialValues })

    const mutationSpy = vi.fn()
    act(() => {
      state!._onMutationRef.current = mutationSpy as MutationCallback
    })

    act(() => {
      state?.moveSection(['page_tabs', 'content_tab', 'content'], 0, 1)
    })

    expect(mutationSpy).toHaveBeenCalledTimes(1)
    const affectedPaths = mutationSpy.mock.calls[0][4]
    expect(affectedPaths).toEqual(['content.0', 'content.1'])
  })

  it('updateField on top-level non-section field produces handle only', () => {
    const topLevelConfig: PageTypeConfig = {
      fields: [
        { handle: 'title', label: 'Title', type: 'text' },
      ] as SectionConfigField[],
    }

    let state: ReturnType<typeof useEditorState> | undefined
    render(
      <ConfigProvider config={topLevelConfig}>
        <EditorStateProvider initialValues={{ title: 'Old' }}>
          <TabsTestConsumer onRender={(s) => (state = s)} />
        </EditorStateProvider>
      </ConfigProvider>
    )

    const mutationSpy = vi.fn()
    act(() => {
      state!._onMutationRef.current = mutationSpy as MutationCallback
    })

    act(() => {
      state?.updateField(['title'], 'New')
    })

    expect(mutationSpy).toHaveBeenCalledTimes(1)
    const affectedPaths = mutationSpy.mock.calls[0][4]
    expect(affectedPaths).toEqual(['title'])
  })

  // ---------------------------------------------------------------------------
  // Regression: addSection through a section-array path (numeric index).
  //
  // When a sections-type field is NESTED inside another section (e.g. a
  // kitchen-sink block that contains a ksSections field), the addSection path
  // contains a numeric index: ['content', 0, 'ksSections'].
  //
  // Before the cef-7-8 fix, the navigation in addSection's mutation callback
  // did not account for the section.values indirection (numeric segments step
  // through a Section object into its .values record, not directly into the
  // Section object). The naive walk returned undefined, arrayLen became 0, and
  // newIndex became -1, producing affectedPath 'ksSections.-1'. The preview
  // dispatcher (usePreview) then received a dirty-map entry that didn't match
  // any key walkSectionArrays visits at the root level, so sectionData was
  // empty and the XHR sent sections: [].
  //
  // After the fix, buildAffectedPath([...path, newIndex]) is used, which
  // returns 'content.0' for path=['content', 0, 'ksSections'] — marking the
  // root-level parent section dirty so the preview dispatcher sends the full
  // kitchen-sink section (including its newly added ksSections child).
  // ---------------------------------------------------------------------------
  it('addSection produces "content.0" for nested path [content, 0, ksSections]', () => {
    const ctaSection: SectionConfig = {
      handle: 'cta',
      label: 'CTA',
      category: 'elements',
      templatePath: 'sections/cta.blade.php',
      fields: [
        { handle: 'heading', label: 'Heading', type: 'text' },
      ],
    }

    const kitchenSinkSection: SectionConfig = {
      handle: 'kitchen-sink',
      label: 'Kitchen Sink',
      category: 'examples',
      templatePath: 'sections/kitchen-sink.blade.php',
      fields: [
        {
          handle: 'ksSections',
          label: 'Sections Field',
          type: 'sections' as const,
          sections: [ctaSection],
        } as SectionConfigField,
      ],
    }

    const nestedSectionsConfig: PageTypeConfig = {
      fields: [
        {
          handle: 'content',
          label: 'Content',
          type: 'sections' as const,
          sections: [kitchenSinkSection],
        },
      ] as SectionConfigField[],
    }

    // Initial state: one kitchen-sink section with an empty ksSections array
    const initialValues: Record<string, Field> = {
      content: [
        {
          id: 'ks-1',
          handle: 'kitchen-sink',
          templatePath: 'sections/kitchen-sink.blade.php',
          values: { ksSections: [] as unknown as Field },
        },
      ] as unknown as Field,
    }

    let state: ReturnType<typeof useEditorState> | undefined
    render(
      <ConfigProvider config={nestedSectionsConfig}>
        <EditorStateProvider initialValues={initialValues}>
          <TabsTestConsumer onRender={(s) => (state = s)} />
        </EditorStateProvider>
      </ConfigProvider>
    )

    const mutationSpy = vi.fn()
    act(() => {
      state!._onMutationRef.current = mutationSpy as MutationCallback
    })

    // This is the path that ChildrenField / SectionsField produces for a
    // sections-type field inside a section at index 0.
    act(() => {
      state?.addSection(['content', 0, 'ksSections'], 'cta')
    })

    expect(mutationSpy).toHaveBeenCalledTimes(1)
    const affectedPaths = mutationSpy.mock.calls[0][4]
    // Must be 'content.0' (root-level parent section), NOT 'ksSections.-1'
    // (the pre-fix broken path that caused empty sections[] in the preview XHR).
    expect(affectedPaths).toEqual(['content.0'])
  })
})

// ---------------------------------------------------------------------------
// removeSectionLostValue
// ---------------------------------------------------------------------------

describe('removeSectionLostValue', () => {
  it('removes a key from a section lostValues and flows through mutation (onMutation called)', () => {
    const sectionWithLostValues: Section = {
      id: 'hero-1',
      handle: 'hero',
      templatePath: 'sections/hero.blade.php',
      values: { heading: 'Hello' },
      lostValues: { orphan1: 'val1', orphan2: 'val2' },
    }
    const initialValues = { content: [sectionWithLostValues] }

    let capturedState: ReturnType<typeof useEditorState> | undefined

    render(
      <ConfigProvider config={mockConfig}>
        <EditorStateProvider initialValues={initialValues as Record<string, Field>}>
          <TestConsumer onRender={(s) => { capturedState = s }} />
        </EditorStateProvider>
      </ConfigProvider>
    )

    const mutationSpy = vi.fn()
    act(() => {
      capturedState!._onMutationRef.current = mutationSpy as MutationCallback
    })

    act(() => {
      capturedState?.removeSectionLostValue(['content', 0], 'orphan1')
    })

    // onMutation must have been called (patches flowed through the pipeline)
    expect(mutationSpy).toHaveBeenCalledTimes(1)

    // The removed key must be absent; the kept key must remain
    const sections = (capturedState!.values.content as unknown as Section[])
    expect(sections[0].lostValues).toEqual({ orphan2: 'val2' })
  })

  it('deletes the lostValues property when last key is removed', () => {
    const sectionWithLostValues: Section = {
      id: 'hero-1',
      handle: 'hero',
      templatePath: 'sections/hero.blade.php',
      values: { heading: 'Hello' },
      lostValues: { orphan1: 'val1' },
    }
    const initialValues = { content: [sectionWithLostValues] }

    let capturedState: ReturnType<typeof useEditorState> | undefined

    render(
      <ConfigProvider config={mockConfig}>
        <EditorStateProvider initialValues={initialValues as Record<string, Field>}>
          <TestConsumer onRender={(s) => { capturedState = s }} />
        </EditorStateProvider>
      </ConfigProvider>
    )

    act(() => {
      capturedState?.removeSectionLostValue(['content', 0], 'orphan1')
    })

    const sections = (capturedState!.values.content as unknown as Section[])
    expect('lostValues' in sections[0]).toBe(false)
  })
})

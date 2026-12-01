import { useEffect } from 'react'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, act } from '@testing-library/react'
import { HiddenInput } from './HiddenInput'
import { countSections } from '@/lib/valuesRecord'
import { ConfigProvider } from '@/contexts/ConfigContext'
import { EditorStateProvider, useEditorState } from '@/contexts/EditorStateContext'
import { ValidationProvider } from '@/contexts/ValidationContext'
import type { Field, PageTypeConfig, Section } from '@/types/index'
import { reconcileValues } from '@/lib/sectionsDataLayer'
import { valuesOf, configOf, SECTION_CONFIG_EDITOR_FIELDS, CONFIG_EDITOR_FIELD_TYPES } from '@/test/testUtils'

const mockConfig = configOf([
  {
    handle: 'hero',
    label: 'Hero',
    category: 'sections',
    templatePath: 'sections/hero.blade.php',
    fields: [{ handle: 'heading', label: 'Heading', type: 'text' }],
  },
])

function createMockInput(): HTMLInputElement {
  const input = document.createElement('input')
  input.type = 'hidden'
  input.name = 'sections_data'
  input.value = ''
  document.body.appendChild(input)
  return input
}

function renderWithProviders(
  ui: React.ReactElement,
  {
    initialSections = [],
    initialValues,
    initialLostValues = {},
    config = mockConfig,
  }: {
    initialSections?: Section[]
    /** A full values record; overrides initialSections when given. */
    initialValues?: Record<string, Field>
    initialLostValues?: Record<string, Field>
    config?: PageTypeConfig
  } = {}
) {
  return render(
    <ConfigProvider config={config}>
      <EditorStateProvider initialValues={initialValues ?? valuesOf(initialSections)} initialLostValues={initialLostValues}>
        <ValidationProvider>{ui}</ValidationProvider>
      </EditorStateProvider>
    </ConfigProvider>
  )
}

describe('HiddenInput', () => {
  let mockInput: HTMLInputElement

  beforeEach(() => {
    mockInput = createMockInput()
    vi.spyOn(console, 'group').mockImplementation(() => {})
    vi.spyOn(console, 'log').mockImplementation(() => {})
    vi.spyOn(console, 'groupEnd').mockImplementation(() => {})
  })

  afterEach(() => {
    mockInput.remove()
    vi.restoreAllMocks()
  })

  it('does not render any DOM elements', () => {
    const { container } = renderWithProviders(<HiddenInput inputElement={mockInput} />)
    expect(container.innerHTML).toBe('')
  })

  it('syncs empty values record to external input', () => {
    renderWithProviders(<HiddenInput inputElement={mockInput} />)
    const parsed = JSON.parse(mockInput.value)
    expect(parsed).toEqual({ content: [] })
  })

  it('syncs values record with sections to JSON in external input', () => {
    const initialSections: Section[] = [
      {
        id: 'test-hero-1',
        handle: 'hero',
        templatePath: 'sections/hero.blade.php',
        values: { heading: 'Hello World' },
      },
    ]
    renderWithProviders(<HiddenInput inputElement={mockInput} />, { initialSections })
    const parsed = JSON.parse(mockInput.value)
    expect(parsed.content).toHaveLength(1)
    expect(parsed.content[0].handle).toBe('hero')
    expect(parsed.content[0].values.heading).toBe('Hello World')
  })

  it('updates external input value when sections change', () => {
    const editorStateRef: { current: ReturnType<typeof useEditorState> | null } = { current: null }

    function TestConsumer() {
      const state = useEditorState()
      useEffect(() => {
        editorStateRef.current = state
      }, [state])
      return <HiddenInput inputElement={mockInput} />
    }

    renderWithProviders(<TestConsumer />)
    const initialParsed = JSON.parse(mockInput.value)
    expect(initialParsed.content).toEqual([])

    act(() => {
      editorStateRef.current?.addSection(['content'], 'hero')
    })

    const parsed = JSON.parse(mockInput.value)
    expect(parsed.content).toHaveLength(1)
    expect(parsed.content[0].handle).toBe('hero')
  })

  it('preserves the external input reference', () => {
    const originalInput = mockInput
    renderWithProviders(<HiddenInput inputElement={mockInput} />)
    expect(document.body.contains(originalInput)).toBe(true)
    const parsed = JSON.parse(originalInput.value)
    expect(parsed.content).toEqual([])
  })

  it('serialises flat values-only shape when lostValues is empty', () => {
    // Regression guard: when there are no top-level orphans, the hidden input
    // must still receive the flat values record (legacy shape) so that existing
    // posts saved before ifm-1-3 continue to parse cleanly on reload.
    renderWithProviders(<HiddenInput inputElement={mockInput} />, { initialLostValues: {} })
    const parsed = JSON.parse(mockInput.value)
    // Flat shape: top-level keys are field handles, not { values, lostValues }
    expect('lostValues' in parsed).toBe(false)
    expect('values' in parsed).toBe(false)
    expect(parsed.content).toEqual([])
  })

  it('serialises wrapper shape { $sekWrapper, values, lostValues } when lostValues is non-empty', () => {
    // Regression guard for ifm-1-3 persistence: HiddenInput must write the wrapper
    // shape when top-level lostValues are present so they survive a save → reload cycle.
    // Per ifm-review-full L3: the wrapper carries a `$sekWrapper: true` sentinel
    // (handle-pattern forbids `$`, so it cannot collide with any user field handle)
    // for unambiguous detection by main.tsx on reload.
    const initialLostValues: Record<string, Field> = {
      orphan_field: 'orphaned value',
      removed_cta: 'Click here',
    }
    renderWithProviders(<HiddenInput inputElement={mockInput} />, { initialLostValues })
    const parsed = JSON.parse(mockInput.value)
    // Wrapper shape: top-level keys are { $sekWrapper, values, lostValues }
    expect(parsed.$sekWrapper).toBe(true)
    expect(parsed).toHaveProperty('values')
    expect(parsed).toHaveProperty('lostValues')
    expect(parsed.lostValues).toEqual(initialLostValues)
    // values side still carries the normal values record
    expect(parsed.values.content).toEqual([])
  })

  it('wraps the section config editor\'s top-level orphans in the $sekWrapper shape, verbatim (pds-4.5-1)', () => {
    // The client half of the config editor's save contract. A section config
    // with the schema-valid `image:` and author keys the editor has no field
    // for is reconciled against the section editor's field list (mirrored from
    // AdminPages.php); HiddenInput must post the orphans in the wrapper's
    // lostValues so ConfigTransformer::editorToConfig() can write them back.
    const authorKeys: Record<string, Field> = {
      x_custom_note: 'keep me',
      x_custom_map: { owner: 'tom', tags: ['a', 'b'], count: 3, on: true } as unknown as Field,
    }
    const editorData: Record<string, Field> = {
      label: 'Hero',
      handle: 'sek-hero',
      category: 'content',
      image: 'images/hero-preview.png',
      _filePath: 'sek-hero.yaml',
      content: [],
      ...authorKeys,
    }
    const { values, lostValues } = reconcileValues(editorData, SECTION_CONFIG_EDITOR_FIELDS, true, { fieldTypes: [] })
    expect(lostValues).toEqual(authorKeys)

    renderWithProviders(<HiddenInput inputElement={mockInput} />, {
      initialValues: values,
      initialLostValues: lostValues,
      config: { fields: SECTION_CONFIG_EDITOR_FIELDS },
    })
    const parsed = JSON.parse(mockInput.value)

    expect(Object.keys(parsed).sort()).toEqual(['$sekWrapper', 'lostValues', 'values'])
    expect(parsed.$sekWrapper).toBe(true)
    expect(parsed.lostValues).toEqual(authorKeys)
    expect(parsed.values.image).toBe('images/hero-preview.png')
    expect(parsed.values.label).toBe('Hero')
    expect(parsed.values).not.toHaveProperty('x_custom_note')
    expect(parsed.values).not.toHaveProperty('x_custom_map')
  })

  it('serialises every field entry\'s lostValues at its depth in both top-level shapes (pds-4.5-2)', () => {
    // The client half of the field-level contract: PHP delivers a field
    // config's unknown keys in that entry's lostValues, reconcile keeps them,
    // and HiddenInput posts them inside the values tree whether or not the
    // payload is wrapped. ConfigTransformer::editorToConfig() writes them back.
    // This locks existing client behaviour; it does not depend on the PHP fix.
    const sectionLists = { fieldTypes: CONFIG_EDITOR_FIELD_TYPES }
    const editorData = (extra: Record<string, Field>): Record<string, Field> => ({
      label: 'Feature Highlights',
      handle: 'sek-feature-highlights',
      _filePath: 'sek-feature-highlights.yaml',
      content: [
        { id: 'eyebrow', handle: 'text', values: { label: 'Eyebrow', handle: 'eyebrow' }, lostValues: { x_note: 'keep me' } },
        {
          id: 'features',
          handle: 'repeater',
          values: {
            label: 'Features',
            handle: 'features',
            fields: [
              { id: 'title', handle: 'text', values: { label: 'Title', handle: 'title' }, lostValues: { x_inner: { owner: 'tom' } } },
            ],
          },
        },
      ] as unknown as Field,
      ...extra,
    })

    for (const [shape, extra] of [['flat', {}], ['wrapped', { x_custom_note: 'top' }]] as const) {
      const { values, lostValues } = reconcileValues(editorData(extra), SECTION_CONFIG_EDITOR_FIELDS, true, sectionLists)
      const input = createMockInput()
      const { unmount } = renderWithProviders(<HiddenInput inputElement={input} />, {
        initialValues: values,
        initialLostValues: lostValues,
        config: { fields: SECTION_CONFIG_EDITOR_FIELDS },
      })
      const parsed = JSON.parse(input.value)
      const posted = shape === 'wrapped' ? parsed.values : parsed

      if (shape === 'wrapped') {
        expect(parsed.$sekWrapper).toBe(true)
        expect(parsed.lostValues).toEqual({ x_custom_note: 'top' })
      } else {
        expect(parsed).not.toHaveProperty('$sekWrapper')
      }
      expect(posted.content[0].lostValues).toEqual({ x_note: 'keep me' })
      expect(posted.content[1].values.fields[0].lostValues).toEqual({ x_inner: { owner: 'tom' } })
      unmount()
      input.remove()
    }
  })

  it('serialises handle references and nested lost-value stubs in place in both top-level shapes (pds-4.5-3)', () => {
    // A children field's handle references and a nested field whose type has
    // no editor form survive reconcile (pds-4.5-3) and are posted inside the
    // values tree at their own position, wrapped or flat.
    const sectionLists = { fieldTypes: CONFIG_EDITOR_FIELD_TYPES }
    const editorData = (extra: Record<string, Field>): Record<string, Field> => ({
      label: 'Feature Highlights',
      handle: 'sek-feature-highlights',
      _filePath: 'sek-feature-highlights.yaml',
      content: [
        { id: 'uid', handle: 'auto-uuid', values: { label: 'Uid', handle: 'uid' } },
        {
          id: 'kids',
          handle: 'children',
          values: { label: 'Kids', handle: 'kids', childrenSections: [{ _id: 'r1', sectionHandle: 'sek-hero' }] },
        },
        {
          id: 'rows',
          handle: 'repeater',
          values: {
            label: 'Rows',
            handle: 'rows',
            fields: [
              { id: 'cell', handle: 'text', values: { label: 'Cell', handle: 'cell' } },
              { id: 'item-id', handle: 'auto-uuid', values: { label: 'Item Id', handle: 'itemId' } },
            ],
          },
        },
      ] as unknown as Field,
      ...extra,
    })

    for (const [shape, extra] of [['flat', {}], ['wrapped', { x_custom_note: 'top' }]] as const) {
      const { values, lostValues } = reconcileValues(editorData(extra), SECTION_CONFIG_EDITOR_FIELDS, true, sectionLists)
      const input = createMockInput()
      const { unmount } = renderWithProviders(<HiddenInput inputElement={input} />, {
        initialValues: values,
        initialLostValues: lostValues,
        config: { fields: SECTION_CONFIG_EDITOR_FIELDS },
      })
      const parsed = JSON.parse(input.value)
      const posted = shape === 'wrapped' ? parsed.values : parsed

      expect(parsed.$sekWrapper === true).toBe(shape === 'wrapped')
      expect(posted.content[0]).toEqual({ id: 'uid', handle: 'auto-uuid', lostValues: { label: 'Uid', handle: 'uid' } })
      expect(posted.content[1].values.childrenSections).toEqual([{ _id: 'r1', sectionHandle: 'sek-hero' }])
      expect(posted.content[2].values.fields).toHaveLength(2)
      expect(posted.content[2].values.fields[1]).toEqual({ id: 'item-id', handle: 'auto-uuid', lostValues: { label: 'Item Id', handle: 'itemId' } })
      unmount()
      input.remove()
    }
  })

  it('lostValues persist across a simulated setLostValues update', () => {
    // Regression guard: setLostValues must flow through EditorStateProvider state
    // and cause HiddenInput to re-serialise with the updated lostValues record.
    const editorStateRef: { current: ReturnType<typeof useEditorState> | null } = { current: null }

    function TestConsumer() {
      const state = useEditorState()
      useEffect(() => {
        editorStateRef.current = state
      }, [state])
      return <HiddenInput inputElement={mockInput} />
    }

    renderWithProviders(<TestConsumer />)
    // Initially no lostValues — flat shape
    expect(JSON.parse(mockInput.value)).not.toHaveProperty('lostValues')

    act(() => {
      editorStateRef.current?.setLostValues({ some_orphan: 'orphaned data' })
    })

    const parsed = JSON.parse(mockInput.value)
    expect(parsed).toHaveProperty('lostValues')
    expect(parsed.lostValues).toEqual({ some_orphan: 'orphaned data' })
    expect(parsed.values.content).toEqual([])
  })
})

describe('countSections', () => {
  it('counts sections in a single sections-type field', () => {
    const values: Record<string, Field> = {
      content: [
        { id: '1', handle: 'hero', values: {} },
        { id: '2', handle: 'cta', values: {} },
      ] as Section[] as Field,
    }
    expect(countSections(values)).toBe(2)
  })

  it('counts sections across multiple sections-type fields', () => {
    const values: Record<string, Field> = {
      content: [
        { id: '1', handle: 'hero', values: {} },
      ] as Section[] as Field,
      sidebar: [
        { id: '2', handle: 'widget', values: {} },
        { id: '3', handle: 'widget', values: {} },
      ] as Section[] as Field,
    }
    expect(countSections(values)).toBe(3)
  })

  it('returns 0 for empty values record', () => {
    expect(countSections({})).toBe(0)
  })

  it('ignores non-section fields', () => {
    const values: Record<string, Field> = {
      title: 'Page Title',
      content: [
        { id: '1', handle: 'hero', values: {} },
      ] as Section[] as Field,
    }
    expect(countSections(values)).toBe(1)
  })

  it('ignores empty arrays', () => {
    const values: Record<string, Field> = {
      content: [] as unknown as Field,
    }
    expect(countSections(values)).toBe(0)
  })

  it('counts sections nested inside compound/tabs objects', () => {
    const values: Record<string, Field> = {
      page_tabs: {
        __kind: 'tabs',
        content_tab: {
          content: [
            { id: '1', handle: 'hero', values: {} },
            { id: '2', handle: 'cta', values: {} },
          ],
        },
        settings_tab: {
          bg_color: '#fff',
        },
      } as unknown as Field,
    }
    expect(countSections(values)).toBe(2)
  })
})

import { describe, it, expect } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import type { ReactNode } from 'react'
import { useFieldVisibility } from '../useFieldVisibility'
import { ConfigProvider } from '@/contexts/ConfigContext'
import { EditorStateProvider, useEditorState } from '@/contexts/EditorStateContext'
import type { Section, Path, PageTypeConfig, Field, SectionConfigField } from '@/types/index'
import { valuesOf, configOf } from '@/test/testUtils'

const config = configOf([
  {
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
    ],
  },
])

const sections: Section[] = [
  {
    id: 'hero-1',
    handle: 'hero',
    values: {
      layout: 'simple',
      subtitle: '',
    },
  },
]

const sectionsAdvanced: Section[] = [
  {
    id: 'hero-1',
    handle: 'hero',
    values: {
      layout: 'advanced',
      subtitle: 'Hello',
    },
  },
]

function wrapper(initialSections: Section[]) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <ConfigProvider config={config}>
        <EditorStateProvider initialValues={valuesOf(initialSections)}>
          {children}
        </EditorStateProvider>
      </ConfigProvider>
    )
  }
}

// Top-level field config: fields at the root of PageTypeConfig, no sections wrapper
const topLevelConfig: PageTypeConfig = {
  fields: [
    {
      handle: 'seo_title',
      label: 'SEO Title',
      type: 'text',
    },
    {
      handle: 'seo_description',
      label: 'SEO Description',
      type: 'textarea',
      showWhen: { field: 'seo_title', value: 'enabled' },
    },
  ],
}

function topLevelWrapper(initialValues: Record<string, Field>) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <ConfigProvider config={topLevelConfig}>
        <EditorStateProvider initialValues={initialValues}>
          {children}
        </EditorStateProvider>
      </ConfigProvider>
    )
  }
}

// Top-level config with tabs containing showWhen fields
const topLevelTabsConfig: PageTypeConfig = {
  fields: [
    {
      handle: 'mode',
      label: 'Mode',
      type: 'select',
      options: { options: [{ label: 'Basic', value: 'basic' }, { label: 'Pro', value: 'pro' }] },
    },
    {
      handle: 'settings',
      label: 'Settings',
      type: 'tabs',
      fields: [
        {
          handle: 'general',
          label: 'General',
          type: 'tab',
          fields: [
            {
              handle: 'pro_feature',
              label: 'Pro Feature',
              type: 'text',
              showWhen: { field: 'mode', value: 'pro' },
            },
          ],
        },
      ],
    },
  ],
}

describe('useFieldVisibility', () => {
  describe('section-level fields', () => {
    it('returns true when showWhen is undefined', () => {
      const { result } = renderHook(
        () => useFieldVisibility(undefined, ['content', 0]),
        { wrapper: wrapper(sections) },
      )
      expect(result.current).toBe(true)
    })

    it('returns false when condition is not met', () => {
      const { result } = renderHook(
        () => useFieldVisibility({ field: 'layout', value: 'advanced' }, ['content', 0]),
        { wrapper: wrapper(sections) },
      )
      expect(result.current).toBe(false)
    })

    it('returns true when condition is met', () => {
      const { result } = renderHook(
        () => useFieldVisibility({ field: 'layout', value: 'advanced' }, ['content', 0]),
        { wrapper: wrapper(sectionsAdvanced) },
      )
      expect(result.current).toBe(true)
    })

    it('updates reactively when watched field changes', () => {
      let updateFn: ((path: Path, value: unknown) => void) | undefined

      function CaptureUpdate({ children }: { children: ReactNode }) {
        const { updateField } = useEditorState()
        // eslint-disable-next-line react-hooks/globals -- test-only: capture stable callback for act() calls
        updateFn = updateField
        return <>{children}</>
      }

      function WrapperWithCapture({ children }: { children: ReactNode }) {
        return (
          <ConfigProvider config={config}>
            <EditorStateProvider initialValues={valuesOf(sections)}>
              <CaptureUpdate>{children}</CaptureUpdate>
            </EditorStateProvider>
          </ConfigProvider>
        )
      }

      const { result } = renderHook(
        () => useFieldVisibility({ field: 'layout', value: 'advanced' }, ['content', 0]),
        { wrapper: WrapperWithCapture },
      )

      expect(result.current).toBe(false)

      act(() => {
        updateFn!(['content', 0, 'layout'], 'advanced')
      })

      expect(result.current).toBe(true)

      act(() => {
        updateFn!(['content', 0, 'layout'], 'simple')
      })

      expect(result.current).toBe(false)
    })
  })

  describe('top-level fields', () => {
    it('returns true when showWhen is undefined with empty sectionPath', () => {
      const { result } = renderHook(
        () => useFieldVisibility(undefined, []),
        { wrapper: topLevelWrapper({ seo_title: '', seo_description: '' }) },
      )
      expect(result.current).toBe(true)
    })

    it('returns false when top-level sibling condition is not met', () => {
      const { result } = renderHook(
        () => useFieldVisibility({ field: 'seo_title', value: 'enabled' }, []),
        { wrapper: topLevelWrapper({ seo_title: '', seo_description: '' }) },
      )
      expect(result.current).toBe(false)
    })

    it('returns true when top-level sibling condition is met', () => {
      const { result } = renderHook(
        () => useFieldVisibility({ field: 'seo_title', value: 'enabled' }, []),
        { wrapper: topLevelWrapper({ seo_title: 'enabled', seo_description: '' }) },
      )
      expect(result.current).toBe(true)
    })

    it('updates reactively when top-level watched field changes', () => {
      let updateFn: ((path: Path, value: unknown) => void) | undefined

      function CaptureUpdate({ children }: { children: ReactNode }) {
        const { updateField } = useEditorState()
        // eslint-disable-next-line react-hooks/globals -- test-only: capture stable callback for act() calls
        updateFn = updateField
        return <>{children}</>
      }

      const initialValues: Record<string, Field> = { seo_title: '', seo_description: '' }

      function WrapperWithCapture({ children }: { children: ReactNode }) {
        return (
          <ConfigProvider config={topLevelConfig}>
            <EditorStateProvider initialValues={initialValues}>
              <CaptureUpdate>{children}</CaptureUpdate>
            </EditorStateProvider>
          </ConfigProvider>
        )
      }

      const { result } = renderHook(
        () => useFieldVisibility({ field: 'seo_title', value: 'enabled' }, []),
        { wrapper: WrapperWithCapture },
      )

      expect(result.current).toBe(false)

      act(() => {
        updateFn!(['seo_title'], 'enabled')
      })

      expect(result.current).toBe(true)

      act(() => {
        updateFn!(['seo_title'], 'disabled')
      })

      expect(result.current).toBe(false)
    })

    it('updates reactively when a repeater entry sibling field changes', () => {
      // Integration coverage for the notifySubscribers pathway used by
      // RepeaterField: a showWhen inside a repeater entry must become visible
      // when its sibling field (in the same entry) is changed, even though
      // repeater state updates propagate as a single onChange(wholeArray) at
      // the repeater's own path.
      const repeaterConfig: PageTypeConfig = {
        fields: [
          {
            handle: 'items',
            label: 'Items',
            type: 'repeater',
            fields: [
              { handle: 'type', label: 'Type', type: 'text' },
              {
                handle: 'minLengthValue',
                label: 'Min Length',
                type: 'number',
                showWhen: { field: 'type', value: 'minLength' },
              },
            ],
          },
        ] as SectionConfigField[],
      }

      const initialValues: Record<string, Field> = {
        items: [
          { type: 'required', minLengthValue: '' },
        ] as unknown as Field,
      }

      let notifyFn: ((path: Path, value: unknown) => void) | undefined

      function CaptureNotify({ children }: { children: ReactNode }) {
        const { notifySubscribers } = useEditorState()
        // eslint-disable-next-line react-hooks/globals -- test-only: capture stable callback for act() calls
        notifyFn = notifySubscribers
        return <>{children}</>
      }

      function WrapperWithCapture({ children }: { children: ReactNode }) {
        return (
          <ConfigProvider config={repeaterConfig}>
            <EditorStateProvider initialValues={initialValues}>
              <CaptureNotify>{children}</CaptureNotify>
            </EditorStateProvider>
          </ConfigProvider>
        )
      }

      // sectionPath for the minLengthValue field inside entry 0 is ['items', 0].
      // Its showWhen watches sibling 'type' at ['items', 0, 'type'].
      const { result } = renderHook(
        () => useFieldVisibility({ field: 'type', value: 'minLength' }, ['items', 0]),
        { wrapper: WrapperWithCapture },
      )

      // Initial: type is 'required', so minLengthValue should be hidden.
      expect(result.current).toBe(false)

      // Simulate RepeaterField publishing a sub-entry change via notifySubscribers.
      act(() => {
        notifyFn!(['items', 0, 'type'], 'minLength')
      })

      expect(result.current).toBe(true)

      act(() => {
        notifyFn!(['items', 0, 'type'], 'required')
      })

      expect(result.current).toBe(false)
    })

    describe('boolean showWhen matrix (ifm-4-review M4)', () => {
      // Matrix: expectedValue × fieldValue.
      // For boolean expected values, the contract is:
      //   true:  field must be strictly `true`
      //   false: field must be `false`, `''`, `undefined`, or `null`
      //          (uninitialised-or-explicit-false; numeric 0 does NOT match)
      const booleanConfig: PageTypeConfig = {
        fields: [
          { handle: 'flag', label: 'Flag', type: 'switch' },
          {
            handle: 'controlled',
            label: 'Controlled',
            type: 'text',
            // value patched per case via valueRef below
          },
        ],
      }

      function makeWrapper(initialFlag: unknown) {
        return function Wrapper({ children }: { children: ReactNode }) {
          return (
            <ConfigProvider config={booleanConfig}>
              <EditorStateProvider initialValues={{ flag: initialFlag as Field, controlled: '' }}>
                {children}
              </EditorStateProvider>
            </ConfigProvider>
          )
        }
      }

      const trueCases: Array<{ name: string; fieldValue: unknown; expected: boolean }> = [
        { name: 'true matches true', fieldValue: true, expected: true },
        { name: 'false does NOT match true', fieldValue: false, expected: false },
        { name: 'string "matching-string" does NOT match true', fieldValue: 'matching-string', expected: false },
        { name: 'string "" does NOT match true', fieldValue: '', expected: false },
        { name: 'number 0 does NOT match true', fieldValue: 0, expected: false },
        { name: 'number 1 does NOT match true', fieldValue: 1, expected: false },
        { name: 'undefined does NOT match true', fieldValue: undefined, expected: false },
        { name: 'null does NOT match true', fieldValue: null, expected: false },
      ]

      const falseCases: Array<{ name: string; fieldValue: unknown; expected: boolean }> = [
        { name: 'false matches false', fieldValue: false, expected: true },
        { name: 'true does NOT match false', fieldValue: true, expected: false },
        { name: 'string "" matches false (uninitialised RepeaterField default)', fieldValue: '', expected: true },
        { name: 'string "non-empty" does NOT match false', fieldValue: 'non-empty', expected: false },
        { name: 'undefined matches false', fieldValue: undefined, expected: true },
        { name: 'null matches false', fieldValue: null, expected: true },
        // Critical case from M1: numeric 0 must NOT match boolean false, since
        // 0 is a valid stored value for number/range typed siblings.
        { name: 'number 0 does NOT match false (preserves number-typed siblings)', fieldValue: 0, expected: false },
        { name: 'number 1 does NOT match false', fieldValue: 1, expected: false },
      ]

      const stringCases: Array<{ name: string; fieldValue: unknown; expected: boolean }> = [
        { name: 'matching string', fieldValue: 'enabled', expected: true },
        { name: 'non-matching string', fieldValue: 'disabled', expected: false },
        { name: 'empty string does not match non-empty target', fieldValue: '', expected: false },
        { name: 'undefined does not match string target', fieldValue: undefined, expected: false },
        { name: 'null does not match string target', fieldValue: null, expected: false },
        { name: 'false does not match string target', fieldValue: false, expected: false },
        { name: 'true does not match string target', fieldValue: true, expected: false },
        { name: 'number 0 does not match string target', fieldValue: 0, expected: false },
      ]

      for (const tc of trueCases) {
        it(`expectedValue=true: ${tc.name}`, () => {
          const { result } = renderHook(
            () => useFieldVisibility({ field: 'flag', value: true }, []),
            { wrapper: makeWrapper(tc.fieldValue) },
          )
          expect(result.current).toBe(tc.expected)
        })
      }

      for (const tc of falseCases) {
        it(`expectedValue=false: ${tc.name}`, () => {
          const { result } = renderHook(
            () => useFieldVisibility({ field: 'flag', value: false }, []),
            { wrapper: makeWrapper(tc.fieldValue) },
          )
          expect(result.current).toBe(tc.expected)
        })
      }

      for (const tc of stringCases) {
        it(`expectedValue='enabled': ${tc.name}`, () => {
          const { result } = renderHook(
            () => useFieldVisibility({ field: 'flag', value: 'enabled' }, []),
            { wrapper: makeWrapper(tc.fieldValue) },
          )
          expect(result.current).toBe(tc.expected)
        })
      }
    })

    it('showWhen inside tabs references top-level sibling via tab sectionPath', () => {
      // Inside a tab, the sectionPath for a field would include the tabs path.
      // For a field inside tabs at the top level, the tab field's showWhen
      // references a sibling within the same tab, not a top-level field.
      // This test verifies showWhen works with tab-scoped paths.
      const tabValues: Record<string, Field> = {
        mode: 'basic',
        settings: Object.assign(
          { general: { pro_feature: '' } },
          { __kind: 'tabs' as const },
        ),
      }

      function TabsWrapper({ children }: { children: ReactNode }) {
        return (
          <ConfigProvider config={topLevelTabsConfig}>
            <EditorStateProvider initialValues={tabValues}>
              {children}
            </EditorStateProvider>
          </ConfigProvider>
        )
      }

      // The pro_feature field inside the tab has showWhen: { field: 'mode', value: 'pro' }.
      // Its sectionPath in FieldRenderer would be the path up to but not including the field handle.
      // For a field inside tabs at top level: path = ['settings', 'general', 'pro_feature']
      // sectionPath = path.slice(0, -1) = ['settings', 'general']
      // watchPath = ['settings', 'general', 'mode']
      // This means showWhen inside a tab looks for siblings in the same tab scope,
      // not at the root level. This is the expected behavior for tab-scoped showWhen.
      // We verify the hook doesn't crash with this multi-segment sectionPath.
      const { result } = renderHook(
        () => useFieldVisibility({ field: 'mode', value: 'pro' }, ['settings', 'general']),
        { wrapper: TabsWrapper },
      )

      // 'mode' at path ['settings', 'general', 'mode'] doesn't exist (it's at root),
      // so getFieldValue returns undefined, which !== 'pro' => not visible
      expect(result.current).toBe(false)
    })
  })
})

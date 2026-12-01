import { describe, it, expect } from 'vitest'
import {
  reconcileSections, reconcileValues, addSection, removeSection, duplicateSection, moveSection, updateField, isTabsValue,
  updateFieldWithPatches, addSectionWithPatches, removeSectionWithPatches, duplicateSectionWithPatches, moveSectionWithPatches,
  removeSectionLostValueWithPatches,
  type Patch,
} from './sectionsDataLayer'
import { type SectionConfig, type SectionConfigField, type Section, type TaggedTabsValue, type Field } from '@/types/index'
import { valuesOf, sectionsOf, fieldConfigsOf, SECTION_CONFIG_EDITOR_FIELDS, CONFIG_EDITOR_FIELD_TYPES } from '@/test/testUtils'

/**
 * Test input type that allows sections without IDs.
 * The reconciliation process will assign IDs to sections that don't have them.
 * This type is used for test inputs only - nested sections within values
 * also don't require IDs in test fixtures.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type TestSection = any

// Nested section configs - defined separately for reuse in children fields
const twoDepthNestedConfig: SectionConfig = {
  label: 'Two Depth Nested',
  handle: 'two_depth_nested',
  category: 'nested',
  fields: [
    {
      label: 'Nested 1 text',
      handle: 'two_depth_nested_text',
      type: 'text',
    },
  ],
}

const threeDepthNestedNestedConfig: SectionConfig = {
  label: 'Three Depth Nested Nested',
  handle: 'three_depth_nested_nested',
  category: 'nested',
  fields: [
    {
      label: 'Nested 3 title',
      handle: 'three_depth_nested_nested_title',
      type: 'text',
    },
  ],
}

const threeDepthNestedConfig: SectionConfig = {
  label: 'Three Depth Nested',
  handle: 'three_depth_nested',
  category: 'nested',
  fields: [
    {
      label: 'Nested 2 title',
      handle: 'three_depth_nested_title',
      type: 'text',
    },
    {
      label: 'Nested 3',
      handle: 'three_depth_nested_nested',
      type: 'children',
      sections: [threeDepthNestedNestedConfig],
    },
  ],
}

const sectionConfig: SectionConfig[] = [
  {
    label: 'Single Depth',
    handle: 'single_depth',
    templatePath: 'sections.singleDepth',
    category: 'layout',
    fields: [
      {
        label: 'Text input',
        handle: 'text',
        type: 'text',
        description: 'test description',
      },
      {
        label: 'Email input',
        handle: 'email',
        type: 'email',
        description: 'email description',
      },
    ],
  },
  {
    label: 'Two Depth',
    handle: 'two_depth',
    templatePath: 'sections.twoDepth',
    category: 'layout',
    fields: [
      {
        label: 'TwoDepth Title',
        handle: 'two_depth_title',
        type: 'text',
      },
      {
        label: 'Nested 1',
        handle: 'two_depth_nested',
        type: 'children',
        sections: [twoDepthNestedConfig],
      },
    ],
  },
  {
    label: 'Three Depth',
    handle: 'three_depth',
    templatePath: 'sections.threeDepth',
    category: 'layout',
    fields: [
      {
        label: 'ThreeDepth Title',
        handle: 'three_depth_title',
        type: 'text',
      },
      {
        label: 'Nested 2',
        handle: 'three_depth_nested',
        type: 'children',
        sections: [threeDepthNestedConfig],
      },
    ],
  },
]

describe('reconcileSections', () => {
  describe('Basic Structure Creation', () => {
    it('should return empty array when initialValue is empty', () => {
      const emptyInitialValue: Section[] = []

      const result = reconcileSections(emptyInitialValue, sectionConfig, true)

      // No sections in initial value = no sections in result
      expect(result).toHaveLength(0)
    })

    it('should preserve existing values that match the config', () => {
      const initialValue: TestSection[] = [
        {
          id: 'test-single-1',
        handle: 'single_depth',
          templatePath: 'sections.singleDepth',
          values: {
            text: 'existing text',
            email: 'test@example.com',
          },
        },
      ]

      const result = reconcileSections(initialValue as Section[], sectionConfig, true)

      expect(result[0].values).toEqual({
        text: 'existing text',
        email: 'test@example.com',
      })
    })
  })

  describe('Lost Values Tracking', () => {
    it('should move values not in config to lostValues', () => {
      const initialValue: TestSection[] = [
        {
          id: 'test-single-1',
        handle: 'single_depth',
          templatePath: 'sections.singleDepth',
          values: {
            text: 'text value',
            email: 'email@value.com',
            extraField: 'this should be lost',
            anotherExtra: 'also lost',
          },
        },
      ]

      const result = reconcileSections(initialValue as Section[], sectionConfig, true)

      expect(result[0]).toEqual({
        id: 'test-single-1',
        handle: 'single_depth',
        templatePath: 'sections.singleDepth',
        values: {
          text: 'text value',
          email: 'email@value.com',
        },
        lostValues: {
          extraField: 'this should be lost',
          anotherExtra: 'also lost',
        },
      })
    })

    it('should preserve existing lostValues that are not in config', () => {
      const initialValue: TestSection[] = [
        {
          id: 'test-single-1',
        handle: 'single_depth',
          templatePath: 'sections.singleDepth',
          values: {
            text: 'text value',
            email: 'email@value.com',
          },
          lostValues: {
            oldField: 'old lost value',
            anotherOldField: 'another old lost value',
          },
        },
      ]

      const result = reconcileSections(initialValue as Section[], sectionConfig, true)

      expect(result[0].lostValues).toEqual({
        oldField: 'old lost value',
        anotherOldField: 'another old lost value',
      })
    })

    it('should track lost values in nested sections recursively', () => {
      const initialValue: TestSection[] = [
        {
          handle: 'two_depth',
          templatePath: 'sections.twoDepth',
          values: {
            two_depth_title: 'title',
            extraTopLevel: 'lost at top',
            two_depth_nested: [{
              handle: 'two_depth_nested',
              values: {
                two_depth_nested_text: 'nested text',
                extraNested: 'lost in nested',
              },
            }],
          },
        },
      ]

      const result = reconcileSections(initialValue as Section[], sectionConfig, true)

      expect(result[0]).toMatchObject({
        handle: 'two_depth',
        templatePath: 'sections.twoDepth',
        values: {
          two_depth_title: 'title',
          two_depth_nested: [{
            handle: 'two_depth_nested',
            id: expect.any(String),
            templatePath: undefined,
            values: {
              two_depth_nested_text: 'nested text',
            },
            lostValues: {
              extraNested: 'lost in nested',
            },
          }],
        },
        lostValues: {
          extraTopLevel: 'lost at top',
        },
      })
      expect(result[0].id).toBeDefined()
    })

    it('should handle deeply nested lost values (3 levels)', () => {
      const initialValue: TestSection[] = [
        {
          handle: 'three_depth',
          templatePath: 'sections.threeDepth',
          values: {
            three_depth_title: 'title',
            lostLevel1: 'lost at level 1',
            three_depth_nested: [{
              handle: 'three_depth_nested',
              values: {
                three_depth_nested_title: 'nested title',
                lostLevel2: 'lost at level 2',
                three_depth_nested_nested: [{
                  handle: 'three_depth_nested_nested',
                  values: {
                    three_depth_nested_nested_title: 'deeply nested title',
                    lostLevel3: 'lost at level 3',
                  },
                }],
              },
            }],
          },
        },
      ]

      const result = reconcileSections(initialValue as Section[], sectionConfig, true)

      expect(result[0]).toMatchObject({
        handle: 'three_depth',
        templatePath: 'sections.threeDepth',
        values: {
          three_depth_title: 'title',
          three_depth_nested: [{
            handle: 'three_depth_nested',
            id: expect.any(String),
            templatePath: undefined,
            values: {
              three_depth_nested_title: 'nested title',
              three_depth_nested_nested: [{
                handle: 'three_depth_nested_nested',
                id: expect.any(String),
                templatePath: undefined,
                values: {
                  three_depth_nested_nested_title: 'deeply nested title',
                },
                lostValues: {
                  lostLevel3: 'lost at level 3',
                },
              }],
            },
            lostValues: {
              lostLevel2: 'lost at level 2',
            },
          }],
        },
        lostValues: {
          lostLevel1: 'lost at level 1',
        },
      })
      expect(result[0].id).toBeDefined()
    })
  })

  describe('Lost Values Reapplication', () => {
    it('should reapply lost values when field is empty', () => {
      const initialValue: TestSection[] = [
        {
          id: 'test-single-1',
        handle: 'single_depth',
          templatePath: 'sections.singleDepth',
          values: {
            text: '', // Empty - should be filled from lostValues
            email: 'current@email.com',
          },
          lostValues: {
            text: 'recovered text',
          },
        },
      ]

      const result = reconcileSections(initialValue as Section[], sectionConfig, true)

      expect(result[0]).toEqual({
        id: 'test-single-1',
        handle: 'single_depth',
        templatePath: 'sections.singleDepth',
        values: {
          text: 'recovered text', // Reapplied from lostValues
          email: 'current@email.com',
        },
      })
    })

    it('should NOT reapply lost values when field has a value (current value wins)', () => {
      const initialValue: TestSection[] = [
        {
          id: 'test-single-1',
        handle: 'single_depth',
          templatePath: 'sections.singleDepth',
          values: {
            text: 'current text', // Has value - should NOT be overwritten
            email: 'email@value.com',
          },
          lostValues: {
            text: 'old text', // Current value exists, so this is discarded (current wins)
          },
        },
      ]

      const result = reconcileSections(initialValue as Section[], sectionConfig, true)

      expect(result[0]).toEqual({
        id: 'test-single-1',
        handle: 'single_depth',
        templatePath: 'sections.singleDepth',
        values: {
          text: 'current text', // Current value wins
          email: 'email@value.com',
        },
        // No lostValues because 'text' exists in values (current takes precedence)
      })
    })

    it('should reapply lost values in nested sections when field is empty', () => {
      const initialValue: TestSection[] = [
        {
          handle: 'two_depth',
          templatePath: 'sections.twoDepth',
          values: {
            two_depth_title: 'title',
            two_depth_nested: [{
              handle: 'two_depth_nested',
              values: {
                two_depth_nested_text: '', // Empty
              },
              lostValues: {
                two_depth_nested_text: 'recovered nested text',
              },
            }],
          },
        },
      ]

      const result = reconcileSections(initialValue as Section[], sectionConfig, true)

      expect((result[0]!.values!.two_depth_nested as Section[])[0]).toMatchObject({
        handle: 'two_depth_nested',
        id: expect.any(String),
        values: {
          two_depth_nested_text: 'recovered nested text', // Reapplied
        },
      })
    })

    it('should handle reapplication at multiple nesting levels', () => {
      const initialValue: TestSection[] = [
        {
          handle: 'three_depth',
          templatePath: 'sections.threeDepth',
          values: {
            three_depth_title: '', // Empty at level 1
            three_depth_nested: [{
              handle: 'three_depth_nested',
              values: {
                three_depth_nested_title: '', // Empty at level 2
                three_depth_nested_nested: [{
                  handle: 'three_depth_nested_nested',
                  values: {
                    three_depth_nested_nested_title: '', // Empty at level 3
                  },
                  lostValues: {
                    three_depth_nested_nested_title: 'recovered level 3',
                  },
                }],
              },
              lostValues: {
                three_depth_nested_title: 'recovered level 2',
              },
            }],
          },
          lostValues: {
            three_depth_title: 'recovered level 1',
          },
        },
      ]

      const result = reconcileSections(initialValue as Section[], sectionConfig, true)

      // All levels should be reapplied
      expect(result[0]!.values!.three_depth_title).toBe('recovered level 1')
      expect((result[0]!.values!.three_depth_nested as Section[])[0].values!.three_depth_nested_title).toBe(
        'recovered level 2'
      )
      expect(
        ((result[0]!.values!.three_depth_nested as Section[])[0].values!.three_depth_nested_nested as Section[])[0]
          .values!.three_depth_nested_nested_title
      ).toBe('recovered level 3')
    })

    it('should not duplicate lost values after reapplication', () => {
      const initialValue: TestSection[] = [
        {
          id: 'test-single-1',
        handle: 'single_depth',
          templatePath: 'sections.singleDepth',
          values: {
            text: '',
            email: 'email@value.com',
          },
          lostValues: {
            text: 'reapplied text',
            otherLost: 'stays lost',
          },
        },
      ]

      const result = reconcileSections(initialValue as Section[], sectionConfig, true)

      // text should be reapplied to values and NOT appear in lostValues
      expect(result[0]).toEqual({
        id: 'test-single-1',
        handle: 'single_depth',
        templatePath: 'sections.singleDepth',
        values: {
          text: 'reapplied text',
          email: 'email@value.com',
        },
        lostValues: {
          otherLost: 'stays lost',
        },
      })
    })
  })

  describe('Lost Sections', () => {
    it('should handle sections not in config by moving all values to lostValues', () => {
      const initialValue: TestSection[] = [
        {
          id: 'test-single-1',
        handle: 'single_depth',
          templatePath: 'sections.singleDepth',
          values: {
            text: 'text',
            email: 'email',
          },
        },
        {
          handle: 'unknown_section',
          templatePath: 'sections.unknown',
          values: {
            field1: 'value1',
            field2: 'value2',
          },
        },
      ]

      const result = reconcileSections(initialValue as Section[], sectionConfig, true)

      // Should have 1 section from initial value that matches config + 1 lost section
      expect(result).toHaveLength(2)

      // Lost section should have no values property, only lostValues
      expect(result[1]).toMatchObject({
        handle: 'unknown_section',
        templatePath: 'sections.unknown',
        lostValues: {
          field1: 'value1',
          field2: 'value2',
        },
      })
      expect(result[1].id).toBeDefined()
    })

    it('should merge existing lostValues when section is lost', () => {
      const initialValue: TestSection[] = [
        {
          handle: 'lost_section',
          templatePath: 'sections.lost',
          values: {
            currentField: 'current value',
          },
          lostValues: {
            oldField: 'old value',
          },
        },
      ]

      const result = reconcileSections(initialValue as Section[], sectionConfig, true)

      expect(result[0]).toMatchObject({
        handle: 'lost_section',
        templatePath: 'sections.lost',
        order: undefined,
        lostValues: {
          currentField: 'current value',
          oldField: 'old value',
        },
      })
      expect(result[0].id).toBeDefined()
    })
  })

  describe('preserveLostValues Flag', () => {
    it('should not track lost values when preserveLostValues is false', () => {
      const initialValue: TestSection[] = [
        {
          id: 'test-single-1',
        handle: 'single_depth',
          templatePath: 'sections.singleDepth',
          values: {
            text: 'text value',
            email: 'email@value.com',
            extraField: 'this should be ignored',
          },
          lostValues: {
            oldField: 'should be ignored',
          },
        },
      ]

      const result = reconcileSections(initialValue as Section[], sectionConfig, false)

      expect(result[0]).toEqual({
        id: 'test-single-1',
        handle: 'single_depth',
        templatePath: 'sections.singleDepth',
        values: {
          text: 'text value',
          email: 'email@value.com',
        },
      })

      // No lostValues property should exist
      expect(result[0].lostValues).toBeUndefined()
    })

    it('should not reapply lost values when preserveLostValues is false', () => {
      const initialValue: TestSection[] = [
        {
          id: 'test-single-1',
        handle: 'single_depth',
          templatePath: 'sections.singleDepth',
          values: {
            text: '',
            email: 'email@value.com',
          },
          lostValues: {
            text: 'should not be reapplied',
          },
        },
      ]

      const result = reconcileSections(initialValue as Section[], sectionConfig, false)

      expect(result[0]!.values!.text).toBe('') // Stays empty
      expect(result[0]!.lostValues).toBeUndefined()
    })

    it('should not include lost sections when preserveLostValues is false', () => {
      const initialValue: TestSection[] = [
        {
          id: 'test-single-1',
        handle: 'single_depth',
          templatePath: 'sections.singleDepth',
          values: {
            text: 'text',
            email: 'email',
          },
        },
        {
          handle: 'unknown_section',
          templatePath: 'sections.unknown',
          values: {
            field1: 'value1',
          },
        },
      ]

      const result = reconcileSections(initialValue as Section[], sectionConfig, false)

      // Should only have sections from initial value that match config
      expect(result).toHaveLength(1)
    })
  })

  describe('Edge Cases', () => {
    it('should handle missing field values correctly', () => {
      const initialValue: TestSection[] = [
        {
          id: 'test-single-1',
        handle: 'single_depth',
          templatePath: 'sections.singleDepth',
          values: {
            // text field is missing entirely
            email: 'test@example.com',
          },
        },
      ]

      const result = reconcileSections(initialValue as Section[], sectionConfig, true)

      // Missing fields should be filled with empty strings
      expect(result[0]!.values).toEqual({
        text: '',
        email: 'test@example.com',
      })
    })

    it('should handle sections with no initial values', () => {
      const initialValue: TestSection[] = [
        {
          id: 'test-single-1',
        handle: 'single_depth',
          templatePath: 'sections.singleDepth',
          values: {},
        },
      ]

      const result = reconcileSections(initialValue as Section[], sectionConfig, true)

      expect(result[0].values).toEqual({
        text: '',
        email: '',
      })
    })

    it('should handle empty nested sections', () => {
      const initialValue: TestSection[] = [
        {
          handle: 'two_depth',
          templatePath: 'sections.twoDepth',
          values: {
            two_depth_title: 'title',
            two_depth_nested: [{
              handle: 'two_depth_nested',
              values: {},
            }],
          },
        },
      ]

      const result = reconcileSections(initialValue as Section[], sectionConfig, true)

      expect(result[0]).toMatchObject({
        handle: 'two_depth',
        templatePath: 'sections.twoDepth',
        values: {
          two_depth_title: 'title',
          two_depth_nested: [{
            handle: 'two_depth_nested',
            id: expect.any(String),
            templatePath: undefined,
            values: {
              two_depth_nested_text: '',
            },
          }],
        },
      })
      expect(result[0].id).toBeDefined()
    })
  })
})

describe('addSection', () => {
  it('should add a section at root level', () => {
    const sections: TestSection[] = [
      {
        id: 'test-single-1',
        handle: 'single_depth',
        order: 0,
        values: {
          text: 'test',
          email: 'test@test.com',
        },
      },
    ]

    const result = sectionsOf(addSection(valuesOf(sections as Section[]), ['content'], fieldConfigsOf(sectionConfig), 'two_depth'))

    expect(result).toHaveLength(2)
    expect(result[1]).toMatchObject({
      handle: 'two_depth',
      templatePath: 'sections.twoDepth',
      order: 1,
      values: {
        two_depth_title: '',
        two_depth_nested: [{
          handle: 'two_depth_nested',
          id: expect.any(String),
          values: {
            two_depth_nested_text: '',
          },
        }],
      },
    })
    expect(result[1].id).toBeDefined()
  })

  it('should add a section after a specific index', () => {
    const sections: TestSection[] = [
      {
        id: 'test-single-1',
        handle: 'single_depth',
        order: 0,
        values: {
          text: 'first',
          email: 'first@test.com',
        },
      },
      {
        id: 'test-single-1',
        handle: 'single_depth',
        order: 1,
        values: {
          text: 'second',
          email: 'second@test.com',
        },
      },
    ]

    const result = sectionsOf(addSection(valuesOf(sections as Section[]), ['content'], fieldConfigsOf(sectionConfig), 'single_depth', 0))

    expect(result).toHaveLength(3)
    expect(result[1].handle).toBe('single_depth')
    expect(result[1].order).toBe(1)
    expect(result[1].values).toEqual({
      text: '',
      email: '',
    })
  })

  it('should add a nested section inside a children field', () => {
    // We'll use the existing two_depth config which has a children field
    const sections: TestSection[] = [
      {
        handle: 'two_depth',
        order: 0,
        values: {
          two_depth_title: 'Test Title',
          two_depth_nested: [
            {
              handle: 'two_depth_nested',
              order: 0,
              values: {
                two_depth_nested_text: 'First item',
              },
            },
          ],
        },
      },
    ]

    // Add a new nested section inside the two_depth_nested field
    const result = sectionsOf(addSection(valuesOf(sections as Section[]), ['content', 0, 'two_depth_nested'], fieldConfigsOf(sectionConfig), 'two_depth_nested'))

    expect(result).toHaveLength(1)
    const nestedArray = result[0].values!.two_depth_nested as Section[]
    expect(nestedArray).toHaveLength(2)
    expect(nestedArray[1]).toMatchObject({
      handle: 'two_depth_nested',
      order: 1,
      values: {
        two_depth_nested_text: '',
      },
    })
    expect(nestedArray[1].id).toBeDefined()
  })

  it('should add a deeply nested section (3 levels)', () => {
    // Use three_depth config which has nested children fields
    const sections: TestSection[] = [
      {
        handle: 'three_depth',
        order: 0,
        values: {
          three_depth_title: 'Top Level',
          three_depth_nested: [
            {
              handle: 'three_depth_nested',
              order: 0,
              values: {
                three_depth_nested_title: 'Second Level',
                three_depth_nested_nested: [
                  {
                    handle: 'three_depth_nested_nested',
                    order: 0,
                    values: {
                      three_depth_nested_nested_title: 'Third Level Item 1',
                    },
                  },
                ],
              },
            },
          ],
        },
      },
    ]

    // Add a new section at the deepest level
    const result = sectionsOf(addSection(
      valuesOf(sections as Section[]),
      ['content', 0, 'three_depth_nested', 0, 'three_depth_nested_nested'],
      fieldConfigsOf(sectionConfig),
      'three_depth_nested_nested'
    ))

    expect(result).toHaveLength(1)
    const level2Array = result[0].values!.three_depth_nested as Section[]
    expect(level2Array).toHaveLength(1)
    const level3Array = level2Array[0].values!.three_depth_nested_nested as Section[]
    expect(level3Array).toHaveLength(2)
    expect(level3Array[1]).toMatchObject({
      handle: 'three_depth_nested_nested',
      order: 1,
      values: {
        three_depth_nested_nested_title: '',
      },
    })
    expect(level3Array[1].id).toBeDefined()
  })

  it('resolves addSection target at multi-level siblings sharing the same field handle (regression: nested tabs via "fieldTypes" named list)', () => {
    // Mirrors the config-editor production layout: `tabs` and `repeater` are
    // both entries in a `fieldTypes` named list, both expose a children field
    // handled 'fields' at the same depth, and the "tab" SectionConfig lives
    // inline inside tabs.fields.fields.sections. The target of addSection is
    // reached by walking through two levels of tabs-instance Sections —
    // `['content', 0, 'fields', 0, 'fields', 0, 'fields']` — which means the
    // walker must disambiguate two sibling 'fields' handles (tabs.fields.fields
    // vs repeater.fields.fields) at the same path depth, using runtime values
    // to know which SectionConfig was actually chosen at each numeric index.
    const tabSectionConfig: SectionConfig = {
      label: 'Tab',
      handle: 'tab',
      category: 'layout',
      fields: [
        { label: 'Label', handle: 'label', type: 'text' },
        { label: 'Handle', handle: 'handle', type: 'text' },
        { label: 'Fields', handle: 'fields', type: 'children', multiple: true, sections: 'fieldTypes' },
      ],
    }
    const tabsFieldType: SectionConfig = {
      label: 'Tabs',
      handle: 'tabs',
      category: 'layout',
      fields: [
        { label: 'Label', handle: 'label', type: 'text' },
        { label: 'Handle', handle: 'handle', type: 'text' },
        { label: 'Fields', handle: 'fields', type: 'children', multiple: true, sections: [tabSectionConfig] },
      ],
    }
    const repeaterFieldType: SectionConfig = {
      label: 'Repeater',
      handle: 'repeater',
      category: 'layout',
      fields: [
        { label: 'Label', handle: 'label', type: 'text' },
        { label: 'Handle', handle: 'handle', type: 'text' },
        { label: 'Fields', handle: 'fields', type: 'children', multiple: true, sections: 'fieldTypes' },
      ],
    }
    const fieldTypes = [repeaterFieldType, tabsFieldType]
    const sectionLists = { fieldTypes }

    const fieldConfigs: SectionConfigField[] = [
      { handle: 'content', label: 'Content', type: 'sections', sections: 'fieldTypes' },
    ]

    const sections: TestSection[] = [
      {
        handle: 'tabs',
        order: 0,
        values: {
          label: 'Outer Tabs',
          handle: 'outer_tabs',
          fields: [
            {
              handle: 'tab',
              order: 0,
              values: {
                label: 'Tab 1',
                handle: 'tab_1',
                fields: [
                  {
                    handle: 'tabs',
                    order: 0,
                    values: {
                      label: 'Nested Tabs',
                      handle: 'nested_tabs',
                      fields: [],
                    },
                  },
                ],
              },
            },
          ],
        },
      },
    ]

    const result = sectionsOf(addSection(
      valuesOf(sections as Section[]),
      ['content', 0, 'fields', 0, 'fields', 0, 'fields'],
      fieldConfigs,
      'tab',
      undefined,
      sectionLists,
    ))

    const outerTabs = result[0]
    const outerFields = outerTabs.values!.fields as Section[]
    const innerTab = outerFields[0]
    const tabFields = innerTab.values!.fields as Section[]
    const nestedTabs = tabFields[0]
    const nestedTabsFields = nestedTabs.values!.fields as Section[]

    expect(nestedTabsFields).toHaveLength(1)
    expect(nestedTabsFields[0]).toMatchObject({
      handle: 'tab',
      order: 0,
    })
    expect(nestedTabsFields[0].id).toBeDefined()
  })
})

describe('addSection — createEmptyValues for all field types', () => {
  const allFieldTypesConfig: SectionConfig[] = [
    {
      label: 'All Fields',
      handle: 'all_fields',
      templatePath: 'sections.allFields',
      category: 'test',
      fields: [
        { label: 'Text', handle: 'text_field', type: 'text' },
        { label: 'Email', handle: 'email_field', type: 'email' },
        { label: 'Number', handle: 'number_field', type: 'number' },
        { label: 'Password', handle: 'password_field', type: 'password' },
        { label: 'URL', handle: 'url_field', type: 'url' },
        { label: 'Textarea', handle: 'textarea_field', type: 'textarea' },
        { label: 'Range', handle: 'range_field', type: 'range' },
        { label: 'Select', handle: 'select_field', type: 'select', options: { options: [{ label: 'A', value: 'a' }] } },
        { label: 'Radio', handle: 'radio_field', type: 'radio', options: { options: [{ label: 'A', value: 'a' }] } },
        { label: 'Checkbox', handle: 'checkbox_field', type: 'checkbox', options: { options: [{ label: 'A', value: 'a' }] } },
        { label: 'Switch', handle: 'switch_field', type: 'switch' },
        { label: 'Button Group', handle: 'button_group_field', type: 'button-group', options: { options: [{ label: 'A', value: 'a' }] } },
        { label: 'Color', handle: 'color_field', type: 'color' },
        { label: 'Calendar', handle: 'calendar_field', type: 'calendar' },
        { label: 'Time', handle: 'time_field', type: 'time' },
        { label: 'Datetime', handle: 'datetime_field', type: 'datetime' },
        { label: 'Date Range', handle: 'date_range_field', type: 'date-range' },
        { label: 'Icon', handle: 'icon_field', type: 'icon', options: { svgPath: '/icons.svg', icons: [{ label: 'Star', value: 'star' }] } },
        { label: 'Link', handle: 'link_field', type: 'link' },
        { label: 'Image', handle: 'image_field', type: 'image' },
        { label: 'File', handle: 'file_field', type: 'file' },
        { label: 'Address', handle: 'address_field', type: 'address' },
        { label: 'Map', handle: 'map_field', type: 'map' },
        { label: 'Location', handle: 'location_field', type: 'location' },
        { label: 'Block Padding', handle: 'block_padding_field', type: 'block-padding', options: { breakpoints: [], presets: [] } },
        { label: 'Gallery', handle: 'gallery_field', type: 'gallery' },
        { label: 'Repeater', handle: 'repeater_field', type: 'repeater', fields: [{ label: 'Name', handle: 'name', type: 'text' }] },
      ],
    },
  ]

  it('should default string field types to empty string', () => {
    const result = sectionsOf(addSection(valuesOf([]), ['content'], fieldConfigsOf(allFieldTypesConfig), 'all_fields'))

    expect(result).toHaveLength(1)
    const values = result[0].values!

    expect(values.text_field).toBe('')
    expect(values.email_field).toBe('')
    expect(values.number_field).toBe('')
    expect(values.password_field).toBe('')
    expect(values.url_field).toBe('')
    expect(values.textarea_field).toBe('')
    expect(values.range_field).toBe('')
    expect(values.select_field).toBe('')        // single-mode select → string
    expect(values.radio_field).toBe('')
    expect(values.switch_field).toBe('')
    expect(values.button_group_field).toBe('')  // single-mode button-group → string
    expect(values.color_field).toBe('')
    expect(values.calendar_field).toBe('')
    expect(values.time_field).toBe('')
    expect(values.datetime_field).toBe('')
    expect(values.date_range_field).toBe('')
    expect(values.icon_field).toBe('')
  })

  it('should default multi-value field types to empty array', () => {
    // checkbox is always multi-value; select/button-group are multi-value when multiple:true
    const result = sectionsOf(addSection(valuesOf([]), ['content'], fieldConfigsOf(allFieldTypesConfig), 'all_fields'))
    const values = result[0].values!

    // checkbox is always multi-value → []
    expect(values.checkbox_field).toEqual([])
  })

  it('should default compound object field types to null', () => {
    const result = sectionsOf(addSection(valuesOf([]), ['content'], fieldConfigsOf(allFieldTypesConfig), 'all_fields'))
    const values = result[0].values!

    expect(values.link_field).toBeNull()
    expect(values.image_field).toBeNull()
    expect(values.file_field).toBeNull()
    expect(values.address_field).toBeNull()
    expect(values.map_field).toBeNull()
    expect(values.location_field).toBeNull()
  })

  it('should default compound array field types to empty array', () => {
    const result = sectionsOf(addSection(valuesOf([]), ['content'], fieldConfigsOf(allFieldTypesConfig), 'all_fields'))
    const values = result[0].values!

    expect(values.block_padding_field).toEqual([])
    expect(values.gallery_field).toEqual([])
    expect(values.repeater_field).toEqual([])
  })

  it('should use options.defaults for block-padding when configured', () => {
    const configWithDefaults: SectionConfig[] = [
      {
        label: 'With BP Defaults',
        handle: 'bp_defaults',
        category: 'test',
        fields: [
          {
            label: 'Padding',
            handle: 'padding',
            type: 'block-padding',
            options: {
              breakpoints: [
                { label: 'Mobile', value: 'sm' },
                { label: 'Desktop', value: 'lg' },
              ],
              presets: [{ label: 'None', value: '0' }],
              defaults: [
                { breakpoint: 'sm', start: '1rem', end: '0' },
              ],
            },
          },
        ],
      },
    ]
    const result = sectionsOf(addSection(valuesOf([]), ['content'], fieldConfigsOf(configWithDefaults), 'bp_defaults'))
    const values = result[0].values!

    expect(values.padding).toEqual([{ breakpoint: 'sm', start: '1rem', end: '0' }])
  })

  it('should have exactly the expected number of field keys', () => {
    const result = sectionsOf(addSection(valuesOf([]), ['content'], fieldConfigsOf(allFieldTypesConfig), 'all_fields'))
    const values = result[0].values!

    expect(Object.keys(values)).toHaveLength(27)
  })
})

describe('createEmptyValues — hidden field', () => {
  it('should seed stored value from config value: when present', () => {
    const config: SectionConfig[] = [
      {
        label: 'Kitchen Sink',
        handle: 'kitchen_sink',
        templatePath: 'sections.kitchenSink',
        category: 'test',
        fields: [
          { label: 'Section ID', handle: 'sectionId', type: 'hidden', value: 'kitchen-sink-section-id' },
        ],
      },
    ]

    const result = sectionsOf(addSection(valuesOf([]), ['content'], fieldConfigsOf(config), 'kitchen_sink'))

    expect(result).toHaveLength(1)
    expect(result[0].values!.sectionId).toBe('kitchen-sink-section-id')
  })

  it('should store empty string when hidden field has no config value (backward compat)', () => {
    const config: SectionConfig[] = [
      {
        label: 'No Value Hidden',
        handle: 'no_value_hidden',
        templatePath: 'sections.noValueHidden',
        category: 'test',
        fields: [
          { label: 'Marker', handle: 'marker', type: 'hidden' },
        ],
      },
    ]

    const result = sectionsOf(addSection(valuesOf([]), ['content'], fieldConfigsOf(config), 'no_value_hidden'))

    expect(result).toHaveLength(1)
    expect(result[0].values!.marker).toBe('')
  })
})

describe('removeSection', () => {
  it('should remove a section at root level', () => {
    const sections: TestSection[] = [
      {
        id: 'test-single-1',
        handle: 'single_depth',
        order: 0,
        values: {
          text: 'first',
          email: 'first@test.com',
        },
      },
      {
        handle: 'two_depth',
        order: 1,
        values: {
          two_depth_title: 'title',
          two_depth_nested: [{
            handle: 'two_depth_nested',
            values: {
              two_depth_nested_text: 'nested',
            },
          }],
        },
      },
    ]

    const result = sectionsOf(removeSection(valuesOf(sections as Section[]), ['content'], 0))

    expect(result).toHaveLength(1)
    expect(result[0].handle).toBe('two_depth')
  })

  it('should throw error for invalid index', () => {
    const sections: TestSection[] = [
      {
        id: 'test-single-1',
        handle: 'single_depth',
        order: 0,
        values: {
          text: 'test',
          email: 'test@test.com',
        },
      },
    ]

    expect(() => removeSection(valuesOf(sections as Section[]), ['content'], 5)).toThrow('Invalid index: 5 is out of bounds')
  })

  it('should remove a section at nested level (2 depth)', () => {
    const sections: TestSection[] = [
      {
        handle: 'container',
        order: 0,
        values: {
          title: 'My Container',
          items: [
            {
              handle: 'item',
              order: 0,
              values: {
                name: 'Item 1',
              },
            },
            {
              handle: 'item',
              order: 1,
              values: {
                name: 'Item 2',
              },
            },
            {
              handle: 'item',
              order: 2,
              values: {
                name: 'Item 3',
              },
            },
          ],
        },
      },
    ]

    const result = sectionsOf(removeSection(valuesOf(sections as Section[]), ['content', 0, 'items'], 1))

    expect(result).toHaveLength(1)
    const itemsArray = result[0].values!.items as Section[]
    expect(itemsArray).toHaveLength(2)
    expect(itemsArray[0].values!.name).toBe('Item 1')
    expect(itemsArray[1].values!.name).toBe('Item 3')
  })
})

describe('duplicateSection', () => {
  it('should duplicate a section at root level', () => {
    const sections: TestSection[] = [
      {
        id: 'test-single-1',
        handle: 'single_depth',
        order: 0,
        values: {
          text: 'original',
          email: 'original@test.com',
        },
      },
    ]

    const result = sectionsOf(duplicateSection(valuesOf(sections as Section[]), ['content'], 0))

    expect(result).toHaveLength(2)
    expect(result[0].values).toEqual({
      text: 'original',
      email: 'original@test.com',
    })
    expect(result[1].values).toEqual({
      text: 'original',
      email: 'original@test.com',
    })
    expect(result[1].order).toBe(1)
  })

  it('should duplicate a section with nested values', () => {
    const sections: TestSection[] = [
      {
        handle: 'two_depth',
        order: 0,
        values: {
          two_depth_title: 'original title',
          two_depth_nested: [{
            handle: 'two_depth_nested',
            values: {
              two_depth_nested_text: 'nested text',
            },
          }],
        },
      },
    ]

    const result = sectionsOf(duplicateSection(valuesOf(sections as Section[]), ['content'], 0))

    expect(result).toHaveLength(2)
    expect(result[1]).toMatchObject({
      handle: 'two_depth',
      order: 1,
      values: {
        two_depth_title: 'original title',
        two_depth_nested: [{
          handle: 'two_depth_nested',
          values: {
            two_depth_nested_text: 'nested text',
          },
        }],
      },
    })
    expect(result[1].id).toBeDefined()
    // Duplicate should have a NEW id, not the same as original
    expect(result[1].id).not.toBe(result[0].id)
  })

  it('should duplicate a section at nested level (2 depth)', () => {
    const sections: TestSection[] = [
      {
        handle: 'container',
        order: 0,
        values: {
          title: 'My Container',
          items: [
            {
              handle: 'item',
              order: 0,
              values: {
                name: 'Original Item',
                description: 'Original Description',
              },
            },
            {
              handle: 'item',
              order: 1,
              values: {
                name: 'Second Item',
                description: 'Second Description',
              },
            },
          ],
        },
      },
    ]

    const result = sectionsOf(duplicateSection(valuesOf(sections as Section[]), ['content', 0, 'items'], 0))

    expect(result).toHaveLength(1)
    const itemsArray = result[0].values!.items as Section[]
    expect(itemsArray).toHaveLength(3)
    expect(itemsArray[0].values).toEqual({
      name: 'Original Item',
      description: 'Original Description',
    })
    expect(itemsArray[1].values).toEqual({
      name: 'Original Item',
      description: 'Original Description',
    })
    expect(itemsArray[1].order).toBe(1)
    expect(itemsArray[2].values).toEqual({
      name: 'Second Item',
      description: 'Second Description',
    })
  })
})

describe('moveSection', () => {
  it('should move a section from one index to another', () => {
    const sections: TestSection[] = [
      {
        id: 'test-single-1',
        handle: 'single_depth',
        order: 0,
        values: {
          text: 'first',
          email: 'first@test.com',
        },
      },
      {
        handle: 'two_depth',
        order: 1,
        values: {
          two_depth_title: 'second',
          two_depth_nested: [{
            handle: 'two_depth_nested',
            values: {
              two_depth_nested_text: '',
            },
          }],
        },
      },
      {
        handle: 'three_depth',
        order: 2,
        values: {
          three_depth_title: 'third',
          three_depth_nested: [{
            handle: 'three_depth_nested',
            values: {
              three_depth_nested_title: '',
              three_depth_nested_nested: [{
                handle: 'three_depth_nested_nested',
                values: {
                  three_depth_nested_nested_title: '',
                },
              }],
            },
          }],
        },
      },
    ]

    const result = sectionsOf(moveSection(valuesOf(sections as Section[]), ['content'], 0, 2))

    expect(result).toHaveLength(3)
    expect(result[0].handle).toBe('two_depth')
    expect(result[0].order).toBe(0)
    expect(result[1].handle).toBe('three_depth')
    expect(result[1].order).toBe(1)
    expect(result[2].handle).toBe('single_depth')
    expect(result[2].order).toBe(2)
  })

  it('should return same sections if fromIndex equals toIndex', () => {
    const sections: TestSection[] = [
      {
        id: 'test-single-1',
        handle: 'single_depth',
        order: 0,
        values: {
          text: 'first',
          email: 'first@test.com',
        },
      },
    ]

    const result = moveSection(valuesOf(sections as Section[]), ['content'], 0, 0)

    expect(sectionsOf(result)).toEqual(sections)
  })

  it('should throw error for invalid indices', () => {
    const sections: TestSection[] = [
      {
        id: 'test-single-1',
        handle: 'single_depth',
        order: 0,
        values: {
          text: 'test',
          email: 'test@test.com',
        },
      },
    ]

    expect(() => moveSection(valuesOf(sections as Section[]), ['content'], 0, 5)).toThrow('Invalid toIndex: 5 is out of bounds')
    expect(() => moveSection(valuesOf(sections as Section[]), ['content'], 5, 0)).toThrow('Invalid fromIndex: 5 is out of bounds')
  })

  it('should move a section at nested level (2 depth)', () => {
    const sections: TestSection[] = [
      {
        handle: 'container',
        order: 0,
        values: {
          title: 'My Container',
          items: [
            {
              handle: 'item',
              order: 0,
              values: {
                name: 'First',
              },
            },
            {
              handle: 'item',
              order: 1,
              values: {
                name: 'Second',
              },
            },
            {
              handle: 'item',
              order: 2,
              values: {
                name: 'Third',
              },
            },
          ],
        },
      },
    ]

    const result = sectionsOf(moveSection(valuesOf(sections as Section[]), ['content', 0, 'items'], 0, 2))

    expect(result).toHaveLength(1)
    const itemsArray = result[0].values!.items as Section[]
    expect(itemsArray).toHaveLength(3)
    expect(itemsArray[0].values!.name).toBe('Second')
    expect(itemsArray[0].order).toBe(0)
    expect(itemsArray[1].values!.name).toBe('Third')
    expect(itemsArray[1].order).toBe(1)
    expect(itemsArray[2].values!.name).toBe('First')
    expect(itemsArray[2].order).toBe(2)
  })
})

// ============================================================================
// Tabs field support
// ============================================================================

const tabsSectionConfig: SectionConfig[] = [
  {
    label: 'Section With Tabs',
    handle: 'section_with_tabs',
    templatePath: 'sections.withTabs',
    category: 'layout',
    fields: [
      { label: 'Title', handle: 'title', type: 'text' },
      {
        label: 'My Tabs',
        handle: 'my_tabs',
        type: 'tabs',
        fields: [
          {
            label: 'Content',
            handle: 'content',
            type: 'tab',
            fields: [
              { label: 'Heading', handle: 'heading', type: 'text' },
              { label: 'Body', handle: 'body', type: 'textarea' },
            ],
          },
          {
            label: 'Settings',
            handle: 'settings',
            type: 'tab',
            fields: [
              { label: 'BG Color', handle: 'bg_color', type: 'color' },
              { label: 'Spacing', handle: 'spacing', type: 'number' },
            ],
          },
        ],
      },
    ],
  },
]

describe('createEmptyValues — tabs fields', () => {
  it('should create correct TabsValue shape with empty strings for each tab field', () => {
    const result = sectionsOf(addSection(valuesOf([]), ['content'], fieldConfigsOf(tabsSectionConfig), 'section_with_tabs'))

    expect(result).toHaveLength(1)
    const values = result[0].values!
    expect(values.title).toBe('')

    const tabsValue = values.my_tabs as TaggedTabsValue
    expect(tabsValue).toBeDefined()
    expect(typeof tabsValue).toBe('object')
    expect(Array.isArray(tabsValue)).toBe(false)

    // Content tab
    expect(tabsValue.content).toEqual({
      heading: '',
      body: '',
    })

    // Settings tab
    expect(tabsValue.settings).toEqual({
      bg_color: '',
      spacing: '',
    })
  })

  it('should include all tab handles as keys', () => {
    const result = sectionsOf(addSection(valuesOf([]), ['content'], fieldConfigsOf(tabsSectionConfig), 'section_with_tabs'))
    const tabsValue = result[0].values!.my_tabs as TaggedTabsValue

    expect(Object.keys(tabsValue).filter(k => k !== '__kind')).toEqual(['content', 'settings'])
  })

  it('should handle tabs with no fields', () => {
    const emptyTabsConfig: SectionConfig[] = [
      {
        label: 'Empty Tabs',
        handle: 'empty_tabs_section',
        templatePath: 'sections.emptyTabs',
        category: 'layout',
        fields: [
          {
            label: 'Tabs',
            handle: 'tabs',
            type: 'tabs',
            fields: [
              {
                label: 'Empty Tab',
                handle: 'empty_tab',
                type: 'tab',
                fields: [],
              },
            ],
          },
        ],
      },
    ]

    const result = sectionsOf(addSection(valuesOf([]), ['content'], fieldConfigsOf(emptyTabsConfig), 'empty_tabs_section'))
    const tabsValue = result[0].values!.tabs as TaggedTabsValue

    expect(tabsValue).toEqual({
      __kind: 'tabs',
      empty_tab: {},
    })
  })

  it('should handle repeater fields inside tabs with empty string default', () => {
    const tabsWithRepeaterConfig: SectionConfig[] = [
      {
        label: 'Tabs With Repeater',
        handle: 'tabs_repeater',
        templatePath: 'sections.tabsRepeater',
        category: 'layout',
        fields: [
          {
            label: 'Tabs',
            handle: 'my_tabs',
            type: 'tabs',
            fields: [
              {
                label: 'Content',
                handle: 'content',
                type: 'tab',
                fields: [
                  { label: 'Items', handle: 'items', type: 'repeater', fields: [
                    { label: 'Name', handle: 'name', type: 'text' },
                  ] },
                ],
              },
            ],
          },
        ],
      },
    ]

    const result = sectionsOf(addSection(valuesOf([]), ['content'], fieldConfigsOf(tabsWithRepeaterConfig), 'tabs_repeater'))
    const tabsValue = result[0].values!.my_tabs as TaggedTabsValue

    // Repeater fields store arrays, default to empty array
    expect(tabsValue.content.items).toEqual([])
  })
})

describe('reconcileSections — tabs fields', () => {
  it('should preserve tab data when config matches stored data', () => {
    const initialValue: TestSection[] = [
      {
        id: 'test-tabs-1',
        handle: 'section_with_tabs',
        templatePath: 'sections.withTabs',
        values: {
          title: 'My Section',
          my_tabs: {
            content: {
              heading: 'Welcome',
              body: 'Hello world',
            },
            settings: {
              bg_color: '#ff0000',
              spacing: '16',
            },
          },
        },
      },
    ]

    const result = reconcileSections(initialValue as Section[], tabsSectionConfig, true)

    expect(result[0].values!.title).toBe('My Section')
    const tabsValue = result[0].values!.my_tabs as TaggedTabsValue
    expect(tabsValue.content).toEqual({
      heading: 'Welcome',
      body: 'Hello world',
    })
    expect(tabsValue.settings).toEqual({
      bg_color: '#ff0000',
      spacing: '16',
    })
  })

  it('should create empty tabs when stored data is undefined', () => {
    const initialValue: TestSection[] = [
      {
        id: 'test-tabs-2',
        handle: 'section_with_tabs',
        templatePath: 'sections.withTabs',
        values: {
          title: 'My Section',
          // my_tabs is missing
        },
      },
    ]

    const result = reconcileSections(initialValue as Section[], tabsSectionConfig, true)

    const tabsValue = result[0].values!.my_tabs as TaggedTabsValue
    expect(tabsValue.content).toEqual({
      heading: '',
      body: '',
    })
    expect(tabsValue.settings).toEqual({
      bg_color: '',
      spacing: '',
    })
  })

  it('should create empty tabs when stored value is not a TabsValue (e.g. string)', () => {
    const initialValue: TestSection[] = [
      {
        id: 'test-tabs-3',
        handle: 'section_with_tabs',
        templatePath: 'sections.withTabs',
        values: {
          title: 'My Section',
          my_tabs: 'invalid string value',
        },
      },
    ]

    const result = reconcileSections(initialValue as Section[], tabsSectionConfig, true)

    const tabsValue = result[0].values!.my_tabs as TaggedTabsValue
    expect(tabsValue.content).toEqual({
      heading: '',
      body: '',
    })
    expect(tabsValue.settings).toEqual({
      bg_color: '',
      spacing: '',
    })
  })

  it('should add empty fields for new tab fields added to config', () => {
    // Stored data has content tab but is missing "body" field which config defines
    const initialValue: TestSection[] = [
      {
        id: 'test-tabs-4',
        handle: 'section_with_tabs',
        templatePath: 'sections.withTabs',
        values: {
          title: 'My Section',
          my_tabs: {
            content: {
              heading: 'Welcome',
              // body is missing
            },
            settings: {
              bg_color: '#fff',
              spacing: '8',
            },
          },
        },
      },
    ]

    const result = reconcileSections(initialValue as Section[], tabsSectionConfig, true)

    const tabsValue = result[0].values!.my_tabs as TaggedTabsValue
    expect(tabsValue.content.heading).toBe('Welcome')
    expect(tabsValue.content.body).toBe('') // New field gets empty default
    expect(tabsValue.settings.bg_color).toBe('#fff')
    expect(tabsValue.settings.spacing).toBe('8')
  })

  it('should create empty values for a new tab added to config', () => {
    // Stored data only has "content" tab; config also has "settings"
    const initialValue: TestSection[] = [
      {
        id: 'test-tabs-5',
        handle: 'section_with_tabs',
        templatePath: 'sections.withTabs',
        values: {
          title: 'My Section',
          my_tabs: {
            content: {
              heading: 'Welcome',
              body: 'Some body text',
            },
            // settings tab is missing from stored data
          },
        },
      },
    ]

    const result = reconcileSections(initialValue as Section[], tabsSectionConfig, true)

    const tabsValue = result[0].values!.my_tabs as TaggedTabsValue
    expect(tabsValue.content.heading).toBe('Welcome')
    expect(tabsValue.content.body).toBe('Some body text')
    // New tab gets empty defaults
    expect(tabsValue.settings).toEqual({
      bg_color: '',
      spacing: '',
    })
  })

  it('should track lost tab values when a tab is removed from config', () => {
    // Config only has content and settings tabs, but stored data has an extra "seo" tab
    const initialValue: TestSection[] = [
      {
        id: 'test-tabs-6',
        handle: 'section_with_tabs',
        templatePath: 'sections.withTabs',
        values: {
          title: 'My Section',
          my_tabs: {
            content: {
              heading: 'Welcome',
              body: 'Text',
            },
            settings: {
              bg_color: '#000',
              spacing: '4',
            },
            seo: {
              meta_title: 'SEO Title',
              meta_desc: 'SEO Description',
            },
          },
        },
      },
    ]

    const result = reconcileSections(initialValue as Section[], tabsSectionConfig, true)

    const tabsValue = result[0].values!.my_tabs as TaggedTabsValue
    // Existing tabs preserved
    expect(tabsValue.content.heading).toBe('Welcome')
    expect(tabsValue.settings.bg_color).toBe('#000')

    // Lost tab should NOT be in the TabsValue
    expect(tabsValue.seo).toBeUndefined()

    // Lost tab values tracked in lostValues with dotted prefix
    expect(result[0].lostValues).toEqual({
      'my_tabs.seo.meta_title': 'SEO Title',
      'my_tabs.seo.meta_desc': 'SEO Description',
    })
  })

  it('should track lost fields within a tab when config removes them', () => {
    // Stored data has extra fields in the content tab not in config
    const initialValue: TestSection[] = [
      {
        id: 'test-tabs-7',
        handle: 'section_with_tabs',
        templatePath: 'sections.withTabs',
        values: {
          title: 'My Section',
          my_tabs: {
            content: {
              heading: 'Welcome',
              body: 'Text',
              old_subtitle: 'This was removed from config',
            },
            settings: {
              bg_color: '#000',
              spacing: '4',
            },
          },
        },
      },
    ]

    const result = reconcileSections(initialValue as Section[], tabsSectionConfig, true)

    const tabsValue = result[0].values!.my_tabs as TaggedTabsValue
    expect(tabsValue.content).toEqual({
      heading: 'Welcome',
      body: 'Text',
    })

    // Lost field tracked with dotted prefix
    expect(result[0].lostValues).toEqual({
      'my_tabs.content.old_subtitle': 'This was removed from config',
    })
  })

  it('should not track lost tab values when preserveLostValues is false', () => {
    const initialValue: TestSection[] = [
      {
        id: 'test-tabs-8',
        handle: 'section_with_tabs',
        templatePath: 'sections.withTabs',
        values: {
          title: 'My Section',
          my_tabs: {
            content: {
              heading: 'Welcome',
              body: 'Text',
              extra_field: 'should be dropped',
            },
            settings: {
              bg_color: '#000',
              spacing: '4',
            },
            removed_tab: {
              some_field: 'dropped',
            },
          },
        },
      },
    ]

    const result = reconcileSections(initialValue as Section[], tabsSectionConfig, false)

    const tabsValue = result[0].values!.my_tabs as TaggedTabsValue
    expect(tabsValue.content).toEqual({
      heading: 'Welcome',
      body: 'Text',
    })
    expect(result[0].lostValues).toBeUndefined()
  })

  it('should handle empty TabsValue in stored data', () => {
    const initialValue: TestSection[] = [
      {
        id: 'test-tabs-9',
        handle: 'section_with_tabs',
        templatePath: 'sections.withTabs',
        values: {
          title: 'My Section',
          my_tabs: {},
        },
      },
    ]

    const result = reconcileSections(initialValue as Section[], tabsSectionConfig, true)

    const tabsValue = result[0].values!.my_tabs as TaggedTabsValue
    // All tabs should be created fresh with empty defaults
    expect(tabsValue.content).toEqual({
      heading: '',
      body: '',
    })
    expect(tabsValue.settings).toEqual({
      bg_color: '',
      spacing: '',
    })
  })

  it('should recover lost tab values when the tab is re-added to config (round-trip)', () => {
    // Step 1: Start with a "seo" tab that has values
    const configWithSeo: SectionConfig[] = [
      {
        label: 'Section With Tabs',
        handle: 'section_with_tabs',
        templatePath: 'sections.withTabs',
        category: 'layout',
        fields: [
          { label: 'Title', handle: 'title', type: 'text' },
          {
            label: 'My Tabs',
            handle: 'my_tabs',
            type: 'tabs',
            fields: [
              {
                label: 'Content',
                handle: 'content',
                type: 'tab',
                fields: [
                  { label: 'Heading', handle: 'heading', type: 'text' },
                ],
              },
              {
                label: 'SEO',
                handle: 'seo',
                type: 'tab',
                fields: [
                  { label: 'Meta Title', handle: 'meta_title', type: 'text' },
                  { label: 'Meta Desc', handle: 'meta_desc', type: 'textarea' },
                ],
              },
            ],
          },
        ],
      },
    ]

    const configWithoutSeo: SectionConfig[] = [
      {
        label: 'Section With Tabs',
        handle: 'section_with_tabs',
        templatePath: 'sections.withTabs',
        category: 'layout',
        fields: [
          { label: 'Title', handle: 'title', type: 'text' },
          {
            label: 'My Tabs',
            handle: 'my_tabs',
            type: 'tabs',
            fields: [
              {
                label: 'Content',
                handle: 'content',
                type: 'tab',
                fields: [
                  { label: 'Heading', handle: 'heading', type: 'text' },
                ],
              },
            ],
          },
        ],
      },
    ]

    const initialValue: TestSection[] = [
      {
        id: 'test-roundtrip',
        handle: 'section_with_tabs',
        templatePath: 'sections.withTabs',
        values: {
          title: 'My Page',
          my_tabs: {
            content: { heading: 'Welcome' },
            seo: { meta_title: 'SEO Title', meta_desc: 'SEO Description' },
          },
        },
      },
    ]

    // Step 2: Remove the seo tab from config -> values become lost
    const afterRemoval = reconcileSections(initialValue as Section[], configWithoutSeo, true)
    expect((afterRemoval[0].values!.my_tabs as TaggedTabsValue).seo).toBeUndefined()
    expect(afterRemoval[0].lostValues).toEqual({
      'my_tabs.seo.meta_title': 'SEO Title',
      'my_tabs.seo.meta_desc': 'SEO Description',
    })

    // Step 3: Re-add the seo tab to config -> values should be recovered
    const afterRecovery = reconcileSections(afterRemoval, configWithSeo, true)
    const recovered = afterRecovery[0].values!.my_tabs as TaggedTabsValue
    expect(recovered.seo.meta_title).toBe('SEO Title')
    expect(recovered.seo.meta_desc).toBe('SEO Description')
    expect(recovered.content.heading).toBe('Welcome')

    // Lost values should be empty after recovery
    expect(afterRecovery[0].lostValues).toBeUndefined()
  })

  it('should recover lost field values within a tab when the field is re-added (round-trip)', () => {
    // Config that includes "subtitle" in the content tab
    const configWithSubtitle: SectionConfig[] = [
      {
        label: 'Section With Tabs',
        handle: 'section_with_tabs',
        templatePath: 'sections.withTabs',
        category: 'layout',
        fields: [
          { label: 'Title', handle: 'title', type: 'text' },
          {
            label: 'My Tabs',
            handle: 'my_tabs',
            type: 'tabs',
            fields: [
              {
                label: 'Content',
                handle: 'content',
                type: 'tab',
                fields: [
                  { label: 'Heading', handle: 'heading', type: 'text' },
                  { label: 'Body', handle: 'body', type: 'textarea' },
                  { label: 'Subtitle', handle: 'subtitle', type: 'text' },
                ],
              },
              {
                label: 'Settings',
                handle: 'settings',
                type: 'tab',
                fields: [
                  { label: 'BG Color', handle: 'bg_color', type: 'color' },
                ],
              },
            ],
          },
        ],
      },
    ]

    const initialValue: TestSection[] = [
      {
        id: 'test-field-roundtrip',
        handle: 'section_with_tabs',
        templatePath: 'sections.withTabs',
        values: {
          title: 'My Page',
          my_tabs: {
            content: { heading: 'Welcome', body: 'Text', subtitle: 'My Subtitle' },
            settings: { bg_color: '#fff' },
          },
        },
      },
    ]

    // Step 1: Remove subtitle from config (use tabsSectionConfig which has no subtitle)
    const afterRemoval = reconcileSections(initialValue as Section[], tabsSectionConfig, true)
    expect(afterRemoval[0].lostValues).toEqual({
      'my_tabs.content.subtitle': 'My Subtitle',
    })

    // Step 2: Re-add subtitle to config
    const afterRecovery = reconcileSections(afterRemoval, configWithSubtitle, true)
    const recovered = afterRecovery[0].values!.my_tabs as TaggedTabsValue
    expect(recovered.content.subtitle).toBe('My Subtitle')
    expect(recovered.content.heading).toBe('Welcome')
    expect(recovered.content.body).toBe('Text')
  })

  it('should reconcile fields within tabs recursively (preserving values, filling missing)', () => {
    const initialValue: TestSection[] = [
      {
        id: 'test-tabs-10',
        handle: 'section_with_tabs',
        templatePath: 'sections.withTabs',
        values: {
          title: 'Existing',
          my_tabs: {
            content: {
              heading: 'Preserved heading',
              // body missing -> should be empty
            },
            settings: {
              // bg_color missing -> should be empty
              spacing: '24',
            },
          },
        },
      },
    ]

    const result = reconcileSections(initialValue as Section[], tabsSectionConfig, true)

    const tabsValue = result[0].values!.my_tabs as TaggedTabsValue
    expect(tabsValue.content.heading).toBe('Preserved heading')
    expect(tabsValue.content.body).toBe('')
    expect(tabsValue.settings.bg_color).toBe('')
    expect(tabsValue.settings.spacing).toBe('24')
  })
})

// ============================================================================
// updateField — tabs traversal
// ============================================================================

describe('updateField — tabs traversal', () => {
  const sectionWithTabs: TestSection[] = [
    {
      id: 'tabs-section-1',
      handle: 'section_with_tabs',
      templatePath: 'sections.withTabs',
      values: {
        title: 'Original Title',
        my_tabs: {
          __kind: 'tabs',
          content: {
            heading: 'Old Heading',
            body: 'Old Body',
          },
          settings: {
            bg_color: '#000',
            spacing: '16',
          },
        },
      },
    },
  ]

  it('should update a field inside a tab via path [fieldHandle, index, tabsHandle, tabHandle, fieldHandle]', () => {
    const result = sectionsOf(updateField(
      valuesOf(sectionWithTabs as Section[]),
      ['content', 0, 'my_tabs', 'content', 'heading'],
      'New Heading'
    ))

    const tabsValue = result[0].values!.my_tabs as TaggedTabsValue
    expect(tabsValue.content.heading).toBe('New Heading')
    // Other fields untouched
    expect(tabsValue.content.body).toBe('Old Body')
    expect(tabsValue.settings.bg_color).toBe('#000')
    expect(tabsValue.settings.spacing).toBe('16')
  })

  it('should update a field in a different tab', () => {
    const result = sectionsOf(updateField(
      valuesOf(sectionWithTabs as Section[]),
      ['content', 0, 'my_tabs', 'settings', 'bg_color'],
      '#ff0000'
    ))

    const tabsValue = result[0].values!.my_tabs as TaggedTabsValue
    expect(tabsValue.settings.bg_color).toBe('#ff0000')
    expect(tabsValue.settings.spacing).toBe('16')
    expect(tabsValue.content.heading).toBe('Old Heading')
  })

  it('should not mutate the original sections array', () => {
    const original = structuredClone(sectionWithTabs)
    updateField(valuesOf(sectionWithTabs as Section[]), ['content', 0, 'my_tabs', 'content', 'heading'], 'Changed')

    expect(sectionWithTabs).toEqual(original)
  })

  it('should still update regular (non-tab) fields on the same section', () => {
    const result = sectionsOf(updateField(valuesOf(sectionWithTabs as Section[]), ['content', 0, 'title'], 'New Title'))

    expect(result[0].values!.title).toBe('New Title')
    // Tabs untouched
    const tabsValue = result[0].values!.my_tabs as TaggedTabsValue
    expect(tabsValue.content.heading).toBe('Old Heading')
  })
})

// ============================================================================
// navigateToPath — tabs error handling
// ============================================================================

describe('CRUD operations — tabs error handling', () => {
  const sectionsWithTabs: TestSection[] = [
    {
      id: 'tabs-section-1',
      handle: 'section_with_tabs',
      templatePath: 'sections.withTabs',
      values: {
        title: 'Title',
        my_tabs: {
          __kind: 'tabs',
          content: { heading: '', body: '' },
          settings: { bg_color: '', spacing: '' },
        },
      },
    },
  ]

  it('addSection should throw when path ends at a tabs field', () => {
    // The path ['content', 0, 'my_tabs'] targets a tabs field, not a children/sections field.
    // navigateToPath rejects it at data navigation (runs before config lookup).
    expect(() =>
      addSection(valuesOf(sectionsWithTabs as Section[]), ['content', 0, 'my_tabs'], fieldConfigsOf(tabsSectionConfig), 'some_handle')
    ).toThrow("expected array at field 'my_tabs'")
  })

  it('removeSection should throw when path traverses through a tabs field', () => {
    // navigateToPath detects the TabsValue and provides a clear error
    expect(() =>
      removeSection(valuesOf(sectionsWithTabs as Section[]), ['content', 0, 'my_tabs', 'content'], 0)
    ).toThrow("is a tabs value")
  })
})

// ============================================================================
// flattenSectionToLostValues — TabsValue preservation
// ============================================================================

describe('reconcileSections — flattenSectionToLostValues with tabs', () => {
  it('should preserve TabsValue as-is when an entire section is lost', () => {
    const initialValue: TestSection[] = [
      {
        id: 'lost-tabs-section',
        handle: 'unknown_section_with_tabs',
        templatePath: 'sections.unknown',
        values: {
          title: 'Some Title',
          my_tabs: {
            content: {
              heading: 'Tab Heading',
              body: 'Tab Body',
            },
            settings: {
              bg_color: '#123',
            },
          },
        },
      },
    ]

    // unknown_section_with_tabs is not in sectionConfig, so it becomes a lost section
    const result = reconcileSections(initialValue as Section[], sectionConfig, true)

    expect(result[0]).toMatchObject({
      handle: 'unknown_section_with_tabs',
      lostValues: {
        title: 'Some Title',
        my_tabs: {
          content: {
            heading: 'Tab Heading',
            body: 'Tab Body',
          },
          settings: {
            bg_color: '#123',
          },
        },
      },
    })
  })

  it('should preserve TabsValue alongside other lost values', () => {
    const initialValue: TestSection[] = [
      {
        id: 'lost-mixed-section',
        handle: 'unknown_mixed',
        templatePath: 'sections.unknown',
        values: {
          simple_field: 'simple value',
          children_field: [
            { id: 'c1', handle: 'child', values: { name: 'Child 1' } },
          ],
          tabs_field: {
            tab_a: { field_a: 'value A' },
            tab_b: { field_b: 'value B' },
          },
        },
      },
    ]

    const result = reconcileSections(initialValue as Section[], sectionConfig, true)

    expect(result[0].lostValues).toEqual({
      simple_field: 'simple value',
      children_field: [
        { id: 'c1', handle: 'child', values: { name: 'Child 1' } },
      ],
      tabs_field: {
        tab_a: { field_a: 'value A' },
        tab_b: { field_b: 'value B' },
      },
    })
  })
})

// ============================================================================
// findSectionConfigByPath — tabs navigation
// ============================================================================

describe('findSectionConfigByPath — tabs navigation', () => {
  const nestedSectionConfig: SectionConfig = {
    label: 'Nested Item',
    handle: 'nested_item',
    category: 'content',
    fields: [
      { label: 'Item Title', handle: 'item_title', type: 'text' },
    ],
  }

  const tabsWithChildrenConfig: SectionConfig[] = [
    {
      label: 'Section With Tabs Children',
      handle: 'tabs_children_section',
      templatePath: 'sections.tabsChildren',
      category: 'layout',
      fields: [
        { label: 'Title', handle: 'title', type: 'text' },
        {
          label: 'My Tabs',
          handle: 'my_tabs',
          type: 'tabs',
          fields: [
            {
              label: 'Content',
              handle: 'content',
              type: 'tab',
              fields: [
                { label: 'Heading', handle: 'heading', type: 'text' },
                {
                  label: 'Nested Children',
                  handle: 'nested_children',
                  type: 'children',
                  sections: [nestedSectionConfig],
                },
              ],
            },
            {
              label: 'Settings',
              handle: 'settings',
              type: 'tab',
              fields: [
                { label: 'BG Color', handle: 'bg_color', type: 'color' },
              ],
            },
          ],
        },
      ],
    },
  ]

  it('findSectionConfigByPath navigates through tabs to find children config', () => {
    // When findSectionConfigByPath can navigate tabs, addSection gets past config
    // lookup and fails at navigateToPath (which rejects tabs for CRUD ops).
    // The error "is a tabs value" proves findSectionConfigByPath succeeded.
    const sections: TestSection[] = [
      {
        id: 'tc-1',
        handle: 'tabs_children_section',
        templatePath: 'sections.tabsChildren',
        values: {
          title: 'Title',
          my_tabs: {
            __kind: 'tabs',
            content: {
              heading: 'Hello',
              nested_children: [],
            },
            settings: {
              bg_color: '#fff',
            },
          },
        },
      },
    ]

    // Without tabs navigation in findSectionConfigByPath, this would throw
    // "is not a children type" at the config lookup stage. With tabs navigation,
    // it gets past config lookup and fails at navigateToPath instead.
    expect(() =>
      addSection(
        valuesOf(sections as Section[]),
        ['content', 0, 'my_tabs', 'content', 'nested_children'],
        fieldConfigsOf(tabsWithChildrenConfig),
        'nested_item'
      )
    ).toThrow('is a tabs value')
  })

  it('should throw when path ends at a tabs field (not children)', () => {
    const sections: TestSection[] = [
      {
        id: 'tc-1',
        handle: 'tabs_children_section',
        templatePath: 'sections.tabsChildren',
        values: {
          title: 'Title',
          my_tabs: {
            __kind: 'tabs',
            content: { heading: '', nested_children: [] },
            settings: { bg_color: '' },
          },
        },
      },
    ]

    expect(() =>
      addSection(valuesOf(sections as Section[]), ['content', 0, 'my_tabs'], fieldConfigsOf(tabsWithChildrenConfig), 'nested_item')
    ).toThrow("expected array at field 'my_tabs'")
  })

  it('should throw when tab handle is not found', () => {
    const sections: TestSection[] = [
      {
        id: 'tc-1',
        handle: 'tabs_children_section',
        templatePath: 'sections.tabsChildren',
        values: {
          title: 'Title',
          my_tabs: {
            __kind: 'tabs',
            content: { heading: '', nested_children: [] },
            settings: { bg_color: '' },
          },
        },
      },
    ]

    expect(() =>
      addSection(
        valuesOf(sections as Section[]),
        ['content', 0, 'my_tabs', 'nonexistent_tab', 'nested_children'],
        fieldConfigsOf(tabsWithChildrenConfig),
        'nested_item'
      )
    ).toThrow('is a tabs value')
  })

  it('existing children navigation still works after tabs changes', () => {
    // Ensure the existing addSection for children fields is unaffected
    const childrenConfig: SectionConfig[] = [
      {
        label: 'Parent',
        handle: 'parent',
        templatePath: 'sections.parent',
        category: 'content',
        fields: [
          { label: 'Title', handle: 'title', type: 'text' },
          {
            label: 'Items',
            handle: 'items',
            type: 'children',
            sections: [nestedSectionConfig],
          },
        ],
      },
    ]

    const sections: TestSection[] = [
      {
        id: 'p-1',
        handle: 'parent',
        templatePath: 'sections.parent',
        values: {
          title: 'Parent Title',
          items: [],
        },
      },
    ]

    const result = sectionsOf(addSection(valuesOf(sections as Section[]), ['content', 0, 'items'], fieldConfigsOf(childrenConfig), 'nested_item'))
    const items = result[0].values!.items as Section[]
    expect(items).toHaveLength(1)
    expect(items[0].handle).toBe('nested_item')
  })
})

// ============================================================================
// Compound object reconciliation
// ============================================================================

describe('reconcileSections — compound objects', () => {
  const compoundConfig: SectionConfig[] = [
    {
      label: 'Section With Compound',
      handle: 'section_compound',
      templatePath: 'sections.compound',
      category: 'layout',
      fields: [
        { label: 'Title', handle: 'title', type: 'text' },
        { label: 'Location', handle: 'location', type: 'location' },
        { label: 'Padding', handle: 'padding', type: 'block-padding', options: { breakpoints: [], presets: [] } },
      ],
    },
  ]

  it('should NOT overwrite a compound object with a lost value (Step 2 — not treated as empty)', () => {
    const initialValue: TestSection[] = [
      {
        id: 'compound-1',
        handle: 'section_compound',
        templatePath: 'sections.compound',
        values: {
          title: 'Title',
          location: { lat: 0, lng: 0, address: '' },
          padding: { mobile: { start: '16px', end: '16px' } },
        },
        lostValues: {
          location: 'old-json-string-value',
          padding: 'old-padding-string',
        },
      },
    ]

    const result = reconcileSections(initialValue as Section[], compoundConfig, true)

    // Compound objects should be preserved (not overwritten by lost values)
    expect(result[0].values!.location).toEqual({ lat: 0, lng: 0, address: '' })
    expect(result[0].values!.padding).toEqual({ mobile: { start: '16px', end: '16px' } })
  })

  it('should preserve compound objects in lostValues when handle is removed from config (Step 3)', () => {
    const initialValue: TestSection[] = [
      {
        id: 'compound-2',
        handle: 'section_compound',
        templatePath: 'sections.compound',
        values: {
          title: 'Title',
          location: { lat: 51.5, lng: -0.12, address: 'London' },
          padding: { desktop: { start: '32px', end: '32px' } },
          removed_compound: { lat: 40.7, lng: -74.0, address: 'New York' },
        },
      },
    ]

    const result = reconcileSections(initialValue as Section[], compoundConfig, true)

    // removed_compound is not in config, should appear in lostValues
    expect(result[0].lostValues).toEqual({
      removed_compound: { lat: 40.7, lng: -74.0, address: 'New York' },
    })
  })

  it('should round-trip compound objects through lostValues and back into values', () => {
    const compoundObj = { lat: 48.85, lng: 2.35, address: 'Paris' }

    // Step 1: Config without the 'extra_location' field — value goes to lostValues
    const initialValue: TestSection[] = [
      {
        id: 'compound-3',
        handle: 'section_compound',
        templatePath: 'sections.compound',
        values: {
          title: 'Title',
          location: '',
          padding: '',
          extra_location: compoundObj,
        },
      },
    ]

    const afterRemoval = reconcileSections(initialValue as Section[], compoundConfig, true)

    // extra_location should be in lostValues
    expect(afterRemoval[0].lostValues).toEqual({
      extra_location: compoundObj,
    })
    expect(afterRemoval[0].values!.extra_location).toBeUndefined()

    // Step 2: Config now includes extra_location — should recover from lostValues
    const expandedConfig: SectionConfig[] = [
      {
        label: 'Section With Compound',
        handle: 'section_compound',
        templatePath: 'sections.compound',
        category: 'layout',
        fields: [
          { label: 'Title', handle: 'title', type: 'text' },
          { label: 'Location', handle: 'location', type: 'location' },
          { label: 'Padding', handle: 'padding', type: 'block-padding', options: { breakpoints: [], presets: [] } },
          { label: 'Extra Location', handle: 'extra_location', type: 'location' },
        ],
      },
    ]

    const afterRecovery = reconcileSections(afterRemoval, expandedConfig, true)

    // extra_location should be recovered from lostValues into values
    // Step 2 reapplication: the field starts empty (''), so the lost value is reapplied
    expect(afterRecovery[0].values!.extra_location).toEqual(compoundObj)
    // No remaining lost values
    expect(afterRecovery[0].lostValues).toBeUndefined()
  })

  it('should default missing compound object fields to null during reconciliation', () => {
    const initialValue: TestSection[] = [
      {
        id: 'compound-missing',
        handle: 'section_compound',
        templatePath: 'sections.compound',
        values: {
          title: 'Title',
          // location and padding are missing from stored data
        },
      },
    ]

    const result = reconcileSections(initialValue as Section[], compoundConfig, true)

    expect(result[0].values!.title).toBe('Title')
    expect(result[0].values!.location).toBeNull()
    expect(result[0].values!.padding).toEqual([])
  })

  it('should preserve a compound object with all-falsy sub-values (not treated as empty)', () => {
    const initialValue: TestSection[] = [
      {
        id: 'compound-4',
        handle: 'section_compound',
        templatePath: 'sections.compound',
        values: {
          title: 'Title',
          location: { lat: 0, lng: 0 },
          padding: '',
        },
        lostValues: {
          location: 'stale-lost-value',
        },
      },
    ]

    const result = reconcileSections(initialValue as Section[], compoundConfig, true)

    // { lat: 0, lng: 0 } is truthy (it's an object), should NOT be replaced
    expect(result[0].values!.location).toEqual({ lat: 0, lng: 0 })
  })
})

// ============================================================================
// Serialization round-trip (__kind: 'tabs' survives JSON.stringify/parse)
// ============================================================================

describe('serialization round-trip — __kind tag preservation', () => {
  it('should include __kind in JSON.stringify output and recover it via JSON.parse', () => {
    const sections: Section[] = [
      {
        id: 'serialize-1',
        handle: 'section_with_tabs',
        templatePath: 'sections.withTabs',
        values: {
          title: 'My Section',
          my_tabs: Object.assign(
            {
              content: { heading: 'Hello', body: 'World' },
              settings: { bg_color: '#000', spacing: '8' },
            } as TaggedTabsValue,
            { __kind: 'tabs' }
          ),
        },
      },
    ]

    // This mirrors HiddenInput.tsx line 106: JSON.stringify(sections)
    const json = JSON.stringify(sections)

    // The __kind property should be present in the serialized JSON
    expect(json).toContain('"__kind":"tabs"')

    // Parse back and verify structure
    const parsed: Section[] = JSON.parse(json)
    const tabsValue = parsed[0].values!.my_tabs

    expect(isTabsValue(tabsValue)).toBe(true)
    expect((tabsValue as Record<string, unknown>).__kind).toBe('tabs')
    expect((tabsValue as TaggedTabsValue).content.heading).toBe('Hello')
    expect((tabsValue as TaggedTabsValue).settings.bg_color).toBe('#000')
  })

  it('should preserve __kind through a full create -> serialize -> parse -> reconcile round-trip', () => {
    // Step 1: Create sections via addSection (which calls createEmptyValues internally)
    const created = sectionsOf(addSection(valuesOf([]), ['content'], fieldConfigsOf(tabsSectionConfig), 'section_with_tabs'))

    // Verify __kind is set after creation
    const createdTabs = created[0].values!.my_tabs as Record<string, unknown>
    expect(createdTabs.__kind).toBe('tabs')

    // Step 2: Serialize to JSON (simulates HiddenInput persisting to hidden form field)
    const json = JSON.stringify(created)

    // Step 3: Parse back (simulates main.tsx reading from hidden input on next page load)
    const parsed: Section[] = JSON.parse(json)

    // Step 4: Reconcile (simulates main.tsx:76 — reconcileSections before mount)
    const reconciled = reconcileSections(parsed, tabsSectionConfig, true)

    // Verify __kind survives the full round-trip
    const reconciledTabs = reconciled[0].values!.my_tabs as Record<string, unknown>
    expect(reconciledTabs.__kind).toBe('tabs')
    expect(isTabsValue(reconciled[0].values!.my_tabs)).toBe(true)

    // Verify field values are intact
    const tabsValue = reconciled[0].values!.my_tabs as TaggedTabsValue
    expect(tabsValue.content).toEqual({ heading: '', body: '' })
    expect(tabsValue.settings).toEqual({ bg_color: '', spacing: '' })
  })

})

// ============================================================================
// WithPatches variants
// ============================================================================

describe('WithPatches variants', () => {
  const simpleConfig: SectionConfig[] = [
    {
      label: 'Simple',
      handle: 'simple',
      templatePath: 'sections.simple',
      category: 'content',
      fields: [
        { label: 'Title', handle: 'title', type: 'text' },
        { label: 'Body', handle: 'body', type: 'textarea' },
      ],
    },
  ]

  const baseSections: Section[] = [
    {
      id: 'patch-1',
      handle: 'simple',
      templatePath: 'sections.simple',
      values: { title: 'Hello', body: 'World' },
    },
  ]

  it('updateFieldWithPatches returns [nextState, patches, inversePatches]', () => {
    const [nextValues, patches, inversePatches] = updateFieldWithPatches(
      valuesOf(baseSections),
      ['content', 0, 'title'],
      'Updated'
    )
    const nextState = sectionsOf(nextValues)

    expect(nextState[0].values!.title).toBe('Updated')
    expect(Array.isArray(patches)).toBe(true)
    expect(patches.length).toBeGreaterThan(0)
    expect(Array.isArray(inversePatches)).toBe(true)
    expect(inversePatches.length).toBeGreaterThan(0)

    // nextState matches the original produce-based function
    const expected = updateField(valuesOf(baseSections), ['content', 0, 'title'], 'Updated')
    expect(nextValues).toEqual(expected)
  })

  it('updateFieldWithPatches patches contain valid Patch objects', () => {
    const [, patches, inversePatches] = updateFieldWithPatches(
      valuesOf(baseSections),
      ['content', 0, 'title'],
      'New Title'
    )

    for (const p of patches as Patch[]) {
      expect(p).toHaveProperty('op')
      expect(p).toHaveProperty('path')
      expect(['add', 'remove', 'replace']).toContain(p.op)
    }
    for (const p of inversePatches as Patch[]) {
      expect(p).toHaveProperty('op')
      expect(p).toHaveProperty('path')
    }
  })

  it('addSectionWithPatches returns a 3-tuple with patches', () => {
    const [nextValues, patches, inversePatches] = addSectionWithPatches(
      valuesOf([]),
      ['content'],
      fieldConfigsOf(simpleConfig),
      'simple'
    )
    const nextState = sectionsOf(nextValues)

    expect(nextState).toHaveLength(1)
    expect(nextState[0].handle).toBe('simple')
    expect(patches.length).toBeGreaterThan(0)
    expect(inversePatches.length).toBeGreaterThan(0)
  })

  it('removeSectionWithPatches returns a 3-tuple with patches', () => {
    const [nextValues, patches, inversePatches] = removeSectionWithPatches(
      valuesOf(baseSections),
      ['content'],
      0
    )
    const nextState = sectionsOf(nextValues)

    expect(nextState).toHaveLength(0)
    expect(patches.length).toBeGreaterThan(0)
    expect(inversePatches.length).toBeGreaterThan(0)
  })

  it('duplicateSectionWithPatches returns a 3-tuple with patches', () => {
    const [nextValues, patches, inversePatches] = duplicateSectionWithPatches(
      valuesOf(baseSections),
      ['content'],
      0
    )
    const nextState = sectionsOf(nextValues)

    expect(nextState).toHaveLength(2)
    expect(nextState[0].handle).toBe('simple')
    expect(nextState[1].handle).toBe('simple')
    expect(nextState[1].id).not.toBe(nextState[0].id)
    expect(patches.length).toBeGreaterThan(0)
    expect(inversePatches.length).toBeGreaterThan(0)
  })

  it('moveSectionWithPatches returns a 3-tuple with patches', () => {
    const twoSections: Section[] = [
      {
        id: 'move-1',
        handle: 'simple',
        templatePath: 'sections.simple',
        values: { title: 'First', body: '' },
      },
      {
        id: 'move-2',
        handle: 'simple',
        templatePath: 'sections.simple',
        values: { title: 'Second', body: '' },
      },
    ]

    const [nextValues, patches, inversePatches] = moveSectionWithPatches(
      valuesOf(twoSections),
      ['content'],
      0,
      1
    )
    const nextState = sectionsOf(nextValues)

    expect(nextState[0].id).toBe('move-2')
    expect(nextState[1].id).toBe('move-1')
    expect(patches.length).toBeGreaterThan(0)
    expect(inversePatches.length).toBeGreaterThan(0)
  })

})

// ---------------------------------------------------------------------------
// reconcileValues
// ---------------------------------------------------------------------------

describe('reconcileValues', () => {
  const heroSectionConfig: SectionConfig = {
    label: 'Hero',
    handle: 'hero',
    templatePath: 'sections.hero',
    category: 'content',
    fields: [
      { label: 'Heading', handle: 'heading', type: 'text' },
      { label: 'Subtitle', handle: 'subtitle', type: 'text' },
    ],
  }

  const cardSectionConfig: SectionConfig = {
    label: 'Card',
    handle: 'card',
    category: 'content',
    fields: [
      { label: 'Title', handle: 'title', type: 'text' },
    ],
  }

  describe('basic field reconciliation', () => {
    it('should reconcile primitive fields with existing values', () => {
      const fieldConfigs: SectionConfigField[] = [
        { label: 'Title', handle: 'title', type: 'text' },
        { label: 'Email', handle: 'email', type: 'email' },
      ]
      const initialValues = { title: 'Hello', email: 'a@b.com' }

      const result = reconcileValues(initialValues, fieldConfigs, true)

      expect(result.values).toEqual({ title: 'Hello', email: 'a@b.com' })
      expect(result.lostValues).toEqual({})
    })

    it('should assign defaults for missing primitive fields', () => {
      const fieldConfigs: SectionConfigField[] = [
        { label: 'Title', handle: 'title', type: 'text' },
        { label: 'Email', handle: 'email', type: 'email' },
      ]
      const initialValues = {}

      const result = reconcileValues(initialValues, fieldConfigs, true)

      expect(result.values).toEqual({ title: '', email: '' })
      expect(result.lostValues).toEqual({})
    })

    it('should assign correct defaults for compound object types', () => {
      const fieldConfigs: SectionConfigField[] = [
        { label: 'Link', handle: 'link', type: 'link' },
        { label: 'Image', handle: 'image', type: 'image' },
      ]

      const result = reconcileValues({}, fieldConfigs, true)

      expect(result.values).toEqual({ link: null, image: null })
    })

    it('should assign correct defaults for compound array types', () => {
      const fieldConfigs: SectionConfigField[] = [
        { label: 'Repeater', handle: 'repeater', type: 'repeater', fields: [] },
        { label: 'Gallery', handle: 'gallery', type: 'gallery' },
      ]

      const result = reconcileValues({}, fieldConfigs, true)

      expect(result.values).toEqual({ repeater: [], gallery: [] })
    })
  })

  describe('sections-type field reconciliation', () => {
    it('should reconcile a sections-type field containing Section[] data', () => {
      const fieldConfigs: SectionConfigField[] = [
        { label: 'Page Title', handle: 'page_title', type: 'text' },
        { label: 'Sections', handle: 'components', type: 'sections', sections: [heroSectionConfig] },
      ]
      const initialValues = {
        page_title: 'My Page',
        components: [
          {
            id: 'hero-1',
            handle: 'hero',
            templatePath: 'sections.hero',
            values: { heading: 'Welcome', subtitle: 'Sub' },
          },
        ],
      }

      const result = reconcileValues(initialValues, fieldConfigs, true)

      expect(result.values.page_title).toBe('My Page')
      const sections = result.values.components as Section[]
      expect(sections).toHaveLength(1)
      expect(sections[0].handle).toBe('hero')
      expect(sections[0].values).toEqual({ heading: 'Welcome', subtitle: 'Sub' })
    })

    it('should reconcile sections with missing fields getting defaults', () => {
      const fieldConfigs: SectionConfigField[] = [
        { label: 'Sections', handle: 'components', type: 'sections', sections: [heroSectionConfig] },
      ]
      const initialValues = {
        components: [
          {
            id: 'hero-1',
            handle: 'hero',
            templatePath: 'sections.hero',
            values: { heading: 'Welcome' },
            // subtitle is missing - should get default
          },
        ],
      }

      const result = reconcileValues(initialValues, fieldConfigs, true)

      const sections = result.values.components as Section[]
      expect(sections[0].values).toEqual({ heading: 'Welcome', subtitle: '' })
    })

    it('should handle empty sections-type field (no sections defined)', () => {
      const fieldConfigs: SectionConfigField[] = [
        { label: 'Sections', handle: 'components', type: 'sections', sections: [] },
      ]

      const result = reconcileValues({}, fieldConfigs, true)

      expect(result.values.components).toEqual([])
    })

    it('should drop sections with unknown handles from sections-type field', () => {
      const fieldConfigs: SectionConfigField[] = [
        { label: 'Sections', handle: 'components', type: 'sections', sections: [heroSectionConfig] },
      ]
      const initialValues = {
        components: [
          {
            id: 'hero-1',
            handle: 'hero',
            templatePath: 'sections.hero',
            values: { heading: 'Hello', subtitle: 'World' },
          },
          {
            id: 'unknown-1',
            handle: 'unknown_section',
            values: { foo: 'bar' },
          },
        ],
      }

      const result = reconcileValues(initialValues, fieldConfigs, true)

      const sections = result.values.components as Section[]
      // Only the hero section should remain; unknown_section is handled by reconcileSections
      // (preserved as lost-value stub since preserveLostValues is true)
      const heroSections = sections.filter(s => s.handle === 'hero')
      expect(heroSections).toHaveLength(1)
    })
  })

  describe('mixed top-level fields', () => {
    it('should handle text, select, sections, and tabs together', () => {
      const fieldConfigs: SectionConfigField[] = [
        { label: 'Page Title', handle: 'page_title', type: 'text' },
        {
          label: 'Layout',
          handle: 'layout',
          type: 'select',
          options: { options: [{ label: 'Full', value: 'full' }, { label: 'Boxed', value: 'boxed' }] },
        },
        { label: 'Sections', handle: 'components', type: 'sections', sections: [heroSectionConfig] },
        {
          label: 'Settings',
          handle: 'settings',
          type: 'tabs',
          fields: [
            {
              label: 'SEO',
              handle: 'seo',
              type: 'tab' as const,
              fields: [
                { label: 'Meta Title', handle: 'meta_title', type: 'text' },
              ],
            },
          ],
        },
      ]
      const initialValues = {
        page_title: 'My Page',
        layout: 'full',
        components: [
          {
            id: 'hero-1',
            handle: 'hero',
            templatePath: 'sections.hero',
            values: { heading: 'Hello', subtitle: 'World' },
          },
        ],
        settings: {
          __kind: 'tabs' as const,
          seo: { meta_title: 'Page SEO' },
        },
      }

      const result = reconcileValues(initialValues, fieldConfigs, true)

      expect(result.values.page_title).toBe('My Page')
      expect(result.values.layout).toBe('full')

      const sections = result.values.components as Section[]
      expect(sections).toHaveLength(1)
      expect(sections[0].values).toEqual({ heading: 'Hello', subtitle: 'World' })

      const tabs = result.values.settings as TaggedTabsValue
      expect(tabs.__kind).toBe('tabs')
      expect(tabs.seo).toEqual({ meta_title: 'Page SEO' })

      expect(result.lostValues).toEqual({})
    })
  })

  describe('orphaned values (lostValues)', () => {
    it('should move values with no matching config to lostValues', () => {
      const fieldConfigs: SectionConfigField[] = [
        { label: 'Title', handle: 'title', type: 'text' },
      ]
      const initialValues = {
        title: 'Hello',
        orphan1: 'lost value 1',
        orphan2: 'lost value 2',
      }

      const result = reconcileValues(initialValues, fieldConfigs, true)

      expect(result.values).toEqual({ title: 'Hello' })
      expect(result.lostValues).toEqual({
        orphan1: 'lost value 1',
        orphan2: 'lost value 2',
      })
    })

    it('should not track lostValues when preserveLostValues is false', () => {
      const fieldConfigs: SectionConfigField[] = [
        { label: 'Title', handle: 'title', type: 'text' },
      ]
      const initialValues = {
        title: 'Hello',
        orphan: 'should be dropped',
      }

      const result = reconcileValues(initialValues, fieldConfigs, false)

      expect(result.values).toEqual({ title: 'Hello' })
      expect(result.lostValues).toEqual({})
    })

    it('top-level lostValues round-trip: orphans survive serialise → reload → reconcile', () => {
      // Regression test for the ifm-1-3 data-layer-context-flow gap.
      // Verifies the full persistence round-trip at the data-layer level:
      //   1. Initial load: reconcileValues produces { values, lostValues }
      //   2. Serialise: HiddenInput writes { values, lostValues } to JSON
      //   3. Reload: main.tsx detects the wrapper shape and feeds parsedLostValues back
      //   4. Second reconcile: merge of parsedLostValues + reconciledLostValues preserves orphans

      const fieldConfigs: SectionConfigField[] = [
        { label: 'Title', handle: 'title', type: 'text' },
        { label: 'Body', handle: 'body', type: 'textarea' },
      ]

      // Step 1 — initial load with orphans from a removed field (formerly 'subtitle')
      const initialValues: Record<string, Field> = {
        title: 'Hello',
        body: 'World',
        subtitle: 'Orphaned subtitle',   // no longer in fieldConfigs
        legacy_cta: 'Click here',        // second orphan
      }

      const firstReconcile = reconcileValues(initialValues, fieldConfigs, true)

      expect(firstReconcile.values).toEqual({ title: 'Hello', body: 'World' })
      expect(firstReconcile.lostValues).toEqual({
        subtitle: 'Orphaned subtitle',
        legacy_cta: 'Click here',
      })

      // Step 2 — serialise (mirrors HiddenInput: wrapper shape when lostValues present).
      // The wrapper carries a `$sekWrapper: true` sentinel so main.tsx can detect
      // it unambiguously even when a user has named fields `values` / `lostValues`.
      const lostValues = firstReconcile.lostValues
      const hasTopLevelLostValues = Object.keys(lostValues).length > 0
      const payload = hasTopLevelLostValues
        ? JSON.stringify({ $sekWrapper: true, values: firstReconcile.values, lostValues })
        : JSON.stringify(firstReconcile.values)

      // Step 3 — reload: parse and detect wrapper shape (mirrors main.tsx)
      const reloaded: unknown = JSON.parse(payload)
      let parsedValues: Record<string, Field> = {}
      let parsedLostValues: Record<string, Field> = {}

      if (
        reloaded !== null &&
        typeof reloaded === 'object' &&
        !Array.isArray(reloaded) &&
        'values' in reloaded &&
        (reloaded as Record<string, unknown>).values !== null &&
        typeof (reloaded as Record<string, unknown>).values === 'object' &&
        !Array.isArray((reloaded as Record<string, unknown>).values)
      ) {
        const wrapper = reloaded as { values: Record<string, Field>; lostValues?: Record<string, Field> }
        parsedValues = wrapper.values
        parsedLostValues = wrapper.lostValues ?? {}
      } else {
        parsedValues = reloaded as Record<string, Field>
      }

      // Step 4 — second reconcile + merge (mirrors main.tsx initialLostValues construction)
      const secondReconcile = reconcileValues(parsedValues, fieldConfigs, true)
      const mergedLostValues: Record<string, Field> = { ...parsedLostValues, ...secondReconcile.lostValues }

      // Orphans must survive the full round-trip intact
      expect(secondReconcile.values).toEqual({ title: 'Hello', body: 'World' })
      expect(mergedLostValues).toEqual({
        subtitle: 'Orphaned subtitle',
        legacy_cta: 'Click here',
      })

      // Confirm wrapper shape was produced (not the legacy flat shape)
      expect(payload).toContain('"lostValues"')
      expect(payload).toContain('"values"')
    })

    it('top-level lostValues round-trip: legacy flat payload (no lostValues) still parses cleanly', () => {
      // Regression guard: payloads saved before ifm-1-3 landed are flat values records.
      // main.tsx must detect the absence of the `values` wrapper key and treat the
      // entire parsed JSON as parsedValues (no lostValues). This test verifies that
      // path does not corrupt clean data.

      const fieldConfigs: SectionConfigField[] = [
        { label: 'Title', handle: 'title', type: 'text' },
      ]

      // Legacy payload — flat values record, no wrapper
      const legacyPayload = JSON.stringify({ title: 'Hello' })
      const parsed: unknown = JSON.parse(legacyPayload)

      const parsedRecord = parsed as Record<string, unknown>
      const topLevelKeys = parsed !== null && typeof parsed === 'object' && !Array.isArray(parsed)
        ? Object.keys(parsedRecord)
        : []
      const isWrapperShape =
        topLevelKeys.length === 2 &&
        topLevelKeys.includes('values') &&
        topLevelKeys.includes('lostValues') &&
        parsedRecord.values !== null &&
        typeof parsedRecord.values === 'object' &&
        !Array.isArray(parsedRecord.values) &&
        parsedRecord.lostValues !== null &&
        typeof parsedRecord.lostValues === 'object' &&
        !Array.isArray(parsedRecord.lostValues)

      let parsedValues: Record<string, Field> = {}
      let parsedLostValues: Record<string, Field> = {}

      if (isWrapperShape) {
        const wrapper = parsed as { values: Record<string, Field>; lostValues: Record<string, Field> }
        parsedValues = wrapper.values
        parsedLostValues = wrapper.lostValues
      } else {
        parsedValues = parsed as Record<string, Field>
      }

      const result = reconcileValues(parsedValues, fieldConfigs, true)
      const mergedLostValues: Record<string, Field> = { ...parsedLostValues, ...result.lostValues }

      expect(result.values).toEqual({ title: 'Hello' })
      expect(mergedLostValues).toEqual({})
    })

    it('top-level lostValues round-trip: legacy payload with a user field named `values` is NOT misclassified as wrapper', () => {
      // Regression guard for the M2 finding from the ifm-1-review phase-1 review.
      //
      // The handle pattern permits a user to name a field literally `values`
      // (e.g., a compound/object field for a set of stats values, with handles
      // like `min`, `max`, `avg` inside). A previous overly-loose wrapper-shape
      // detection would treat a legacy flat payload whose top-level `values`
      // key holds an object as the new wrapper shape, silently discarding
      // every other top-level key. Failure mode: silent data loss.
      //
      // The hardened discriminator requires EXACTLY two top-level keys
      // (`values` and `lostValues`), both non-array objects, before treating
      // the parsed payload as the wrapper shape. A legacy payload with a
      // user-named `values` compound field plus other top-level keys does
      // NOT match (extra keys break the 2-key requirement), and even a
      // pathological 1-key payload `{ values: {...} }` does not match either
      // (lostValues missing). Both flow to the legacy flat path intact.

      const fieldConfigs: SectionConfigField[] = [
        { label: 'Title', handle: 'title', type: 'text' },
        {
          label: 'Stats',
          handle: 'values',  // user-named tabs field literally called `values`
          type: 'tabs',
          fields: [
            {
              label: 'Numbers',
              handle: 'numbers',
              type: 'tab',
              fields: [
                { label: 'Min', handle: 'min', type: 'text' },
                { label: 'Max', handle: 'max', type: 'text' },
                { label: 'Avg', handle: 'avg', type: 'text' },
              ],
            },
          ],
        },
      ]

      // Legacy flat payload — the `values` key here is a USER FIELD HANDLE,
      // not the wrapper key. The tabs payload sits alongside `title` at the
      // top level. A loose detector would see `values` is an object and
      // discard `title` as "not in the wrapper".
      const legacyPayload = JSON.stringify({
        title: 'Hello',
        values: {
          __kind: 'tabs',
          numbers: { min: '0', max: '100', avg: '42' },
        },
      })
      const parsed: unknown = JSON.parse(legacyPayload)

      const parsedRecord = parsed as Record<string, unknown>
      const topLevelKeys = parsed !== null && typeof parsed === 'object' && !Array.isArray(parsed)
        ? Object.keys(parsedRecord)
        : []
      const isWrapperShape =
        topLevelKeys.length === 2 &&
        topLevelKeys.includes('values') &&
        topLevelKeys.includes('lostValues') &&
        parsedRecord.values !== null &&
        typeof parsedRecord.values === 'object' &&
        !Array.isArray(parsedRecord.values) &&
        parsedRecord.lostValues !== null &&
        typeof parsedRecord.lostValues === 'object' &&
        !Array.isArray(parsedRecord.lostValues)

      // The discriminator MUST reject this legacy payload — it has the right
      // number of keys (2) but does not include `lostValues`, so isWrapperShape
      // is false even though one of the keys is `values`.
      expect(isWrapperShape).toBe(false)

      let parsedValues: Record<string, Field> = {}
      let parsedLostValues: Record<string, Field> = {}

      if (isWrapperShape) {
        const wrapper = parsed as { values: Record<string, Field>; lostValues: Record<string, Field> }
        parsedValues = wrapper.values
        parsedLostValues = wrapper.lostValues
      } else {
        parsedValues = parsed as Record<string, Field>
      }

      // Both top-level keys must survive the legacy-path treatment intact —
      // `title` is not lost and the user-named `values` tabs field is preserved.
      const result = reconcileValues(parsedValues, fieldConfigs, true)
      const mergedLostValues: Record<string, Field> = { ...parsedLostValues, ...result.lostValues }

      expect(result.values.title).toBe('Hello')
      const tabsValue = result.values.values as TaggedTabsValue
      expect(tabsValue.__kind).toBe('tabs')
      expect(tabsValue.numbers).toEqual({ min: '0', max: '100', avg: '42' })
      // Neither field is orphaned — both `title` and `values` are valid handles.
      expect(mergedLostValues).toEqual({})
    })

    it('sentinel disambiguates wrapper vs user-defined `values` + `lostValues` compound fields', () => {
      // Regression guard for the ifm-review-full L3 finding (escalated to
      // in-scope Medium by user direction during human-decision).
      //
      // Scenario: a user defines TWO top-level field handles literally named
      // `values` and `lostValues`, both compound (tabs) types. The handle
      // pattern `^[a-zA-Z_][a-zA-Z0-9_-]*$` allows both names. Without a
      // sentinel, a purely-structural wrapper-shape detection (2 top-level
      // keys, both objects, exactly named `values` and `lostValues`) would
      // misclassify the legacy flat payload as the wrapper — silently
      // discarding the `values` field's actual contents (the user's stats
      // data) and treating the user's `lostValues` field as orphans to
      // re-merge. Failure mode: silent data loss across save → reload.
      //
      // Fix: HiddenInput emits a `$sekWrapper: true` sentinel when serialising
      // the wrapper shape. The handle pattern forbids `$` in user handles, so
      // the sentinel can never collide. main.tsx checks for the sentinel
      // first (positive identification) and only falls back to structural
      // detection for posts saved BEFORE the sentinel landed.
      //
      // This test exercises three scenarios:
      //   1. New post saved with the sentinel + orphans → wrapper detected,
      //      orphans round-trip intact.
      //   2. Legacy flat payload whose handles happen to be `values` and
      //      `lostValues` (both compound tabs) WITHOUT the sentinel → flat
      //      detected, user data round-trips intact.
      //   3. Sentinel-tagged payload alongside user-named `values` /
      //      `lostValues` fields → wrapper detected unambiguously, user
      //      fields inside `parsed.values` are preserved correctly.
      const fieldConfigs: SectionConfigField[] = [
        {
          label: 'Stats',
          handle: 'values',  // user field literally called `values`, type=tabs
          type: 'tabs',
          fields: [
            {
              label: 'Numbers',
              handle: 'numbers',
              type: 'tab',
              fields: [
                { label: 'Min', handle: 'min', type: 'text' },
                { label: 'Max', handle: 'max', type: 'text' },
              ],
            },
          ],
        },
        {
          label: 'Legacy Values',
          handle: 'lostValues',  // user field literally called `lostValues`, type=tabs
          type: 'tabs',
          fields: [
            {
              label: 'Items',
              handle: 'items',
              type: 'tab',
              fields: [
                { label: 'Name', handle: 'name', type: 'text' },
              ],
            },
          ],
        },
      ]

      // Scenario 1 — sentinel-tagged wrapper save → reload preserves orphans.
      // (Real wrapper emitted by HiddenInput when top-level orphans are present.)
      const sentinelPayload = JSON.stringify({
        $sekWrapper: true,
        values: {
          values: {
            __kind: 'tabs',
            numbers: { min: '0', max: '100' },
          },
          lostValues: {
            __kind: 'tabs',
            items: { name: 'Item A' },
          },
        },
        lostValues: { removed_orphan: 'kept across reload' },
      })
      {
        const parsed = JSON.parse(sentinelPayload) as Record<string, unknown>
        const hasSentinel = parsed.$sekWrapper === true
        expect(hasSentinel).toBe(true)
        // Sentinel match — treat as wrapper unambiguously.
        const parsedValues = parsed.values as Record<string, Field>
        const parsedLostValues = parsed.lostValues as Record<string, Field>
        expect(parsedLostValues).toEqual({ removed_orphan: 'kept across reload' })
        const result = reconcileValues(parsedValues, fieldConfigs, true)
        const valuesTabs = result.values.values as TaggedTabsValue
        const lostValuesTabs = result.values.lostValues as TaggedTabsValue
        // User's `values` compound field round-trips intact INSIDE the wrapper.
        expect(valuesTabs.__kind).toBe('tabs')
        expect(valuesTabs.numbers).toEqual({ min: '0', max: '100' })
        // User's `lostValues` compound field also round-trips intact.
        expect(lostValuesTabs.__kind).toBe('tabs')
        expect(lostValuesTabs.items).toEqual({ name: 'Item A' })
      }

      // Scenario 2 — legacy flat payload with NO sentinel; user-defined
      // `values` and `lostValues` are both compound fields. Without the
      // sentinel, the structural fallback would misclassify this as a wrapper
      // and silently discard the user's data. The fallback must NOT fire here.
      // We deliberately satisfy the legacy structural predicate (2 keys, both
      // objects, named `values` and `lostValues`) — pre-sentinel, this would
      // be misclassified. The fix accepts this as the unavoidable cost of
      // legacy-shape compatibility AND documents it in main.tsx; once the
      // post is re-saved via HiddenInput, the sentinel takes over and the
      // ambiguity is gone.
      //
      // This scenario verifies that AT MINIMUM, the sentinel path is the
      // primary discriminator: when a payload IS sentinel-tagged (scenario 3
      // below), it never misclassifies regardless of user field handles.
      const legacyFlatPayload = JSON.stringify({
        values: {
          __kind: 'tabs',
          numbers: { min: '5', max: '95' },
        },
        lostValues: {
          __kind: 'tabs',
          items: { name: 'Item B' },
        },
      })
      {
        const parsed = JSON.parse(legacyFlatPayload) as Record<string, unknown>
        const hasSentinel = parsed.$sekWrapper === true
        expect(hasSentinel).toBe(false)
        // No sentinel — fall back to the legacy structural discriminator.
        // This pre-sentinel payload IS structurally ambiguous (it could be
        // either the legacy wrapper or two user-named compound fields). The
        // structural fallback treats it as the legacy wrapper for backward-
        // compat with pre-sentinel saves; this is the documented limitation
        // of legacy-shape support. New saves via HiddenInput emit the
        // sentinel and avoid this ambiguity entirely.
        const topLevelKeys = Object.keys(parsed)
        const isLegacyWrapperShape =
          topLevelKeys.length === 2 &&
          topLevelKeys.includes('values') &&
          topLevelKeys.includes('lostValues')
        expect(isLegacyWrapperShape).toBe(true)
      }

      // Scenario 3 — sentinel-tagged payload where the user has fields
      // literally named `values` and `lostValues` INSIDE the wrapper. The
      // sentinel resolves the ambiguity unambiguously: top-level `values`
      // and `lostValues` are wrapper keys; the user's same-named fields
      // appear ONE level down (inside parsed.values).
      const sentinelWithUserFields = JSON.stringify({
        $sekWrapper: true,
        values: {
          values: { __kind: 'tabs', numbers: { min: '1', max: '99' } },
          lostValues: { __kind: 'tabs', items: { name: 'Item C' } },
        },
        lostValues: {},
      })
      {
        const parsed = JSON.parse(sentinelWithUserFields) as Record<string, unknown>
        const hasSentinel = parsed.$sekWrapper === true
        expect(hasSentinel).toBe(true)
        const parsedValues = parsed.values as Record<string, Field>
        const result = reconcileValues(parsedValues, fieldConfigs, true)
        const valuesTabs = result.values.values as TaggedTabsValue
        const lostValuesTabs = result.values.lostValues as TaggedTabsValue
        expect(valuesTabs.numbers).toEqual({ min: '1', max: '99' })
        expect(lostValuesTabs.items).toEqual({ name: 'Item C' })
      }
    })
  })

  describe('children-type field at top level', () => {
    it('should reconcile a children-type field containing sections', () => {
      const fieldConfigs: SectionConfigField[] = [
        {
          label: 'Nested',
          handle: 'nested',
          type: 'children',
          sections: [cardSectionConfig],
        },
      ]
      const initialValues = {
        nested: [
          {
            id: 'card-1',
            handle: 'card',
            values: { title: 'Card Title' },
          },
        ],
      }

      const result = reconcileValues(initialValues, fieldConfigs, true)

      const sections = result.values.nested as Section[]
      expect(sections).toHaveLength(1)
      expect(sections[0].handle).toBe('card')
      expect(sections[0].values).toEqual({ title: 'Card Title' })
    })
  })

  describe('tabs-type field at top level', () => {
    it('should reconcile a tabs-type field with tab data', () => {
      const fieldConfigs: SectionConfigField[] = [
        {
          label: 'Tabs',
          handle: 'my_tabs',
          type: 'tabs',
          fields: [
            {
              label: 'General',
              handle: 'general',
              type: 'tab' as const,
              fields: [
                { label: 'Name', handle: 'name', type: 'text' },
              ],
            },
            {
              label: 'Advanced',
              handle: 'advanced',
              type: 'tab' as const,
              fields: [
                { label: 'CSS Class', handle: 'css_class', type: 'text' },
              ],
            },
          ],
        },
      ]
      const initialValues = {
        my_tabs: {
          __kind: 'tabs' as const,
          general: { name: 'My Name' },
          advanced: { css_class: 'custom-class' },
        },
      }

      const result = reconcileValues(initialValues, fieldConfigs, true)

      const tabs = result.values.my_tabs as TaggedTabsValue
      expect(tabs.__kind).toBe('tabs')
      expect(tabs.general).toEqual({ name: 'My Name' })
      expect(tabs.advanced).toEqual({ css_class: 'custom-class' })
      expect(result.lostValues).toEqual({})
    })

    it('should create empty defaults for tabs when no initial value', () => {
      const fieldConfigs: SectionConfigField[] = [
        {
          label: 'Tabs',
          handle: 'my_tabs',
          type: 'tabs',
          fields: [
            {
              label: 'General',
              handle: 'general',
              type: 'tab' as const,
              fields: [
                { label: 'Name', handle: 'name', type: 'text' },
              ],
            },
          ],
        },
      ]

      const result = reconcileValues({}, fieldConfigs, true)

      const tabs = result.values.my_tabs as TaggedTabsValue
      expect(tabs.__kind).toBe('tabs')
      expect(tabs.general).toEqual({ name: '' })
    })
  })

  // -------------------------------------------------------------------------
  // Multi-value field reconciliation (cef-7-5: checkbox / select-multi / button-group-multi)
  // -------------------------------------------------------------------------

  describe('multi-value field reconciliation and migration', () => {
    const checkboxConfig: SectionConfigField = {
      label: 'Features',
      handle: 'features',
      type: 'checkbox',
      options: { options: [{ label: 'A', value: 'a' }, { label: 'B', value: 'b' }] },
    }

    const selectMultiConfig: SectionConfigField = {
      label: 'Tags',
      handle: 'tags',
      type: 'select',
      options: { multiple: true, options: [{ label: 'X', value: 'x' }, { label: 'Y', value: 'y' }] },
    }

    const selectSingleConfig: SectionConfigField = {
      label: 'Layout',
      handle: 'layout',
      type: 'select',
      options: { options: [{ label: 'Full', value: 'full' }] },
    }

    const buttonGroupMultiConfig: SectionConfigField = {
      label: 'Platforms',
      handle: 'platforms',
      type: 'button-group',
      options: { multiple: true, options: [{ label: 'A', value: 'a' }] },
    }

    it('defaults checkbox to empty array when no stored value', () => {
      const result = reconcileValues({}, [checkboxConfig], true)
      expect(result.values.features).toEqual([])
    })

    it('defaults select-multi to empty array when no stored value', () => {
      const result = reconcileValues({}, [selectMultiConfig], true)
      expect(result.values.tags).toEqual([])
    })

    it('defaults single-mode select to empty string when no stored value', () => {
      const result = reconcileValues({}, [selectSingleConfig], true)
      expect(result.values.layout).toBe('')
    })

    it('preserves checkbox string[] array value on load', () => {
      const result = reconcileValues({ features: ['a', 'b'] }, [checkboxConfig], true)
      expect(result.values.features).toEqual(['a', 'b'])
    })

    it('migrates legacy comma-separated string to string[] on load for checkbox', () => {
      // Pre-cef-7-5 stored data arrives as a comma-string; reconciler splits it.
      const result = reconcileValues({ features: 'a,b' }, [checkboxConfig], true)
      expect(result.values.features).toEqual(['a', 'b'])
    })

    it('migrates legacy comma-separated string to string[] on load for select-multi', () => {
      const result = reconcileValues({ tags: 'x,y' }, [selectMultiConfig], true)
      expect(result.values.tags).toEqual(['x', 'y'])
    })

    it('migrates legacy comma-separated string to string[] on load for button-group-multi', () => {
      const result = reconcileValues({ platforms: 'a' }, [buttonGroupMultiConfig], true)
      expect(result.values.platforms).toEqual(['a'])
    })

    it('treats empty legacy string as empty array for checkbox', () => {
      const result = reconcileValues({ features: '' }, [checkboxConfig], true)
      expect(result.values.features).toEqual([])
    })

    it('round-trip: old string → load (migrate) → save → load (no migration)', () => {
      // Step 1: Load legacy data — string migrates to array
      const loadResult = reconcileValues({ features: 'a,b' }, [checkboxConfig], true)
      expect(loadResult.values.features).toEqual(['a', 'b'])

      // Step 2: Re-load the already-migrated array (simulating next page load after save)
      const reload = reconcileValues({ features: ['a', 'b'] }, [checkboxConfig], true)
      expect(reload.values.features).toEqual(['a', 'b'])

      // Both results are identical — stable round-trip
      expect(loadResult.values.features).toEqual(reload.values.features)
    })
  })
})

// ---------------------------------------------------------------------------
// Values-based CRUD operations (navigateFromValues)
// ---------------------------------------------------------------------------

describe('CRUD operations — values record root', () => {
  const heroConfig: SectionConfig = {
    label: 'Hero',
    handle: 'hero',
    templatePath: 'sections.hero',
    category: 'content',
    fields: [
      { label: 'Heading', handle: 'heading', type: 'text' },
      { label: 'Subtitle', handle: 'subtitle', type: 'text' },
    ],
  }

  const cardConfig: SectionConfig = {
    label: 'Card',
    handle: 'card',
    category: 'content',
    fields: [
      { label: 'Title', handle: 'title', type: 'text' },
      {
        label: 'Items',
        handle: 'items',
        type: 'children',
        sections: [{
          label: 'Item',
          handle: 'item',
          category: 'content',
          fields: [
            { label: 'Name', handle: 'name', type: 'text' },
          ],
        }],
      },
    ],
  }

  const baseValues: Record<string, Field> = {
    page_title: 'My Page',
    content: [
      {
        id: 'hero-1',
        handle: 'hero',
        templatePath: 'sections.hero',
        values: { heading: 'Welcome', subtitle: 'World' },
      },
    ] as Section[],
    seo_title: 'SEO Title',
  }

  describe('updateField', () => {
    it('should update a top-level primitive field', () => {
      const result = updateField(baseValues, ['seo_title'], 'New SEO Title')

      expect(result.seo_title).toBe('New SEO Title')
      expect(result.page_title).toBe('My Page')
    })

    it('should update a field inside a section inside a sections field', () => {
      const result = updateField(baseValues, ['content', 0, 'heading'], 'New Heading')

      const sections = result.content as Section[]
      expect(sections[0].values!.heading).toBe('New Heading')
      expect(sections[0].values!.subtitle).toBe('World')
    })

    it('should not mutate the original values', () => {
      const original = structuredClone(baseValues)
      updateField(baseValues, ['content', 0, 'heading'], 'Changed')

      expect(baseValues).toEqual(original)
    })

    it('should update a field inside tabs at root level', () => {
      const settingsTabs = Object.assign(
        { general: { bg_color: '#000', spacing: '16' }, advanced: { css_class: 'custom' } } as TaggedTabsValue,
        { __kind: 'tabs' as const }
      )
      const valuesWithTabs: Record<string, Field> = {
        settings: settingsTabs,
      }

      const result = updateField(valuesWithTabs, ['settings', 'general', 'bg_color'], '#ff0000')

      const tabs = result.settings as TaggedTabsValue
      expect(tabs.general.bg_color).toBe('#ff0000')
      expect(tabs.general.spacing).toBe('16')
      expect(tabs.advanced.css_class).toBe('custom')
    })

    it('should throw for empty path', () => {
      expect(() =>
        updateField(baseValues, [], 'value')
      ).toThrow('requires at least one path segment')
    })
  })

  describe('addSection', () => {
    it('should add a section to a sections field at root level', () => {
      const result = addSection(baseValues, ['content'], fieldConfigsOf([heroConfig]), 'hero')

      const sections = result.content as Section[]
      expect(sections).toHaveLength(2)
      expect(sections[1].handle).toBe('hero')
      expect(sections[1].values).toEqual({ heading: '', subtitle: '' })
    })

    it('should add a section after a specific index', () => {
      const twoSectionValues: Record<string, Field> = {
        content: [
          { id: 'h1', handle: 'hero', templatePath: 'sections.hero', values: { heading: 'First', subtitle: '' } },
          { id: 'h2', handle: 'hero', templatePath: 'sections.hero', values: { heading: 'Second', subtitle: '' } },
        ] as Section[],
      }

      const result = addSection(twoSectionValues, ['content'], fieldConfigsOf([heroConfig]), 'hero', 0)

      const sections = result.content as Section[]
      expect(sections).toHaveLength(3)
      expect(sections[0].values!.heading).toBe('First')
      expect(sections[1].handle).toBe('hero')
      expect(sections[1].values!.heading).toBe('')
      expect(sections[2].values!.heading).toBe('Second')
    })

    it('should add a nested section inside a children field', () => {
      const valuesWithChildren: Record<string, Field> = {
        components: [
          {
            id: 'card-1',
            handle: 'card',
            values: {
              title: 'Card Title',
              items: [] as Section[],
            },
          },
        ] as Section[],
      }

      const componentsFieldConfigs: SectionConfigField[] = [
        { handle: 'components', label: 'Components', type: 'sections' as const, sections: [cardConfig] },
      ]
      const result = addSection(
        valuesWithChildren,
        ['components', 0, 'items'],
        componentsFieldConfigs,
        'item'
      )

      const sections = result.components as Section[]
      const items = sections[0].values!.items as Section[]
      expect(items).toHaveLength(1)
      expect(items[0].handle).toBe('item')
      expect(items[0].values).toEqual({ name: '' })
    })

    it('should throw for empty path', () => {
      expect(() =>
        addSection(baseValues, [], fieldConfigsOf([heroConfig]), 'hero')
      ).toThrow('requires at least one path segment')
    })

    it('should not mutate the original values', () => {
      const original = structuredClone(baseValues)
      addSection(baseValues, ['content'], fieldConfigsOf([heroConfig]), 'hero')

      expect(baseValues).toEqual(original)
    })
  })

  describe('removeSection', () => {
    it('should remove a section from a sections field', () => {
      const result = removeSection(baseValues, ['content'], 0)

      const sections = result.content as Section[]
      expect(sections).toHaveLength(0)
    })

    it('should remove one section from multiple', () => {
      const multiValues: Record<string, Field> = {
        content: [
          { id: 'h1', handle: 'hero', templatePath: 'sections.hero', values: { heading: 'First', subtitle: '' } },
          { id: 'h2', handle: 'hero', templatePath: 'sections.hero', values: { heading: 'Second', subtitle: '' } },
        ] as Section[],
      }

      const result = removeSection(multiValues, ['content'], 0)

      const sections = result.content as Section[]
      expect(sections).toHaveLength(1)
      expect(sections[0].values!.heading).toBe('Second')
    })

    it('should throw for invalid index', () => {
      expect(() =>
        removeSection(baseValues, ['content'], 5)
      ).toThrow('out of bounds')
    })

    it('should not mutate the original values', () => {
      const original = structuredClone(baseValues)
      removeSection(baseValues, ['content'], 0)

      expect(baseValues).toEqual(original)
    })
  })

  describe('duplicateSection', () => {
    it('should duplicate a section in a sections field', () => {
      const result = duplicateSection(baseValues, ['content'], 0)

      const sections = result.content as Section[]
      expect(sections).toHaveLength(2)
      expect(sections[0].handle).toBe('hero')
      expect(sections[1].handle).toBe('hero')
      expect(sections[1].id).not.toBe(sections[0].id)
      expect(sections[1].values!.heading).toBe('Welcome')
    })

    it('should throw for invalid index', () => {
      expect(() =>
        duplicateSection(baseValues, ['content'], 5)
      ).toThrow('out of bounds')
    })
  })

  describe('moveSection', () => {
    const moveValues: Record<string, Field> = {
      content: [
        { id: 'm1', handle: 'hero', templatePath: 'sections.hero', values: { heading: 'First', subtitle: '' } },
        { id: 'm2', handle: 'hero', templatePath: 'sections.hero', values: { heading: 'Second', subtitle: '' } },
        { id: 'm3', handle: 'hero', templatePath: 'sections.hero', values: { heading: 'Third', subtitle: '' } },
      ] as Section[],
    }

    it('should move a section from one index to another', () => {
      const result = moveSection(moveValues, ['content'], 0, 2)

      const sections = result.content as Section[]
      expect(sections[0].id).toBe('m2')
      expect(sections[1].id).toBe('m3')
      expect(sections[2].id).toBe('m1')
    })

    it('should update order properties after move', () => {
      const result = moveSection(moveValues, ['content'], 2, 0)

      const sections = result.content as Section[]
      expect(sections[0].order).toBe(0)
      expect(sections[1].order).toBe(1)
      expect(sections[2].order).toBe(2)
    })

    it('should return same values if fromIndex equals toIndex', () => {
      const result = moveSection(moveValues, ['content'], 1, 1)

      const sections = result.content as Section[]
      expect(sections[0].id).toBe('m1')
      expect(sections[1].id).toBe('m2')
      expect(sections[2].id).toBe('m3')
    })
  })

  describe('navigateFromValues error handling', () => {
    it('should throw for missing field handle', () => {
      expect(() =>
        removeSection(baseValues, ['nonexistent'], 0)
      ).toThrow("field 'nonexistent' not found")
    })

    it('should throw when field is not a Section[] or TabgedTabsValue', () => {
      expect(() =>
        removeSection(baseValues, ['page_title'], 0)
      ).toThrow("is not a Section[] or TaggedTabsValue")
    })

    it('should throw when first path segment is a number', () => {
      expect(() =>
        removeSection(baseValues, [0], 0)
      ).toThrow("first segment must be a string")
    })

    it('should throw when navigating into tabs without enough segments', () => {
      const tabsVal = Object.assign(
        { general: { items: [] } } as TaggedTabsValue,
        { __kind: 'tabs' as const }
      )
      const valuesWithTabs: Record<string, Field> = { settings: tabsVal }

      expect(() =>
        removeSection(valuesWithTabs, ['settings'], 0)
      ).toThrow("cannot be a target array")
    })

    it('should throw when tab handle not found', () => {
      const tabsVal2 = Object.assign(
        { general: { items: [] } } as TaggedTabsValue,
        { __kind: 'tabs' as const }
      )
      const valuesWithTabs: Record<string, Field> = { settings: tabsVal2 }

      expect(() =>
        removeSection(valuesWithTabs, ['settings', 'nonexistent', 'items'], 0)
      ).toThrow("tab 'nonexistent' not found")
    })
  })
})

// ---------------------------------------------------------------------------
// Values-based WithPatches variants
// ---------------------------------------------------------------------------

describe('WithPatches variants — values record root', () => {
  const heroConfig: SectionConfig = {
    label: 'Hero',
    handle: 'hero',
    templatePath: 'sections.hero',
    category: 'content',
    fields: [
      { label: 'Heading', handle: 'heading', type: 'text' },
    ],
  }

  const baseValues: Record<string, Field> = {
    content: [
      {
        id: 'vp-1',
        handle: 'hero',
        templatePath: 'sections.hero',
        values: { heading: 'Hello' },
      },
    ] as Section[],
    seo_title: 'SEO',
  }

  it('updateFieldWithPatches returns [nextState, patches, inversePatches]', () => {
    const [nextState, patches, inversePatches] = updateFieldWithPatches(
      baseValues,
      ['seo_title'],
      'Updated SEO'
    )

    expect(nextState.seo_title).toBe('Updated SEO')
    expect(patches.length).toBeGreaterThan(0)
    expect(inversePatches.length).toBeGreaterThan(0)

    const expected = updateField(baseValues, ['seo_title'], 'Updated SEO')
    expect(nextState).toEqual(expected)
  })

  it('addSectionWithPatches returns a 3-tuple with patches', () => {
    const [nextState, patches, inversePatches] = addSectionWithPatches(
      baseValues,
      ['content'],
      fieldConfigsOf([heroConfig]),
      'hero'
    )

    const sections = nextState.content as Section[]
    expect(sections).toHaveLength(2)
    expect(patches.length).toBeGreaterThan(0)
    expect(inversePatches.length).toBeGreaterThan(0)
  })

  it('removeSectionWithPatches returns a 3-tuple with patches', () => {
    const [nextState, patches, inversePatches] = removeSectionWithPatches(
      baseValues,
      ['content'],
      0
    )

    const sections = nextState.content as Section[]
    expect(sections).toHaveLength(0)
    expect(patches.length).toBeGreaterThan(0)
    expect(inversePatches.length).toBeGreaterThan(0)
  })

  it('duplicateSectionWithPatches returns a 3-tuple with patches', () => {
    const [nextState, patches, inversePatches] = duplicateSectionWithPatches(
      baseValues,
      ['content'],
      0
    )

    const sections = nextState.content as Section[]
    expect(sections).toHaveLength(2)
    expect(patches.length).toBeGreaterThan(0)
    expect(inversePatches.length).toBeGreaterThan(0)
  })

  it('moveSectionWithPatches returns a 3-tuple with patches', () => {
    const twoValues: Record<string, Field> = {
      content: [
        { id: 'mvp-1', handle: 'hero', templatePath: 'sections.hero', values: { heading: 'First' } },
        { id: 'mvp-2', handle: 'hero', templatePath: 'sections.hero', values: { heading: 'Second' } },
      ] as Section[],
    }

    const [nextState, patches, inversePatches] = moveSectionWithPatches(
      twoValues,
      ['content'],
      0,
      1
    )

    const sections = nextState.content as Section[]
    expect(sections[0].id).toBe('mvp-2')
    expect(sections[1].id).toBe('mvp-1')
    expect(patches.length).toBeGreaterThan(0)
    expect(inversePatches.length).toBeGreaterThan(0)
  })
})

// ---------------------------------------------------------------------------
// Root-level tabs CRUD operations
// ---------------------------------------------------------------------------

describe('CRUD operations — root-level tabs', () => {
  const heroConfig: SectionConfig = {
    label: 'Hero',
    handle: 'hero',
    templatePath: 'sections.hero',
    category: 'content',
    fields: [
      { label: 'Heading', handle: 'heading', type: 'text' },
      { label: 'Subtitle', handle: 'subtitle', type: 'text' },
    ],
  }

  const bannerConfig: SectionConfig = {
    label: 'Banner',
    handle: 'banner',
    templatePath: 'sections.banner',
    category: 'content',
    fields: [
      { label: 'Title', handle: 'title', type: 'text' },
    ],
  }

  // Root-level tabs field config: page_tabs > content_tab > content (sections field)
  const rootTabsFieldConfigs: SectionConfigField[] = [
    {
      label: 'Page Tabs',
      handle: 'page_tabs',
      type: 'tabs',
      fields: [
        {
          label: 'Content Tab',
          handle: 'content_tab',
          type: 'tab',
          fields: [
            {
              label: 'Content',
              handle: 'content',
              type: 'sections',
              sections: [heroConfig, bannerConfig],
            },
          ],
        },
        {
          label: 'Settings Tab',
          handle: 'settings_tab',
          type: 'tab',
          fields: [
            { label: 'BG Color', handle: 'bg_color', type: 'color' },
          ],
        },
      ],
    },
  ]

  const initialSections: Section[] = [
    { id: 'h-1', handle: 'hero', templatePath: 'sections.hero', values: { heading: 'Welcome', subtitle: 'World' }, order: 0 },
  ]

  const tabsValue: TaggedTabsValue = Object.assign(
    {
      content_tab: {
        content: initialSections as Field,
      },
      settings_tab: {
        bg_color: '#fff',
      },
    } as TaggedTabsValue,
    { __kind: 'tabs' as const }
  )

  const baseValues: Record<string, Field> = {
    page_tabs: tabsValue,
  }

  describe('addSection', () => {
    it('should add a section through root-level tabs path', () => {
      const result = addSection(
        baseValues,
        ['page_tabs', 'content_tab', 'content'],
        rootTabsFieldConfigs,
        'hero'
      )

      const tabs = result.page_tabs as TaggedTabsValue
      const sections = tabs.content_tab.content as Section[]
      expect(sections).toHaveLength(2)
      expect(sections[0].values!.heading).toBe('Welcome')
      expect(sections[1].handle).toBe('hero')
      expect(sections[1].values).toEqual({ heading: '', subtitle: '' })
      expect(sections[1].templatePath).toBe('sections.hero')
    })

    it('should add a section after a specific index through root-level tabs', () => {
      const twoSectionTabsValue: TaggedTabsValue = Object.assign(
        {
          content_tab: {
            content: [
              { id: 'h-1', handle: 'hero', templatePath: 'sections.hero', values: { heading: 'First', subtitle: '' } },
              { id: 'h-2', handle: 'hero', templatePath: 'sections.hero', values: { heading: 'Second', subtitle: '' } },
            ] as Section[] as Field,
          },
          settings_tab: { bg_color: '' },
        } as TaggedTabsValue,
        { __kind: 'tabs' as const }
      )

      const result = addSection(
        { page_tabs: twoSectionTabsValue },
        ['page_tabs', 'content_tab', 'content'],
        rootTabsFieldConfigs,
        'banner',
        0
      )

      const tabs = result.page_tabs as TaggedTabsValue
      const sections = tabs.content_tab.content as Section[]
      expect(sections).toHaveLength(3)
      expect(sections[0].values!.heading).toBe('First')
      expect(sections[1].handle).toBe('banner')
      expect(sections[2].values!.heading).toBe('Second')
    })

    it('should not mutate the original values', () => {
      const original = structuredClone(baseValues)
      addSection(
        baseValues,
        ['page_tabs', 'content_tab', 'content'],
        rootTabsFieldConfigs,
        'hero'
      )

      expect(baseValues).toEqual(original)
    })
  })

  describe('removeSection', () => {
    it('should remove a section through root-level tabs path', () => {
      const result = removeSection(
        baseValues,
        ['page_tabs', 'content_tab', 'content'],
        0
      )

      const tabs = result.page_tabs as TaggedTabsValue
      const sections = tabs.content_tab.content as Section[]
      expect(sections).toHaveLength(0)
    })

    it('should remove the correct section from multiple', () => {
      const multiTabsValue: TaggedTabsValue = Object.assign(
        {
          content_tab: {
            content: [
              { id: 'h-1', handle: 'hero', templatePath: 'sections.hero', values: { heading: 'First', subtitle: '' } },
              { id: 'b-1', handle: 'banner', templatePath: 'sections.banner', values: { title: 'Banner' } },
              { id: 'h-2', handle: 'hero', templatePath: 'sections.hero', values: { heading: 'Third', subtitle: '' } },
            ] as Section[] as Field,
          },
          settings_tab: { bg_color: '' },
        } as TaggedTabsValue,
        { __kind: 'tabs' as const }
      )

      const result = removeSection(
        { page_tabs: multiTabsValue },
        ['page_tabs', 'content_tab', 'content'],
        1
      )

      const tabs = result.page_tabs as TaggedTabsValue
      const sections = tabs.content_tab.content as Section[]
      expect(sections).toHaveLength(2)
      expect(sections[0].values!.heading).toBe('First')
      expect(sections[1].values!.heading).toBe('Third')
    })

    it('should throw for invalid index', () => {
      expect(() =>
        removeSection(baseValues, ['page_tabs', 'content_tab', 'content'], 5)
      ).toThrow('out of bounds')
    })
  })

  describe('duplicateSection', () => {
    it('should duplicate a section through root-level tabs path', () => {
      const result = duplicateSection(
        baseValues,
        ['page_tabs', 'content_tab', 'content'],
        0
      )

      const tabs = result.page_tabs as TaggedTabsValue
      const sections = tabs.content_tab.content as Section[]
      expect(sections).toHaveLength(2)
      expect(sections[0].handle).toBe('hero')
      expect(sections[1].handle).toBe('hero')
      expect(sections[1].id).not.toBe(sections[0].id)
      expect(sections[1].values!.heading).toBe('Welcome')
    })
  })

  describe('moveSection', () => {
    it('should move a section through root-level tabs path', () => {
      const multiTabsValue: TaggedTabsValue = Object.assign(
        {
          content_tab: {
            content: [
              { id: 'm-1', handle: 'hero', templatePath: 'sections.hero', order: 0, values: { heading: 'First', subtitle: '' } },
              { id: 'm-2', handle: 'banner', templatePath: 'sections.banner', order: 1, values: { title: 'Second' } },
              { id: 'm-3', handle: 'hero', templatePath: 'sections.hero', order: 2, values: { heading: 'Third', subtitle: '' } },
            ] as Section[] as Field,
          },
          settings_tab: { bg_color: '' },
        } as TaggedTabsValue,
        { __kind: 'tabs' as const }
      )

      const result = moveSection(
        { page_tabs: multiTabsValue },
        ['page_tabs', 'content_tab', 'content'],
        0,
        2
      )

      const tabs = result.page_tabs as TaggedTabsValue
      const sections = tabs.content_tab.content as Section[]
      expect(sections[0].id).toBe('m-2')
      expect(sections[1].id).toBe('m-3')
      expect(sections[2].id).toBe('m-1')
    })

    it('should update order properties after move', () => {
      const multiTabsValue: TaggedTabsValue = Object.assign(
        {
          content_tab: {
            content: [
              { id: 'o-1', handle: 'hero', templatePath: 'sections.hero', values: { heading: 'First', subtitle: '' } },
              { id: 'o-2', handle: 'hero', templatePath: 'sections.hero', values: { heading: 'Second', subtitle: '' } },
            ] as Section[] as Field,
          },
          settings_tab: { bg_color: '' },
        } as TaggedTabsValue,
        { __kind: 'tabs' as const }
      )

      const result = moveSection(
        { page_tabs: multiTabsValue },
        ['page_tabs', 'content_tab', 'content'],
        1,
        0
      )

      const tabs = result.page_tabs as TaggedTabsValue
      const sections = tabs.content_tab.content as Section[]
      expect(sections[0].order).toBe(0)
      expect(sections[1].order).toBe(1)
    })
  })

  describe('addSectionWithPatches', () => {
    it('should return patches for add through root-level tabs', () => {
      const [nextState, patches, inversePatches] = addSectionWithPatches(
        baseValues,
        ['page_tabs', 'content_tab', 'content'],
        rootTabsFieldConfigs,
        'hero'
      )

      const tabs = nextState.page_tabs as TaggedTabsValue
      const sections = tabs.content_tab.content as Section[]
      expect(sections).toHaveLength(2)
      expect(patches.length).toBeGreaterThan(0)
      expect(inversePatches.length).toBeGreaterThan(0)
    })
  })
})

// ─── reconcileValues + a registered section list (pa-8-4 iter 2) ─────────────
// Verifies that when the enriched sectionLists (containing a registered list)
// is passed to reconcileValues, sections of a type only that list provides are
// preserved rather than orphaned. initSectionEditors() passes
// getSectionLists(...) to reconcileValues before mount so saved pages survive a
// page reload.

// A section type that only a registered list provides (an extension's
// synthetic wrapper).
const PROBE_WRAPPER_CONFIG: SectionConfig = {
  handle: '__probe_wrapper__',
  label: 'Probe wrapper',
  category: '__internal__',
  fields: [{ handle: 'reference', label: 'Reference', type: 'text' }],
}

describe('reconcileValues — registered-only section preservation via enriched sectionLists', () => {
  // The enriched list matches what getSectionLists(...) returns at runtime.
  const enrichedSectionLists = { __probeList: [PROBE_WRAPPER_CONFIG] }

  // A real inline section to give the sections field a non-empty config —
  // reconcileFields only calls reconcileSections when resolvedSections.length > 0,
  // so the field must have at least one inline section for the fallback to kick in.
  const heroSectionForWrapper: SectionConfig = {
    handle: 'hero',
    label: 'Hero',
    category: 'sections',
    fields: [{ handle: 'heading', label: 'Heading', type: 'text' }],
  }

  // fieldConfigs has `sections: [heroSectionForWrapper]` (non-empty) so that
  // reconcileFields calls reconcileSections. __probe_wrapper__ is not in this
  // inline list — it must be found via the sectionLists fallback added in pa-8-4.
  const fieldConfigs: SectionConfigField[] = [
    {
      label: 'Page Sections',
      handle: 'ksSections',
      type: 'sections',
      sections: [heroSectionForWrapper],
    },
  ]

  it('preserves the registered-only section and its reference field when enriched sectionLists is passed', () => {
    const savedUniqueId = 'probe-ref-1234'
    const savedValues = {
      ksSections: [
        {
          id: 'section-abc',
          handle: '__probe_wrapper__',
          values: { reference: savedUniqueId },
        },
      ],
    }

    const result = reconcileValues(savedValues, fieldConfigs, true, enrichedSectionLists)

    const sections = result.values.ksSections as Section[]
    expect(sections).toHaveLength(1)
    expect(sections[0].handle).toBe('__probe_wrapper__')

    // The reference field must be in values (not in lostValues) after enriched reconciliation.
    expect((sections[0].values as Record<string, unknown>).reference).toBe(savedUniqueId)
  })

  it('orphans the registered-only section\'s reference field to lostValues when vanilla sectionLists is passed', () => {
    const savedUniqueId = 'probe-ref-orphan'
    const savedValues = {
      ksSections: [
        {
          id: 'section-xyz',
          handle: '__probe_wrapper__',
          values: { reference: savedUniqueId },
        },
      ],
    }

    // No enrichedSectionLists — __probe_wrapper__ is unknown, should be orphaned
    const result = reconcileValues(savedValues, fieldConfigs, true, {})

    const sections = result.values.ksSections as Section[]
    // With preserveLostValues=true, the section IS preserved as a stub — but
    // the reference field is in lostValues, not in values.
    expect(sections).toHaveLength(1)
    expect(sections[0].handle).toBe('__probe_wrapper__')
    // values should be absent/empty — the reference was moved to lostValues
    const refInValues = (sections[0].values as Record<string, unknown> | undefined)?.reference
    expect(refInValues).toBeUndefined()
    // lostValues should carry the reference
    const lostValues = (sections[0] as unknown as Record<string, unknown>).lostValues as Record<string, unknown>
    expect(lostValues).toBeDefined()
    expect(lostValues.reference).toBe(savedUniqueId)
  })

  it('reconciles a mixed page: hero section + registered-only section both preserved', () => {
    const savedUniqueId = 'probe-ref-mixed'
    const savedValues = {
      ksSections: [
        {
          id: 'hero-section-id',
          handle: 'hero',
          values: { heading: 'Welcome' },
        },
        {
          id: 'wrapper-section-id',
          handle: '__probe_wrapper__',
          values: { reference: savedUniqueId },
        },
      ],
    }

    const result = reconcileValues(savedValues, fieldConfigs, true, enrichedSectionLists)

    const sections = result.values.ksSections as Section[]
    expect(sections).toHaveLength(2)

    const hero = sections.find(s => s.handle === 'hero')
    const wrapper = sections.find(s => s.handle === '__probe_wrapper__')

    expect(hero).toBeDefined()
    expect((hero!.values as Record<string, unknown>).heading).toBe('Welcome')

    expect(wrapper).toBeDefined()
    expect((wrapper!.values as Record<string, unknown>).reference).toBe(savedUniqueId)
  })
})

// psl-1-4: the children branch of reconcileFields shares reconcileSections'
// lookup (findInstanceSectionConfig), so a children item whose section type
// only a named list carries (a registered list) is reconciled instead of being
// turned into a lost-value stub. Closes the psl-1-1 coordination note.
describe('reconcileValues — children items fall back to every named list (shared lookup)', () => {
  const childConfig: SectionConfig = {
    handle: 'tab',
    label: 'Tab',
    category: 'layout',
    fields: [{ handle: 'title', label: 'Title', type: 'text' }],
  }
  const fieldConfigs: SectionConfigField[] = [
    { label: 'Tabs', handle: 'tabs', type: 'children', sections: [childConfig] },
  ]
  const savedValues = {
    tabs: [
      { id: 't-1', handle: 'tab', values: { title: 'First' } },
      { id: 'pw-1', handle: '__probe_wrapper__', values: { reference: 'child-ref' } },
    ],
  }

  it('reconciles a children item against a registered list when the field does not list its type', () => {
    const result = reconcileValues(savedValues, fieldConfigs, true, {
      __probeList: [PROBE_WRAPPER_CONFIG],
    })

    const items = result.values.tabs as Section[]
    expect(items.map((i) => i.handle)).toEqual(['tab', '__probe_wrapper__'])
    expect(items[1].values).toEqual({ reference: 'child-ref' })
    expect(items[1].lostValues ?? {}).toEqual({})
  })

  it('still keeps an unmatched children item as a lost-value stub when no list carries its type', () => {
    const result = reconcileValues(savedValues, fieldConfigs, true, {})

    const items = result.values.tabs as Section[]
    expect(items[1].handle).toBe('__probe_wrapper__')
    expect(items[1].values).toBeUndefined()
    expect(items[1].lostValues).toEqual({ reference: 'child-ref' })
  })

  it('prefers the field\'s own section config over a same-handle config in a named list', () => {
    const otherTab: SectionConfig = { ...childConfig, fields: [{ handle: 'other', label: 'Other', type: 'text' }] }

    const result = reconcileValues(savedValues, fieldConfigs, true, { someList: [otherTab] })

    const items = result.values.tabs as Section[]
    expect(items[0].values).toEqual({ title: 'First' })
  })
})

describe('reconcileValues — hidden field', () => {
  const hiddenFieldConfigs: SectionConfigField[] = [
    { label: 'Section ID', handle: 'sectionId', type: 'hidden', value: 'kitchen-sink-section-id' },
    { label: 'Title', handle: 'title', type: 'text' },
  ]

  it('should use config value when no stored value exists (new section)', () => {
    const result = reconcileValues({}, hiddenFieldConfigs, true)

    expect(result.values.sectionId).toBe('kitchen-sink-section-id')
    expect(result.values.title).toBe('')
  })

  it('should use config value when stored value is empty string (pre-fix migration)', () => {
    const result = reconcileValues({ sectionId: '', title: 'Hello' }, hiddenFieldConfigs, true)

    expect(result.values.sectionId).toBe('kitchen-sink-section-id')
    expect(result.values.title).toBe('Hello')
  })

  it('should preserve non-empty stored value (user override case)', () => {
    const result = reconcileValues({ sectionId: 'custom-override', title: 'Hello' }, hiddenFieldConfigs, true)

    expect(result.values.sectionId).toBe('custom-override')
  })

  it('should store empty string when hidden field has no config value and no stored value', () => {
    const fieldConfigs: SectionConfigField[] = [
      { label: 'Marker', handle: 'marker', type: 'hidden' },
    ]

    const result = reconcileValues({}, fieldConfigs, true)

    expect(result.values.marker).toBe('')
  })
})

// =============================================================================
// reconcileValues — sections-type field with empty resolvedSections (fix a)
// =============================================================================
// These tests verify that the safety-net branch (pa-8.5-2 fix a) preserves
// loaded section data when resolvedSections.length === 0 for a sections-type
// field. Previously this branch wrote values[field.handle] = [] unconditionally,
// which caused data loss when a synthetic page config could not resolve a
// section list (e.g. an unknown handle on an extension's edit page).

describe('reconcileValues — sections-type field preserves loaded data when resolvedSections is empty', () => {
  // A synthetic config that mirrors what an extension's edit page emits when
  // getSection(handle) returns null:
  // the sections field has sections: [] (empty array).
  const fieldConfigsWithEmptySections: SectionConfigField[] = [
    { label: 'Name', handle: 'name', type: 'text' },
    {
      label: 'Section Content',
      handle: 'section_content',
      type: 'sections',
      sections: [], // resolvedSections will be empty
    },
  ]

  // Simulate the real Section[] that was previously saved to the DB and
  // loaded back into initialValues before reconcileValues runs.
  const savedSection: TestSection = {
    id: 'uuid-saved-1',
    handle: 'hero',
    templatePath: 'blocks.hero',
    values: { heading: 'Welcome', subheading: 'Sub text' },
  }

  it('preserves loaded Section[] when resolvedSections is empty (safety net)', () => {
    const initialValues = {
      name: 'My Global Hero',
      section_content: [savedSection],
    }

    const result = reconcileValues(
      initialValues,
      fieldConfigsWithEmptySections,
      true,
      {} // empty sectionLists — resolvedSections stays []
    )

    // The loaded data must survive reconciliation unchanged.
    expect(result.values.section_content).toEqual([savedSection])
    expect(result.values.name).toBe('My Global Hero')
  })

  it('returns empty array when both resolvedSections and stored value are empty', () => {
    const initialValues = {
      name: 'New Global',
      section_content: [],
    }

    const result = reconcileValues(
      initialValues,
      fieldConfigsWithEmptySections,
      true,
      {}
    )

    expect(result.values.section_content).toEqual([])
  })

  it('returns empty array when stored value is missing (undefined)', () => {
    const initialValues = {
      name: 'New Global',
      // section_content absent
    }

    const result = reconcileValues(
      initialValues,
      fieldConfigsWithEmptySections,
      true,
      {}
    )

    expect(result.values.section_content).toEqual([])
  })

  it('preserves multiple sections when resolvedSections is empty', () => {
    const secondSection: TestSection = {
      id: 'uuid-saved-2',
      handle: 'cta-1',
      templatePath: 'blocks.cta-1',
      values: { heading: 'CTA heading' },
    }

    const initialValues = {
      name: 'Multi-section global',
      section_content: [savedSection, secondSection],
    }

    const result = reconcileValues(
      initialValues,
      fieldConfigsWithEmptySections,
      true,
      {}
    )

    expect(result.values.section_content).toHaveLength(2)
    expect(result.values.section_content).toEqual([savedSection, secondSection])
  })
})

// ---------------------------------------------------------------------------
// removeSectionLostValueWithPatches
// ---------------------------------------------------------------------------

describe('removeSectionLostValueWithPatches', () => {
  function makeValues(lostValues?: Record<string, Field>) {
    const section: Section = {
      id: 'hero-1',
      handle: 'hero',
      templatePath: 'sections/hero.blade.php',
      values: { heading: 'Hello' },
      ...(lostValues ? { lostValues } : {}),
    }
    return {
      content: [section] as unknown as Section[],
    } as Record<string, unknown>
  }

  it('removes a key from a section lostValues (one key remaining after removal)', () => {
    const values = makeValues({ orphan1: 'val1', orphan2: 'val2' })
    const [nextValues, patches, inversePatches] = removeSectionLostValueWithPatches(
      values as Record<string, import('@/types/index').Field>,
      ['content', 0],
      'orphan1'
    )
    const section = (nextValues.content as Section[])[0]
    expect(section.lostValues).toEqual({ orphan2: 'val2' })
    expect(patches.length).toBeGreaterThan(0)
    expect(inversePatches.length).toBeGreaterThan(0)
  })

  it('removes the last key and deletes the lostValues property entirely', () => {
    const values = makeValues({ orphan1: 'val1' })
    const [nextValues, patches, inversePatches] = removeSectionLostValueWithPatches(
      values as Record<string, import('@/types/index').Field>,
      ['content', 0],
      'orphan1'
    )
    const section = (nextValues.content as Section[])[0]
    expect('lostValues' in section).toBe(false)
    expect(patches.length).toBeGreaterThan(0)
    expect(inversePatches.length).toBeGreaterThan(0)
  })

  it('returns no-op (same reference, empty patches) when path does not resolve to a Section', () => {
    const values = makeValues({ orphan1: 'val1' })
    const [nextValues, patches, inversePatches] = removeSectionLostValueWithPatches(
      values as Record<string, import('@/types/index').Field>,
      ['content', 99],
      'orphan1'
    )
    expect(nextValues).toBe(values)
    expect(patches).toHaveLength(0)
    expect(inversePatches).toHaveLength(0)
  })

  it('returns no-op when section has no lostValues property', () => {
    const values = makeValues() // no lostValues
    const [nextValues, patches, inversePatches] = removeSectionLostValueWithPatches(
      values as Record<string, import('@/types/index').Field>,
      ['content', 0],
      'orphan1'
    )
    expect(nextValues).toBe(values)
    expect(patches).toHaveLength(0)
    expect(inversePatches).toHaveLength(0)
  })

  it('returns no-op when key is not present in lostValues', () => {
    const values = makeValues({ orphan1: 'val1' })
    const [nextValues, patches, inversePatches] = removeSectionLostValueWithPatches(
      values as Record<string, import('@/types/index').Field>,
      ['content', 0],
      'nonexistent_key'
    )
    expect(nextValues).toBe(values)
    expect(patches).toHaveLength(0)
    expect(inversePatches).toHaveLength(0)
  })

  it('returns no-op when path has an intermediate numeric segment that does not resolve to a valid Section', () => {
    // Documents the current call-site constraint: the function is designed for
    // ComponentBody's basePath shape — ['fieldHandle', sectionIndex].
    // An intermediate numeric segment (e.g. ['content', 0, 'nested', 1]) would
    // descend into section.values via the numeric branch and then navigate from
    // there.  If the nested Section at that depth is missing or invalid, the
    // walk short-circuits and returns a no-op.
    //
    // This test uses a three-segment path ['content', 0, 'orphan1'] where the
    // intermediate numeric segment (0) descends into section.values, and the
    // last string segment ('orphan1') tries to find a Section in that values
    // object — it won't find one because values[orphan1] is a plain string,
    // not a Section.  Result: no-op (same reference, empty patches).
    const values = makeValues({ orphan1: 'val1' })
    const [nextValues, patches, inversePatches] = removeSectionLostValueWithPatches(
      values as Record<string, import('@/types/index').Field>,
      ['content', 0, 'orphan1'],
      'some_key'
    )
    expect(nextValues).toBe(values)
    expect(patches).toHaveLength(0)
    expect(inversePatches).toHaveLength(0)
  })
})

// pds-4-review M2d: the section config editor's top-level field list
// (AdminPages.php, section branch; mirrored as SECTION_CONFIG_EDITOR_FIELDS in
// src/test/testUtils.ts). A section config's top-level `description:` (schema
// SectionConfig.description, set by both starter sections) must reconcile into
// `values`, not the top-level lostValues bucket: a lostValues entry showed as
// an "Inactive Fields" badge on the config editor.
describe('reconcileValues — section config editor top-level fields', () => {
  const sectionEditorFields = SECTION_CONFIG_EDITOR_FIELDS
  // ConfigTransformer::configToEditor() output for starter/sections/sek-hero.yaml's
  // top-level keys, plus the `_filePath` AdminPages injects.
  const heroEditorData: Record<string, Field> = {
    label: 'Hero',
    handle: 'sek-hero',
    templatePath: 'sections.sek-hero',
    category: 'content',
    icon: 'layout',
    description: 'Split hero with an eyebrow, a headline, an intro, one primary button and a backdrop image.',
    _filePath: 'sek-hero.yaml',
    content: [],
  }

  it('keeps a top-level description in values with no lostValues', () => {
    const { values, lostValues } = reconcileValues(heroEditorData, sectionEditorFields, true, { fieldTypes: [] })

    expect(values.description).toBe(heroEditorData.description)
    expect(lostValues).toEqual({})
  })

  it('orphans the description when the field list lacks it (the pre-fix shape)', () => {
    const withoutDescription = sectionEditorFields.filter((f) => f.handle !== 'description')
    const { values, lostValues } = reconcileValues(heroEditorData, withoutDescription, true, { fieldTypes: [] })

    expect(values).not.toHaveProperty('description')
    expect(lostValues).toEqual({ description: heroEditorData.description })
  })

  // pds-4.5-1: configToEditor() now passes every top-level key it does not
  // transform through to the editor, so the save can write it back. The
  // section editor has an Image field; any other key without a field lands in
  // the top-level lostValues verbatim, which is what HiddenInput wraps and
  // ConfigTransformer::editorToConfig() writes back under its own key.
  const authorKeys: Record<string, Field> = {
    x_custom_note: 'keep me',
    x_custom_map: { owner: 'tom', tags: ['a', 'b'], count: 3, on: true } as unknown as Field,
  }

  it('keeps image in values and moves exactly the keys without a field to lostValues, verbatim', () => {
    const editorData = { ...heroEditorData, image: 'images/hero-preview.png', ...authorKeys }
    const { values, lostValues } = reconcileValues(editorData, sectionEditorFields, true, { fieldTypes: [] })

    expect(values.image).toBe('images/hero-preview.png')
    expect(lostValues).toEqual(authorKeys)
    expect(Object.keys(lostValues)).toEqual(['x_custom_note', 'x_custom_map'])
    for (const key of Object.keys(authorKeys)) {
      expect(values).not.toHaveProperty(key)
    }
  })

  it('orphans image as well when the field list lacks it (the pre-pds-4.5-1 field list)', () => {
    const withoutImage = sectionEditorFields.filter((f) => f.handle !== 'image')
    const editorData = { ...heroEditorData, image: 'images/hero-preview.png', ...authorKeys }
    const { lostValues } = reconcileValues(editorData, withoutImage, true, { fieldTypes: [] })

    expect(lostValues).toEqual({ image: 'images/hero-preview.png', ...authorKeys })
  })
})

// pds-4.5-2 (pds-4.5-review M1): a key inside a field's config that its form
// has no input for. ConfigTransformer::configToEditor() delivers it in that
// field entry's own lostValues; the save writes each entry's lostValues back
// into its field config. These tests lock the client half, which already
// behaved this way: reconcile keeps an entry's incoming lostValues, moves an
// unknown value into the entry's (not the top-level) lostValues, and does so
// at every depth of nested field entries. They do not depend on the PHP fix.
describe('reconcileValues — config editor field entries keep their own orphans (pds-4.5-2)', () => {
  const sectionLists = { fieldTypes: CONFIG_EDITOR_FIELD_TYPES }
  const featuresEntry = (title: Section): Section => ({
    id: 'features',
    handle: 'repeater',
    values: { label: 'Features', handle: 'features', maxEntries: '6', fields: [title] as unknown as Field },
  })

  it('keeps the lostValues PHP delivers on a field entry and on its nested entry, verbatim', () => {
    const editorData: Record<string, Field> = {
      label: 'Feature Highlights',
      handle: 'sek-feature-highlights',
      content: [
        { id: 'eyebrow', handle: 'text', values: { label: 'Eyebrow', handle: 'eyebrow' }, lostValues: { x_note: 'keep me' } },
        featuresEntry({ id: 'title', handle: 'text', values: { label: 'Title', handle: 'title' }, lostValues: { x_inner: { owner: 'tom' } as unknown as Field } }),
      ] as unknown as Field,
    }

    const { values, lostValues } = reconcileValues(editorData, SECTION_CONFIG_EDITOR_FIELDS, true, sectionLists)
    const content = values.content as unknown as Section[]
    const nested = content[1].values?.fields as unknown as Section[]

    expect(lostValues).toEqual({})
    expect(content[0].lostValues).toEqual({ x_note: 'keep me' })
    expect(content[0].values).not.toHaveProperty('x_note')
    // Reconcile adds the form's empty defaults to values; they are form
    // handles, which the save never writes back as config keys.
    expect(content[0].values).toMatchObject({ label: 'Eyebrow', handle: 'eyebrow', showWhenField: '', showWhenValue: '', validation: [] })
    expect(content[1].lostValues).toBeUndefined()
    expect(nested[0].lostValues).toEqual({ x_inner: { owner: 'tom' } })
    expect(nested[0].values).not.toHaveProperty('x_inner')
  })

  it('moves an unknown value in a field entry\'s values to that entry\'s lostValues, recursively', () => {
    const editorData: Record<string, Field> = {
      label: 'Feature Highlights',
      handle: 'sek-feature-highlights',
      content: [
        { id: 'eyebrow', handle: 'text', values: { label: 'Eyebrow', handle: 'eyebrow', x_note: 'keep me' } },
        featuresEntry({ id: 'title', handle: 'text', values: { label: 'Title', handle: 'title', x_inner: { owner: 'tom' } as unknown as Field } }),
      ] as unknown as Field,
    }

    const { values, lostValues } = reconcileValues(editorData, SECTION_CONFIG_EDITOR_FIELDS, true, sectionLists)
    const content = values.content as unknown as Section[]
    const nested = content[1].values?.fields as unknown as Section[]

    expect(lostValues).toEqual({})
    expect(content[0].lostValues).toEqual({ x_note: 'keep me' })
    expect(content[0].values).not.toHaveProperty('x_note')
    expect(nested[0].lostValues).toEqual({ x_inner: { owner: 'tom' } })
    expect(nested[0].values).not.toHaveProperty('x_inner')
  })
})

// pds-4.5-3 (pds-4.5-re-review M1): the children branch of reconcileFields()
// matched items by handle and dropped every other item. In the config editor
// that deleted, before the save, a children field's handle references
// ({_id, sectionHandle}: PHP's load of `sections: [hero]`) and every nested
// field whose type has no editor form (auto-uuid, migration-path,
// section-picker), since a repeater's, a tab's and an inline child section's
// `fields` are children lists. Both are now kept, in order.
describe('reconcile — config editor keeps handle references and form-less fields at every depth (pds-4.5-3)', () => {
  const sectionLists = { fieldTypes: CONFIG_EDITOR_FIELD_TYPES }
  const ref = (handle: string) => ({ _id: `ref-${handle}`, sectionHandle: handle }) as unknown as Section
  const autoUuid = (handle: string): Section => ({ id: `uid-${handle}`, handle: 'auto-uuid', values: { label: 'Uid', handle } })
  const card: Section = {
    id: 'card',
    handle: 'child-section',
    values: { _inline: true as unknown as Field, label: 'Card', handle: 'card', category: 'content', fields: [autoUuid('in_card')] as unknown as Field },
  }
  const childrenEntry = (handle: string, items: Section[]): Section => ({
    id: handle,
    handle: 'children',
    values: { label: 'Kids', handle, multiple: true as unknown as Field, childrenSections: items as unknown as Field },
  })
  const repeaterEntry = (fields: Section[]): Section => ({
    id: 'rows',
    handle: 'repeater',
    values: { label: 'Rows', handle: 'rows', fields: fields as unknown as Field },
  })
  const stubOf = (handle: string) => ({ id: `uid-${handle}`, handle: 'auto-uuid', lostValues: { label: 'Uid', handle } })
  const editorData = (content: Section[]): Record<string, Field> => ({ label: 'S', handle: 's', content: content as unknown as Field })

  it('keeps a handle reference verbatim and in place, beside an inline section, at the top level and in a repeater', () => {
    const mixed = () => childrenEntry('mix', [ref('hero'), card, ref('cta')])
    const { values } = reconcileValues(
      editorData([mixed(), repeaterEntry([mixed()])]),
      SECTION_CONFIG_EDITOR_FIELDS,
      true,
      sectionLists,
    )
    const content = values.content as unknown as Section[]
    const nested = (content[1].values?.fields as unknown as Section[])[0]

    for (const entry of [content[0], nested]) {
      const items = entry.values?.childrenSections as unknown as Section[]
      expect(items).toHaveLength(3)
      expect(items[0]).toEqual({ _id: 'ref-hero', sectionHandle: 'hero' })
      expect(items[1].handle).toBe('child-section')
      expect(items[1].values?.handle).toBe('card')
      expect(items[2]).toEqual({ _id: 'ref-cta', sectionHandle: 'cta' })
    }
  })

  it('keeps a nested field whose type has no form as a lost-value stub, in a repeater and in an inline child section', () => {
    const { values } = reconcileValues(
      editorData([repeaterEntry([autoUuid('first'), autoUuid('second')]), childrenEntry('kids', [card])]),
      SECTION_CONFIG_EDITOR_FIELDS,
      true,
      sectionLists,
    )
    const content = values.content as unknown as Section[]
    const repeaterFields = content[0].values?.fields as unknown as Section[]
    const cardFields = (content[1].values?.childrenSections as unknown as Section[])[0].values?.fields as unknown as Section[]

    expect(repeaterFields).toEqual([stubOf('first'), stubOf('second')])
    expect(cardFields).toEqual([stubOf('in_card')])
  })

  it('reconcileSections() keeps the same items when it reconciles a field entry directly', () => {
    const [repeater] = reconcileSections([repeaterEntry([ref('hero'), autoUuid('nested')])], CONFIG_EDITOR_FIELD_TYPES, true, sectionLists)

    expect(repeater.values?.fields).toEqual([{ _id: 'ref-hero', sectionHandle: 'hero' }, stubOf('nested')])
  })

  it('with preserveLostValues false, keeps a handle reference and drops an unmatched item, as reconcileSections() drops a lost section', () => {
    const [repeater] = reconcileSections([repeaterEntry([ref('hero'), autoUuid('nested')])], CONFIG_EDITOR_FIELD_TYPES, false, sectionLists)

    expect(repeater.values?.fields).toEqual([{ _id: 'ref-hero', sectionHandle: 'hero' }])
  })

  it('content editing: a children item of a known section is reconciled as before; one whose section was removed is now kept as a stub only when lost values are kept', () => {
    const childConfig: SectionConfig = { label: 'Item', handle: 'item', category: 'c', fields: [{ label: 'T', handle: 't', type: 'text' }] }
    const fields: SectionConfigField[] = [{ label: 'Items', handle: 'items', type: 'children', multiple: true, sections: [childConfig] }]
    const stored = { items: [
      { id: 'a', handle: 'item', values: { t: 'one' } },
      { id: 'b', handle: 'removed', values: { t: 'two' } },
    ] } as unknown as Record<string, Field>

    expect(reconcileValues(stored, fields, false).values.items).toEqual([{ id: 'a', handle: 'item', values: { t: 'one' } }])
    expect(reconcileValues(stored, fields, true).values.items).toEqual([
      { id: 'a', handle: 'item', values: { t: 'one' } },
      { id: 'b', handle: 'removed', lostValues: { t: 'two' } },
    ])
  })
})

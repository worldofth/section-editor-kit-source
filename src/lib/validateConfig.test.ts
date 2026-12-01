import { describe, it, expect } from 'vitest'
import { validateFieldConfig, validateConfig } from './validateConfig'
import type { SectionConfig, SectionConfigField } from '@/types/index'

describe('validateFieldConfig', () => {
  it('passes for sections at the top level', () => {
    const fields: SectionConfigField[] = [
      {
        handle: 'mySections',
        label: 'My Sections',
        type: 'sections',
        sections: [
          {
            handle: 'hero',
            label: 'Hero',
            category: 'content',
            fields: [{ handle: 'heading', label: 'Heading', type: 'text' }],
          },
        ],
      },
    ]

    expect(() => validateFieldConfig(fields)).not.toThrow()
  })

  it('passes for sections inside tabs (not inside children)', () => {
    const fields: SectionConfigField[] = [
      {
        handle: 'myTabs',
        label: 'My Tabs',
        type: 'tabs',
        fields: [
          {
            handle: 'contentTab',
            label: 'Content',
            type: 'tab',
            fields: [
              {
                handle: 'mySections',
                label: 'My Sections',
                type: 'sections',
                sections: [
                  {
                    handle: 'hero',
                    label: 'Hero',
                    category: 'content',
                    fields: [{ handle: 'heading', label: 'Heading', type: 'text' }],
                  },
                ],
              },
            ],
          },
        ],
      },
    ]

    expect(() => validateFieldConfig(fields)).not.toThrow()
  })

  it('throws for sections inside children', () => {
    const fields: SectionConfigField[] = [
      {
        handle: 'myChildren',
        label: 'My Children',
        type: 'children',
        sections: [
          {
            handle: 'childSection',
            label: 'Child Section',
            category: 'nested',
            fields: [
              {
                handle: 'nestedSections',
                label: 'Nested Sections',
                type: 'sections',
                sections: [
                  {
                    handle: 'hero',
                    label: 'Hero',
                    category: 'content',
                    fields: [{ handle: 'heading', label: 'Heading', type: 'text' }],
                  },
                ],
              },
            ],
          },
        ],
      },
    ]

    expect(() => validateFieldConfig(fields)).toThrow(
      "Field 'sections' type cannot be nested inside a 'children' field. Found 'nestedSections' at invalid nesting level.",
    )
  })

  it('throws for deeply nested children > tabs > sections', () => {
    const fields: SectionConfigField[] = [
      {
        handle: 'myChildren',
        label: 'My Children',
        type: 'children',
        sections: [
          {
            handle: 'childSection',
            label: 'Child Section',
            category: 'nested',
            fields: [
              {
                handle: 'myTabs',
                label: 'My Tabs',
                type: 'tabs',
                fields: [
                  {
                    handle: 'contentTab',
                    label: 'Content',
                    type: 'tab',
                    fields: [
                      {
                        handle: 'deepSections',
                        label: 'Deep Sections',
                        type: 'sections',
                        sections: [
                          {
                            handle: 'hero',
                            label: 'Hero',
                            category: 'content',
                            fields: [{ handle: 'heading', label: 'Heading', type: 'text' }],
                          },
                        ],
                      },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
    ]

    expect(() => validateFieldConfig(fields)).toThrow(
      "Field 'sections' type cannot be nested inside a 'children' field. Found 'deepSections' at invalid nesting level.",
    )
  })

  it('skips string-handle references inside nested sections fields', () => {
    // Matches runtime shape when a resolved section (e.g. kitchen-sink) contains
    // its own `type: 'sections'` field whose handles are not further expanded by
    // the PHP ConfigLoader. Previously this iterated strings and crashed on
    // `section.fields`.
    const fields: SectionConfigField[] = [
      {
        handle: 'mySections',
        label: 'My Sections',
        type: 'sections',
        sections: [
          {
            handle: 'kitchenSink',
            label: 'Kitchen Sink',
            category: 'examples',
            fields: [
              {
                handle: 'nestedSections',
                label: 'Nested Sections',
                type: 'sections',
                sections: ['cta-1'] as unknown as SectionConfig[],
              },
            ],
          },
        ],
      },
    ]

    expect(() => validateFieldConfig(fields)).not.toThrow()
  })

  it('skips string-handle references inside nested children fields', () => {
    const fields: SectionConfigField[] = [
      {
        handle: 'myChildren',
        label: 'My Children',
        type: 'children',
        sections: ['childSectionHandle'] as unknown as SectionConfig[],
      },
    ]

    expect(() => validateFieldConfig(fields)).not.toThrow()
  })

  it('passes for plain fields inside children', () => {
    const fields: SectionConfigField[] = [
      {
        handle: 'myChildren',
        label: 'My Children',
        type: 'children',
        sections: [
          {
            handle: 'childSection',
            label: 'Child Section',
            category: 'nested',
            fields: [
              { handle: 'title', label: 'Title', type: 'text' },
              { handle: 'email', label: 'Email', type: 'email' },
            ],
          },
        ],
      },
    ]

    expect(() => validateFieldConfig(fields)).not.toThrow()
  })
})

describe('validateConfig', () => {
  it('validates all sections in a config', () => {
    const sections: SectionConfig[] = [
      {
        handle: 'hero',
        label: 'Hero',
        category: 'content',
        fields: [
          {
            handle: 'myChildren',
            label: 'My Children',
            type: 'children',
            sections: [
              {
                handle: 'childSection',
                label: 'Child Section',
                category: 'nested',
                fields: [
                  {
                    handle: 'nestedSections',
                    label: 'Nested Sections',
                    type: 'sections',
                    sections: [],
                  },
                ],
              },
            ],
          },
        ],
      },
    ]

    expect(() => validateConfig(sections)).toThrow(
      "Field 'sections' type cannot be nested inside a 'children' field. Found 'nestedSections' at invalid nesting level.",
    )
  })

  it('passes for a valid config with no nesting violations', () => {
    const sections: SectionConfig[] = [
      {
        handle: 'hero',
        label: 'Hero',
        category: 'content',
        fields: [
          { handle: 'heading', label: 'Heading', type: 'text' },
          {
            handle: 'mySections',
            label: 'My Sections',
            type: 'sections',
            sections: [
              {
                handle: 'card',
                label: 'Card',
                category: 'content',
                fields: [{ handle: 'title', label: 'Title', type: 'text' }],
              },
            ],
          },
        ],
      },
    ]

    expect(() => validateConfig(sections)).not.toThrow()
  })
})

import type { Section, Field, SectionConfig, SectionConfigField, PageTypeConfig } from '@/types'

let idCounter = 0

/**
 * Resets the mock ID counter - call in beforeEach
 */
export function resetMockIds() {
  idCounter = 0
}

/**
 * Generates a predictable mock ID for tests
 */
export function mockId(): string {
  return `test-id-${++idCounter}`
}

/**
 * Creates a section with a mock ID for testing
 */
export function createMockSection(partial: Omit<Section, 'id'> & { id?: string }): Section {
  return {
    id: partial.id ?? mockId(),
    ...partial,
  }
}

/**
 * Wraps a Section[] into the values-record shape expected by CRUD functions.
 */
export function valuesOf(sections: Section[]): Record<string, Field> {
  return { content: sections as Field }
}

/**
 * Extracts the Section[] from a values-record.
 */
export function sectionsOf(values: Record<string, Field>): Section[] {
  return values.content as Section[]
}

/**
 * Wraps SectionConfig[] into a SectionConfigField[] with a single sections-type field.
 * Convenience for tests that pass section configs to addSection/addSectionWithPatches.
 */
export function fieldConfigsOf(sections: SectionConfig[]): SectionConfigField[] {
  return [
    { handle: 'content', label: 'Content', type: 'sections' as const, sections },
  ]
}

/**
 * Wraps SectionConfig[] into a PageTypeConfig with a single sections-type field.
 * Convenience for tests that previously used `{ sections: [...] }`.
 */
export function configOf(sections: SectionConfig[]): PageTypeConfig {
  return {
    fields: fieldConfigsOf(sections),
  }
}

/**
 * The section config editor's top-level field list, mirrored from the inline
 * `$editorConfigData` in AdminPages::renderEditorPage() (section branch). Keep
 * in step with that list: a top-level config key with no field here reconciles
 * into the top-level lostValues ("Inactive Fields"), and the save writes it
 * back verbatim (pds-4-review M2d, pds-4.5-1).
 */
export const SECTION_CONFIG_EDITOR_FIELDS: SectionConfigField[] = [
  { label: 'Label', handle: 'label', type: 'text' },
  { label: 'Handle', handle: 'handle', type: 'text' },
  { label: 'Template Path', handle: 'templatePath', type: 'text' },
  { label: 'Category', handle: 'category', type: 'text' },
  { label: 'Icon', handle: 'icon', type: 'text' },
  { label: 'Image', handle: 'image', type: 'text' },
  { label: 'Description', handle: 'description', type: 'textarea' },
  { label: 'File Path', handle: '_filePath', type: 'text' },
  { label: 'Fields', handle: 'content', type: 'sections', sections: 'fieldTypes' },
  {
    label: 'Migrations',
    handle: 'migrations',
    type: 'repeater',
    fields: [
      { label: 'From', handle: 'from', type: 'text' },
      { label: 'Delete', handle: 'delete', type: 'switch' },
      { label: 'To', handle: 'to', type: 'migration-path', showWhen: { field: 'delete', value: false } },
    ],
  },
]

/**
 * The fields every field-type form shares, mirrored from
 * site/web/app/plugins/section-editor-kit/configs/field-types/text.yaml
 * (base properties, conditional visibility, validation rules, adornment,
 * triggersPreviewRefresh). The config editor reconciles each field entry
 * against its type's form; a value whose handle is not here (or in the
 * type's own options) moves to that entry's lostValues.
 */
const COMMON_FIELD_TYPE_FORM_FIELDS: SectionConfigField[] = [
  { label: 'Label', handle: 'label', type: 'text', validation: [{ type: 'required', message: 'Label is required' }] },
  { label: 'Handle', handle: 'handle', type: 'text', validation: [{ type: 'required', message: 'Handle is required' }] },
  { label: 'Description', handle: 'description', type: 'textarea' },
  { label: 'Show When Field', handle: 'showWhenField', type: 'text' },
  { label: 'Show When Value', handle: 'showWhenValue', type: 'text' },
  {
    label: 'Validation',
    handle: 'validation',
    type: 'repeater',
    fields: [
      {
        label: 'Rule Type',
        handle: 'type',
        type: 'select',
        options: {
          display: 'dropdown',
          options: [
            { label: 'Required', value: 'required' },
            { label: 'Email', value: 'email' },
            { label: 'Min Length', value: 'minLength' },
            { label: 'Max Length', value: 'maxLength' },
          ],
        },
      },
      { label: 'Message', handle: 'message', type: 'text' },
      { label: 'Min Length Value', handle: 'minLengthValue', type: 'number', showWhen: { field: 'type', value: 'minLength' } },
      { label: 'Max Length Value', handle: 'maxLengthValue', type: 'number', showWhen: { field: 'type', value: 'maxLength' } },
    ],
  },
  {
    label: 'Adornment',
    handle: 'adornment',
    type: 'tabs',
    fields: [
      {
        label: 'Pre',
        handle: 'pre',
        type: 'tab',
        fields: [
          { label: 'Icon', handle: 'adornmentPreIcon', type: 'text' },
          { label: 'Text', handle: 'adornmentPreText', type: 'text' },
        ],
      },
      {
        label: 'Post',
        handle: 'post',
        type: 'tab',
        fields: [
          { label: 'Icon', handle: 'adornmentPostIcon', type: 'text' },
          { label: 'Text', handle: 'adornmentPostText', type: 'text' },
        ],
      },
    ],
  },
  { label: 'Triggers Preview Refresh', handle: 'triggersPreviewRefresh', type: 'switch' },
]

/**
 * The config editor's `fieldTypes` section list for the text, repeater and
 * children field types, mirrored from configs/field-types/text.yaml,
 * repeater.yaml and children.yaml (AdminPages renders the whole directory in
 * the page's data-field-types script). Keep in step with those files. Types
 * with no form there (auto-uuid, migration-path, section-picker) are absent
 * here too, as they are from the page.
 */
export const CONFIG_EDITOR_FIELD_TYPES: SectionConfig[] = [
  {
    label: 'Text',
    handle: 'text',
    icon: 'type',
    description: 'Single-line text input for short content like headings and labels.',
    category: 'Text',
    fields: COMMON_FIELD_TYPE_FORM_FIELDS,
  },
  {
    label: 'Repeater',
    handle: 'repeater',
    icon: 'repeat',
    description: 'Repeatable group of sub-fields that builds an array of structured entries.',
    category: 'Layout',
    fields: [
      ...COMMON_FIELD_TYPE_FORM_FIELDS,
      { label: 'Max Entries', handle: 'maxEntries', type: 'number' },
      { label: 'Min Entries', handle: 'minEntries', type: 'number' },
      { label: 'Collapsible', handle: 'collapsible', type: 'switch' },
      {
        label: 'Fields',
        handle: 'fields',
        type: 'children',
        multiple: true,
        description: 'Sub-fields for each repeater entry. Use the picker to add any field type.',
        sections: 'fieldTypes',
      },
    ],
  },
  {
    label: 'Children',
    handle: 'children',
    icon: 'layers',
    description: 'Embeds child sections that can be independently edited within the parent section.',
    category: 'Layout',
    fields: [
      ...COMMON_FIELD_TYPE_FORM_FIELDS,
      {
        label: 'Multiple',
        handle: 'multiple',
        type: 'switch',
        description: 'Allow multiple child section instances, or restrict to a single instance.',
      },
      {
        label: 'Child Sections',
        handle: 'childrenSections',
        type: 'children',
        multiple: true,
        description: 'Define the child section types available within this Children field.',
        sections: [
          {
            label: 'Child Section',
            handle: 'child-section',
            icon: 'layers',
            description: 'Inline child section definition. Used as a nested section type within a Children field.',
            category: 'Layout',
            fields: [
              { label: 'Label', handle: 'label', type: 'text', validation: [{ type: 'required', message: 'Label is required' }] },
              { label: 'Handle', handle: 'handle', type: 'text', validation: [{ type: 'required', message: 'Handle is required' }] },
              { label: 'Category', handle: 'category', type: 'text', validation: [{ type: 'required', message: 'Category is required' }] },
              { label: 'Description', handle: 'description', type: 'textarea' },
              {
                label: 'Fields',
                handle: 'fields',
                type: 'children',
                multiple: true,
                description: 'Sub-fields for this child section. Use the picker to add any field type.',
                sections: 'fieldTypes',
              },
            ],
          },
        ],
      },
    ],
  },
]

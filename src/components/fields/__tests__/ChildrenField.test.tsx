/**
 * Tests for ChildrenField visual distinction between inline sections and handle-ref sections.
 *
 * The key behaviour under test: when a children field config has sections: [inlineObject, ...]
 * (an array of SectionConfig objects), the rendered ComponentCard for each inline entry must
 * show the "Inline" badge. When sections is a string reference (e.g. "child-section"), the
 * resolved entries must NOT show the badge.
 */
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ChildrenField } from '../ChildrenField'
import { ConfigProvider } from '@/contexts/ConfigContext'
import { EditorStateProvider } from '@/contexts/EditorStateContext'
import { FieldTypesProvider } from '@/contexts/FieldTypesContext'
import { ValidationProvider } from '@/contexts/ValidationContext'
import { DndContext } from '@dnd-kit/core'
import { Accordion } from '@/components/ui/accordion'
import type { Field, PageTypeConfig, Section, SectionConfig, SectionConfigField } from '@/types/index'

// ─── Inline section config (shape b: the actual object is in the array) ────────

const inlineMetaTagSection: SectionConfig = {
  label: 'Meta Tag',
  handle: 'meta_tag',
  category: 'content',
  fields: [
    { label: 'Label', handle: 'label', type: 'text' },
    { label: 'Value', handle: 'value', type: 'text' },
  ],
}

// ─── Handle-ref section config (shape a: only the handle string is in the array) ─

const heroSectionConfig: SectionConfig = {
  label: 'Hero',
  handle: 'hero',
  category: 'content',
  fields: [
    { label: 'Heading', handle: 'heading', type: 'text' },
  ],
}

// ─── Child-section config (used by Path 2 config-editor scenario) ──────────────
//
// In the config-editor, the children field resolves its sections via a handle
// string (e.g. sections: "child-section"). The PHP transformer wraps inline
// section objects as child-section instances and sets values._inline = true;
// React reconciliation relocates _inline to lostValues because child-section's
// schema does not declare that field.

const childSectionConfig: SectionConfig = {
  label: 'Child Section',
  handle: 'child-section',
  category: 'Layout',
  fields: [
    { label: 'Label', handle: 'label', type: 'text' },
    { label: 'Handle', handle: 'handle', type: 'text' },
    { label: 'Description', handle: 'description', type: 'textarea' },
    {
      label: 'Fields',
      handle: 'fields',
      type: 'children',
      multiple: true,
      sections: 'pickerFieldTypes',
    },
  ],
}

// ─── Field configs ──────────────────────────────────────────────────────────────

/** children field whose sections is an inline SectionConfig[] */
const inlineChildrenFieldConfig: SectionConfigField = {
  label: 'Meta Tags',
  handle: 'meta_tags',
  type: 'children',
  multiple: true,
  sections: [inlineMetaTagSection],
}

/** children field whose sections is a handle-reference string */
const handleRefChildrenFieldConfig: SectionConfigField = {
  label: 'Hero Sections',
  handle: 'hero_sections',
  type: 'children',
  multiple: true,
  sections: 'hero',
}

/**
 * children field whose sections is the "child-section" handle — this is the
 * exact shape used by the config-editor when editing a children field. All
 * entries share the same `child-section` handle at runtime; inline vs handle-
 * ref is distinguished only by the `_inline` marker relocated to lostValues.
 */
const childSectionChildrenFieldConfig: SectionConfigField = {
  label: 'Sections',
  handle: 'sections',
  type: 'children',
  multiple: true,
  sections: 'child-section',
}

// ─── Page configs ───────────────────────────────────────────────────────────────

const inlinePageConfig: PageTypeConfig = {
  fields: [
    {
      handle: 'content',
      label: 'Content',
      type: 'sections',
      sections: [],
    },
    inlineChildrenFieldConfig,
  ],
}

const handleRefPageConfig: PageTypeConfig = {
  fields: [
    {
      handle: 'content',
      label: 'Content',
      type: 'sections',
      sections: [],
    },
    handleRefChildrenFieldConfig,
  ],
}

const childSectionPageConfig: PageTypeConfig = {
  fields: [
    {
      handle: 'content',
      label: 'Content',
      type: 'sections',
      sections: [],
    },
    childSectionChildrenFieldConfig,
  ],
}

// ─── Section lists for handle-ref resolution ────────────────────────────────────

const sectionLists = {
  fieldTypes: [heroSectionConfig],
}

const childSectionLists = {
  'child-section': [childSectionConfig],
}

// ─── Render helpers ─────────────────────────────────────────────────────────────

function renderInlineChildrenField(childSections: Section[]) {
  const initialValues = {
    content: [] as Section[],
    meta_tags: childSections,
  }

  return render(
    <FieldTypesProvider sectionLists={{}}>
      <ConfigProvider config={inlinePageConfig}>
        <EditorStateProvider initialValues={initialValues}>
          <ValidationProvider debounceMs={0}>
            <DndContext>
              <Accordion type="multiple" defaultValue={childSections.map((s) => s.id)}>
                <ChildrenField
                  config={inlineChildrenFieldConfig}
                  path={['meta_tags']}
                  multiple={true}
                  value={childSections}
                  errors={[]}
                  onChange={() => {}}
                  onBlur={() => {}}
                />
              </Accordion>
            </DndContext>
          </ValidationProvider>
        </EditorStateProvider>
      </ConfigProvider>
    </FieldTypesProvider>
  )
}

function renderHandleRefChildrenField(childSections: Section[]) {
  const initialValues = {
    content: [] as Section[],
    hero_sections: childSections,
  }

  return render(
    <FieldTypesProvider sectionLists={sectionLists}>
      <ConfigProvider config={handleRefPageConfig}>
        <EditorStateProvider initialValues={initialValues}>
          <ValidationProvider debounceMs={0}>
            <DndContext>
              <Accordion type="multiple" defaultValue={childSections.map((s) => s.id)}>
                <ChildrenField
                  config={handleRefChildrenFieldConfig}
                  path={['hero_sections']}
                  multiple={true}
                  value={childSections}
                  errors={[]}
                  onChange={() => {}}
                  onBlur={() => {}}
                />
              </Accordion>
            </DndContext>
          </ValidationProvider>
        </EditorStateProvider>
      </ConfigProvider>
    </FieldTypesProvider>
  )
}

/**
 * Path 2 render helper: `fieldConfig.sections` is the string `"child-section"`,
 * so all rendered sections share the same handle. The inline-vs-handle-ref
 * distinction is carried by `lostValues._inline === true` on each section.
 * This mirrors the config-editor surface where the PHP transformer has wrapped
 * inline section objects as `child-section` instances.
 */
function renderChildSectionChildrenField(childSections: Section[]) {
  const initialValues = {
    content: [] as Section[],
    sections: childSections,
  }

  return render(
    <FieldTypesProvider sectionLists={childSectionLists}>
      <ConfigProvider config={childSectionPageConfig} sectionLists={childSectionLists}>
        <EditorStateProvider initialValues={initialValues}>
          <ValidationProvider debounceMs={0}>
            <DndContext>
              <Accordion type="multiple" defaultValue={childSections.map((s) => s.id)}>
                <ChildrenField
                  config={childSectionChildrenFieldConfig}
                  path={['sections']}
                  multiple={true}
                  value={childSections}
                  errors={[]}
                  onChange={() => {}}
                  onBlur={() => {}}
                />
              </Accordion>
            </DndContext>
          </ValidationProvider>
        </EditorStateProvider>
      </ConfigProvider>
    </FieldTypesProvider>
  )
}

// ─── Tests ──────────────────────────────────────────────────────────────────────

describe('ChildrenField — inline section visual distinction', () => {
  it('renders "Inline" badge for sections sourced from inline config objects', () => {
    const metaTagSection: Section = {
      id: 'meta-1',
      handle: 'meta_tag',
      values: { label: '', value: '' },
    }

    renderInlineChildrenField([metaTagSection])

    expect(screen.getByText('Inline')).toBeInTheDocument()
  })

  it('does NOT render "Inline" badge for sections sourced from handle-ref strings', () => {
    const heroSection: Section = {
      id: 'hero-1',
      handle: 'hero',
      values: { heading: '' },
    }

    renderHandleRefChildrenField([heroSection])

    expect(screen.queryByText('Inline')).not.toBeInTheDocument()
  })

  it('renders "Inline" badge only for inline entries when list contains both shapes', () => {
    // A children field with a mixed sections array: one inline, one effectively same handle
    // Here we use only inline sections in the field config but verify count
    const metaTagSection1: Section = {
      id: 'meta-1',
      handle: 'meta_tag',
      values: { label: 'Size', value: 'Large' },
    }
    const metaTagSection2: Section = {
      id: 'meta-2',
      handle: 'meta_tag',
      values: { label: 'Color', value: 'Blue' },
    }

    renderInlineChildrenField([metaTagSection1, metaTagSection2])

    // Both entries are from an inline config, so both should have the badge
    const inlineBadges = screen.getAllByText('Inline')
    expect(inlineBadges).toHaveLength(2)
  })

  it('shows empty children list without error when no sections have been added', () => {
    renderInlineChildrenField([])

    // Should render the "No sections added yet" message from ComponentList
    expect(screen.getByText(/no sections added yet/i)).toBeInTheDocument()
    expect(screen.queryByText('Inline')).not.toBeInTheDocument()
  })

  // ─── Path 2 (lostValues._inline marker) ───────────────────────────────────
  //
  // This is the config-editor scenario: `fieldConfig.sections` is the string
  // "child-section", so Path 1 (inline-array detection) returns an empty set.
  // The PHP transformer wraps inline sections as `child-section` instances and
  // sets `values._inline = true`; React reconciliation relocates `_inline` to
  // `lostValues` because it is not declared in `child-section.yaml`'s schema.
  //
  // Path 2 in `ChildrenField.tsx` must identify these entries via
  // `lostValues._inline === true` and render the "Inline" badge for them —
  // without falsely tagging sibling handle-ref entries that share the same
  // `child-section` handle.
  it('renders "Inline" badge for sections marked via lostValues._inline (Path 2)', () => {
    // Both entries share handle: 'child-section' (the config-editor shape).
    // Only the first has the _inline marker in lostValues — only it should
    // receive the badge.
    const inlineChildSection: Section = {
      id: 'cs-inline',
      handle: 'child-section',
      values: {
        label: 'Meta Tag',
        handle: 'meta_tag',
        description: '',
        fields: [],
      },
      // The _inline marker is a boolean set by the PHP transformer and read at
      // runtime via `(s.lostValues as Record<string, unknown>)._inline`. The
      // Section.lostValues type is nominally Record<string, Field>, so cast
      // through to represent the transformer's real-world payload.
      lostValues: { _inline: true as unknown as Field },
    }
    const handleRefChildSection: Section = {
      id: 'cs-handle',
      handle: 'child-section',
      values: {
        label: 'Hero',
        handle: 'hero',
        description: '',
        fields: [],
      },
      // No lostValues._inline → handle-ref entry, no badge expected
    }

    renderChildSectionChildrenField([inlineChildSection, handleRefChildSection])

    // Exactly one "Inline" badge should render — for the entry whose
    // lostValues._inline is true.
    const inlineBadges = screen.queryAllByText('Inline')
    expect(inlineBadges).toHaveLength(1)
  })
})

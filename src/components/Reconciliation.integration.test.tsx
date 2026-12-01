import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { TopLevelFields } from './TopLevelFields'
import { HiddenInput } from './HiddenInput'
import { ConfigProvider, extractSectionConfigs } from '@/contexts/ConfigContext'
import { EditorStateProvider } from '@/contexts/EditorStateContext'
import { ValidationProvider } from '@/contexts/ValidationContext'
import { reconcileSections } from '@/lib/sectionsDataLayer'
import type { Field, PageTypeConfig, SectionConfig, Section } from '@/types'
import { valuesOf } from '@/test/testUtils'

/** Parse the hidden input value (a values record) and extract sections from the 'content' key. */
function parseSectionsFromInput(input: HTMLInputElement): Section[] {
  const record = JSON.parse(input.value) as Record<string, Field>
  return (record.content ?? []) as Section[]
}

/**
 * Integration tests for reconciliation on app mount.
 *
 * These tests replicate the flow from main.tsx: parse initial data from a
 * hidden input, run reconcileSections against the config, then render the
 * React tree with the reconciled result. Assertions verify that the UI
 * and hidden input reflect the reconciled state correctly.
 */

const heroConfig: SectionConfig = {
  handle: 'hero',
  label: 'Hero Section',
  category: 'Sections',
  templatePath: 'sections/hero.blade.php',
  fields: [
    { handle: 'heading', label: 'Heading', type: 'text', validation: [{ type: 'required' }] },
    { handle: 'subheading', label: 'Subheading', type: 'text' },
    { handle: 'email', label: 'Contact Email', type: 'email', validation: [{ type: 'email' }] },
  ],
}

const ctaConfig: SectionConfig = {
  handle: 'cta',
  label: 'Call to Action',
  category: 'Sections',
  templatePath: 'sections/cta.blade.php',
  fields: [
    { handle: 'title', label: 'Title', type: 'text', validation: [{ type: 'required' }] },
    { handle: 'description', label: 'Description', type: 'text' },
  ],
}

const tabConfig: SectionConfig = {
  handle: 'tab',
  label: 'Tab',
  category: 'Layout',
  fields: [
    { handle: 'tab_title', label: 'Tab Title', type: 'text' },
    { handle: 'tab_content', label: 'Tab Content', type: 'text' },
  ],
}

const tabbedContentConfig: SectionConfig = {
  handle: 'tabbed_content',
  label: 'Tabbed Content',
  category: 'Sections',
  templatePath: 'sections/tabbed-content.blade.php',
  fields: [
    { handle: 'heading', label: 'Section Heading', type: 'text' },
    {
      handle: 'tabs',
      label: 'Tabs',
      type: 'children',
      multiple: true,
      sections: [tabConfig],
    },
  ],
}

function createConfig(sections: SectionConfig[]): PageTypeConfig {
  return {
    fields: [
      { handle: 'content', label: 'Content', type: 'sections' as const, sections },
    ],
  }
}

function createMockInput(): HTMLInputElement {
  const input = document.createElement('input')
  input.type = 'hidden'
  input.name = 'sections_data'
  input.value = ''
  document.body.appendChild(input)
  return input
}

/**
 * Simulates the full mount flow from main.tsx: reconcile initial data against
 * config, then render the React tree with the reconciled result.
 */
function mountWithReconciliation(
  initialData: Section[],
  config: PageTypeConfig,
  mockInput: HTMLInputElement
) {
  const reconciled = reconcileSections(initialData, extractSectionConfigs(config.fields), true)

  return {
    reconciled,
    ...render(
      <ConfigProvider config={config}>
        <EditorStateProvider initialValues={valuesOf(reconciled)}>
          <ValidationProvider debounceMs={0}>
            <TopLevelFields />
            <HiddenInput inputElement={mockInput} />
          </ValidationProvider>
        </EditorStateProvider>
      </ConfigProvider>
    ),
  }
}

describe('Reconciliation integration', () => {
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

  describe('mismatched config (lost section)', () => {
    it('preserves a section as lost when its handle is not in the config', () => {
      const config = createConfig([heroConfig])
      const initialData: Section[] = [
        {
          id: 'hero-1',
          handle: 'hero',
          values: { heading: 'Welcome', subheading: 'World', email: '' },
        },
        {
          id: 'old-1',
          handle: 'old_section',
          values: { title: 'Removed Section', body: 'Some content' },
        },
      ]

      const { reconciled } = mountWithReconciliation(initialData, config, mockInput)

      // The hero section should be present in the UI
      expect(screen.getByText('Hero Section')).toBeInTheDocument()

      // The old_section should still be in the data as a lost section
      expect(reconciled).toHaveLength(2)
      const lostSection = reconciled.find(s => s.handle === 'old_section')
      expect(lostSection).toBeDefined()
      expect(lostSection!.lostValues).toBeDefined()
      expect(lostSection!.lostValues!.title).toBe('Removed Section')
      expect(lostSection!.lostValues!.body).toBe('Some content')
      // Lost sections should not have values (they've been moved to lostValues)
      expect(lostSection!.values).toBeUndefined()
    })

    it('includes lost sections in the hidden input JSON', () => {
      const config = createConfig([heroConfig])
      const initialData: Section[] = [
        {
          id: 'hero-1',
          handle: 'hero',
          values: { heading: 'Hello', subheading: '', email: '' },
        },
        {
          id: 'gone-1',
          handle: 'removed_section',
          values: { content: 'Orphaned data' },
        },
      ]

      mountWithReconciliation(initialData, config, mockInput)

      const persisted = parseSectionsFromInput(mockInput)
      expect(persisted).toHaveLength(2)
      const lost = persisted.find(s => s.handle === 'removed_section')
      expect(lost).toBeDefined()
      expect(lost!.lostValues!.content).toBe('Orphaned data')
    })
  })

  describe('missing fields (empty defaults)', () => {
    it('creates empty string defaults for fields not present in initial data', () => {
      const config = createConfig([heroConfig])
      const initialData: Section[] = [
        {
          id: 'hero-1',
          handle: 'hero',
          values: { heading: 'Only heading set' },
          // subheading and email are missing from the data
        },
      ]

      const { reconciled } = mountWithReconciliation(initialData, config, mockInput)

      // Verify the reconciled data has empty defaults for missing fields
      expect(reconciled[0].values!.heading).toBe('Only heading set')
      expect(reconciled[0].values!.subheading).toBe('')
      expect(reconciled[0].values!.email).toBe('')

      // Verify the hidden input contains the reconciled data
      const persisted = parseSectionsFromInput(mockInput)
      expect(persisted[0].values!.heading).toBe('Only heading set')
      expect(persisted[0].values!.subheading).toBe('')
      expect(persisted[0].values!.email).toBe('')
    })

    it('creates empty defaults for all fields when values is undefined', () => {
      const config = createConfig([heroConfig])
      const initialData: Section[] = [
        {
          id: 'hero-1',
          handle: 'hero',
          // no values at all
        },
      ]

      const { reconciled } = mountWithReconciliation(initialData, config, mockInput)

      // All fields should have empty string defaults
      expect(reconciled[0].values!.heading).toBe('')
      expect(reconciled[0].values!.subheading).toBe('')
      expect(reconciled[0].values!.email).toBe('')

      // Hidden input should reflect the reconciled state
      const persisted = parseSectionsFromInput(mockInput)
      expect(persisted[0].values!.heading).toBe('')
      expect(persisted[0].values!.subheading).toBe('')
      expect(persisted[0].values!.email).toBe('')
    })

    it('creates empty children arrays for children fields not in initial data', () => {
      const config = createConfig([tabbedContentConfig])
      const initialData: Section[] = [
        {
          id: 'tc-1',
          handle: 'tabbed_content',
          values: { heading: 'My Tabs' },
          // tabs children field is missing
        },
      ]

      const { reconciled } = mountWithReconciliation(initialData, config, mockInput)

      const section = reconciled[0]
      expect(section.values!.heading).toBe('My Tabs')
      expect(section.values!.tabs).toEqual([])
    })
  })

  describe('lost values preserved', () => {
    it('moves unknown field values to lostValues', () => {
      const config = createConfig([heroConfig])
      const initialData: Section[] = [
        {
          id: 'hero-1',
          handle: 'hero',
          values: {
            heading: 'Hello',
            subheading: 'World',
            email: 'test@test.com',
            old_field: 'This field was removed from config',
            another_old: 'Also removed',
          },
        },
      ]

      const { reconciled } = mountWithReconciliation(initialData, config, mockInput)

      const hero = reconciled[0]
      expect(hero.values!.heading).toBe('Hello')
      expect(hero.values!.subheading).toBe('World')
      // The removed fields should be in lostValues
      expect(hero.lostValues).toBeDefined()
      expect(hero.lostValues!.old_field).toBe('This field was removed from config')
      expect(hero.lostValues!.another_old).toBe('Also removed')
      // They should not be in values
      expect(hero.values!).not.toHaveProperty('old_field')
      expect(hero.values!).not.toHaveProperty('another_old')
    })

    it('lost values appear in hidden input JSON for persistence', () => {
      const config = createConfig([heroConfig])
      const initialData: Section[] = [
        {
          id: 'hero-1',
          handle: 'hero',
          values: {
            heading: 'Test',
            subheading: '',
            email: '',
            legacy_field: 'preserved data',
          },
        },
      ]

      mountWithReconciliation(initialData, config, mockInput)

      const persisted = parseSectionsFromInput(mockInput)
      expect(persisted[0].lostValues!.legacy_field).toBe('preserved data')
    })

    it('reapplies lost values to empty fields when they match config', () => {
      const config = createConfig([heroConfig])
      // Simulate a scenario where a field was removed from config, its value
      // was moved to lostValues, then the field was re-added to config. The
      // lost value should be reapplied to the now-empty field.
      const initialData: Section[] = [
        {
          id: 'hero-1',
          handle: 'hero',
          values: {
            heading: '',
            // subheading is missing from values (empty by default)
          },
          lostValues: {
            heading: 'Previously lost heading',
            subheading: 'Previously lost subheading',
          },
        },
      ]

      const { reconciled } = mountWithReconciliation(initialData, config, mockInput)

      const hero = reconciled[0]
      // heading is empty in values, so the lost value should be reapplied
      expect(hero.values!.heading).toBe('Previously lost heading')
      // subheading was missing from values (defaults to empty), so lost value should be reapplied
      expect(hero.values!.subheading).toBe('Previously lost subheading')
    })

    it('does not reapply lost values when the field already has a value', () => {
      const config = createConfig([heroConfig])
      const initialData: Section[] = [
        {
          id: 'hero-1',
          handle: 'hero',
          values: {
            heading: 'Current value',
            subheading: 'Also has value',
            email: '',
          },
          lostValues: {
            heading: 'Old lost value',
            subheading: 'Old lost subheading',
          },
        },
      ]

      const { reconciled } = mountWithReconciliation(initialData, config, mockInput)

      const hero = reconciled[0]
      // Current values should be preserved, not overwritten by lost values
      expect(hero.values!.heading).toBe('Current value')
      expect(hero.values!.subheading).toBe('Also has value')
    })
  })

  describe('template path update', () => {
    it('updates templatePath when config has a different value', () => {
      const updatedHeroConfig: SectionConfig = {
        ...heroConfig,
        templatePath: 'sections/hero-v2.blade.php',
      }
      const config = createConfig([updatedHeroConfig])
      const initialData: Section[] = [
        {
          id: 'hero-1',
          handle: 'hero',
          templatePath: 'sections/hero.blade.php',
          values: { heading: 'Hello', subheading: 'World', email: '' },
        },
      ]

      const { reconciled } = mountWithReconciliation(initialData, config, mockInput)

      expect(reconciled[0].templatePath).toBe('sections/hero-v2.blade.php')
    })

    it('persists updated templatePath in hidden input JSON', () => {
      const updatedHeroConfig: SectionConfig = {
        ...heroConfig,
        templatePath: 'sections/hero-redesign.blade.php',
      }
      const config = createConfig([updatedHeroConfig])
      const initialData: Section[] = [
        {
          id: 'hero-1',
          handle: 'hero',
          templatePath: 'sections/hero.blade.php',
          values: { heading: 'Test', subheading: '', email: '' },
        },
      ]

      mountWithReconciliation(initialData, config, mockInput)

      const persisted = parseSectionsFromInput(mockInput)
      expect(persisted[0].templatePath).toBe('sections/hero-redesign.blade.php')
    })

    it('adds templatePath when config has one but data does not', () => {
      const config = createConfig([heroConfig])
      const initialData: Section[] = [
        {
          id: 'hero-1',
          handle: 'hero',
          // no templatePath in the data
          values: { heading: 'Hello', subheading: '', email: '' },
        },
      ]

      const { reconciled } = mountWithReconciliation(initialData, config, mockInput)

      expect(reconciled[0].templatePath).toBe('sections/hero.blade.php')
    })
  })

  describe('nested children reconciliation', () => {
    it('reconciles nested sections within children fields', () => {
      const config = createConfig([tabbedContentConfig])
      const initialData: Section[] = [
        {
          id: 'tc-1',
          handle: 'tabbed_content',
          values: {
            heading: 'My Tabs',
            tabs: [
              {
                id: 'tab-1',
                handle: 'tab',
                values: {
                  tab_title: 'First Tab',
                  tab_content: 'Content here',
                  removed_field: 'This field no longer exists in config',
                },
              },
            ],
          },
        },
      ]

      const { reconciled } = mountWithReconciliation(initialData, config, mockInput)

      const section = reconciled[0]
      const tabs = section.values!.tabs as Section[]
      expect(tabs).toHaveLength(1)
      expect(tabs[0].values!.tab_title).toBe('First Tab')
      expect(tabs[0].values!.tab_content).toBe('Content here')
      expect(tabs[0].lostValues!.removed_field).toBe('This field no longer exists in config')
    })

    it('renders reconciled nested fields in the UI', async () => {
      const user = userEvent.setup()
      const config = createConfig([tabbedContentConfig])
      const initialData: Section[] = [
        {
          id: 'tc-1',
          handle: 'tabbed_content',
          values: {
            heading: 'Features',
            tabs: [
              {
                id: 'tab-1',
                handle: 'tab',
                values: { tab_title: 'Overview' },
                // tab_content is missing, should default to empty
              },
            ],
          },
        },
      ]

      mountWithReconciliation(initialData, config, mockInput)

      await user.click(screen.getByText('Tabbed Content'))
      await user.click(screen.getByText('Tab'))

      expect(screen.getByLabelText('Tab Title')).toHaveValue('Overview')
      expect(screen.getByLabelText('Tab Content')).toHaveValue('')
    })
  })

  describe('empty and malformed initial data', () => {
    it('handles empty initial sections array', () => {
      const config = createConfig([heroConfig, ctaConfig])

      const { reconciled } = mountWithReconciliation([], config, mockInput)

      expect(reconciled).toHaveLength(0)
      expect(screen.getByText('No sections added yet. Add one below to get started.')).toBeInTheDocument()
    })

    it('handles sections with no matching config by preserving as lost', () => {
      const config = createConfig([heroConfig])
      const initialData: Section[] = [
        {
          id: 'unknown-1',
          handle: 'completely_unknown',
          values: { foo: 'bar', baz: 'qux' },
        },
      ]

      const { reconciled } = mountWithReconciliation(initialData, config, mockInput)

      expect(reconciled).toHaveLength(1)
      expect(reconciled[0].handle).toBe('completely_unknown')
      expect(reconciled[0].lostValues!.foo).toBe('bar')
      expect(reconciled[0].lostValues!.baz).toBe('qux')
    })

    it('preserves order of existing sections through reconciliation', () => {
      const config = createConfig([heroConfig, ctaConfig])
      const initialData: Section[] = [
        {
          id: 'cta-1',
          handle: 'cta',
          order: 0,
          values: { title: 'CTA First', description: '' },
        },
        {
          id: 'hero-1',
          handle: 'hero',
          order: 1,
          values: { heading: 'Hero Second', subheading: '', email: '' },
        },
      ]

      const { reconciled } = mountWithReconciliation(initialData, config, mockInput)

      expect(reconciled[0].handle).toBe('cta')
      expect(reconciled[1].handle).toBe('hero')
    })
  })
})

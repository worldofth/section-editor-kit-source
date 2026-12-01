/**
 * Unit tests for migrateFieldsLevel — the recursive migration walker.
 *
 * Covers the descent shapes described in the task prompt:
 *   1. Section instance directly under a top-level `sections` field.
 *   2. Section nested inside `tabs → tab → sections → section` (live reproduction shape).
 *   3. Section nested inside a `children` field.
 *   4. Section whose sectionConfig.migrations is empty/undefined (no-op; runner not invoked).
 *   5. Section whose migration fails (target-missing) — failure buffered with section sectionPath.
 *   6. Multiple section instances at the same depth, each with own migrations.
 */
import { describe, it, expect, beforeEach } from 'vitest'
import { migrateFieldsLevel } from './migrateSections'
import { drainFailures, peekFailures } from './failures'
import type { SectionConfig, SectionConfigField, Section, Field, MigrationRule } from '@/types'

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function textField(handle: string): SectionConfigField {
  return { handle, label: handle, type: 'text' } as SectionConfigField
}

function sectionsField(
  handle: string,
  sectionConfigs: SectionConfig[],
): SectionConfigField {
  return {
    handle,
    label: handle,
    type: 'sections',
    sections: sectionConfigs,
  } as unknown as SectionConfigField
}

function childrenField(
  handle: string,
  sectionConfigs: SectionConfig[],
): SectionConfigField {
  return {
    handle,
    label: handle,
    type: 'children',
    sections: sectionConfigs,
  } as unknown as SectionConfigField
}

function sectionConfig(
  handle: string,
  fields: SectionConfigField[],
  migrations?: MigrationRule[],
): SectionConfig {
  return { handle, label: handle, fields, migrations } as SectionConfig
}

function sectionInstance(
  id: string,
  handle: string,
  values: Record<string, Field>,
  lostValues?: Record<string, Field>,
): Section {
  const s: Section = { id, handle, values }
  if (lostValues) s.lostValues = lostValues
  return s
}

beforeEach(() => {
  drainFailures()
})

// ---------------------------------------------------------------------------
// Case 1: Section instance directly under a top-level `sections` field
// ---------------------------------------------------------------------------

describe('Case 1 — section under top-level sections field', () => {
  it('moves a value from lostValues to values via a move migration', () => {
    const heroConfig = sectionConfig(
      'hero',
      [textField('header')],
      [{ from: 'heading', to: 'header' }],
    )
    const hero = sectionInstance('id-1', 'hero', { header: '' }, { heading: 'Hello' })

    const configFields: SectionConfigField[] = [
      sectionsField('content', [heroConfig]),
    ]
    const values: Record<string, Field> = { content: [hero] }
    const lostValues: Record<string, Field> = {}

    const { values: out } = migrateFieldsLevel(values, lostValues, configFields)

    const migratedSections = out.content as Section[]
    expect(migratedSections).toHaveLength(1)
    expect(migratedSections[0]!.values!.header).toBe('Hello')
    expect(migratedSections[0]!.lostValues).toBeUndefined()
  })

  it('deletes a value from lostValues via a delete migration', () => {
    const heroConfig = sectionConfig(
      'hero',
      [textField('header')],
      [{ from: 'old_field', delete: true }],
    )
    const hero = sectionInstance('id-1', 'hero', { header: '' }, { old_field: 'stale' })

    const configFields: SectionConfigField[] = [
      sectionsField('content', [heroConfig]),
    ]
    const values: Record<string, Field> = { content: [hero] }
    const lostValues: Record<string, Field> = {}

    const { values: out } = migrateFieldsLevel(values, lostValues, configFields)

    const migratedSections = out.content as Section[]
    expect(migratedSections[0]!.lostValues).toBeUndefined()
  })
})

// ---------------------------------------------------------------------------
// Case 2: Section nested inside tabs → tab → sections → section (live shape)
// ---------------------------------------------------------------------------

describe('Case 2 — tabs → tab → sections → section (live reproduction shape)', () => {
  it('applies migrations to a section instance nested 4 levels deep', () => {
    const header5Config = sectionConfig(
      'header-5',
      [textField('header'), textField('description')],
      [
        { from: 'heading', to: 'header' },
        { from: 'primary_button_text', delete: true },
      ],
    )

    // tabs → tab → sections (mirrors the premium docker site main.yaml shape)
    const contentSectionsField = sectionsField('content', [header5Config])
    const contentTabField: SectionConfigField = {
      handle: 'content_tab',
      label: 'Content',
      type: 'tab',
      fields: [contentSectionsField],
    } as SectionConfigField
    const pageTabsField: SectionConfigField = {
      handle: 'page_tabs',
      label: 'Page Layout',
      type: 'tabs',
      fields: [contentTabField],
    } as SectionConfigField

    const header5Instance = sectionInstance(
      '1eda249c-21bd-4ac5-8487-9b1ecd9da267',
      'header-5',
      {
        header: '',
        description: '',
      },
      {
        heading: 'usage 1',
        primary_button_text: 'label',
      },
    )

    // The stored tabs value uses the same shape as reconcileFields produces:
    // a two-level Record keyed by tab handle, then field handle.
    const storedTabsValue = {
      __kind: 'tabs',
      content_tab: {
        content: [header5Instance],
      },
    } as unknown as Field

    const values: Record<string, Field> = {
      page_tabs: storedTabsValue,
    }
    const lostValues: Record<string, Field> = {}

    const { values: out } = migrateFieldsLevel(values, lostValues, [pageTabsField])

    const tabs = out.page_tabs as Record<string, Record<string, Field>>
    const contentSections = tabs.content_tab!.content as Section[]
    expect(contentSections).toHaveLength(1)
    const migratedSection = contentSections[0]!
    expect(migratedSection.values!.header).toBe('usage 1')
    expect(migratedSection.lostValues).toBeUndefined()
  })
})

// ---------------------------------------------------------------------------
// Case 3: Section nested inside a `children` field
// ---------------------------------------------------------------------------

describe('Case 3 — section nested inside children field', () => {
  it('applies migrations to section instances inside a children field', () => {
    const cardConfig = sectionConfig(
      'card',
      [textField('title')],
      [{ from: 'heading', to: 'title' }],
    )

    const configFields: SectionConfigField[] = [
      childrenField('cards', [cardConfig]),
    ]
    const card1 = sectionInstance('c-1', 'card', { title: '' }, { heading: 'Card A' })
    const card2 = sectionInstance('c-2', 'card', { title: '' }, { heading: 'Card B' })

    const values: Record<string, Field> = { cards: [card1, card2] }
    const lostValues: Record<string, Field> = {}

    const { values: out } = migrateFieldsLevel(values, lostValues, configFields)

    const cards = out.cards as Section[]
    expect(cards).toHaveLength(2)
    expect(cards[0]!.values!.title).toBe('Card A')
    expect(cards[1]!.values!.title).toBe('Card B')
    expect(cards[0]!.lostValues).toBeUndefined()
    expect(cards[1]!.lostValues).toBeUndefined()
  })
})

// ---------------------------------------------------------------------------
// Case 4: Section instance whose sectionConfig.migrations is empty/undefined
// ---------------------------------------------------------------------------

describe('Case 4 — section with empty/undefined migrations (no-op)', () => {
  it('returns the original section reference when no migrations are defined', () => {
    const heroConfig = sectionConfig('hero', [textField('heading')])
    // No migrations — migrateAfterReconcile must NOT be invoked.
    const hero = sectionInstance('id-1', 'hero', { heading: 'Hello' })

    const configFields: SectionConfigField[] = [
      sectionsField('content', [heroConfig]),
    ]
    const values: Record<string, Field> = { content: [hero] }
    const lostValues: Record<string, Field> = {}

    const { values: out, lostValues: outLost } = migrateFieldsLevel(values, lostValues, configFields)

    // Should return the same reference (no spread) since nothing changed.
    const sections = out.content as Section[]
    expect(sections[0]).toBe(hero)
    expect(out).toBe(values)
    expect(outLost).toBe(lostValues)
    // Failures buffer must remain empty.
    expect(peekFailures()).toHaveLength(0)
  })

  it('treats an empty migrations array as a no-op', () => {
    const heroConfig = sectionConfig('hero', [textField('heading')], [])
    const hero = sectionInstance('id-1', 'hero', { heading: 'Hello' })

    const configFields: SectionConfigField[] = [sectionsField('content', [heroConfig])]
    const values: Record<string, Field> = { content: [hero] }
    const lostValues: Record<string, Field> = {}

    const { values: out } = migrateFieldsLevel(values, lostValues, configFields)

    const sections = out.content as Section[]
    expect(sections[0]).toBe(hero)
    expect(peekFailures()).toHaveLength(0)
  })
})

// ---------------------------------------------------------------------------
// Case 5: Section instance whose migration fails (target-missing)
// ---------------------------------------------------------------------------

describe('Case 5 — migration failure with section-aware sectionPath', () => {
  it('buffers a failure with sectionPath [handle, id] when destination is missing', () => {
    const brokenConfig = sectionConfig(
      'broken',
      [textField('title')],
      [{ from: 'old', to: 'nonexistent_field' }],
    )
    const instance = sectionInstance('uuid-broken', 'broken', { title: '' }, { old: 'value' })

    const configFields: SectionConfigField[] = [sectionsField('sections', [brokenConfig])]
    const values: Record<string, Field> = { sections: [instance] }
    const lostValues: Record<string, Field> = {}

    migrateFieldsLevel(values, lostValues, configFields)

    const failures = peekFailures()
    expect(failures).toHaveLength(1)
    expect(failures[0]!.reason).toBe('target-missing')
    expect(failures[0]!.sectionPath).toEqual(['broken', 'uuid-broken'])
    expect(failures[0]!.rule).toEqual({ from: 'old', to: 'nonexistent_field' })
  })
})

// ---------------------------------------------------------------------------
// Case 6: Multiple section instances at the same depth
// ---------------------------------------------------------------------------

describe('Case 6 — multiple section instances at the same depth', () => {
  it('migrates each instance independently; one failure does not block another', () => {
    const configA = sectionConfig(
      'section-a',
      [textField('new_field')],
      [{ from: 'old_field', to: 'new_field' }],
    )
    // section-b has a broken migration (destination missing)
    const configB = sectionConfig(
      'section-b',
      [textField('title')],
      [{ from: 'old', to: 'nonexistent_destination' }],
    )
    const configC = sectionConfig(
      'section-c',
      [textField('result')],
      [{ from: 'source', to: 'result' }],
    )

    const sectionA = sectionInstance('id-a', 'section-a', { new_field: '' }, { old_field: 'A-value' })
    const sectionB = sectionInstance('id-b', 'section-b', { title: 'B' }, { old: 'B-lost' })
    const sectionC = sectionInstance('id-c', 'section-c', { result: '' }, { source: 'C-value' })

    const configFields: SectionConfigField[] = [
      sectionsField('content', [configA, configB, configC]),
    ]
    const values: Record<string, Field> = { content: [sectionA, sectionB, sectionC] }
    const lostValues: Record<string, Field> = {}

    const { values: out } = migrateFieldsLevel(values, lostValues, configFields)

    const sections = out.content as Section[]

    // section-a: migration applied successfully
    expect(sections[0]!.values!.new_field).toBe('A-value')
    expect(sections[0]!.lostValues).toBeUndefined()

    // section-b: migration failed (nonexistent destination) — failure buffered,
    // the instance is still returned (the runner leaves values unchanged on failure)
    expect(sections[1]!.values!.title).toBe('B')

    // section-c: migration applied successfully, not blocked by section-b's failure
    expect(sections[2]!.values!.result).toBe('C-value')
    expect(sections[2]!.lostValues).toBeUndefined()

    // Exactly one failure buffered (from section-b)
    const failures = peekFailures()
    expect(failures).toHaveLength(1)
    expect(failures[0]!.sectionPath).toEqual(['section-b', 'id-b'])
  })
})

// ---------------------------------------------------------------------------
// Extra: section instance not matched by config is passed through unchanged
// ---------------------------------------------------------------------------

describe('Unmatched section instance', () => {
  it('passes through a section instance with no matching config unchanged', () => {
    const heroConfig = sectionConfig('hero', [textField('heading')], [{ from: 'old', to: 'heading' }])
    const unknownSection = sectionInstance('id-x', 'unknown-handle', { heading: 'X' }, { old: 'Y' })

    const configFields: SectionConfigField[] = [sectionsField('content', [heroConfig])]
    const values: Record<string, Field> = { content: [unknownSection] }
    const lostValues: Record<string, Field> = {}

    const { values: out } = migrateFieldsLevel(values, lostValues, configFields)

    const sections = out.content as Section[]
    expect(sections[0]).toBe(unknownSection)
    expect(peekFailures()).toHaveLength(0)
  })
})

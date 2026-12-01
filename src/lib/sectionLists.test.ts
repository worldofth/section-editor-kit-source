import { describe, it, expect } from 'vitest'
import { isInlineSection, resolveSections, listsFieldTypes, FIELD_TYPES_LIST } from './sectionLists'
import type { SectionConfig } from '@/types/index'

const minimalConfig: SectionConfig = {
  label: 'Meta Tag',
  handle: 'meta_tag',
  category: 'content',
  fields: [],
}

const configWithFields: SectionConfig = {
  label: 'Meta Tag',
  handle: 'meta_tag',
  category: 'content',
  fields: [
    { label: 'Label', handle: 'label', type: 'text' },
    { label: 'Value', handle: 'value', type: 'text' },
  ],
}

describe('isInlineSection', () => {
  it('returns true for a full SectionConfig object', () => {
    expect(isInlineSection(configWithFields)).toBe(true)
  })

  it('returns true for a minimal SectionConfig object (empty fields)', () => {
    expect(isInlineSection(minimalConfig)).toBe(true)
  })

  it('returns false for a handle-reference string', () => {
    expect(isInlineSection('hero')).toBe(false)
  })

  it('returns false for an empty string', () => {
    expect(isInlineSection('')).toBe(false)
  })

  it('returns false for undefined', () => {
    expect(isInlineSection(undefined)).toBe(false)
  })

  it('returns false for null (via cast)', () => {
    // null is not SectionConfig | string, but callers may pass it inadvertently
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    expect(isInlineSection(null as any)).toBe(false)
  })

  it('narrows type to SectionConfig when true (TypeScript narrowing)', () => {
    const entry: SectionConfig | string = configWithFields
    if (isInlineSection(entry)) {
      // TypeScript should allow accessing .handle here without a cast
      expect(entry.handle).toBe('meta_tag')
    } else {
      throw new Error('Expected isInlineSection to return true')
    }
  })
})

describe('resolveSections (existing behaviour preserved)', () => {
  const heroConfig: SectionConfig = {
    label: 'Hero',
    handle: 'hero',
    category: 'content',
    fields: [],
  }

  const sectionLists = { fieldTypes: [heroConfig] }

  it('returns array as-is when sections is already SectionConfig[]', () => {
    expect(resolveSections([heroConfig], {})).toEqual([heroConfig])
  })

  it('resolves named list key', () => {
    expect(resolveSections('fieldTypes', sectionLists)).toEqual([heroConfig])
  })

  it('resolves single handle string by scanning all lists', () => {
    expect(resolveSections('hero', sectionLists)).toEqual([heroConfig])
  })

  it('returns [] when sections is undefined', () => {
    expect(resolveSections(undefined, {})).toEqual([])
  })

  it('returns [] when handle not found in any list', () => {
    expect(resolveSections('missing', sectionLists)).toEqual([])
  })

  it('resolves a mixed array of inline sections and handle strings', () => {
    const cardConfig: SectionConfig = {
      label: 'Card',
      handle: 'card',
      category: 'content',
      fields: [],
    }
    const mixed = [cardConfig, 'hero'] as unknown as SectionConfig[]
    expect(resolveSections(mixed, sectionLists)).toEqual([cardConfig, heroConfig])
  })

  it('drops unresolvable string handles in a mixed array (keeps inline sections)', () => {
    const mixed = [heroConfig, 'missing'] as unknown as SectionConfig[]
    expect(resolveSections(mixed, sectionLists)).toEqual([heroConfig])
  })
})

describe('listsFieldTypes', () => {
  it('is true only for the field-type named list reference', () => {
    expect(FIELD_TYPES_LIST).toBe('fieldTypes')
    expect(listsFieldTypes('fieldTypes')).toBe(true)
  })

  it('is false for a handle reference, an inline array, or no value', () => {
    expect(listsFieldTypes('hero')).toBe(false)
    expect(listsFieldTypes([minimalConfig])).toBe(false)
    expect(listsFieldTypes(undefined)).toBe(false)
  })
})

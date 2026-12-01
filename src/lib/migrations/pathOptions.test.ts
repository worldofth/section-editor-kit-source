import { describe, it, expect } from 'vitest'
import { getPathOptions } from '@/lib/migrations/pathOptions'
import type { SectionConfig } from '@/types'

// ---------------------------------------------------------------------------
// Minimal fixture helpers
// ---------------------------------------------------------------------------

/** Creates a minimal SectionConfig with the given fields. */
function makeConfig(fields: SectionConfig['fields']): SectionConfig {
  return {
    label: 'Test',
    handle: 'test',
    templatePath: 'sections.test',
    category: 'test',
    fields,
  }
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('getPathOptions', () => {
  it('returns [] for empty fields', () => {
    expect(getPathOptions(makeConfig([]))).toEqual([])
  })

  it('returns a single option for a single primitive text field', () => {
    const config = makeConfig([{ label: 'X', handle: 'x', type: 'text' }])
    expect(getPathOptions(config)).toEqual([{ value: 'x', label: 'x' }])
  })

  it('preserves declaration order for multiple primitive fields', () => {
    const config = makeConfig([
      { label: 'A', handle: 'a', type: 'text' },
      { label: 'B', handle: 'b', type: 'number' },
      { label: 'C', handle: 'c', type: 'select', options: { options: [] } },
    ])
    expect(getPathOptions(config)).toEqual([
      { value: 'a', label: 'a' },
      { value: 'b', label: 'b' },
      { value: 'c', label: 'c' },
    ])
  })

  it('recurses into tabs and emits leaf paths, not the tabs field itself', () => {
    const config = makeConfig([
      {
        label: 'Meta',
        handle: 'meta',
        type: 'tabs',
        fields: [
          {
            label: 'SEO',
            handle: 'seo',
            type: 'tab',
            fields: [{ label: 'Title', handle: 'meta_title', type: 'text' }],
          },
          {
            label: 'Social',
            handle: 'social',
            type: 'tab',
            fields: [{ label: 'OG Title', handle: 'og_title', type: 'text' }],
          },
        ],
      },
    ])
    const options = getPathOptions(config)
    // The `meta` tabs field itself must not appear.
    expect(options.map((o) => o.value)).not.toContain('meta')
    expect(options).toEqual([
      { value: 'meta.seo.meta_title', label: 'meta.seo.meta_title' },
      { value: 'meta.social.og_title', label: 'meta.social.og_title' },
    ])
  })

  it('skips repeater fields entirely (no leaf or sub-path emitted)', () => {
    const config = makeConfig([
      {
        label: 'R',
        handle: 'r',
        type: 'repeater',
        fields: [{ label: 'Sub', handle: 'sub', type: 'text' }],
      },
    ])
    expect(getPathOptions(config)).toEqual([])
  })

  it('skips sections fields entirely', () => {
    const config = makeConfig([
      { label: 'S', handle: 's', type: 'sections', sections: [] },
    ])
    expect(getPathOptions(config)).toEqual([])
  })

  it('skips children fields entirely', () => {
    const config = makeConfig([
      { label: 'C', handle: 'c', type: 'children' },
    ])
    expect(getPathOptions(config)).toEqual([])
  })

  it('returns primitives for a mixed leaf + skipped array config, preserving order', () => {
    const config = makeConfig([
      { label: 'A', handle: 'a', type: 'text' },
      {
        label: 'B',
        handle: 'b',
        type: 'repeater',
        fields: [{ label: 'Sub', handle: 'sub', type: 'text' }],
      },
      { label: 'C', handle: 'c', type: 'number' },
    ])
    expect(getPathOptions(config)).toEqual([
      { value: 'a', label: 'a' },
      { value: 'c', label: 'c' },
    ])
  })

  it('preserves declaration order across mixed leaf + tabs + skipped repeater', () => {
    const config = makeConfig([
      { label: 'A', handle: 'a', type: 'text' },
      {
        label: 'Meta',
        handle: 'meta',
        type: 'tabs',
        fields: [
          {
            label: 'SEO',
            handle: 'seo',
            type: 'tab',
            fields: [{ label: 'Desc', handle: 'desc', type: 'textarea', options: {} }],
          },
        ],
      },
      {
        label: 'R',
        handle: 'r',
        type: 'repeater',
        fields: [{ label: 'Sub', handle: 'sub', type: 'text' }],
      },
      { label: 'D', handle: 'd', type: 'switch' },
    ])
    expect(getPathOptions(config)).toEqual([
      { value: 'a', label: 'a' },
      { value: 'meta.seo.desc', label: 'meta.seo.desc' },
      { value: 'd', label: 'd' },
    ])
  })

  it('handles a variety of primitive field types as leaves', () => {
    const config = makeConfig([
      { label: 'Email', handle: 'email', type: 'email' },
      { label: 'Pass', handle: 'pass', type: 'password' },
      { label: 'Color', handle: 'color', type: 'color' },
      { label: 'Image', handle: 'img', type: 'image' },
      { label: 'Hidden', handle: 'hidden_field', type: 'hidden' },
      { label: 'UUID', handle: 'uuid', type: 'auto-uuid' },
    ])
    const values = getPathOptions(config).map((o) => o.value)
    expect(values).toEqual(['email', 'pass', 'color', 'img', 'hidden_field', 'uuid'])
  })

  it('handles a PostTypeConfig with optional fields (returns [] when fields is absent)', () => {
    // PostTypeConfig has fields?: SectionConfigField[] (optional)
    const config = { sections: ['hero'], preview: false }
    // No fields property — should return []
    expect(getPathOptions(config as Parameters<typeof getPathOptions>[0])).toEqual([])
  })
})

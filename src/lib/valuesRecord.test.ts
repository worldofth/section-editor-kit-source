import { describe, it, expect } from 'vitest'
import { isSectionArray, countSections, extractSections, walkSectionArrays } from '@/lib/valuesRecord'
import type { Field, Section } from '@/types/index'

describe('isSectionArray', () => {
  it('returns true for an array with section-shaped objects', () => {
    const arr = [{ id: '1', handle: 'hero', values: {} }]
    expect(isSectionArray(arr)).toBe(true)
  })

  it('returns false for an empty array', () => {
    expect(isSectionArray([])).toBe(false)
  })

  it('returns false for an array of strings', () => {
    expect(isSectionArray(['a', 'b'])).toBe(false)
  })

  it('returns false for an array of plain objects without handle', () => {
    expect(isSectionArray([{ breakpoint: 'mobile', start: '16px', end: '16px' }])).toBe(false)
  })
})

describe('countSections', () => {
  it('counts sections in a flat values record', () => {
    const values: Record<string, Field> = {
      content: [
        { id: '1', handle: 'hero', values: {} },
        { id: '2', handle: 'cta', values: {} },
      ] as Section[],
    }
    expect(countSections(values)).toBe(2)
  })

  it('counts sections nested inside a compound/tabs object', () => {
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

  it('counts sections at mixed depths', () => {
    const values: Record<string, Field> = {
      sidebar: [
        { id: 's1', handle: 'widget', values: {} },
      ] as Section[],
      page_tabs: {
        __kind: 'tabs',
        content_tab: {
          content: [
            { id: '1', handle: 'hero', values: {} },
          ],
        },
      } as unknown as Field,
    }
    expect(countSections(values)).toBe(2)
  })

  it('returns 0 for empty values record', () => {
    expect(countSections({})).toBe(0)
  })

  it('ignores scalar values', () => {
    const values: Record<string, Field> = {
      title: 'Page Title',
      enabled: 'true',
    }
    expect(countSections(values)).toBe(0)
  })
})

describe('extractSections', () => {
  it('extracts sections from a flat values record', () => {
    const values: Record<string, Field> = {
      content: [
        { id: '1', handle: 'hero', values: { title: 'Hello' } },
      ] as Section[],
    }
    const result = extractSections(values)
    expect(result).toHaveLength(1)
    expect(result[0].id).toBe('1')
  })

  it('extracts sections nested inside tabs/compound objects', () => {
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
    const result = extractSections(values)
    expect(result).toHaveLength(2)
    expect(result.map(s => s.id)).toEqual(['1', '2'])
  })

  it('extracts sections from both flat and nested positions', () => {
    const values: Record<string, Field> = {
      sidebar: [
        { id: 's1', handle: 'widget', values: {} },
      ] as Section[],
      page_tabs: {
        __kind: 'tabs',
        content_tab: {
          main: [
            { id: 'm1', handle: 'hero', values: {} },
          ],
        },
      } as unknown as Field,
    }
    const result = extractSections(values)
    expect(result).toHaveLength(2)
    expect(result.map(s => s.id)).toEqual(['s1', 'm1'])
  })

  it('returns empty array for empty values record', () => {
    expect(extractSections({})).toEqual([])
  })
})

describe('walkSectionArrays', () => {
  it('finds section arrays at the top level', () => {
    const values = {
      content: [
        { id: '1', handle: 'hero', values: {} },
      ],
    }
    const found: Array<[string, unknown[]]> = []
    walkSectionArrays(values, (handle, sections) => {
      found.push([handle, sections])
    })
    expect(found).toHaveLength(1)
    expect(found[0][0]).toBe('content')
  })

  it('recurses into nested objects to find section arrays', () => {
    const values = {
      page_tabs: {
        __kind: 'tabs',
        content_tab: {
          sections_field: [
            { id: '1', handle: 'hero', values: {} },
          ],
        },
      },
    }
    const found: Array<[string, unknown[]]> = []
    walkSectionArrays(values as Record<string, unknown>, (handle, sections) => {
      found.push([handle, sections])
    })
    expect(found).toHaveLength(1)
    expect(found[0][0]).toBe('sections_field')
  })

  it('skips __kind keys', () => {
    const values = {
      page_tabs: {
        __kind: 'tabs',
        content_tab: {
          heading: 'Hello',
        },
      },
    }
    const found: string[] = []
    walkSectionArrays(values as Record<string, unknown>, (handle) => {
      found.push(handle)
    })
    expect(found).toHaveLength(0)
  })

  it('skips non-section arrays (compound values like block-padding)', () => {
    const values = {
      blockPadding: [
        { breakpoint: 'mobile', start: '16px', end: '16px' },
        { breakpoint: 'desktop', start: '32px', end: '32px' },
      ],
    }
    const found: string[] = []
    walkSectionArrays(values as Record<string, unknown>, (handle) => {
      found.push(handle)
    })
    expect(found).toHaveLength(0)
  })

  it('handles deeply nested structures', () => {
    const values = {
      outer: {
        middle: {
          inner: {
            content: [
              { id: '1', handle: 'hero', values: {} },
            ],
          },
        },
      },
    }
    const found: Array<[string, unknown[]]> = []
    walkSectionArrays(values as Record<string, unknown>, (handle, sections) => {
      found.push([handle, sections])
    })
    expect(found).toHaveLength(1)
    expect(found[0][0]).toBe('content')
  })
})

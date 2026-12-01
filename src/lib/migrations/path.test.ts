import { describe, expect, it } from 'vitest'
import { dottedToPath, pathToDotted } from './path'

// Canonical fixture table — must mirror PathTest.php's dataProvider byte-for-byte.
// Any change here must be reflected in PathTest.php and vice-versa.
const fixtures: Array<[string, string, (string | number)[]]> = [
  ['single segment (string)', 'heading', ['heading']],
  ['single segment (numeric)', '0', [0]],
  ['two segments', 'tabs.seo', ['tabs', 'seo']],
  ['three segments, all strings', 'tabs.seo.meta_title', ['tabs', 'seo', 'meta_title']],
  ['mixed strings and numbers', 'fields.2.value', ['fields', 2, 'value']],
  ['underscore in segment', 'old_subhead', ['old_subhead']],
  ['hyphen in segment', 'meta-desc', ['meta-desc']],
]

describe('path utilities', () => {
  describe('canonical fixture round-trips', () => {
    it.each(fixtures)('%s — pathToDotted and dottedToPath', (_desc, dotted, path) => {
      expect(pathToDotted(path)).toBe(dotted)
      expect(dottedToPath(dotted)).toEqual(path)
    })
  })

  describe('empty input round-trips', () => {
    it('empty string → empty path', () => {
      expect(dottedToPath('')).toEqual([])
    })

    it('empty path → empty string', () => {
      expect(pathToDotted([])).toBe('')
    })
  })

  describe('invalid input throws', () => {
    it('throws on leading dot', () => {
      expect(() => dottedToPath('.foo')).toThrow('invalid dotted path: .foo')
    })

    it('throws on trailing dot', () => {
      expect(() => dottedToPath('foo.')).toThrow('invalid dotted path: foo.')
    })
  })
})

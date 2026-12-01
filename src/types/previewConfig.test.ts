import { describe, it, expect } from 'vitest'
import type { PageTypeConfig, PostTypeConfig, SectionConfig } from '@/types/index'

const minimalSection: SectionConfig = {
  label: 'Hero',
  handle: 'hero',
  category: 'content',
  fields: [{ label: 'Heading', handle: 'heading', type: 'text' as const }],
}

describe('PageTypeConfig preview fields', () => {
  it('accepts preview and previewDebounce', () => {
    const config: PageTypeConfig = {
      fields: [{ label: 'Content', handle: 'content', type: 'sections' as const, sections: [minimalSection] }],
      preview: true,
      previewDebounce: 500,
    }

    expect(config.preview).toBe(true)
    expect(config.previewDebounce).toBe(500)
  })

  it('allows preview and previewDebounce to be absent', () => {
    const config: PageTypeConfig = {
      fields: [{ label: 'Content', handle: 'content', type: 'sections' as const, sections: [minimalSection] }],
    }

    expect(config.preview).toBeUndefined()
    expect(config.previewDebounce).toBeUndefined()
  })

  it('allows preview without previewDebounce', () => {
    const config: PageTypeConfig = {
      fields: [{ label: 'Content', handle: 'content', type: 'sections' as const, sections: [minimalSection] }],
      preview: true,
    }

    expect(config.preview).toBe(true)
    expect(config.previewDebounce).toBeUndefined()
  })

  it('allows preview: false', () => {
    const config: PageTypeConfig = {
      fields: [{ label: 'Content', handle: 'content', type: 'sections' as const, sections: [minimalSection] }],
      preview: false,
    }

    expect(config.preview).toBe(false)
  })
})

describe('PostTypeConfig preview fields', () => {
  it('accepts preview and previewDebounce', () => {
    const config: PostTypeConfig = {
      sections: ['hero', 'cta'],
      preview: true,
      previewDebounce: 300,
    }

    expect(config.preview).toBe(true)
    expect(config.previewDebounce).toBe(300)
  })

  it('allows preview and previewDebounce to be absent', () => {
    const config: PostTypeConfig = {
      sections: ['hero'],
    }

    expect(config.preview).toBeUndefined()
    expect(config.previewDebounce).toBeUndefined()
  })
})

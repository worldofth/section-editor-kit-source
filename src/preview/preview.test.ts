import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { initPreview } from './preview'

function setConfig(config: { fragmentUrl: string; postId: number; nonce: string; adminOrigin: string }) {
  const script = document.createElement('script')
  script.type = 'application/json'
  script.setAttribute('data-sek-preview', '')
  script.textContent = JSON.stringify(config)
  document.head.appendChild(script)
}

function createSectionsContainer() {
  const container = document.createElement('div')
  container.setAttribute('data-sek-sections', '')
  document.body.appendChild(container)
  return container
}

// Creates N sibling DIRECT CHILDREN of `parent` sharing the same section id —
// the set-based model's multi-root shape.
function createSectionElements(id: string, contents: string[], parent: HTMLElement): HTMLElement[] {
  return contents.map(content => {
    const div = document.createElement('div')
    div.setAttribute('data-section-id', id)
    div.textContent = content
    parent.appendChild(div)
    return div
  })
}

function createSectionElement(id: string, content: string, parent?: HTMLElement): HTMLElement {
  return createSectionElements(id, [content], parent ?? document.body)[0]
}

function directSectionChildren(container: Element): Element[] {
  return Array.from(container.querySelectorAll(':scope > [data-section-id]'))
}

const defaultConfig = {
  fragmentUrl: '/sekeditor-preview/42/fragments',
  postId: 42,
  nonce: 'test-nonce-123',
  adminOrigin: 'https://admin.example.com',
}

describe('preview', () => {
  let postMessageSpy: ReturnType<typeof vi.spyOn>
  let cleanup: (() => void) | undefined

  beforeEach(() => {
    document.head.innerHTML = ''
    document.body.innerHTML = ''
    postMessageSpy = vi.spyOn(window.parent, 'postMessage')
  })

  afterEach(() => {
    cleanup?.()
    cleanup = undefined
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  describe('initPreview', () => {
    it('sends ready status after initialisation', () => {
      setConfig(defaultConfig)
      cleanup = initPreview()

      expect(postMessageSpy).toHaveBeenCalledWith(
        { type: 'sek:status', status: 'ready' },
        'https://admin.example.com',
      )
    })

    it('cleans up previous initialization on re-entry (idempotent reload)', () => {
      setConfig(defaultConfig)
      // First initialization
      cleanup = initPreview()
      postMessageSpy.mockClear()

      // Second initialization simulates reload: should clean up old handlers
      // and set up new ones (sends ready again)
      cleanup = initPreview()

      expect(postMessageSpy).toHaveBeenCalledWith(
        { type: 'sek:status', status: 'ready' },
        'https://admin.example.com',
      )
      expect(postMessageSpy).toHaveBeenCalledTimes(1)

      // Verify the old message handler was removed: only one handler
      // should process messages (not double-handling)
      postMessageSpy.mockClear()
      const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
        new Response(JSON.stringify({ fragments: {} }), { status: 200 }),
      )

      window.dispatchEvent(
        new MessageEvent('message', {
          data: { type: 'sek:update', sections: [], allSectionIds: [] },
          origin: 'https://admin.example.com',
        }),
      )

      // fetch should be called exactly once (not twice from duplicate handlers)
      return vi.waitFor(() => {
        expect(fetchMock).toHaveBeenCalledTimes(1)
      })
    })

    it('does not send ready when config is missing', () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
      cleanup = initPreview()

      expect(postMessageSpy).not.toHaveBeenCalled()
      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('Missing config script tag'),
      )
    })

    it('does not send ready when config JSON is invalid', () => {
      const script = document.createElement('script')
      script.type = 'application/json'
      script.setAttribute('data-sek-preview', '')
      script.textContent = '{invalid json'
      document.head.appendChild(script)

      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
      cleanup = initPreview()

      expect(postMessageSpy).not.toHaveBeenCalled()
      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('Invalid config JSON'),
      )
    })
  })

  describe('origin validation', () => {
    it('rejects messages from wrong origins', () => {
      setConfig(defaultConfig)
      cleanup = initPreview()
      postMessageSpy.mockClear()

      window.dispatchEvent(
        new MessageEvent('message', {
          data: { type: 'sek:update', sections: [] },
          origin: 'https://evil.example.com',
        }),
      )

      expect(postMessageSpy).not.toHaveBeenCalled()
    })

    it('accepts messages from the configured admin origin', async () => {
      setConfig(defaultConfig)
      cleanup = initPreview()
      postMessageSpy.mockClear()

      const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
        new Response(JSON.stringify({ fragments: {} }), { status: 200 }),
      )

      window.dispatchEvent(
        new MessageEvent('message', {
          data: { type: 'sek:update', sections: [] },
          origin: 'https://admin.example.com',
        }),
      )

      // Wait for async handler
      await vi.waitFor(() => {
        expect(fetchMock).toHaveBeenCalled()
      })
    })
  })

  describe('type prefix filtering', () => {
    it('ignores messages without sek: prefix', () => {
      setConfig(defaultConfig)
      cleanup = initPreview()
      postMessageSpy.mockClear()

      window.dispatchEvent(
        new MessageEvent('message', {
          data: { type: 'other:message' },
          origin: 'https://admin.example.com',
        }),
      )

      expect(postMessageSpy).not.toHaveBeenCalled()
    })

    it('ignores messages with no type', () => {
      setConfig(defaultConfig)
      cleanup = initPreview()
      postMessageSpy.mockClear()

      window.dispatchEvent(
        new MessageEvent('message', {
          data: { foo: 'bar' },
          origin: 'https://admin.example.com',
        }),
      )

      expect(postMessageSpy).not.toHaveBeenCalled()
    })

    it('ignores messages with non-object data', () => {
      setConfig(defaultConfig)
      cleanup = initPreview()
      postMessageSpy.mockClear()

      window.dispatchEvent(
        new MessageEvent('message', {
          data: 'just a string',
          origin: 'https://admin.example.com',
        }),
      )

      expect(postMessageSpy).not.toHaveBeenCalled()
    })
  })

  describe('sek:update handling', () => {
    it('posts section data to fragment endpoint with nonce', async () => {
      setConfig(defaultConfig)
      cleanup = initPreview()
      postMessageSpy.mockClear()

      const sections = [
        { id: 'sec-1', templatePath: 'blocks.hero', handle: 'hero', values: { title: 'Hello' } },
      ]

      const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
        new Response(JSON.stringify({ fragments: {} }), { status: 200 }),
      )

      window.dispatchEvent(
        new MessageEvent('message', {
          data: { type: 'sek:update', sections },
          origin: 'https://admin.example.com',
        }),
      )

      await vi.waitFor(() => {
        expect(fetchMock).toHaveBeenCalledWith(
          '/sekeditor-preview/42/fragments',
          expect.objectContaining({
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'X-WP-Nonce': 'test-nonce-123',
            },
            body: JSON.stringify({ sections }),
            signal: expect.any(AbortSignal),
          }),
        )
      })
    })

    it('sends rendering status before fetch and ready after', async () => {
      setConfig(defaultConfig)
      cleanup = initPreview()
      postMessageSpy.mockClear()

      vi.spyOn(globalThis, 'fetch').mockResolvedValue(
        new Response(JSON.stringify({ fragments: {} }), { status: 200 }),
      )

      window.dispatchEvent(
        new MessageEvent('message', {
          data: { type: 'sek:update', sections: [] },
          origin: 'https://admin.example.com',
        }),
      )

      await vi.waitFor(() => {
        expect(postMessageSpy).toHaveBeenCalledWith(
          { type: 'sek:status', status: 'rendering' },
          'https://admin.example.com',
        )
        expect(postMessageSpy).toHaveBeenCalledWith(
          { type: 'sek:status', status: 'ready' },
          'https://admin.example.com',
        )
      })

      // rendering must come before ready
      const calls = postMessageSpy.mock.calls
      const renderingIndex = calls.findIndex(
        (c: unknown[]) => (c[0] as { status?: string }).status === 'rendering',
      )
      const readyIndex = calls.findIndex(
        (c: unknown[]) => (c[0] as { status?: string }).status === 'ready',
      )
      expect(renderingIndex).toBeLessThan(readyIndex)
    })

    it('updates existing section content by replacing its element set', async () => {
      setConfig(defaultConfig)
      const container = createSectionsContainer()
      createSectionElement('sec-1', 'old content', container)
      createSectionElement('sec-2', 'old content 2', container)
      cleanup = initPreview()

      vi.spyOn(globalThis, 'fetch').mockResolvedValue(
        new Response(
          JSON.stringify({
            fragments: {
              'sec-1': '<div data-section-id="sec-1">new content</div>',
              'sec-2': '<div data-section-id="sec-2">new content 2</div>',
            },
          }),
          { status: 200 },
        ),
      )

      window.dispatchEvent(
        new MessageEvent('message', {
          data: { type: 'sek:update', sections: [], allSectionIds: ['sec-1', 'sec-2'] },
          origin: 'https://admin.example.com',
        }),
      )

      await vi.waitFor(() => {
        expect(container.querySelector('[data-section-id="sec-1"]')?.textContent).toBe('new content')
        expect(container.querySelector('[data-section-id="sec-2"]')?.textContent).toBe('new content 2')
      })

      // Update replaces in place — no duplication.
      expect(container.children).toHaveLength(2)
    })

    it('does not insert new content when allSectionIds is absent from the message', async () => {
      setConfig(defaultConfig)
      const container = createSectionsContainer()
      createSectionElement('sec-1', 'original', container)
      cleanup = initPreview()

      vi.spyOn(globalThis, 'fetch').mockResolvedValue(
        new Response(
          JSON.stringify({
            fragments: {
              'sec-unknown': '<div data-section-id="sec-unknown">new</div>',
            },
          }),
          { status: 200 },
        ),
      )

      window.dispatchEvent(
        new MessageEvent('message', {
          data: { type: 'sek:update', sections: [] },
          origin: 'https://admin.example.com',
        }),
      )

      await vi.waitFor(() => {
        expect(postMessageSpy).toHaveBeenCalledWith(
          { type: 'sek:status', status: 'ready' },
          'https://admin.example.com',
        )
      })

      expect(container.querySelector('[data-section-id="sec-1"]')?.textContent).toBe('original')
      expect(container.querySelector('[data-section-id="sec-unknown"]')).toBeNull()
    })

    it('sends error status on fetch failure', async () => {
      setConfig(defaultConfig)
      cleanup = initPreview()
      postMessageSpy.mockClear()

      vi.spyOn(console, 'error').mockImplementation(() => {})
      vi.spyOn(globalThis, 'fetch').mockResolvedValue(
        new Response('', { status: 500 }),
      )

      window.dispatchEvent(
        new MessageEvent('message', {
          data: { type: 'sek:update', sections: [] },
          origin: 'https://admin.example.com',
        }),
      )

      await vi.waitFor(() => {
        expect(postMessageSpy).toHaveBeenCalledWith(
          expect.objectContaining({
            type: 'sek:status',
            status: 'error',
            error: expect.stringContaining('500'),
          }),
          'https://admin.example.com',
        )
      })
    })

    it('sends error status on network error', async () => {
      setConfig(defaultConfig)
      cleanup = initPreview()
      postMessageSpy.mockClear()

      vi.spyOn(console, 'error').mockImplementation(() => {})
      vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('Network failure'))

      window.dispatchEvent(
        new MessageEvent('message', {
          data: { type: 'sek:update', sections: [] },
          origin: 'https://admin.example.com',
        }),
      )

      await vi.waitFor(() => {
        expect(postMessageSpy).toHaveBeenCalledWith(
          expect.objectContaining({
            type: 'sek:status',
            status: 'error',
            error: 'Network failure',
          }),
          'https://admin.example.com',
        )
      })
    })
  })

  describe('section topology management', () => {
    it('removes DOM elements not in allSectionIds', async () => {
      setConfig(defaultConfig)
      const container = createSectionsContainer()
      createSectionElement('sec-1', 'content 1', container)
      createSectionElement('sec-2', 'content 2', container)
      createSectionElement('sec-3', 'content 3', container)
      cleanup = initPreview()
      postMessageSpy.mockClear()

      vi.spyOn(globalThis, 'fetch').mockResolvedValue(
        new Response(JSON.stringify({ fragments: {} }), { status: 200 }),
      )

      window.dispatchEvent(
        new MessageEvent('message', {
          data: {
            type: 'sek:update',
            sections: [],
            allSectionIds: ['sec-1', 'sec-3'],
          },
          origin: 'https://admin.example.com',
        }),
      )

      await vi.waitFor(() => {
        expect(postMessageSpy).toHaveBeenCalledWith(
          { type: 'sek:status', status: 'ready' },
          'https://admin.example.com',
        )
      })

      expect(container.querySelector('[data-section-id="sec-1"]')).not.toBeNull()
      expect(container.querySelector('[data-section-id="sec-2"]')).toBeNull()
      expect(container.querySelector('[data-section-id="sec-3"]')).not.toBeNull()
    })

    it('inserts a new section when fragment has no matching DOM element', async () => {
      setConfig(defaultConfig)
      const container = createSectionsContainer()
      createSectionElement('sec-1', 'content 1', container)
      cleanup = initPreview()

      vi.spyOn(globalThis, 'fetch').mockResolvedValue(
        new Response(
          JSON.stringify({
            fragments: {
              'sec-2': '<div data-section-id="sec-2">new section</div>',
            },
          }),
          { status: 200 },
        ),
      )

      window.dispatchEvent(
        new MessageEvent('message', {
          data: {
            type: 'sek:update',
            sections: [{ id: 'sec-2', templatePath: 'blocks.text', handle: 'text', values: {} }],
            allSectionIds: ['sec-1', 'sec-2'],
          },
          origin: 'https://admin.example.com',
        }),
      )

      await vi.waitFor(() => {
        const el = container.querySelector('[data-section-id="sec-2"]')
        expect(el).not.toBeNull()
        expect(el?.textContent).toBe('new section')
      })

      // Verify it was inserted after sec-1
      const children = directSectionChildren(container)
      expect(children[0].getAttribute('data-section-id')).toBe('sec-1')
      expect(children[1].getAttribute('data-section-id')).toBe('sec-2')
    })

    it('inserts a new section before an existing sibling', async () => {
      setConfig(defaultConfig)
      const container = createSectionsContainer()
      createSectionElement('sec-2', 'content 2', container)
      cleanup = initPreview()

      vi.spyOn(globalThis, 'fetch').mockResolvedValue(
        new Response(
          JSON.stringify({
            fragments: {
              'sec-1': '<div data-section-id="sec-1">first section</div>',
            },
          }),
          { status: 200 },
        ),
      )

      window.dispatchEvent(
        new MessageEvent('message', {
          data: {
            type: 'sek:update',
            sections: [{ id: 'sec-1', templatePath: 'blocks.hero', handle: 'hero', values: {} }],
            allSectionIds: ['sec-1', 'sec-2'],
          },
          origin: 'https://admin.example.com',
        }),
      )

      await vi.waitFor(() => {
        const el = container.querySelector('[data-section-id="sec-1"]')
        expect(el).not.toBeNull()
      })

      const children = directSectionChildren(container)
      expect(children[0].getAttribute('data-section-id')).toBe('sec-1')
      expect(children[1].getAttribute('data-section-id')).toBe('sec-2')
    })

    it('inserts into an empty container', async () => {
      setConfig(defaultConfig)
      createSectionsContainer()
      cleanup = initPreview()

      vi.spyOn(globalThis, 'fetch').mockResolvedValue(
        new Response(
          JSON.stringify({
            fragments: {
              'sec-1': '<div data-section-id="sec-1">first section</div>',
            },
          }),
          { status: 200 },
        ),
      )

      window.dispatchEvent(
        new MessageEvent('message', {
          data: {
            type: 'sek:update',
            sections: [{ id: 'sec-1', templatePath: 'blocks.hero', handle: 'hero', values: {} }],
            allSectionIds: ['sec-1'],
          },
          origin: 'https://admin.example.com',
        }),
      )

      await vi.waitFor(() => {
        const el = document.querySelector('[data-section-id="sec-1"]')
        expect(el).not.toBeNull()
        expect(el?.textContent).toBe('first section')
      })

      const container = document.querySelector('[data-sek-sections]')
      expect(container?.children).toHaveLength(1)
    })

    it('reorders DOM elements to match allSectionIds', async () => {
      setConfig(defaultConfig)
      const container = createSectionsContainer()
      createSectionElement('sec-1', 'content 1', container)
      createSectionElement('sec-2', 'content 2', container)
      createSectionElement('sec-3', 'content 3', container)
      cleanup = initPreview()
      postMessageSpy.mockClear()

      vi.spyOn(globalThis, 'fetch').mockResolvedValue(
        new Response(JSON.stringify({ fragments: {} }), { status: 200 }),
      )

      window.dispatchEvent(
        new MessageEvent('message', {
          data: {
            type: 'sek:update',
            sections: [],
            allSectionIds: ['sec-3', 'sec-1', 'sec-2'],
          },
          origin: 'https://admin.example.com',
        }),
      )

      await vi.waitFor(() => {
        expect(postMessageSpy).toHaveBeenCalledWith(
          { type: 'sek:status', status: 'ready' },
          'https://admin.example.com',
        )
      })

      const children = directSectionChildren(container)
      expect(children[0].getAttribute('data-section-id')).toBe('sec-3')
      expect(children[1].getAttribute('data-section-id')).toBe('sec-1')
      expect(children[2].getAttribute('data-section-id')).toBe('sec-2')
    })

    it('does not reorder when order already matches', async () => {
      setConfig(defaultConfig)
      const container = createSectionsContainer()
      const el1 = createSectionElement('sec-1', 'content 1', container)
      createSectionElement('sec-2', 'content 2', container)
      cleanup = initPreview()
      postMessageSpy.mockClear()

      // Spy on appendChild to verify it is not called for reordering
      const appendSpy = vi.spyOn(container, 'appendChild')

      vi.spyOn(globalThis, 'fetch').mockResolvedValue(
        new Response(JSON.stringify({ fragments: {} }), { status: 200 }),
      )

      window.dispatchEvent(
        new MessageEvent('message', {
          data: {
            type: 'sek:update',
            sections: [],
            allSectionIds: ['sec-1', 'sec-2'],
          },
          origin: 'https://admin.example.com',
        }),
      )

      await vi.waitFor(() => {
        expect(postMessageSpy).toHaveBeenCalledWith(
          { type: 'sek:status', status: 'ready' },
          'https://admin.example.com',
        )
      })

      // appendChild should not have been called since order is correct
      expect(appendSpy).not.toHaveBeenCalled()

      // Verify order is unchanged
      const children = directSectionChildren(container)
      expect(children[0]).toBe(el1)
    })

    it('handles combined add, remove, and reorder in a single update', async () => {
      setConfig(defaultConfig)
      const container = createSectionsContainer()
      createSectionElement('sec-1', 'content 1', container)
      createSectionElement('sec-2', 'content 2', container)
      createSectionElement('sec-3', 'content 3', container)
      cleanup = initPreview()
      postMessageSpy.mockClear()

      vi.spyOn(globalThis, 'fetch').mockResolvedValue(
        new Response(
          JSON.stringify({
            fragments: {
              'sec-4': '<div data-section-id="sec-4">new section</div>',
            },
          }),
          { status: 200 },
        ),
      )

      // Remove sec-2, add sec-4, reorder to [sec-3, sec-4, sec-1]
      window.dispatchEvent(
        new MessageEvent('message', {
          data: {
            type: 'sek:update',
            sections: [{ id: 'sec-4', templatePath: 'blocks.cta', handle: 'cta', values: {} }],
            allSectionIds: ['sec-3', 'sec-4', 'sec-1'],
          },
          origin: 'https://admin.example.com',
        }),
      )

      await vi.waitFor(() => {
        expect(postMessageSpy).toHaveBeenCalledWith(
          { type: 'sek:status', status: 'ready' },
          'https://admin.example.com',
        )
      })

      // sec-2 should be removed
      expect(container.querySelector('[data-section-id="sec-2"]')).toBeNull()

      // Check final order
      const children = directSectionChildren(container)
      expect(children).toHaveLength(3)
      expect(children[0].getAttribute('data-section-id')).toBe('sec-3')
      expect(children[1].getAttribute('data-section-id')).toBe('sec-4')
      expect(children[2].getAttribute('data-section-id')).toBe('sec-1')
    })
  })

  describe('multi-root sections', () => {
    it('update replaces a multi-root element set as a unit at its position', async () => {
      setConfig(defaultConfig)
      const container = createSectionsContainer()
      createSectionElement('sec-1', 'before 1', container)
      const [g1, g2] = createSectionElements('sec-2', ['group a', 'group b'], container)
      createSectionElement('sec-3', 'before 3', container)
      cleanup = initPreview()

      vi.spyOn(globalThis, 'fetch').mockResolvedValue(
        new Response(
          JSON.stringify({
            fragments: {
              'sec-2':
                '<section data-section-id="sec-2">new a</section>' +
                '<section data-section-id="sec-2">new b</section>' +
                '<section data-section-id="sec-2">new c</section>',
            },
          }),
          { status: 200 },
        ),
      )

      window.dispatchEvent(
        new MessageEvent('message', {
          data: {
            type: 'sek:update',
            sections: [],
            allSectionIds: ['sec-1', 'sec-2', 'sec-3'],
          },
          origin: 'https://admin.example.com',
        }),
      )

      await vi.waitFor(() => {
        expect(container.querySelectorAll(':scope > [data-section-id="sec-2"]')).toHaveLength(3)
      })

      const ids = Array.from(container.children).map(c => c.getAttribute('data-section-id'))
      expect(ids).toEqual(['sec-1', 'sec-2', 'sec-2', 'sec-2', 'sec-3'])
      expect(container.contains(g1)).toBe(false)
      expect(container.contains(g2)).toBe(false)
    })

    it('remove removes an entire multi-root element set', async () => {
      setConfig(defaultConfig)
      const container = createSectionsContainer()
      createSectionElement('sec-1', 'content 1', container)
      createSectionElements('sec-2', ['a', 'b', 'c'], container)
      cleanup = initPreview()

      vi.spyOn(globalThis, 'fetch').mockResolvedValue(
        new Response(JSON.stringify({ fragments: {} }), { status: 200 }),
      )

      window.dispatchEvent(
        new MessageEvent('message', {
          data: { type: 'sek:update', sections: [], allSectionIds: ['sec-1'] },
          origin: 'https://admin.example.com',
        }),
      )

      await vi.waitFor(() => {
        expect(container.querySelectorAll('[data-section-id="sec-2"]')).toHaveLength(0)
      })

      expect(container.querySelector('[data-section-id="sec-1"]')).not.toBeNull()
    })

    it("reorder moves a multi-root group as a unit, preserving intra-group order", async () => {
      setConfig(defaultConfig)
      const container = createSectionsContainer()
      createSectionElement('sec-1', 'content 1', container)
      const [b1, b2] = createSectionElements('sec-2', ['b-first', 'b-second'], container)
      cleanup = initPreview()

      vi.spyOn(globalThis, 'fetch').mockResolvedValue(
        new Response(JSON.stringify({ fragments: {} }), { status: 200 }),
      )

      window.dispatchEvent(
        new MessageEvent('message', {
          data: { type: 'sek:update', sections: [], allSectionIds: ['sec-2', 'sec-1'] },
          origin: 'https://admin.example.com',
        }),
      )

      await vi.waitFor(() => {
        expect(Array.from(container.children)[0].getAttribute('data-section-id')).toBe('sec-2')
      })

      const children = Array.from(container.children)
      expect(children[0]).toBe(b1)
      expect(children[1]).toBe(b2)
      expect(children[2].getAttribute('data-section-id')).toBe('sec-1')
    })

    it("scroll targets the group's first element for a multi-root section", () => {
      setConfig(defaultConfig)
      const container = createSectionsContainer()
      const [f1, f2] = createSectionElements('sec-1', ['first', 'second'], container)
      const scrollSpy1 = vi.spyOn(f1, 'scrollIntoView')
      const scrollSpy2 = vi.spyOn(f2, 'scrollIntoView')
      cleanup = initPreview()

      window.dispatchEvent(
        new MessageEvent('message', {
          data: { type: 'sek:scroll', sectionId: 'sec-1' },
          origin: 'https://admin.example.com',
        }),
      )

      expect(scrollSpy1).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' })
      expect(scrollSpy2).not.toHaveBeenCalled()
    })
  })

  describe('lifecycle contract', () => {
    it('fires destroy while the outgoing DOM is attached and init after the new DOM is attached', async () => {
      setConfig(defaultConfig)
      const container = createSectionsContainer()
      createSectionElement('sec-1', 'old', container)
      cleanup = initPreview()

      let destroyWasAttached: boolean | null = null
      let initWasAttached: boolean | null = null
      vi.stubGlobal('sekDestroy', vi.fn((c: HTMLElement) => { destroyWasAttached = document.contains(c) }))
      vi.stubGlobal('sekInit', vi.fn((c: HTMLElement) => { initWasAttached = document.contains(c) }))

      vi.spyOn(globalThis, 'fetch').mockResolvedValue(
        new Response(
          JSON.stringify({ fragments: { 'sec-1': '<div data-section-id="sec-1">new</div>' } }),
          { status: 200 },
        ),
      )

      window.dispatchEvent(
        new MessageEvent('message', {
          data: { type: 'sek:update', sections: [], allSectionIds: ['sec-1'] },
          origin: 'https://admin.example.com',
        }),
      )

      await vi.waitFor(() => {
        expect(destroyWasAttached).not.toBeNull()
        expect(initWasAttached).not.toBeNull()
      })

      expect(destroyWasAttached).toBe(true)
      expect(initWasAttached).toBe(true)
    })

    it('passes the temp wrapper — not the outer [data-sek-sections] container — as the hook argument', async () => {
      setConfig(defaultConfig)
      const container = createSectionsContainer()
      createSectionElement('sec-1', 'old', container)
      cleanup = initPreview()

      let initArg: HTMLElement | null = null
      vi.stubGlobal('sekInit', vi.fn((c: HTMLElement) => { initArg = c }))

      vi.spyOn(globalThis, 'fetch').mockResolvedValue(
        new Response(
          JSON.stringify({ fragments: { 'sec-1': '<div data-section-id="sec-1">new</div>' } }),
          { status: 200 },
        ),
      )

      window.dispatchEvent(
        new MessageEvent('message', {
          data: { type: 'sek:update', sections: [], allSectionIds: ['sec-1'] },
          origin: 'https://admin.example.com',
        }),
      )

      await vi.waitFor(() => {
        expect(initArg).not.toBeNull()
      })

      expect(initArg).not.toBe(container)
    })

    it('runs all destroys before any insertion, and all inits after all insertions, for a mixed batch', async () => {
      setConfig(defaultConfig)
      const container = createSectionsContainer()
      createSectionElement('sec-1', 'update me', container)
      createSectionElement('sec-2', 'remove me', container)
      cleanup = initPreview()

      const callLog: string[] = []
      vi.stubGlobal('sekDestroy', vi.fn((c: HTMLElement) => { callLog.push(`destroy:${c.textContent}`) }))
      vi.stubGlobal('sekInit', vi.fn((c: HTMLElement) => { callLog.push(`init:${c.textContent}`) }))

      vi.spyOn(globalThis, 'fetch').mockResolvedValue(
        new Response(
          JSON.stringify({
            fragments: {
              'sec-1': '<div data-section-id="sec-1">updated</div>',
              'sec-3': '<div data-section-id="sec-3">inserted</div>',
            },
          }),
          { status: 200 },
        ),
      )

      // sec-1 updated, sec-2 removed (absent from allSectionIds), sec-3 inserted
      window.dispatchEvent(
        new MessageEvent('message', {
          data: {
            type: 'sek:update',
            sections: [],
            allSectionIds: ['sec-1', 'sec-3'],
          },
          origin: 'https://admin.example.com',
        }),
      )

      await vi.waitFor(() => {
        expect(callLog).toHaveLength(4)
      })

      const destroyIndices = callLog
        .map((entry, i) => (entry.startsWith('destroy:') ? i : -1))
        .filter(i => i >= 0)
      const initIndices = callLog
        .map((entry, i) => (entry.startsWith('init:') ? i : -1))
        .filter(i => i >= 0)

      // destroy fires for both sec-1's outgoing set (update) and sec-2's
      // outgoing set (removal); init fires for sec-1's new content and
      // sec-3's new content.
      expect(destroyIndices).toHaveLength(2)
      expect(initIndices).toHaveLength(2)

      const lastDestroyIndex = Math.max(...destroyIndices)
      const firstInitIndex = Math.min(...initIndices)
      expect(lastDestroyIndex).toBeLessThan(firstInitIndex)

      expect(container.querySelector('[data-section-id="sec-2"]')).toBeNull()
      expect(container.querySelector('[data-section-id="sec-1"]')?.textContent).toBe('updated')
      expect(container.querySelector('[data-section-id="sec-3"]')?.textContent).toBe('inserted')
    })

    it('dispatches bubbling sek:init/sek:destroy CustomEvents with detail.container set to the temp wrapper', async () => {
      setConfig(defaultConfig)
      const container = createSectionsContainer()
      createSectionElement('sec-1', 'old', container)
      cleanup = initPreview()

      const initEvents: CustomEvent[] = []
      const destroyEvents: CustomEvent[] = []
      const onInit = (e: Event) => initEvents.push(e as CustomEvent)
      const onDestroy = (e: Event) => destroyEvents.push(e as CustomEvent)
      document.addEventListener('sek:init', onInit)
      document.addEventListener('sek:destroy', onDestroy)

      try {
        vi.spyOn(globalThis, 'fetch').mockResolvedValue(
          new Response(
            JSON.stringify({ fragments: { 'sec-1': '<div data-section-id="sec-1">new</div>' } }),
            { status: 200 },
          ),
        )

        window.dispatchEvent(
          new MessageEvent('message', {
            data: { type: 'sek:update', sections: [], allSectionIds: ['sec-1'] },
            origin: 'https://admin.example.com',
          }),
        )

        await vi.waitFor(() => {
          expect(initEvents).toHaveLength(1)
          expect(destroyEvents).toHaveLength(1)
        })

        expect(initEvents[0].bubbles).toBe(true)
        expect(destroyEvents[0].bubbles).toBe(true)
        expect((initEvents[0].detail as { container: HTMLElement }).container).toBeInstanceOf(HTMLElement)
        expect((destroyEvents[0].detail as { container: HTMLElement }).container).toBeInstanceOf(HTMLElement)
      } finally {
        document.removeEventListener('sek:init', onInit)
        document.removeEventListener('sek:destroy', onDestroy)
      }
    })

    it('completes mutations and dispatches CustomEvents when window.sekInit/sekDestroy are undefined', async () => {
      setConfig(defaultConfig)
      const container = createSectionsContainer()
      createSectionElement('sec-1', 'old', container)
      cleanup = initPreview()
      // Deliberately no vi.stubGlobal for sekInit/sekDestroy — hooks absent.

      const initEvents: Event[] = []
      const onInit = (e: Event) => initEvents.push(e)
      document.addEventListener('sek:init', onInit)

      try {
        vi.spyOn(globalThis, 'fetch').mockResolvedValue(
          new Response(
            JSON.stringify({ fragments: { 'sec-1': '<div data-section-id="sec-1">new</div>' } }),
            { status: 200 },
          ),
        )

        expect(() => {
          window.dispatchEvent(
            new MessageEvent('message', {
              data: { type: 'sek:update', sections: [], allSectionIds: ['sec-1'] },
              origin: 'https://admin.example.com',
            }),
          )
        }).not.toThrow()

        await vi.waitFor(() => {
          expect(container.querySelector('[data-section-id="sec-1"]')?.textContent).toBe('new')
        })

        expect(initEvents).toHaveLength(1)
      } finally {
        document.removeEventListener('sek:init', onInit)
      }
    })
  })

  describe('tracked-id removal scoping', () => {
    it('never removes an untracked anchor — a late-added container child or one nested inside a section fragment', async () => {
      setConfig(defaultConfig)
      const container = createSectionsContainer()
      createSectionElement('sec-1', 'content 1', container)
      cleanup = initPreview()

      // Added after initPreview() ran — never seeded, never sent in any message.
      const lateUntracked = document.createElement('div')
      lateUntracked.setAttribute('data-section-id', 'untracked-late')
      lateUntracked.textContent = 'added after init, never referenced'
      container.appendChild(lateUntracked)

      vi.spyOn(globalThis, 'fetch').mockResolvedValue(
        new Response(
          JSON.stringify({
            fragments: {
              // sec-1's own fragment nests a DIFFERENT anchor deep inside its
              // markup — structurally unreachable since every mutation path
              // queries :scope > [data-section-id] against the container.
              'sec-1':
                '<div data-section-id="sec-1"><div class="widget"><span data-section-id="nested-untracked">nested</span></div></div>',
            },
          }),
          { status: 200 },
        ),
      )

      // sec-1 is the only tracked section in this topology — exercises the
      // remove path against every id not present in allSectionIds.
      window.dispatchEvent(
        new MessageEvent('message', {
          data: { type: 'sek:update', sections: [], allSectionIds: ['sec-1'] },
          origin: 'https://admin.example.com',
        }),
      )

      await vi.waitFor(() => {
        expect(container.querySelector('[data-section-id="sec-1"]')?.textContent).toContain('nested')
      })

      expect(container.querySelector(':scope > [data-section-id="untracked-late"]')).not.toBeNull()
      expect(container.querySelector('[data-section-id="nested-untracked"]')).not.toBeNull()
    })
  })

  describe('fallback-fragment handling', () => {
    it('inserts a legacy single-wrapper-shaped fragment as a one-element set', async () => {
      setConfig(defaultConfig)
      const container = createSectionsContainer()
      cleanup = initPreview()

      vi.spyOn(globalThis, 'fetch').mockResolvedValue(
        new Response(
          JSON.stringify({
            fragments: { 'sec-1': '<div data-section-id="sec-1">fallback content</div>' },
            warnings: [
              {
                sectionId: 'sec-1',
                templatePath: 'blocks.unmarked',
                message:
                  'Section template "blocks.unmarked" does not emit its data-section-id anchor — add {!! $sekAttr !!} to its top-level element.',
              },
            ],
          }),
          { status: 200 },
        ),
      )

      window.dispatchEvent(
        new MessageEvent('message', {
          data: {
            type: 'sek:update',
            sections: [{ id: 'sec-1', templatePath: 'blocks.unmarked', handle: 'unmarked', values: {} }],
            allSectionIds: ['sec-1'],
          },
          origin: 'https://admin.example.com',
        }),
      )

      await vi.waitFor(() => {
        const els = container.querySelectorAll(':scope > [data-section-id="sec-1"]')
        expect(els).toHaveLength(1)
        expect(els[0].textContent).toBe('fallback content')
      })
    })

    it('updates a fallback-wrapped section cleanly on a later update', async () => {
      setConfig(defaultConfig)
      const container = createSectionsContainer()
      createSectionElement('sec-1', 'fallback content', container)
      cleanup = initPreview()

      vi.spyOn(globalThis, 'fetch').mockResolvedValue(
        new Response(
          JSON.stringify({
            fragments: { 'sec-1': '<div data-section-id="sec-1">fallback content v2</div>' },
            warnings: [
              { sectionId: 'sec-1', templatePath: 'blocks.unmarked', message: 'still unmarked' },
            ],
          }),
          { status: 200 },
        ),
      )

      window.dispatchEvent(
        new MessageEvent('message', {
          data: {
            type: 'sek:update',
            sections: [{ id: 'sec-1', templatePath: 'blocks.unmarked', handle: 'unmarked', values: {} }],
            allSectionIds: ['sec-1'],
          },
          origin: 'https://admin.example.com',
        }),
      )

      await vi.waitFor(() => {
        const els = container.querySelectorAll(':scope > [data-section-id="sec-1"]')
        expect(els).toHaveLength(1)
        expect(els[0].textContent).toBe('fallback content v2')
      })
    })

    it('removes a fallback-wrapped section cleanly', async () => {
      setConfig(defaultConfig)
      const container = createSectionsContainer()
      createSectionElement('sec-1', 'fallback content', container)
      cleanup = initPreview()

      vi.spyOn(globalThis, 'fetch').mockResolvedValue(
        new Response(JSON.stringify({ fragments: {} }), { status: 200 }),
      )

      window.dispatchEvent(
        new MessageEvent('message', {
          data: { type: 'sek:update', sections: [], allSectionIds: [] },
          origin: 'https://admin.example.com',
        }),
      )

      await vi.waitFor(() => {
        expect(container.querySelector('[data-section-id="sec-1"]')).toBeNull()
      })
    })
  })

  describe('post-load rider (jQuery feature-detection)', () => {
    it('triggers jQuery(document.body).trigger("post-load") once per mutating batch when jQuery is stubbed', async () => {
      setConfig(defaultConfig)
      const container = createSectionsContainer()
      createSectionElement('sec-1', 'content 1', container)
      cleanup = initPreview()

      const trigger = vi.fn()
      const jqFn = vi.fn(() => ({ trigger }))
      vi.stubGlobal('jQuery', jqFn)

      vi.spyOn(globalThis, 'fetch').mockResolvedValue(
        new Response(
          JSON.stringify({ fragments: { 'sec-1': '<div data-section-id="sec-1">new</div>' } }),
          { status: 200 },
        ),
      )

      window.dispatchEvent(
        new MessageEvent('message', {
          data: { type: 'sek:update', sections: [], allSectionIds: ['sec-1'] },
          origin: 'https://admin.example.com',
        }),
      )

      await vi.waitFor(() => {
        expect(trigger).toHaveBeenCalledTimes(1)
      })
      expect(jqFn).toHaveBeenCalledWith(document.body)
      expect(trigger).toHaveBeenCalledWith('post-load')
    })

    it('does not throw when jQuery is not present', async () => {
      setConfig(defaultConfig)
      const container = createSectionsContainer()
      createSectionElement('sec-1', 'content 1', container)
      cleanup = initPreview()

      vi.spyOn(globalThis, 'fetch').mockResolvedValue(
        new Response(
          JSON.stringify({ fragments: { 'sec-1': '<div data-section-id="sec-1">new</div>' } }),
          { status: 200 },
        ),
      )

      expect(() => {
        window.dispatchEvent(
          new MessageEvent('message', {
            data: { type: 'sek:update', sections: [], allSectionIds: ['sec-1'] },
            origin: 'https://admin.example.com',
          }),
        )
      }).not.toThrow()

      await vi.waitFor(() => {
        expect(container.querySelector('[data-section-id="sec-1"]')?.textContent).toBe('new')
      })
    })

    it('does not trigger post-load for a reorder-only batch', async () => {
      setConfig(defaultConfig)
      const container = createSectionsContainer()
      createSectionElement('sec-1', 'content 1', container)
      createSectionElement('sec-2', 'content 2', container)
      cleanup = initPreview()

      const trigger = vi.fn()
      vi.stubGlobal('jQuery', vi.fn(() => ({ trigger })))

      vi.spyOn(globalThis, 'fetch').mockResolvedValue(
        new Response(JSON.stringify({ fragments: {} }), { status: 200 }),
      )

      window.dispatchEvent(
        new MessageEvent('message', {
          data: { type: 'sek:update', sections: [], allSectionIds: ['sec-2', 'sec-1'] },
          origin: 'https://admin.example.com',
        }),
      )

      await vi.waitFor(() => {
        expect(directSectionChildren(container)[0].getAttribute('data-section-id')).toBe('sec-2')
      })

      expect(trigger).not.toHaveBeenCalled()
    })
  })

  describe('warnings consumption', () => {
    it('logs one console.warn per warnings entry, prefixed with [SEK Preview]', async () => {
      setConfig(defaultConfig)
      cleanup = initPreview()
      const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})

      vi.spyOn(globalThis, 'fetch').mockResolvedValue(
        new Response(
          JSON.stringify({
            fragments: {},
            warnings: [
              {
                sectionId: 'sec-1',
                templatePath: 'blocks.hero',
                message:
                  'Section template "blocks.hero" does not emit its data-section-id anchor — add {!! $sekAttr !!} to its top-level element.',
              },
              {
                sectionId: 'sec-2',
                templatePath: 'blocks.cta',
                message:
                  'Section template "blocks.cta" does not emit its data-section-id anchor — add {!! $sekAttr !!} to its top-level element.',
              },
            ],
          }),
          { status: 200 },
        ),
      )

      window.dispatchEvent(
        new MessageEvent('message', {
          data: { type: 'sek:update', sections: [] },
          origin: 'https://admin.example.com',
        }),
      )

      await vi.waitFor(() => {
        expect(warnSpy).toHaveBeenCalledTimes(2)
      })
      expect(warnSpy.mock.calls[0][0]).toContain('[SEK Preview]')
      expect(warnSpy.mock.calls[0][0]).toContain('blocks.hero')
      expect(warnSpy.mock.calls[1][0]).toContain('blocks.cta')
    })

    it('does not warn when the warnings key is absent', async () => {
      setConfig(defaultConfig)
      cleanup = initPreview()
      const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})

      vi.spyOn(globalThis, 'fetch').mockResolvedValue(
        new Response(JSON.stringify({ fragments: {} }), { status: 200 }),
      )

      window.dispatchEvent(
        new MessageEvent('message', {
          data: { type: 'sek:update', sections: [] },
          origin: 'https://admin.example.com',
        }),
      )

      await vi.waitFor(() => {
        expect(postMessageSpy).toHaveBeenCalledWith(
          { type: 'sek:status', status: 'ready' },
          'https://admin.example.com',
        )
      })
      expect(warnSpy).not.toHaveBeenCalled()
    })
  })

  describe('reorder identity preservation', () => {
    it('reorder-only message performs no destroy/init/post-load and moves the same DOM nodes', async () => {
      setConfig(defaultConfig)
      const container = createSectionsContainer()
      const el1 = createSectionElement('sec-1', 'content 1', container)
      const el2 = createSectionElement('sec-2', 'content 2', container)
      const el3 = createSectionElement('sec-3', 'content 3', container)
      cleanup = initPreview()

      const destroySpy = vi.fn()
      const initSpy = vi.fn()
      vi.stubGlobal('sekDestroy', destroySpy)
      vi.stubGlobal('sekInit', initSpy)
      const trigger = vi.fn()
      vi.stubGlobal('jQuery', vi.fn(() => ({ trigger })))

      vi.spyOn(globalThis, 'fetch').mockResolvedValue(
        new Response(JSON.stringify({ fragments: {} }), { status: 200 }),
      )

      window.dispatchEvent(
        new MessageEvent('message', {
          data: { type: 'sek:update', sections: [], allSectionIds: ['sec-3', 'sec-1', 'sec-2'] },
          origin: 'https://admin.example.com',
        }),
      )

      await vi.waitFor(() => {
        expect(directSectionChildren(container)[0].getAttribute('data-section-id')).toBe('sec-3')
      })

      const children = directSectionChildren(container)
      expect(children[0]).toBe(el3)
      expect(children[1]).toBe(el1)
      expect(children[2]).toBe(el2)

      expect(destroySpy).not.toHaveBeenCalled()
      expect(initSpy).not.toHaveBeenCalled()
      expect(trigger).not.toHaveBeenCalled()
    })
  })

  describe('sek:scroll handling', () => {
    it('scrolls to the section element when not rendering', () => {
      setConfig(defaultConfig)
      const container = createSectionsContainer()
      const el = createSectionElement('sec-1', 'content', container)
      const scrollSpy = vi.spyOn(el, 'scrollIntoView')
      cleanup = initPreview()

      window.dispatchEvent(
        new MessageEvent('message', {
          data: { type: 'sek:scroll', sectionId: 'sec-1' },
          origin: 'https://admin.example.com',
        }),
      )

      expect(scrollSpy).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' })
    })

    it('stores pending scroll when element does not exist yet and executes after next update creates it', async () => {
      setConfig(defaultConfig)
      const container = createSectionsContainer()
      cleanup = initPreview()

      // Capture rAF callbacks to control execution timing
      const rafCallbacks: FrameRequestCallback[] = []
      vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
        rafCallbacks.push(cb)
        return rafCallbacks.length
      })

      // Scroll to a section that doesn't exist yet — gets stored as pendingScrollTarget
      window.dispatchEvent(
        new MessageEvent('message', {
          data: { type: 'sek:scroll', sectionId: 'sec-new' },
          origin: 'https://admin.example.com',
        }),
      )

      // Now an update arrives that creates the section element
      vi.spyOn(globalThis, 'fetch').mockResolvedValue(
        new Response(
          JSON.stringify({
            fragments: {
              'sec-new': '<div data-section-id="sec-new">new content</div>',
            },
          }),
          { status: 200 },
        ),
      )

      window.dispatchEvent(
        new MessageEvent('message', {
          data: {
            type: 'sek:update',
            sections: [{ id: 'sec-new', templatePath: 'blocks.hero', handle: 'hero', values: {} }],
            allSectionIds: ['sec-new'],
          },
          origin: 'https://admin.example.com',
        }),
      )

      // Wait for the update to complete and rAF to be queued
      await vi.waitFor(() => {
        expect(rafCallbacks.length).toBeGreaterThan(0)
      })

      // The element now exists in the DOM (created by the update)
      const el = container.querySelector('[data-section-id="sec-new"]')!
      expect(el).not.toBeNull()
      const scrollSpy = vi.spyOn(el, 'scrollIntoView')

      // Fire the rAF callback — flushQueuedScroll picks up the pendingScrollTarget
      rafCallbacks[rafCallbacks.length - 1](0)

      expect(scrollSpy).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' })
    })

    it('does not throw when scroll target never appears', () => {
      setConfig(defaultConfig)
      cleanup = initPreview()

      // Should not throw
      window.dispatchEvent(
        new MessageEvent('message', {
          data: { type: 'sek:scroll', sectionId: 'nonexistent' },
          origin: 'https://admin.example.com',
        }),
      )
    })

    it('queues scroll during rendering and executes after render completes', async () => {
      setConfig(defaultConfig)
      const container = createSectionsContainer()
      const el = createSectionElement('sec-1', 'content', container)
      const scrollSpy = vi.spyOn(el, 'scrollIntoView')
      cleanup = initPreview()

      // Control when fetch resolves
      let resolveFetch!: (value: Response) => void
      vi.spyOn(globalThis, 'fetch').mockReturnValue(
        new Promise((resolve) => { resolveFetch = resolve }),
      )

      // Mock requestAnimationFrame to call callback synchronously
      const rafSpy = vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
        cb(0)
        return 0
      })

      // Start a render
      window.dispatchEvent(
        new MessageEvent('message', {
          data: { type: 'sek:update', sections: [] },
          origin: 'https://admin.example.com',
        }),
      )

      // Send scroll while render is in flight
      window.dispatchEvent(
        new MessageEvent('message', {
          data: { type: 'sek:scroll', sectionId: 'sec-1' },
          origin: 'https://admin.example.com',
        }),
      )

      // Scroll should NOT have happened yet
      expect(scrollSpy).not.toHaveBeenCalled()

      // Resolve the fetch to complete the render
      resolveFetch(new Response(JSON.stringify({ fragments: {} }), { status: 200 }))

      await vi.waitFor(() => {
        expect(scrollSpy).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' })
      })

      expect(rafSpy).toHaveBeenCalled()
    })

    it('only executes the last queued scroll (last-write-wins)', async () => {
      setConfig(defaultConfig)
      const container = createSectionsContainer()
      const el1 = createSectionElement('sec-1', 'content 1', container)
      const el2 = createSectionElement('sec-2', 'content 2', container)
      const scrollSpy1 = vi.spyOn(el1, 'scrollIntoView')
      const scrollSpy2 = vi.spyOn(el2, 'scrollIntoView')
      cleanup = initPreview()

      let resolveFetch!: (value: Response) => void
      vi.spyOn(globalThis, 'fetch').mockReturnValue(
        new Promise((resolve) => { resolveFetch = resolve }),
      )

      vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
        cb(0)
        return 0
      })

      // Start a render
      window.dispatchEvent(
        new MessageEvent('message', {
          data: { type: 'sek:update', sections: [] },
          origin: 'https://admin.example.com',
        }),
      )

      // Send multiple scroll messages during render
      window.dispatchEvent(
        new MessageEvent('message', {
          data: { type: 'sek:scroll', sectionId: 'sec-1' },
          origin: 'https://admin.example.com',
        }),
      )
      window.dispatchEvent(
        new MessageEvent('message', {
          data: { type: 'sek:scroll', sectionId: 'sec-2' },
          origin: 'https://admin.example.com',
        }),
      )

      // Resolve the fetch
      resolveFetch(new Response(JSON.stringify({ fragments: {} }), { status: 200 }))

      await vi.waitFor(() => {
        expect(scrollSpy2).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' })
      })

      // First scroll target should NOT have been scrolled to
      expect(scrollSpy1).not.toHaveBeenCalled()
    })

    it('flushes queued scroll via requestAnimationFrame for paint timing', async () => {
      setConfig(defaultConfig)
      const container = createSectionsContainer()
      const el = createSectionElement('sec-1', 'content', container)
      const scrollSpy = vi.spyOn(el, 'scrollIntoView')
      cleanup = initPreview()

      let resolveFetch!: (value: Response) => void
      vi.spyOn(globalThis, 'fetch').mockReturnValue(
        new Promise((resolve) => { resolveFetch = resolve }),
      )

      // Capture rAF callbacks without executing them
      const rafCallbacks: FrameRequestCallback[] = []
      vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
        rafCallbacks.push(cb)
        return rafCallbacks.length
      })

      // Start render, then queue scroll
      window.dispatchEvent(
        new MessageEvent('message', {
          data: { type: 'sek:update', sections: [] },
          origin: 'https://admin.example.com',
        }),
      )
      window.dispatchEvent(
        new MessageEvent('message', {
          data: { type: 'sek:scroll', sectionId: 'sec-1' },
          origin: 'https://admin.example.com',
        }),
      )

      // Complete the render
      resolveFetch(new Response(JSON.stringify({ fragments: {} }), { status: 200 }))

      // Wait for render to finish and rAF to be queued
      await vi.waitFor(() => {
        expect(rafCallbacks).toHaveLength(1)
      })

      // Scroll should NOT have happened yet (rAF not fired)
      expect(scrollSpy).not.toHaveBeenCalled()

      // Fire the rAF callback
      rafCallbacks[0](0)

      expect(scrollSpy).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' })
    })
  })

  describe('navigation prevention', () => {
    it('sets window.onbeforeunload to a function that returns false', () => {
      setConfig(defaultConfig)
      cleanup = initPreview()

      expect(typeof window.onbeforeunload).toBe('function')
      expect(window.onbeforeunload!.call(window, new Event('beforeunload') as BeforeUnloadEvent)).toBe(false)
    })

    it('sets window.onbeforeunload to null on cleanup', () => {
      setConfig(defaultConfig)
      cleanup = initPreview()
      cleanup!()
      cleanup = undefined

      expect(window.onbeforeunload).toBeNull()
    })

    it('intercepts clicks on anchor elements and prevents default', () => {
      setConfig(defaultConfig)
      cleanup = initPreview()

      const anchor = document.createElement('a')
      anchor.href = 'https://example.com'
      document.body.appendChild(anchor)

      const clickEvent = new MouseEvent('click', { bubbles: true, cancelable: true })
      const preventDefaultSpy = vi.spyOn(clickEvent, 'preventDefault')

      anchor.dispatchEvent(clickEvent)

      expect(preventDefaultSpy).toHaveBeenCalled()
      anchor.remove()
    })

    it('intercepts clicks on elements nested inside anchors', () => {
      setConfig(defaultConfig)
      cleanup = initPreview()

      const anchor = document.createElement('a')
      anchor.href = 'https://example.com'
      const span = document.createElement('span')
      span.textContent = 'Click me'
      anchor.appendChild(span)
      document.body.appendChild(anchor)

      const clickEvent = new MouseEvent('click', { bubbles: true, cancelable: true })
      const preventDefaultSpy = vi.spyOn(clickEvent, 'preventDefault')

      span.dispatchEvent(clickEvent)

      expect(preventDefaultSpy).toHaveBeenCalled()
      anchor.remove()
    })

    it('does not prevent default for clicks on non-anchor elements', () => {
      setConfig(defaultConfig)
      cleanup = initPreview()

      const button = document.createElement('button')
      document.body.appendChild(button)

      const clickEvent = new MouseEvent('click', { bubbles: true, cancelable: true })
      const preventDefaultSpy = vi.spyOn(clickEvent, 'preventDefault')

      button.dispatchEvent(clickEvent)

      expect(preventDefaultSpy).not.toHaveBeenCalled()
      button.remove()
    })

    it('removes click handler on cleanup', () => {
      setConfig(defaultConfig)
      cleanup = initPreview()
      cleanup!()
      cleanup = undefined

      const anchor = document.createElement('a')
      anchor.href = 'https://example.com'
      document.body.appendChild(anchor)

      const clickEvent = new MouseEvent('click', { bubbles: true, cancelable: true })
      const preventDefaultSpy = vi.spyOn(clickEvent, 'preventDefault')

      anchor.dispatchEvent(clickEvent)

      expect(preventDefaultSpy).not.toHaveBeenCalled()
      anchor.remove()
    })
  })
})

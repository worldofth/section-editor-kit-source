import { act } from 'react'
import { waitFor } from '@testing-library/react'
import { vi } from 'vitest'
import type { Root } from 'react-dom/client'
import { initSectionEditors } from './bootstrap'
import { registerSectionList, resetEditorEffectsForTests, resetFieldComponentsForTests, resetSectionListsForTests, resetSelectorTabsForTests } from './registries'
import { reconcileValues } from '@/lib/sectionsDataLayer'
import type { Field, PageTypeConfig, Section, SectionConfig } from '@/types/index'

// initSectionEditors() creates its React roots internally and returns no handle.
// Record them so afterEach can unmount them: a mounted tree keeps the providers'
// timers (ValidationProvider debounce, WordPressProvider wp.media poll) alive,
// and one firing after jsdom teardown is an unhandled `window is not defined`.
const mountedRoots = vi.hoisted(() => [] as Root[])
vi.mock('react-dom/client', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-dom/client')>()
  return {
    ...actual,
    createRoot: ((...args: Parameters<typeof actual.createRoot>) => {
      const root = actual.createRoot(...args)
      mountedRoots.push(root)
      return root
    }) as typeof actual.createRoot,
  }
})

/**
 * initSectionEditors() end to end on a real `.sek-editor` container: parse,
 * reconcile against getSectionLists(...), mount App, and read back what the
 * editor writes into the container's hidden input. The hidden input is the
 * save path: HiddenInput serialises the editor state into it on every change,
 * WordPress posts it as `sekeditor_data`, and PostMeta::save() stores it as the
 * `_sekeditor_data` post meta (verbatim for users with unfiltered_html).
 */

const heroConfig: SectionConfig = {
  handle: 'hero',
  label: 'Hero',
  category: 'content',
  fields: [{ handle: 'heading', label: 'Heading', type: 'text' }],
}

// A section type that only a registered list provides (an extension's
// synthetic wrapper): the page config's sections field does not list it.
const wrapperConfig: SectionConfig = {
  handle: '__probe_wrapper__',
  label: 'Probe wrapper',
  category: '__internal__',
  fields: [{ handle: 'reference', label: 'Reference', type: 'text' }],
}
const WRAPPER_LIST = '__probeWrapperList'

const pageConfig: PageTypeConfig = {
  fields: [{ handle: 'content', label: 'Content', type: 'sections', sections: [heroConfig] }],
}

const cmsData = {
  postId: 1,
  restUrl: '',
  adminUrl: '/wp-admin/',
  nonce: '',
  capabilities: { upload_files: false, edit_theme_options: false, list_users: false, edit_posts: true },
  extensions: {},
  googleMapsKey: '',
  googleMapsMapId: '',
}

const SAVED_REFERENCE = 'probe-ref-1'

const savedValues = {
  content: [
    { id: 'hero-1', handle: 'hero', values: { heading: 'Welcome' } },
    { id: 'pw-1', handle: '__probe_wrapper__', values: { reference: SAVED_REFERENCE } },
  ],
}

/** Builds one editor container and records every value the editor writes to its hidden input. */
function mountContainer(savedJson: string): { writes: string[] } {
  document.body.innerHTML = ''
  const container = document.createElement('div')
  container.className = 'sek-editor'
  container.dataset.postType = 'page'
  container.dataset.fieldId = 'sekeditor_data'

  const configScript = document.createElement('script')
  configScript.type = 'application/json'
  configScript.setAttribute('data-config', '')
  configScript.textContent = JSON.stringify(pageConfig)

  const cmsScript = document.createElement('script')
  cmsScript.type = 'application/json'
  cmsScript.setAttribute('data-cms', '')
  cmsScript.textContent = JSON.stringify(cmsData)

  const input = document.createElement('input')
  input.type = 'hidden'
  input.name = 'sekeditor_data'
  input.value = savedJson

  const writes: string[] = []
  const valueDescriptor = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!
  Object.defineProperty(input, 'value', {
    configurable: true,
    get() {
      return valueDescriptor.get!.call(this)
    },
    set(next: string) {
      writes.push(next)
      valueDescriptor.set!.call(this, next)
    },
  })

  const root = document.createElement('div')
  root.className = 'sek-editor__root'

  container.append(configScript, cmsScript, input, root)
  document.body.append(container)
  return { writes }
}

/** Runs the real bootstrap and returns the section array the editor wrote back (the save payload). */
async function initAndReadSavedSections(savedJson: string): Promise<{ written: string; sections: Section[] }> {
  const { writes } = mountContainer(savedJson)
  await act(async () => {
    initSectionEditors()
  })
  await waitFor(() => expect(writes.length).toBeGreaterThan(0))
  const written = writes[writes.length - 1]
  const parsed = JSON.parse(written) as Record<string, Field>
  return { written, sections: parsed.content as Section[] }
}

beforeEach(() => {
  // Silence the DEV-mode mount and HiddenInput diagnostics.
  vi.spyOn(console, 'log').mockImplementation(() => {})
  vi.spyOn(console, 'group').mockImplementation(() => {})
  vi.spyOn(console, 'groupEnd').mockImplementation(() => {})
})

afterEach(async () => {
  await act(async () => {
    for (const root of mountedRoots.splice(0)) root.unmount()
  })
  vi.restoreAllMocks()
  resetSectionListsForTests()
  resetFieldComponentsForTests()
  resetSelectorTabsForTests()
  resetEditorEffectsForTests()
})

describe('initSectionEditors — section lists come from the registry', () => {
  it('with nothing registered a saved section of a registered-only type reconciles to a preserved lost-value stub', async () => {
    const { sections } = await initAndReadSavedSections(JSON.stringify(savedValues))

    expect(sections.map((s) => s.handle)).toEqual(['hero', '__probe_wrapper__'])
    const stub = sections[1]
    expect(stub.id).toBe('pw-1')
    expect(stub.values).toBeUndefined()
    expect(stub.lostValues).toEqual({ reference: SAVED_REFERENCE })
    // The YAML-derived section is untouched.
    expect(sections[0].values).toEqual({ heading: 'Welcome' })
  })

  it('the stub and its value survive the save write-back and a second load (round trip)', async () => {
    // Load 1: the saved wrapper becomes a stub, and the editor writes the stub back.
    const first = await initAndReadSavedSections(JSON.stringify(savedValues))
    // Load 2: what was saved is loaded again, still with nothing registered.
    const second = await initAndReadSavedSections(first.written)

    expect(second.sections[1]).toEqual(first.sections[1])
    expect(second.sections[1].lostValues).toEqual({ reference: SAVED_REFERENCE })
    expect(second.written).toBe(first.written)
  })

  it('a stub saved without the registration reconciles back to an instance once the list is registered again', async () => {
    const { written } = await initAndReadSavedSections(JSON.stringify(savedValues))

    const result = reconcileValues(JSON.parse(written), pageConfig.fields, true, {
      [WRAPPER_LIST]: [wrapperConfig],
    })

    const wrapper = (result.values.content as Section[])[1]
    expect(wrapper.handle).toBe('__probe_wrapper__')
    expect(wrapper.values).toEqual({ reference: SAVED_REFERENCE })
  })

  it('registration before init keeps such a saved section as an instance (values, not lost values)', async () => {
    registerSectionList(WRAPPER_LIST, [wrapperConfig])

    const { sections } = await initAndReadSavedSections(JSON.stringify(savedValues))

    expect(sections.map((s) => s.handle)).toEqual(['hero', '__probe_wrapper__'])
    expect(sections[1].values).toEqual({ reference: SAVED_REFERENCE })
    expect(sections[1].lostValues ?? {}).toEqual({})
  })
})

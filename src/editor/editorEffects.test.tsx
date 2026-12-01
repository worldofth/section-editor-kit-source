import { useEffect } from 'react'
import { render, screen } from '@testing-library/react'
import { toast } from 'sonner'
import { vi } from 'vitest'
import App from '@/App'
import { useEditorState } from '@/contexts/EditorStateContext'
import { useConfig } from '@/contexts/ConfigContext'
import { registerEditorEffect, resetEditorEffectsForTests } from './registries'
import { createQueryClient } from '@/lib/queryClient'
import type { CmsData } from '@/contexts/CmsContext'
import type { Field, PageTypeConfig, Section, SectionConfig } from '@/types/index'

/**
 * Registered editor effects render inside App's provider tree (inside
 * ValidationProvider, beside AppContent) and after Toaster in document order.
 * These tests render the real App with the real sonner Toaster: no module-level
 * sonner mock, because a mocked store hides the subscribe-before-publish
 * ordering trap (lesson module-store-subscribe-before-publish-effect-ordering).
 */

const heroConfig: SectionConfig = {
  handle: 'hero',
  label: 'Hero',
  category: 'content',
  fields: [{ handle: 'heading', label: 'Heading', type: 'text' }],
}

const pageConfig: PageTypeConfig = {
  fields: [{ handle: 'content', label: 'Content', type: 'sections', sections: [heroConfig] }],
}

const cmsData: CmsData = {
  postId: 1,
  restUrl: '',
  adminUrl: '/wp-admin/',
  nonce: '',
  capabilities: { upload_files: false, edit_theme_options: false, list_users: false, edit_posts: true },
  extensions: {},
  googleMapsKey: '',
  googleMapsMapId: '',
}

function renderApp(initialValues: Record<string, Field>, sectionLists = {}) {
  const hiddenInput = document.createElement('input')
  hiddenInput.type = 'hidden'
  const view = render(
    <App
      config={pageConfig}
      initialValues={initialValues}
      initialLostValues={{}}
      hiddenInput={hiddenInput}
      cmsData={cmsData}
      sectionLists={sectionLists}
      queryClient={createQueryClient()}
    />,
  )
  return { ...view, hiddenInput }
}

beforeEach(() => {
  // Silence HiddenInput's DEV-mode diagnostics.
  vi.spyOn(console, 'log').mockImplementation(() => {})
  vi.spyOn(console, 'group').mockImplementation(() => {})
  vi.spyOn(console, 'groupEnd').mockImplementation(() => {})
})

afterEach(() => {
  resetEditorEffectsForTests()
  vi.restoreAllMocks()
})

describe('registerEditorEffect — the effect slot in App', () => {
  it('a toast raised from a registered effect after mount reaches the real Toaster', async () => {
    function ToastOnMountEffect() {
      useEffect(() => {
        toast.error('probe effect toast')
      }, [])
      return null
    }
    registerEditorEffect(ToastOnMountEffect)

    renderApp({ content: [] })

    expect(await screen.findByText('probe effect toast')).toBeInTheDocument()
  })

  it('renders each registered effect inside the provider tree (it can read the editor contexts)', () => {
    const seen = vi.fn()
    function ContextProbeEffect() {
      // useEditorState and useConfig throw outside their providers.
      const { values } = useEditorState()
      const { config } = useConfig()
      seen(values, config)
      return null
    }
    registerEditorEffect(ContextProbeEffect)

    const initialValues = { content: [{ id: 'h-1', handle: 'hero', values: { heading: 'Hi' } }] as Section[] }
    renderApp(initialValues)

    expect(seen).toHaveBeenCalledWith(initialValues, pageConfig)
  })
})

import { useState, useCallback, useRef, useMemo, useEffect } from 'react'
import { ConfigProvider, useConfig } from '@/contexts/ConfigContext'
import { EditorStateProvider, useEditorState } from '@/contexts/EditorStateContext'
import { HistoryProvider, useHistory } from '@/contexts/HistoryContext'
import { useUndoRedoShortcuts } from '@/hooks/useUndoRedoShortcuts'
import { useMigrationFailureDrain } from '@/hooks/useMigrationFailureDrain'
import { ValidationProvider } from '@/contexts/ValidationContext'
import { PortalContainerProvider } from '@/contexts/PortalContainerContext'
import { WordPressProvider } from '@/contexts/WordPressProvider'
import type { CmsData } from '@/contexts/CmsContext'
import { HiddenInput } from '@/components/HiddenInput'
import { EditorToolbar } from '@/components/EditorToolbar'
import { SourceView } from '@/components/SourceView'
import { TopLevelFields } from '@/components/TopLevelFields'
import type { PageTypeConfig, Field } from '@/types/index'
import { FieldTypesProvider } from '@/contexts/FieldTypesContext'
import { Toaster } from '@/components/ui/sonner'
import { FilePathSync } from '@/components/FilePathSync'
import { SaveValidator } from '@/components/SaveValidator'
import type { SectionLists } from '@/lib/sectionLists'
import { getEditorEffects, getSectionLists } from '@/editor/registries'
import { QueryClientProvider, type QueryClient } from '@tanstack/react-query'

declare global {
  interface Window {
    /** Current SEK editor values — written on every values change so the
     *  Yoast integration bridge (src/integrations/yoast/index.ts) can read
     *  the latest snapshot at fetch time without direct React context access. */
    sekeditorCurrentValues?: Record<string, unknown>
  }
}

// Preview-related imports — only referenced inside __FEATURE_LIVE_PREVIEW__ guards,
// so the bundler tree-shakes them from builds where the flag is false.
import { usePreview, type PreviewStatus } from '@/hooks/usePreview'
import { PreviewScrollProvider } from '@/contexts/PreviewScrollContext'
import { PreviewPanel, type PreviewPanelHandle } from '@/components/PreviewPanel'

interface AppProps {
  /** Component configuration defining available section types */
  config: PageTypeConfig
  /** Initial values record parsed from the hidden input value */
  initialValues: Record<string, Field>
  /** Top-level orphaned field values from the pre-mount reconciliation.
   *  Non-empty when the saved payload contained keys that no longer match
   *  any fieldConfig handle. Threaded into EditorStateProvider so they
   *  survive the initial render and are included in the first serialised
   *  hidden-input write. */
  initialLostValues: Record<string, Field>
  /** External hidden input element for syncing sections state */
  hiddenInput: HTMLInputElement
  /** CMS data parsed from data-cms script tag */
  cmsData: CmsData
  /** Named section lists parsed from data-field-types script tag */
  sectionLists?: SectionLists
  /** TanStack Query client created once in initSectionEditors() (src/editor/bootstrap.tsx) before createRoot.
   *  Shared across all editor instances on the page so query deduplication
   *  and caching work across multiple containers. */
  queryClient: QueryClient
}

interface AppContentProps {
  hiddenInput: HTMLInputElement
  postId?: number
  nonce?: string
  restUrl?: string
}

function AppContent({ hiddenInput, postId: rawPostId, nonce, restUrl }: AppContentProps) {
  const { config } = useConfig()
  const { undo, redo } = useHistory()
  useUndoRedoShortcuts(undo, redo)

  // Expose current editor values to the Yoast integration bridge
  // (src/integrations/yoast/index.ts). The bridge reads window.sekeditorCurrentValues
  // at fetch time so it does not need direct access to React context. Written on
  // every values change; the Yoast subscriber debounces its fetch independently.
  const { values: currentValues } = useEditorState()
  useEffect(() => {
    window.sekeditorCurrentValues = currentValues as Record<string, unknown>
  }, [currentValues])
  useMigrationFailureDrain()
  const [isSourceView, setIsSourceView] = useState(false)
  const toggleSourceView = useCallback(() => setIsSourceView((v) => !v), [])

  // Preview state — only initialised when the feature flag is enabled.
  // The compile-time constant ensures the bundler eliminates the dead branch
  // (including the usePreview import) from builds where the flag is false.
  let previewEnabled = false
  let previewStatus: PreviewStatus | undefined
  let previewRef: React.RefObject<PreviewPanelHandle | null> | undefined
  let scrollToSection: ((sectionId: string) => void) | undefined
  let postId: number | undefined

  if (__FEATURE_LIVE_PREVIEW__) {
    // eslint-disable-next-line react-hooks/rules-of-hooks -- compile-time constant: branch is always taken or always eliminated
    const ref = useRef<PreviewPanelHandle>(null)
    previewRef = ref
    previewEnabled = !!config.preview
    postId = previewEnabled && rawPostId && rawPostId > 0 ? rawPostId : undefined

    // eslint-disable-next-line react-hooks/rules-of-hooks -- compile-time constant
    const { status } = usePreview({
      previewRef: ref,
      previewDebounce: config.previewDebounce,
      enabled: previewEnabled && postId !== undefined,
    })
    previewStatus = status

    // eslint-disable-next-line react-hooks/rules-of-hooks -- compile-time constant
    scrollToSection = useCallback((sectionId: string) => {
      ref.current?.sendMessage({ type: 'sek:scroll', sectionId })
    }, [])
  }

  const editorContent = (
    <>
      <FilePathSync />
      <SaveValidator />
      <EditorToolbar isSourceView={isSourceView} onToggleSourceView={toggleSourceView} />

      <main>
        {isSourceView ? (
          <SourceView />
        ) : (
          <TopLevelFields />
        )}
      </main>

      <HiddenInput inputElement={hiddenInput} />
    </>
  )

  if (__FEATURE_LIVE_PREVIEW__ && previewEnabled) {
    // Non-null assertions are safe: the if (__FEATURE_LIVE_PREVIEW__) block above
    // always assigns scrollToSection, previewRef, and previewStatus. TypeScript
    // cannot narrow `let` variables through compile-time constant branches.
    return (
      <PreviewScrollProvider scrollToSection={scrollToSection!}>
        <div className="sek-editor--preview-active grid grid-cols-[minmax(0,_2fr)_minmax(0,_3fr)] gap-4">
          <div>
            {editorContent}
          </div>
          <div className="sticky top-10 h-screen rounded-md bg-white overflow-clip">
            <PreviewPanel ref={previewRef!} postId={postId} nonce={nonce} restUrl={restUrl} previewStatus={previewStatus!} />
          </div>
        </div>
      </PreviewScrollProvider>
    )
  }

  return (
    <div className="mx-auto max-w-4xl">
      {editorContent}
    </div>
  )
}

/**
 * Root application component with provider composition
 * Provider hierarchy: FieldTypes (outermost) -> Config -> EditorState -> History -> Validation (innermost)
 */
/** Renders every registered editor effect (src/editor/registries.ts): null-rendering
 *  components that read the editor contexts and run post-mount effects. */
function EditorEffects() {
  return (
    <>
      {getEditorEffects().map((Effect, index) => (
        <Effect key={index} />
      ))}
    </>
  )
}

function App({ config, initialValues, initialLostValues, hiddenInput, cmsData, sectionLists = {}, queryClient }: AppProps) {
  const [portalContainer, setPortalContainer] = useState<HTMLDivElement | null>(null)

  // Add the section lists extensions registered, so
  // ConfigContext.getSectionConfig resolves their section types (without this,
  // ComponentCard enters its !config early-return branch and renders no body).
  // initSectionEditors() reads the same registry for the pre-mount reconcile.
  const allSectionLists: SectionLists = useMemo(
    () => getSectionLists(sectionLists),
    [sectionLists]
  )

  return (
    <div ref={setPortalContainer} className="text-foreground">
      <PortalContainerProvider container={portalContainer ?? undefined}>
        {/* Toaster is rendered before the provider subtree so its useEffect
            (which subscribes to Sonner's module-level store) fires before
            AppContent's useEffect (which calls toast.error via
            useMigrationFailureDrain) and before any registered editor
            effect's. React fires effects depth-first in document order:
            first-child subtree effects run before second-child subtree
            effects, so placing Toaster first ensures its subscribe callback
            is registered before any toast.error() call from a post-mount
            effect below. */}
        <Toaster />
        <WordPressProvider cmsData={cmsData}>
          {/* QueryClientProvider sits immediately inside WordPressProvider so
              the typed query hooks (usePostSearch, useTermSearch, etc. — wpi-5-2/5-3)
              can call useCms() for apiFetch inside their queryFn without leaving
              the WordPressProvider boundary. */}
          <QueryClientProvider client={queryClient}>
            <FieldTypesProvider sectionLists={allSectionLists}>
              <ConfigProvider config={config} sectionLists={allSectionLists}>
                <EditorStateProvider initialValues={initialValues} initialLostValues={initialLostValues}>
                  <HistoryProvider>
                    <ValidationProvider>
                      <AppContent hiddenInput={hiddenInput} postId={cmsData.postId} nonce={cmsData.nonce} restUrl={cmsData.restUrl} />
                      {/* Registered editor effects render after Toaster in
                          document order, so a toast raised from their
                          post-mount effects reaches a subscribed store. */}
                      <EditorEffects />
                    </ValidationProvider>
                  </HistoryProvider>
                </EditorStateProvider>
              </ConfigProvider>
            </FieldTypesProvider>
          </QueryClientProvider>
        </WordPressProvider>
      </PortalContainerProvider>
    </div>
  )
}

export default App

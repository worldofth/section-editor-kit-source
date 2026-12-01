import { forwardRef, useImperativeHandle, useRef, useCallback, useState, useEffect } from 'react'
import { useEditorState } from '@/contexts/EditorStateContext'
import { editorStrings } from '@/strings/editor'
import type { PreviewStatus } from '@/hooks/usePreview'

export interface PreviewPanelHandle {
  sendMessage: (data: unknown) => void
  getIframe: () => HTMLIFrameElement | null
  reload: () => void
}

export interface PreviewPanelProps {
  postId?: number
  nonce?: string
  restUrl?: string
  previewStatus?: PreviewStatus
}

type LoadState = 'idle' | 'loading' | 'loaded' | 'error'

function buildPreviewUrl(restUrl: string, postId: number): string {
  // restUrl comes from PHP rest_url() which returns one of two formats:
  //   Pretty permalinks: "https://example.com/wp-json/"
  //   Plain permalinks:  "https://example.com/index.php?rest_route=/"
  // Strip both suffixes to get the site base URL.
  const base = restUrl
    .replace(/\/wp-json\/?$/, '')
    .replace(/\/index\.php\?rest_route=\/?$/, '')
  return `${base}/sekeditor-preview/${postId}/full`
}

export const PreviewPanel = forwardRef<PreviewPanelHandle, PreviewPanelProps>(
  function PreviewPanel({ postId, nonce, restUrl, previewStatus }, ref) {
    const iframeRef = useRef<HTMLIFrameElement>(null)
    const { values } = useEditorState()
    const [loadState, setLoadState] = useState<LoadState>('idle')
    const [loadError, setLoadError] = useState<string | null>(null)

    const sendMessage = useCallback((data: unknown) => {
      const iframe = iframeRef.current
      if (iframe?.contentWindow) {
        iframe.contentWindow.postMessage(data, window.location.origin)
      }
    }, [])

    const getIframe = useCallback(() => iframeRef.current, [])

    const [reloadCounter, setReloadCounter] = useState(0)
    const reload = useCallback(() => {
      setReloadCounter((c) => c + 1)
    }, [])

    useImperativeHandle(ref, () => ({ sendMessage, getIframe, reload }), [sendMessage, getIframe, reload])

    // Ref tracks current values so reload() always sends fresh data.
    const valuesRef = useRef(values)
    useEffect(() => {
      valuesRef.current = values
    }, [values])

    // Perform initial load (and full reload when reloadCounter changes).
    useEffect(() => {
      if (!postId || postId < 0 || !nonce || !restUrl) return

      // Capture narrowed values before the async closure
      const validRestUrl = restUrl
      const validPostId = postId
      const validNonce = nonce
      const controller = new AbortController()

      async function loadPreview() {
        setLoadState('loading')
        setLoadError(null)

        const url = buildPreviewUrl(validRestUrl, validPostId)

        try {
          const response = await fetch(url, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'X-WP-Nonce': validNonce,
            },
            body: JSON.stringify({ values: valuesRef.current }),
            signal: controller.signal,
          })

          if (!response.ok) {
            let errorMsg = editorStrings.previewRequestFailed(response.status)
            try {
              const errorData = await response.json()
              if (errorData?.error) {
                errorMsg = errorData.error
              }
            } catch {
              // Response wasn't JSON, use status-based message
            }
            setLoadState('error')
            setLoadError(errorMsg)
            return
          }

          const html = await response.text()
          if (controller.signal.aborted) return
          const iframe = iframeRef.current
          if (iframe?.contentDocument) {
            iframe.contentDocument.open()
            iframe.contentDocument.write(html)
            iframe.contentDocument.close()

            // On reload, force module script re-execution. The browser's
            // module loader caches modules by URL — a second document.write()
            // with the same script tag won't re-run initPreview(). Replacing
            // the script with a cache-busted URL forces a fresh module
            // evaluation that re-establishes the message listener.
            const isReload = reloadCounter > 0
            if (isReload) {
              const doc = iframe.contentDocument
              const moduleScripts = doc.querySelectorAll('script[type="module"][src]')
              for (const script of moduleScripts) {
                const src = script.getAttribute('src')
                if (!src) continue
                const newScript = doc.createElement('script')
                newScript.type = 'module'
                newScript.src = src + (src.includes('?') ? '&' : '?') + '_sekeditor_r=' + reloadCounter
                script.parentNode?.replaceChild(newScript, script)
              }
            }

            setLoadState('loaded')
          }
        } catch (err) {
          if (controller.signal.aborted) return
          const msg = err instanceof Error ? err.message : 'Unknown error'
          setLoadState('error')
          setLoadError(msg)
        }
      }

      void loadPreview()

      return () => controller.abort()
    }, [postId, nonce, restUrl, reloadCounter])

    if (!postId || postId < 0) {
      return (
        <div className="flex h-full items-center justify-center bg-muted/30 text-muted-foreground">
          <p>{editorStrings.saveAsDraftToEnablePreview}</p>
        </div>
      )
    }

    const isUpdating = previewStatus === 'debouncing' || previewStatus === 'rendering'

    return (
      <div className="relative flex h-full flex-col">
        {isUpdating && (
          <div className="absolute top-0 left-0 right-0 z-10 h-0.5 overflow-hidden bg-primary/20">
            <div className="h-full w-1/3 animate-preview-progress bg-primary" />
          </div>
        )}
        {previewStatus === 'error' && loadState === 'loaded' && (
          <div className="absolute top-0 left-0 right-0 z-10 bg-destructive/10 px-3 py-1 text-xs text-destructive">
            {editorStrings.previewUpdateFailed}
          </div>
        )}
        {loadState === 'loading' && (
          <div className="flex flex-1 items-center justify-center bg-muted/30 text-muted-foreground">
            <p>{editorStrings.previewLoading}</p>
          </div>
        )}
        {loadState === 'error' && (
          <div className="flex flex-1 items-center justify-center bg-muted/30 text-destructive">
            <p>{loadError ?? editorStrings.previewFailedToLoad}</p>
          </div>
        )}
        {loadState === 'idle' && (
          <div className="flex flex-1 items-center justify-center bg-muted/30 text-muted-foreground">
            <p>{editorStrings.previewWillAppearHere}</p>
          </div>
        )}
        {/* allow-scripts + allow-same-origin: needed for preview JS execution and postMessage; not a security sandbox for same-origin content */}
        <iframe
          ref={iframeRef}
          sandbox="allow-scripts allow-same-origin"
          className={loadState === 'loaded' ? 'h-full w-full border-0' : 'hidden'}
          title={editorStrings.livePreviewTitle}
        />
      </div>
    )
  },
)

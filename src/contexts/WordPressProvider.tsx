import { useState, useEffect, useRef, useMemo, useCallback, type ReactNode } from 'react'
import {
  CmsContext,
  type CmsData,
  type CmsContextValue,
  type MediaPickerConfig,
  type MediaAttachment,
  type ImageAttachment,
  type RichTextSettings,
} from './CmsContext'

interface WpMediaFrame {
  on: (event: string, callback: () => void) => WpMediaFrame
  open: () => WpMediaFrame
  close: () => void
  dispose: () => void
  state: () => { get: (key: string) => WpMediaSelection }
}

interface WpMediaSelection {
  first: () => { toJSON: () => Record<string, unknown> }
  map: (fn: (item: { toJSON: () => Record<string, unknown> }) => unknown) => unknown[]
  add: (attachment: unknown) => void
}

interface WpApiFetchOptions {
  path: string
  method?: string
  data?: unknown
  parse?: boolean
}

interface TinyMCEEditor {
  on: (event: string, callback: () => void) => void
  setContent: (content: string) => void
  getContent: () => string
  save: () => void
}

declare global {
  interface Window {
    wp?: {
      media?: (options: Record<string, unknown>) => WpMediaFrame
      apiFetch?: (options: WpApiFetchOptions) => Promise<unknown>
      editor?: {
        initialize: (id: string, settings: Record<string, unknown>) => void
        remove: (id: string) => void
        getContent: (id: string) => string
      }
    }
  }
}

function mapAttachment(data: Record<string, unknown>, type?: string): MediaAttachment {
  const base: MediaAttachment = {
    id: data.id as number,
    url: data.url as string,
    filename: data.filename as string,
    mime: data.mime as string,
    filesize: (data.filesizeHumanReadable as string) ?? '',
    icon: (data.icon as string) ?? '',
  }

  if (type === 'image' || (data.mime as string)?.startsWith('image/')) {
    const sizes = data.sizes as Record<string, { url: string }> | undefined
    return {
      ...base,
      alt: (data.alt as string) ?? '',
      thumbnail: sizes?.medium?.url ?? sizes?.thumbnail?.url ?? (data.url as string),
      width: data.width as number | undefined,
      height: data.height as number | undefined,
    } as ImageAttachment
  }

  return base
}

const EMPTY_EXTENSIONS: Record<string, unknown> = {}

interface WordPressProviderProps {
  cmsData: CmsData
  children: ReactNode
}

export function WordPressProvider({ cmsData, children }: WordPressProviderProps) {
  const mediaFrameRef = useRef<WpMediaFrame | null>(null)

  const [wpMediaAvailable, setWpMediaAvailable] = useState(() => !!window.wp?.media)
  const [wpEditorAvailable, setWpEditorAvailable] = useState(() => !!window.wp?.editor)

  // Poll for wp.media and wp.editor availability (handles deferred script loading)
  useEffect(() => {
    if (wpMediaAvailable && wpEditorAvailable) return

    const interval = setInterval(() => {
      if (!wpMediaAvailable && window.wp?.media) {
        setWpMediaAvailable(true)
      }
      if (!wpEditorAvailable && window.wp?.editor) {
        setWpEditorAvailable(true)
      }
    }, 100)

    const timeout = setTimeout(() => clearInterval(interval), 5000)

    return () => {
      clearInterval(interval)
      clearTimeout(timeout)
    }
  }, [wpMediaAvailable, wpEditorAvailable])

  // Cleanup media frame on unmount
  useEffect(() => {
    return () => {
      if (mediaFrameRef.current) {
        try {
          mediaFrameRef.current.dispose()
        } catch {
          // Frame may already be disposed
        }
        mediaFrameRef.current = null
      }
    }
  }, [])

  const apiFetch = useCallback(
    (pathOrOptions: string | WpApiFetchOptions): Promise<unknown> => {
      if (!window.wp?.apiFetch) {
        return Promise.reject(new Error('wp.apiFetch is not available'))
      }
      const opts = typeof pathOrOptions === 'string' ? { path: pathOrOptions } : pathOrOptions
      return window.wp.apiFetch(opts)
    },
    [],
  )

  const openMediaPicker = useCallback(
    (config: MediaPickerConfig): Promise<MediaAttachment | MediaAttachment[] | null> => {
      return new Promise<MediaAttachment | MediaAttachment[] | null>((resolve) => {
        if (mediaFrameRef.current) {
          try {
            mediaFrameRef.current.dispose()
          } catch {
            // Frame may already be disposed or stale
          }
          mediaFrameRef.current = null
        }

        const frame = window.wp!.media!({
          title: config.title,
          button: { text: config.buttonText },
          library: config.type ? { type: config.type } : {},
          multiple: config.multiple,
        })

        mediaFrameRef.current = frame

        let selected = false

        frame.on('select', () => {
          selected = true
          const selection = frame.state().get('selection')
          if (config.multiple) {
            const attachments = selection.map((item) => {
              const data = item.toJSON()
              return mapAttachment(data, config.type)
            })
            resolve(attachments as MediaAttachment[])
          } else {
            const data = selection.first().toJSON()
            resolve(mapAttachment(data, config.type))
          }
        })

        // Defer close handler so select fires first — in some WordPress versions
        // the close event fires before select when the user confirms a selection
        frame.on('close', () => {
          setTimeout(() => {
            if (!selected) {
              resolve(null)
            }
          }, 0)
        })

        frame.open()
      })
    },
    [],
  )

  const editor = useMemo(
    () => ({
      initialize: (id: string, settings: RichTextSettings) => {
        window.wp?.editor?.initialize(id, {
          tinymce: {
            wpautop: true,
            toolbar1: settings.toolbar ?? 'bold,italic,bullist,numlist,link',
            setup: (ed: TinyMCEEditor) => {
              ed.on('init', () => {
                if (settings.initialValue) ed.setContent(settings.initialValue)
              })
              ed.on('change keyup NodeChange', () => {
                ed.save()
                settings.onContentChange?.(ed.getContent())
              })
            },
          },
          quicktags: true,
          mediaButtons: true,
        })
      },
      remove: (id: string) => {
        window.wp?.editor?.remove(id)
      },
      getContent: (id: string) => {
        return window.wp?.editor?.getContent(id) ?? ''
      },
    }),
    [],
  )

  // Stable fallback identity: `?? {}` inline would mint a new object per render
  // and defeat the memo below whenever the producer omits the key.
  const extensions = useMemo(() => cmsData.extensions ?? EMPTY_EXTENSIONS, [cmsData.extensions])

  const contextValue = useMemo<CmsContextValue>(
    () => ({
      apiFetch,
      openMediaPicker,
      editor,
      capabilities: cmsData.capabilities,
      available: {
        media: wpMediaAvailable && cmsData.capabilities.upload_files,
        editor: wpEditorAvailable,
      },
      postId: cmsData.postId,
      adminUrl: cmsData.adminUrl,
      extensions,
      googleMapsKey: cmsData.googleMapsKey,
      googleMapsMapId: cmsData.googleMapsMapId,
    }),
    [
      apiFetch,
      openMediaPicker,
      editor,
      cmsData.capabilities,
      cmsData.postId,
      cmsData.adminUrl,
      extensions,
      cmsData.googleMapsKey,
      cmsData.googleMapsMapId,
      wpMediaAvailable,
      wpEditorAvailable,
    ],
  )

  return <CmsContext.Provider value={contextValue}>{children}</CmsContext.Provider>
}

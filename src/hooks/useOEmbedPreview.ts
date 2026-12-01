import { useState, useRef, useEffect, useCallback } from 'react'
import { useCms } from '@/contexts/CmsContext'
import type { OEmbedResult } from '@/contexts/CmsContext'

interface OEmbedPreviewReturn {
  fetchPreview: (url: string) => void
  preview: OEmbedResult | null
  loading: boolean
  error: string | null
}

export function useOEmbedPreview(): OEmbedPreviewReturn {
  const { apiFetch } = useCms()
  const [preview, setPreview] = useState<OEmbedResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => {
    return () => clearTimeout(timerRef.current)
  }, [])

  const fetchPreview = useCallback((url: string) => {
    clearTimeout(timerRef.current)
    if (!url.trim()) {
      setPreview(null)
      setLoading(false)
      setError(null)
      return
    }
    timerRef.current = setTimeout(async () => {
      setLoading(true)
      try {
        const data = await apiFetch(
          `/oembed/1.0/proxy?url=${encodeURIComponent(url)}&maxwidth=600`
        )
        const result = data as Record<string, unknown>
        setPreview({
          html: result.html as string,
          provider_name: result.provider_name as string,
          type: result.type as string,
          title: result.title as string,
          thumbnail_url: result.thumbnail_url as string | undefined,
        })
        setError(null)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load preview')
        setPreview(null)
      } finally {
        setLoading(false)
      }
    }, 800)
  }, [apiFetch])

  return { fetchPreview, preview, loading, error }
}

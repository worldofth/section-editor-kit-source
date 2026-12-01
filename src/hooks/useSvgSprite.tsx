import { useState, useEffect, useCallback } from 'react'
import type { SVGProps, ReactElement } from 'react'

const spriteCache = new Map<string, Promise<void>>()

/**
 * Hook that fetches an SVG sprite from a given path, caches it, and provides
 * a function to render individual icons by symbol ID.
 *
 * Multiple components using the same sprite path share a single fetch request.
 */
export function useSvgSprite(svgPath: string): {
  loading: boolean
  error: string | null
  renderIcon: (symbolId: string, props?: SVGProps<SVGSVGElement>) => ReactElement | null
} {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    if (!spriteCache.has(svgPath)) {
      const promise = fetch(svgPath)
        .then((response) => {
          if (!response.ok) {
            throw new Error(`Failed to fetch SVG sprite: ${response.status} ${response.statusText}`)
          }
        })
        .catch((err: unknown) => {
          spriteCache.delete(svgPath)
          throw err
        })
      spriteCache.set(svgPath, promise)
    }

    spriteCache.get(svgPath)!
      .then(() => {
        if (!cancelled) {
          setLoading(false)
          setError(null)
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setLoading(false)
          setError(err instanceof Error ? err.message : 'Unknown error loading SVG sprite')
        }
      })

    return () => {
      cancelled = true
    }
  }, [svgPath])

  const renderIcon = useCallback(
    (symbolId: string, props?: SVGProps<SVGSVGElement>): ReactElement | null => {
      if (loading || error) return null

      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { children: _children, ...svgProps } = props ?? {}

      return (
        <svg {...svgProps}>
          <use href={`${svgPath}#${symbolId}`} />
        </svg>
      )
    },
    [svgPath, loading, error],
  )

  return { loading, error, renderIcon }
}

export { spriteCache }

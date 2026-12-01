import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import { useSvgSprite, spriteCache } from './useSvgSprite'

function TestComponent({ svgPath, symbolId, className, width, height }: {
  svgPath: string
  symbolId: string
  className?: string
  width?: number
  height?: number
}) {
  const { loading, error, renderIcon } = useSvgSprite(svgPath)
  const icon = renderIcon(symbolId, { className, width, height })
  return (
    <div>
      <span data-testid="loading">{String(loading)}</span>
      <span data-testid="error">{error ?? 'none'}</span>
      <div data-testid="icon">{icon}</div>
    </div>
  )
}

function createFetchResponse(ok: boolean, status = 200, statusText = 'OK') {
  return Promise.resolve({
    ok,
    status,
    statusText,
  } as Response)
}

describe('useSvgSprite', () => {
  let fetchSpy: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    spriteCache.clear()
    fetchSpy = vi.spyOn(globalThis, 'fetch')
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('starts in loading state', () => {
    fetchSpy.mockReturnValue(new Promise(() => {}))

    render(<TestComponent svgPath="/icons.svg" symbolId="star" />)

    expect(screen.getByTestId('loading')).toHaveTextContent('true')
    expect(screen.getByTestId('error')).toHaveTextContent('none')
    expect(screen.getByTestId('icon')).toBeEmptyDOMElement()
  })

  it('renders icon after successful fetch', async () => {
    fetchSpy.mockReturnValue(createFetchResponse(true))

    await act(async () => {
      render(<TestComponent svgPath="/icons.svg" symbolId="star" />)
    })

    expect(screen.getByTestId('loading')).toHaveTextContent('false')
    expect(screen.getByTestId('error')).toHaveTextContent('none')

    const svg = screen.getByTestId('icon').querySelector('svg')
    expect(svg).not.toBeNull()

    const use = svg!.querySelector('use')
    expect(use).not.toBeNull()
    expect(use!.getAttribute('href')).toBe('/icons.svg#star')
  })

  it('sets error state on fetch failure', async () => {
    fetchSpy.mockReturnValue(createFetchResponse(false, 404, 'Not Found'))

    await act(async () => {
      render(<TestComponent svgPath="/missing.svg" symbolId="star" />)
    })

    expect(screen.getByTestId('loading')).toHaveTextContent('false')
    expect(screen.getByTestId('error')).toHaveTextContent('Failed to fetch SVG sprite: 404 Not Found')
    expect(screen.getByTestId('icon')).toBeEmptyDOMElement()
  })

  it('sets error state on network error', async () => {
    fetchSpy.mockReturnValue(Promise.reject(new Error('Network error')))

    await act(async () => {
      render(<TestComponent svgPath="/fail.svg" symbolId="star" />)
    })

    expect(screen.getByTestId('loading')).toHaveTextContent('false')
    expect(screen.getByTestId('error')).toHaveTextContent('Network error')
    expect(screen.getByTestId('icon')).toBeEmptyDOMElement()
  })

  it('caches fetch - second component with same path does not re-fetch', async () => {
    fetchSpy.mockReturnValue(createFetchResponse(true))

    await act(async () => {
      render(
        <div>
          <TestComponent svgPath="/icons.svg" symbolId="star" />
          <TestComponent svgPath="/icons.svg" symbolId="heart" />
        </div>
      )
    })

    expect(fetchSpy).toHaveBeenCalledTimes(1)
    expect(fetchSpy).toHaveBeenCalledWith('/icons.svg')
  })

  it('fetches separately for different paths', async () => {
    fetchSpy.mockReturnValue(createFetchResponse(true))

    await act(async () => {
      render(
        <div>
          <TestComponent svgPath="/icons-a.svg" symbolId="star" />
          <TestComponent svgPath="/icons-b.svg" symbolId="star" />
        </div>
      )
    })

    expect(fetchSpy).toHaveBeenCalledTimes(2)
    expect(fetchSpy).toHaveBeenCalledWith('/icons-a.svg')
    expect(fetchSpy).toHaveBeenCalledWith('/icons-b.svg')
  })

  it('forwards className prop to the svg element', async () => {
    fetchSpy.mockReturnValue(createFetchResponse(true))

    await act(async () => {
      render(<TestComponent svgPath="/icons.svg" symbolId="star" className="icon-lg" />)
    })

    const svg = screen.getByTestId('icon').querySelector('svg')
    expect(svg).not.toBeNull()
    expect(svg!.getAttribute('class')).toBe('icon-lg')
  })

  it('forwards width and height props to the svg element', async () => {
    fetchSpy.mockReturnValue(createFetchResponse(true))

    await act(async () => {
      render(<TestComponent svgPath="/icons.svg" symbolId="star" width={24} height={24} />)
    })

    const svg = screen.getByTestId('icon').querySelector('svg')
    expect(svg).not.toBeNull()
    expect(svg!.getAttribute('width')).toBe('24')
    expect(svg!.getAttribute('height')).toBe('24')
  })

  it('renderIcon returns null while loading', () => {
    fetchSpy.mockReturnValue(new Promise(() => {}))

    render(<TestComponent svgPath="/icons.svg" symbolId="star" />)

    expect(screen.getByTestId('icon')).toBeEmptyDOMElement()
  })

  it('renderIcon returns null when there is an error', async () => {
    fetchSpy.mockReturnValue(createFetchResponse(false, 500, 'Server Error'))

    await act(async () => {
      render(<TestComponent svgPath="/error.svg" symbolId="star" />)
    })

    expect(screen.getByTestId('icon')).toBeEmptyDOMElement()
  })

  it('clears cache entry on fetch failure so retry is possible', async () => {
    fetchSpy.mockReturnValue(createFetchResponse(false, 500, 'Server Error'))

    await act(async () => {
      render(<TestComponent svgPath="/retry.svg" symbolId="star" />)
    })

    expect(spriteCache.has('/retry.svg')).toBe(false)
  })
})

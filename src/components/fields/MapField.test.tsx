import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import { MapField } from './MapField'
import { TestCmsProvider } from '@/test/TestCmsProvider'
import type { SectionConfigField } from '@/types/index'

vi.mock('@/components/maps/GoogleMapsProvider', () => ({
  GoogleMapsProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}))

const mockUseMapsLibrary = vi.fn()
let mapOnClick: ((e: unknown) => void) | undefined
let markerOnDragEnd: ((e: unknown) => void) | undefined

interface MockMapProps {
  children?: React.ReactNode
  onClick?: (e: unknown) => void
  style?: React.CSSProperties
  mapId?: string
}

interface MockMarkerProps {
  position?: { lat: number; lng: number }
  draggable?: boolean
  onDragEnd?: (e: unknown) => void
}

vi.mock('@vis.gl/react-google-maps', () => ({
  Map: ({ children, onClick, style, mapId }: MockMapProps) => {
    mapOnClick = onClick
    return (
      <div data-testid="google-map" style={style} data-map-id={mapId}>
        {children}
      </div>
    )
  },
  AdvancedMarker: ({ position, draggable, onDragEnd }: MockMarkerProps) => {
    markerOnDragEnd = onDragEnd
    return (
      <div
        data-testid="map-marker"
        data-lat={position?.lat}
        data-lng={position?.lng}
        data-draggable={draggable}
      />
    )
  },
  useMapsLibrary: (...args: unknown[]) => mockUseMapsLibrary(...args),
}))

const mapConfig: SectionConfigField = {
  handle: 'location',
  label: 'Location',
  type: 'map',
}

const mapConfigWithDescription: SectionConfigField = {
  ...mapConfig,
  description: 'Click the map to place a pin',
}

const mapConfigWithOptions: SectionConfigField = {
  handle: 'location',
  label: 'Location',
  type: 'map',
  options: {
    height: 500,
    defaultCenter: { lat: 40.7128, lng: -74.006 },
    defaultZoom: 10,
  },
}

const mapConfigWithReverseGeocode: SectionConfigField = {
  handle: 'location',
  label: 'Location',
  type: 'map',
  options: {
    reverseGeocode: true,
  },
}

const defaultProps = {
  config: mapConfig,
  path: [0, 'location'] as (string | number)[],
  value: null as unknown,
  errors: [],
  onChange: vi.fn(),
  onBlur: vi.fn(),
}

beforeEach(() => {
  vi.clearAllMocks()
  mapOnClick = undefined
  markerOnDragEnd = undefined
  mockUseMapsLibrary.mockReturnValue(null)
})

describe('MapField', () => {
  it('renders label', () => {
    render(<MapField {...defaultProps} />, { wrapper: TestCmsProvider })
    expect(screen.getByText('Location')).toBeInTheDocument()
  })

  it('renders description when provided', () => {
    render(<MapField {...defaultProps} config={mapConfigWithDescription} />, { wrapper: TestCmsProvider })
    expect(screen.getByText('Click the map to place a pin')).toBeInTheDocument()
  })

  it('renders map container with default height of 350px', () => {
    render(<MapField {...defaultProps} />, { wrapper: TestCmsProvider })
    const map = screen.getByTestId('google-map')
    expect(map.style.height).toBe('350px')
    expect(map.style.width).toBe('100%')
  })

  it('renders map container with custom height from options', () => {
    render(<MapField {...defaultProps} config={mapConfigWithOptions} />, { wrapper: TestCmsProvider })
    const map = screen.getByTestId('google-map')
    expect(map.style.height).toBe('500px')
  })

  it('clicking the map calls onChange with lat/lng object', async () => {
    const onChange = vi.fn()
    render(<MapField {...defaultProps} onChange={onChange} />, { wrapper: TestCmsProvider })

    await act(async () => {
      mapOnClick?.({ detail: { latLng: { lat: 51.51, lng: -0.13 } } })
    })

    expect(onChange).toHaveBeenCalledTimes(1)
    const result = onChange.mock.calls[0][0]
    expect(result.lat).toBe(51.51)
    expect(result.lng).toBe(-0.13)
  })

  it('marker appears after clicking the map', async () => {
    const onChange = vi.fn()
    const { rerender } = render(<MapField {...defaultProps} onChange={onChange} />, { wrapper: TestCmsProvider })

    expect(screen.queryByTestId('map-marker')).not.toBeInTheDocument()

    await act(async () => {
      mapOnClick?.({ detail: { latLng: { lat: 51.51, lng: -0.13 } } })
    })

    // Rerender with the new object value that onChange would have set
    const newValue = onChange.mock.calls[0][0]
    rerender(<MapField {...defaultProps} onChange={onChange} value={newValue} />)

    const marker = screen.getByTestId('map-marker')
    expect(marker).toBeInTheDocument()
    expect(marker.dataset.lat).toBe('51.51')
    expect(marker.dataset.lng).toBe('-0.13')
  })

  it('renders marker from object value', () => {
    const value = { lat: 48.8566, lng: 2.3522 }
    render(<MapField {...defaultProps} value={value} />, { wrapper: TestCmsProvider })
    const marker = screen.getByTestId('map-marker')
    expect(marker).toBeInTheDocument()
    expect(marker.dataset.lat).toBe('48.8566')
    expect(marker.dataset.lng).toBe('2.3522')
  })

  it('handles non-object value gracefully', () => {
    render(<MapField {...defaultProps} value="not-an-object" />, { wrapper: TestCmsProvider })
    expect(screen.queryByTestId('map-marker')).not.toBeInTheDocument()
  })

  it('handles object missing lat/lng gracefully', () => {
    render(<MapField {...defaultProps} value={{ foo: 'bar' }} />, { wrapper: TestCmsProvider })
    expect(screen.queryByTestId('map-marker')).not.toBeInTheDocument()
  })

  it('displays errors via FieldErrors', () => {
    const errors = [
      { fieldPath: [0, 'location'], message: 'Location is required', rule: 'required' as const },
    ]
    render(<MapField {...defaultProps} errors={errors} />, { wrapper: TestCmsProvider })
    expect(screen.getByText('Location is required')).toBeInTheDocument()
  })

  it('marker is draggable', () => {
    const value = { lat: 48.8566, lng: 2.3522 }
    render(<MapField {...defaultProps} value={value} />, { wrapper: TestCmsProvider })
    const marker = screen.getByTestId('map-marker')
    expect(marker.dataset.draggable).toBe('true')
  })

  it('does not show address text when reverseGeocode is not enabled', async () => {
    const onChange = vi.fn()
    render(<MapField {...defaultProps} onChange={onChange} />, { wrapper: TestCmsProvider })

    await act(async () => {
      mapOnClick?.({ detail: { latLng: { lat: 51.51, lng: -0.13 } } })
    })

    // No address text should be present (only label, description, errors)
    expect(screen.queryByText(/street|avenue|road/i)).not.toBeInTheDocument()
  })

  it('reverse geocodes and includes address when enabled', async () => {
    vi.useFakeTimers()
    const mockGeocode = vi.fn().mockResolvedValue({
      results: [{ formatted_address: '10 Downing St, London SW1A 2AA, UK' }],
    })
    const mockGeocodingLib = {
      Geocoder: vi.fn(function MockGeocoder() { return { geocode: mockGeocode } }),
    }
    mockUseMapsLibrary.mockReturnValue(mockGeocodingLib)

    const onChange = vi.fn()
    render(<MapField {...defaultProps} config={mapConfigWithReverseGeocode} onChange={onChange} />, { wrapper: TestCmsProvider })

    await act(async () => {
      mapOnClick?.({ detail: { latLng: { lat: 51.5034, lng: -0.1276 } } })
    })

    // Immediate call emits coordinates without address
    expect(onChange).toHaveBeenCalled()
    const immediateResult = onChange.mock.calls[0][0]
    expect(immediateResult.lat).toBe(51.5034)
    expect(immediateResult.lng).toBe(-0.1276)

    // Advance past debounce to trigger reverse geocoding
    await act(async () => { vi.advanceTimersByTime(300) })

    expect(mockGeocode).toHaveBeenCalledWith({
      location: { lat: 51.5034, lng: -0.1276 },
    })

    // Second call includes the resolved address
    const lastCall = onChange.mock.calls[onChange.mock.calls.length - 1][0]
    expect(lastCall.address).toBe('10 Downing St, London SW1A 2AA, UK')
    expect(lastCall.lat).toBe(51.5034)
    expect(lastCall.lng).toBe(-0.1276)

    vi.useRealTimers()
  })

  it('displays reverse-geocoded address text below the map', async () => {
    vi.useFakeTimers()
    const mockGeocode = vi.fn().mockResolvedValue({
      results: [{ formatted_address: '10 Downing St, London SW1A 2AA, UK' }],
    })
    const mockGeocodingLib = {
      Geocoder: vi.fn(function MockGeocoder() { return { geocode: mockGeocode } }),
    }
    mockUseMapsLibrary.mockReturnValue(mockGeocodingLib)

    const onChange = vi.fn()
    render(<MapField {...defaultProps} config={mapConfigWithReverseGeocode} onChange={onChange} />, { wrapper: TestCmsProvider })

    await act(async () => {
      mapOnClick?.({ detail: { latLng: { lat: 51.5034, lng: -0.1276 } } })
    })

    // Advance past debounce to trigger reverse geocoding
    await act(async () => { vi.advanceTimersByTime(300) })

    expect(screen.getByText('10 Downing St, London SW1A 2AA, UK')).toBeInTheDocument()

    vi.useRealTimers()
  })

  it('displays address from initial value', () => {
    const value = { lat: 51.5034, lng: -0.1276, address: '10 Downing St' }
    render(<MapField {...defaultProps} value={value} />, { wrapper: TestCmsProvider })
    expect(screen.getByText('10 Downing St')).toBeInTheDocument()
  })

  it('does not call onChange when map click has null latLng', async () => {
    const onChange = vi.fn()
    render(<MapField {...defaultProps} onChange={onChange} />, { wrapper: TestCmsProvider })

    await act(async () => {
      mapOnClick?.({ detail: { latLng: null } })
    })

    expect(onChange).not.toHaveBeenCalled()
  })

  it('renders map with mapId for AdvancedMarker support', () => {
    render(<MapField {...defaultProps} />, { wrapper: TestCmsProvider })
    const map = screen.getByTestId('google-map')
    expect(map.dataset.mapId).toBeTruthy()
  })

  it('calls onBlur after clicking the map', async () => {
    const onBlur = vi.fn()
    render(<MapField {...defaultProps} onBlur={onBlur} />, { wrapper: TestCmsProvider })

    await act(async () => {
      mapOnClick?.({ detail: { latLng: { lat: 51.51, lng: -0.13 } } })
    })

    expect(onBlur).toHaveBeenCalledTimes(1)
  })

  it('dragging the marker calls onChange with updated lat/lng', async () => {
    const onChange = vi.fn()
    const onBlur = vi.fn()
    const value = { lat: 48.8566, lng: 2.3522 }
    render(<MapField {...defaultProps} value={value} onChange={onChange} onBlur={onBlur} />, { wrapper: TestCmsProvider })

    expect(markerOnDragEnd).toBeDefined()

    await act(async () => {
      markerOnDragEnd?.({ latLng: { lat: () => 48.86, lng: () => 2.36 } })
    })

    expect(onChange).toHaveBeenCalledTimes(1)
    const result = onChange.mock.calls[0][0]
    expect(result.lat).toBe(48.86)
    expect(result.lng).toBe(2.36)
    expect(onBlur).toHaveBeenCalledTimes(1)
  })
})

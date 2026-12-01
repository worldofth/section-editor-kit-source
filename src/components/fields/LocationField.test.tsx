import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, act, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LocationField } from './LocationField'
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
  defaultCenter?: { lat: number; lng: number }
}

interface MockMarkerProps {
  position?: { lat: number; lng: number }
  draggable?: boolean
  onDragEnd?: (e: unknown) => void
}

const mockPanTo = vi.fn()
const mockMapInstance = { panTo: mockPanTo }

vi.mock('@vis.gl/react-google-maps', () => ({
  Map: ({ children, onClick, style, mapId, defaultCenter }: MockMapProps) => {
    mapOnClick = onClick
    return (
      <div data-testid="google-map" style={style} data-map-id={mapId} data-center-lat={defaultCenter?.lat} data-center-lng={defaultCenter?.lng}>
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
  useMap: () => mockMapInstance,
}))

function createMockPlacesLib({
  suggestions = [],
  resolvedPlace = {
    formattedAddress: '123 Main St, Springfield, IL',
    location: { lat: () => 39.7817, lng: () => -89.6501 },
    id: 'ChIJ_test123',
  },
}: {
  suggestions?: Array<{
    placePrediction: {
      placeId: string
      text: { text: string }
      toPlace: () => {
        fetchFields: (opts: { fields: string[] }) => Promise<{ place: typeof resolvedPlace }>
      }
    }
  }>
  resolvedPlace?: {
    formattedAddress: string
    location: { lat: () => number; lng: () => number }
    id: string
  }
} = {}) {
  const fetchAutocompleteSuggestions = vi.fn()

  const defaultSuggestions = suggestions.length > 0
    ? suggestions
    : [
        {
          placePrediction: {
            placeId: 'place-1',
            text: { text: '123 Main St, Springfield, IL 62701' },
            toPlace: () => ({
              fetchFields: vi.fn().mockResolvedValue({ place: resolvedPlace }),
            }),
          },
        },
        {
          placePrediction: {
            placeId: 'place-2',
            text: { text: '456 Oak Ave, Springfield, MO 65801' },
            toPlace: () => ({
              fetchFields: vi.fn().mockResolvedValue({
                place: {
                  formattedAddress: '456 Oak Ave, Springfield, MO',
                  location: { lat: () => 37.2089, lng: () => -93.2923 },
                  id: 'ChIJ_test456',
                },
              }),
            }),
          },
        },
      ]

  fetchAutocompleteSuggestions.mockResolvedValue({ suggestions: defaultSuggestions })

  return {
    lib: {
      AutocompleteSessionToken: vi.fn(function MockToken() { return {} }),
      AutocompleteSuggestion: {
        fetchAutocompleteSuggestions,
      },
    },
    fetchAutocompleteSuggestions,
    defaultSuggestions,
  }
}

function createMockGeocodingLib(address = '10 Downing St, London SW1A 2AA, UK') {
  const mockGeocode = vi.fn().mockResolvedValue({
    results: [{ formatted_address: address }],
  })
  const lib = {
    Geocoder: vi.fn(function MockGeocoder() { return { geocode: mockGeocode } }),
  }
  return { lib, mockGeocode }
}

const locationConfig: SectionConfigField = {
  handle: 'location',
  label: 'Location',
  type: 'location',
}

const locationConfigWithDescription: SectionConfigField = {
  ...locationConfig,
  description: 'Pick a location on the map or search for an address',
}

const locationConfigWithOptions: SectionConfigField = {
  handle: 'location',
  label: 'Location',
  type: 'location',
  options: {
    placeholder: 'Find a place...',
    height: 500,
    defaultCenter: { lat: 40.7128, lng: -74.006 },
    defaultZoom: 10,
    countries: ['us', 'ca'],
  },
}

const defaultProps = {
  config: locationConfig,
  path: [0, 'location'] as (string | number)[],
  value: null as unknown,
  errors: [],
  onChange: vi.fn(),
  onBlur: vi.fn(),
}

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true })
  vi.clearAllMocks()
  mapOnClick = undefined
  markerOnDragEnd = undefined
  mockUseMapsLibrary.mockReturnValue(null)
  mockPanTo.mockClear()
})

afterEach(() => {
  vi.useRealTimers()
})

describe('LocationField', () => {
  describe('rendering', () => {
    it('renders label', () => {
      const { lib } = createMockPlacesLib()
      mockUseMapsLibrary.mockImplementation((name: string) => {
        if (name === 'places') return lib
        return null
      })
      render(<LocationField {...defaultProps} />, { wrapper: TestCmsProvider })
      expect(screen.getByText('Location')).toBeInTheDocument()
    })

    it('renders description when provided', () => {
      const { lib } = createMockPlacesLib()
      mockUseMapsLibrary.mockImplementation((name: string) => {
        if (name === 'places') return lib
        return null
      })
      render(<LocationField {...defaultProps} config={locationConfigWithDescription} />, { wrapper: TestCmsProvider })
      expect(screen.getByText('Pick a location on the map or search for an address')).toBeInTheDocument()
    })

    it('renders both address input and map', () => {
      const { lib } = createMockPlacesLib()
      mockUseMapsLibrary.mockImplementation((name: string) => {
        if (name === 'places') return lib
        return null
      })
      render(<LocationField {...defaultProps} />, { wrapper: TestCmsProvider })
      expect(screen.getByPlaceholderText('Search for an address...')).toBeInTheDocument()
      expect(screen.getByTestId('google-map')).toBeInTheDocument()
    })

    it('renders loading state when Places library is not yet loaded', () => {
      mockUseMapsLibrary.mockReturnValue(null)
      render(<LocationField {...defaultProps} />, { wrapper: TestCmsProvider })
      expect(screen.getByText('Loading Places...')).toBeInTheDocument()
      expect(screen.queryByTestId('google-map')).not.toBeInTheDocument()
    })

    it('renders errors via FieldErrors', () => {
      const { lib } = createMockPlacesLib()
      mockUseMapsLibrary.mockImplementation((name: string) => {
        if (name === 'places') return lib
        return null
      })
      const errors = [
        { fieldPath: [0, 'location'], message: 'Location is required', rule: 'required' as const },
      ]
      render(<LocationField {...defaultProps} errors={errors} />, { wrapper: TestCmsProvider })
      expect(screen.getByText('Location is required')).toBeInTheDocument()
    })

    it('renders custom placeholder from options', () => {
      const { lib } = createMockPlacesLib()
      mockUseMapsLibrary.mockImplementation((name: string) => {
        if (name === 'places') return lib
        return null
      })
      render(<LocationField {...defaultProps} config={locationConfigWithOptions} />, { wrapper: TestCmsProvider })
      expect(screen.getByPlaceholderText('Find a place...')).toBeInTheDocument()
    })

    it('renders map with custom height from options', () => {
      const { lib } = createMockPlacesLib()
      mockUseMapsLibrary.mockImplementation((name: string) => {
        if (name === 'places') return lib
        return null
      })
      render(<LocationField {...defaultProps} config={locationConfigWithOptions} />, { wrapper: TestCmsProvider })
      const map = screen.getByTestId('google-map')
      expect(map.style.height).toBe('500px')
    })

    it('renders map with default height of 350px', () => {
      const { lib } = createMockPlacesLib()
      mockUseMapsLibrary.mockImplementation((name: string) => {
        if (name === 'places') return lib
        return null
      })
      render(<LocationField {...defaultProps} />, { wrapper: TestCmsProvider })
      const map = screen.getByTestId('google-map')
      expect(map.style.height).toBe('350px')
    })
  })

  describe('initial value parsing', () => {
    it('reads object value and shows formatted address in input', () => {
      const { lib } = createMockPlacesLib()
      mockUseMapsLibrary.mockImplementation((name: string) => {
        if (name === 'places') return lib
        return null
      })
      const value = {
        formatted: '123 Main St, Springfield, IL',
        lat: 39.7817,
        lng: -89.6501,
        placeId: 'ChIJ_test123',
      }
      render(<LocationField {...defaultProps} value={value} />, { wrapper: TestCmsProvider })
      const input = screen.getByPlaceholderText('Search for an address...')
      expect(input).toHaveValue('123 Main St, Springfield, IL')
    })

    it('shows marker at object lat/lng position', () => {
      const { lib } = createMockPlacesLib()
      mockUseMapsLibrary.mockImplementation((name: string) => {
        if (name === 'places') return lib
        return null
      })
      const value = {
        formatted: '123 Main St, Springfield, IL',
        lat: 39.7817,
        lng: -89.6501,
      }
      render(<LocationField {...defaultProps} value={value} />, { wrapper: TestCmsProvider })
      const marker = screen.getByTestId('map-marker')
      expect(marker).toBeInTheDocument()
      expect(marker.dataset.lat).toBe('39.7817')
      expect(marker.dataset.lng).toBe('-89.6501')
    })

    it('centers map on object lat/lng position', () => {
      const { lib } = createMockPlacesLib()
      mockUseMapsLibrary.mockImplementation((name: string) => {
        if (name === 'places') return lib
        return null
      })
      const value = {
        formatted: 'Test Address',
        lat: 48.8566,
        lng: 2.3522,
      }
      render(<LocationField {...defaultProps} value={value} />, { wrapper: TestCmsProvider })
      const map = screen.getByTestId('google-map')
      expect(map.dataset.centerLat).toBe('48.8566')
      expect(map.dataset.centerLng).toBe('2.3522')
    })
  })

  describe('empty state', () => {
    it('shows empty input and no marker when value is null', () => {
      const { lib } = createMockPlacesLib()
      mockUseMapsLibrary.mockImplementation((name: string) => {
        if (name === 'places') return lib
        return null
      })
      render(<LocationField {...defaultProps} value={null} />, { wrapper: TestCmsProvider })
      const input = screen.getByPlaceholderText('Search for an address...')
      expect(input).toHaveValue('')
      expect(screen.queryByTestId('map-marker')).not.toBeInTheDocument()
    })
  })

  describe('invalid value handling', () => {
    it('handles non-object value gracefully', () => {
      const { lib } = createMockPlacesLib()
      mockUseMapsLibrary.mockImplementation((name: string) => {
        if (name === 'places') return lib
        return null
      })
      render(<LocationField {...defaultProps} value="not-an-object" />, { wrapper: TestCmsProvider })
      const input = screen.getByPlaceholderText('Search for an address...')
      expect(input).toHaveValue('')
      expect(screen.queryByTestId('map-marker')).not.toBeInTheDocument()
    })

    it('handles object missing formatted field gracefully', () => {
      const { lib } = createMockPlacesLib()
      mockUseMapsLibrary.mockImplementation((name: string) => {
        if (name === 'places') return lib
        return null
      })
      render(<LocationField {...defaultProps} value={{ lat: 1, lng: 2 }} />, { wrapper: TestCmsProvider })
      const input = screen.getByPlaceholderText('Search for an address...')
      expect(input).toHaveValue('')
    })
  })

  describe('address to map sync', () => {
    it('selecting an address suggestion calls onChange with object including lat, lng, formatted, placeId', async () => {
      const resolvedPlace = {
        formattedAddress: '123 Main St, Springfield, IL',
        location: { lat: () => 39.7817, lng: () => -89.6501 },
        id: 'ChIJ_test123',
      }
      const mockFetchFields = vi.fn().mockResolvedValue({ place: resolvedPlace })
      const suggestion = {
        placePrediction: {
          placeId: 'place-1',
          text: { text: '123 Main St, Springfield, IL 62701' },
          toPlace: () => ({ fetchFields: mockFetchFields }),
        },
      }
      const { lib } = createMockPlacesLib({ suggestions: [suggestion] })
      mockUseMapsLibrary.mockImplementation((name: string) => {
        if (name === 'places') return lib
        return null
      })

      const onChange = vi.fn()
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })

      render(<LocationField {...defaultProps} onChange={onChange} />, { wrapper: TestCmsProvider })
      const input = screen.getByPlaceholderText('Search for an address...')

      await user.type(input, '123')
      await act(async () => {
        vi.advanceTimersByTime(300)
      })

      const suggestionItem = screen.getByText('123 Main St, Springfield, IL 62701')
      await user.click(suggestionItem)

      expect(onChange).toHaveBeenCalled()
      const lastCall = onChange.mock.calls[onChange.mock.calls.length - 1][0]
      expect(lastCall).toEqual({
        formatted: '123 Main St, Springfield, IL',
        lat: 39.7817,
        lng: -89.6501,
        placeId: 'ChIJ_test123',
      })
    })

    it('selecting an address places marker at the resolved position', async () => {
      const resolvedPlace = {
        formattedAddress: '123 Main St, Springfield, IL',
        location: { lat: () => 39.7817, lng: () => -89.6501 },
        id: 'ChIJ_test123',
      }
      const mockFetchFields = vi.fn().mockResolvedValue({ place: resolvedPlace })
      const suggestion = {
        placePrediction: {
          placeId: 'place-1',
          text: { text: '123 Main St, Springfield, IL 62701' },
          toPlace: () => ({ fetchFields: mockFetchFields }),
        },
      }
      const { lib } = createMockPlacesLib({ suggestions: [suggestion] })
      mockUseMapsLibrary.mockImplementation((name: string) => {
        if (name === 'places') return lib
        return null
      })

      const onChange = vi.fn()
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })

      render(<LocationField {...defaultProps} onChange={onChange} />, { wrapper: TestCmsProvider })
      const input = screen.getByPlaceholderText('Search for an address...')

      await user.type(input, '123')
      await act(async () => {
        vi.advanceTimersByTime(300)
      })

      const suggestionItem = screen.getByText('123 Main St, Springfield, IL 62701')
      await user.click(suggestionItem)

      await waitFor(() => {
        const marker = screen.getByTestId('map-marker')
        expect(marker.dataset.lat).toBe('39.7817')
        expect(marker.dataset.lng).toBe('-89.6501')
      })
    })

    it('selecting an address pans the map to the resolved position', async () => {
      const resolvedPlace = {
        formattedAddress: '123 Main St, Springfield, IL',
        location: { lat: () => 39.7817, lng: () => -89.6501 },
        id: 'ChIJ_test123',
      }
      const mockFetchFields = vi.fn().mockResolvedValue({ place: resolvedPlace })
      const suggestion = {
        placePrediction: {
          placeId: 'place-1',
          text: { text: '123 Main St, Springfield, IL 62701' },
          toPlace: () => ({ fetchFields: mockFetchFields }),
        },
      }
      const { lib } = createMockPlacesLib({ suggestions: [suggestion] })
      mockUseMapsLibrary.mockImplementation((name: string) => {
        if (name === 'places') return lib
        return null
      })

      const onChange = vi.fn()
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })

      render(<LocationField {...defaultProps} onChange={onChange} />, { wrapper: TestCmsProvider })
      const input = screen.getByPlaceholderText('Search for an address...')

      await user.type(input, '123')
      await act(async () => {
        vi.advanceTimersByTime(300)
      })

      const suggestionItem = screen.getByText('123 Main St, Springfield, IL 62701')
      await user.click(suggestionItem)

      await waitFor(() => {
        expect(mockPanTo).toHaveBeenCalledWith({ lat: 39.7817, lng: -89.6501 })
      })
    })
  })

  describe('map to address sync', () => {
    it('clicking the map calls onChange with lat/lng object', async () => {
      const { lib: placesLib } = createMockPlacesLib()
      mockUseMapsLibrary.mockImplementation((name: string) => {
        if (name === 'places') return placesLib
        return null
      })

      const onChange = vi.fn()
      render(<LocationField {...defaultProps} onChange={onChange} />, { wrapper: TestCmsProvider })

      await act(async () => {
        mapOnClick?.({ detail: { latLng: { lat: 51.51, lng: -0.13 } } })
      })

      expect(onChange).toHaveBeenCalled()
      const result = onChange.mock.calls[0][0]
      expect(result.lat).toBe(51.51)
      expect(result.lng).toBe(-0.13)
    })

    it('clicking the map reverse-geocodes and updates address input', async () => {
      const { lib: placesLib } = createMockPlacesLib()
      const { lib: geocodingLib, mockGeocode } = createMockGeocodingLib('10 Downing St, London SW1A 2AA, UK')

      mockUseMapsLibrary.mockImplementation((name: string) => {
        if (name === 'places') return placesLib
        if (name === 'geocoding') return geocodingLib
        return null
      })

      const onChange = vi.fn()
      render(<LocationField {...defaultProps} onChange={onChange} />, { wrapper: TestCmsProvider })

      await act(async () => {
        mapOnClick?.({ detail: { latLng: { lat: 51.5034, lng: -0.1276 } } })
      })

      // Advance past the reverse geocode debounce
      await act(async () => {
        vi.advanceTimersByTime(300)
      })

      expect(mockGeocode).toHaveBeenCalledWith({
        location: { lat: 51.5034, lng: -0.1276 },
      })

      // The last onChange call should include the reverse-geocoded address
      const lastCall = onChange.mock.calls[onChange.mock.calls.length - 1][0]
      expect(lastCall.formatted).toBe('10 Downing St, London SW1A 2AA, UK')
    })

    it('dragging marker reverse-geocodes and updates address', async () => {
      const { lib: placesLib } = createMockPlacesLib()
      const { lib: geocodingLib, mockGeocode } = createMockGeocodingLib('Eiffel Tower, Paris')

      mockUseMapsLibrary.mockImplementation((name: string) => {
        if (name === 'places') return placesLib
        if (name === 'geocoding') return geocodingLib
        return null
      })

      const onChange = vi.fn()
      const onBlur = vi.fn()
      const value = { formatted: 'Old place', lat: 48.8566, lng: 2.3522 }
      render(<LocationField {...defaultProps} value={value} onChange={onChange} onBlur={onBlur} />, { wrapper: TestCmsProvider })

      expect(markerOnDragEnd).toBeDefined()

      await act(async () => {
        markerOnDragEnd?.({ latLng: { lat: () => 48.86, lng: () => 2.36 } })
      })

      expect(onChange).toHaveBeenCalled()
      const firstCallResult = onChange.mock.calls[0][0]
      expect(firstCallResult.lat).toBe(48.86)
      expect(firstCallResult.lng).toBe(2.36)
      expect(onBlur).toHaveBeenCalled()

      // Advance past reverse geocode debounce
      await act(async () => {
        vi.advanceTimersByTime(300)
      })

      expect(mockGeocode).toHaveBeenCalledWith({
        location: { lat: 48.86, lng: 2.36 },
      })

      const lastCall = onChange.mock.calls[onChange.mock.calls.length - 1][0]
      expect(lastCall.formatted).toBe('Eiffel Tower, Paris')
    })

    it('does not call onChange when map click has null latLng', async () => {
      const { lib: placesLib } = createMockPlacesLib()
      mockUseMapsLibrary.mockImplementation((name: string) => {
        if (name === 'places') return placesLib
        return null
      })

      const onChange = vi.fn()
      render(<LocationField {...defaultProps} onChange={onChange} />, { wrapper: TestCmsProvider })

      await act(async () => {
        mapOnClick?.({ detail: { latLng: null } })
      })

      expect(onChange).not.toHaveBeenCalled()
    })
  })

  describe('loop prevention', () => {
    it('selecting an address does NOT trigger reverse geocode', async () => {
      const resolvedPlace = {
        formattedAddress: '123 Main St, Springfield, IL',
        location: { lat: () => 39.7817, lng: () => -89.6501 },
        id: 'ChIJ_test123',
      }
      const mockFetchFields = vi.fn().mockResolvedValue({ place: resolvedPlace })
      const suggestion = {
        placePrediction: {
          placeId: 'place-1',
          text: { text: '123 Main St, Springfield, IL 62701' },
          toPlace: () => ({ fetchFields: mockFetchFields }),
        },
      }
      const { lib: placesLib } = createMockPlacesLib({ suggestions: [suggestion] })
      const { lib: geocodingLib, mockGeocode } = createMockGeocodingLib()

      mockUseMapsLibrary.mockImplementation((name: string) => {
        if (name === 'places') return placesLib
        if (name === 'geocoding') return geocodingLib
        return null
      })

      const onChange = vi.fn()
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })

      render(<LocationField {...defaultProps} onChange={onChange} />, { wrapper: TestCmsProvider })
      const input = screen.getByPlaceholderText('Search for an address...')

      await user.type(input, '123')
      await act(async () => {
        vi.advanceTimersByTime(300)
      })

      const suggestionItem = screen.getByText('123 Main St, Springfield, IL 62701')
      await user.click(suggestionItem)

      // Advance past any potential reverse geocode debounce
      await act(async () => {
        vi.advanceTimersByTime(500)
      })

      // Geocode should NOT have been called because the update came from address selection
      expect(mockGeocode).not.toHaveBeenCalled()
    })
  })

  describe('debounce', () => {
    it('debounces address search by 300ms', async () => {
      const { lib, fetchAutocompleteSuggestions } = createMockPlacesLib()
      mockUseMapsLibrary.mockImplementation((name: string) => {
        if (name === 'places') return lib
        return null
      })
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })

      render(<LocationField {...defaultProps} />, { wrapper: TestCmsProvider })
      const input = screen.getByPlaceholderText('Search for an address...')

      await user.type(input, '123')

      expect(fetchAutocompleteSuggestions).not.toHaveBeenCalled()

      await act(async () => {
        vi.advanceTimersByTime(300)
      })

      expect(fetchAutocompleteSuggestions).toHaveBeenCalledTimes(1)
    })
  })

  describe('map marker state', () => {
    it('marker is draggable', () => {
      const { lib } = createMockPlacesLib()
      mockUseMapsLibrary.mockImplementation((name: string) => {
        if (name === 'places') return lib
        return null
      })
      const value = { formatted: 'Test', lat: 48.8566, lng: 2.3522 }
      render(<LocationField {...defaultProps} value={value} />, { wrapper: TestCmsProvider })
      const marker = screen.getByTestId('map-marker')
      expect(marker.dataset.draggable).toBe('true')
    })

    it('marker appears after clicking the map', async () => {
      const { lib } = createMockPlacesLib()
      mockUseMapsLibrary.mockImplementation((name: string) => {
        if (name === 'places') return lib
        return null
      })

      const onChange = vi.fn()
      const { rerender } = render(<LocationField {...defaultProps} onChange={onChange} />, { wrapper: TestCmsProvider })

      expect(screen.queryByTestId('map-marker')).not.toBeInTheDocument()

      await act(async () => {
        mapOnClick?.({ detail: { latLng: { lat: 51.51, lng: -0.13 } } })
      })

      const newValue = onChange.mock.calls[0][0]
      rerender(<LocationField {...defaultProps} onChange={onChange} value={newValue} />)

      const marker = screen.getByTestId('map-marker')
      expect(marker).toBeInTheDocument()
      expect(marker.dataset.lat).toBe('51.51')
      expect(marker.dataset.lng).toBe('-0.13')
    })
  })

  describe('clearing input', () => {
    it('clearing the input clears value and removes marker', async () => {
      const { lib } = createMockPlacesLib()
      mockUseMapsLibrary.mockImplementation((name: string) => {
        if (name === 'places') return lib
        return null
      })

      const onChange = vi.fn()
      const value = {
        formatted: '123 Main St',
        lat: 39.7817,
        lng: -89.6501,
      }
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })

      render(<LocationField {...defaultProps} onChange={onChange} value={value} />, { wrapper: TestCmsProvider })
      const input = screen.getByPlaceholderText('Search for an address...')
      expect(input).toHaveValue('123 Main St')

      await user.clear(input)

      expect(onChange).toHaveBeenCalledWith(null)
    })
  })

  describe('countries filter', () => {
    it('passes includedRegionCodes when countries config is set', async () => {
      const { lib, fetchAutocompleteSuggestions } = createMockPlacesLib()
      mockUseMapsLibrary.mockImplementation((name: string) => {
        if (name === 'places') return lib
        return null
      })
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })

      render(<LocationField {...defaultProps} config={locationConfigWithOptions} />, { wrapper: TestCmsProvider })
      const input = screen.getByPlaceholderText('Find a place...')

      await user.type(input, 'test')
      await act(async () => {
        vi.advanceTimersByTime(300)
      })

      expect(fetchAutocompleteSuggestions).toHaveBeenCalledWith(
        expect.objectContaining({
          includedRegionCodes: ['us', 'ca'],
        }),
      )
    })
  })
})

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AddressField } from './AddressField'
import type { SectionConfigField } from '@/types/index'

// Mock GoogleMapsProvider to just render children (no API key needed)
vi.mock('@/components/maps/GoogleMapsProvider', () => ({
  GoogleMapsProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}))

// Mock useMapsLibrary
const mockUseMapsLibrary = vi.fn()
vi.mock('@vis.gl/react-google-maps', () => ({
  useMapsLibrary: (...args: unknown[]) => mockUseMapsLibrary(...args),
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
  const fetchAutocompleteSuggestions = vi.fn().mockResolvedValue({ suggestions })

  // Create suggestions with proper toPlace if not custom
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

  return {
    lib: {
      AutocompleteSessionToken: vi.fn(function MockToken() { return {} }),
      AutocompleteSuggestion: {
        fetchAutocompleteSuggestions: fetchAutocompleteSuggestions.mockResolvedValue({
          suggestions: defaultSuggestions,
        }),
      },
    },
    fetchAutocompleteSuggestions,
    defaultSuggestions,
  }
}

const addressConfig: SectionConfigField = {
  handle: 'address',
  label: 'Address',
  type: 'address',
}

const addressConfigWithDescription: SectionConfigField = {
  ...addressConfig,
  description: 'Enter your address',
}

const addressConfigWithCountries: SectionConfigField = {
  handle: 'address',
  label: 'Address',
  type: 'address',
  options: {
    countries: ['us', 'ca'],
  },
}

const addressConfigWithPlaceholder: SectionConfigField = {
  handle: 'address',
  label: 'Address',
  type: 'address',
  options: {
    placeholder: 'Find your location',
  },
}

const defaultProps = {
  config: addressConfig,
  path: [0, 'address'] as (string | number)[],
  value: null as unknown,
  errors: [],
  onChange: vi.fn(),
  onBlur: vi.fn(),
}

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true })
})

afterEach(() => {
  vi.useRealTimers()
})

describe('AddressField', () => {
  it('renders label', () => {
    mockUseMapsLibrary.mockReturnValue(createMockPlacesLib().lib)
    render(<AddressField {...defaultProps} />)
    expect(screen.getByText('Address')).toBeInTheDocument()
  })

  it('renders description when provided', () => {
    mockUseMapsLibrary.mockReturnValue(createMockPlacesLib().lib)
    render(<AddressField {...defaultProps} config={addressConfigWithDescription} />)
    expect(screen.getByText('Enter your address')).toBeInTheDocument()
  })

  it('renders custom placeholder from config', () => {
    mockUseMapsLibrary.mockReturnValue(createMockPlacesLib().lib)
    render(<AddressField {...defaultProps} config={addressConfigWithPlaceholder} />)
    expect(screen.getByPlaceholderText('Find your location')).toBeInTheDocument()
  })

  it('renders default placeholder when none configured', () => {
    mockUseMapsLibrary.mockReturnValue(createMockPlacesLib().lib)
    render(<AddressField {...defaultProps} />)
    expect(screen.getByPlaceholderText('Search for an address...')).toBeInTheDocument()
  })

  it('null value renders empty input', () => {
    mockUseMapsLibrary.mockReturnValue(createMockPlacesLib().lib)
    render(<AddressField {...defaultProps} value={null} />)
    const input = screen.getByPlaceholderText('Search for an address...')
    expect(input).toHaveValue('')
  })

  it('displays formatted address from object value', () => {
    mockUseMapsLibrary.mockReturnValue(createMockPlacesLib().lib)
    const value = {
      formatted: '123 Main St, Springfield, IL',
      lat: 39.7817,
      lng: -89.6501,
      placeId: 'ChIJ_test123',
    }
    render(<AddressField {...defaultProps} value={value} />)
    const input = screen.getByPlaceholderText('Search for an address...')
    expect(input).toHaveValue('123 Main St, Springfield, IL')
  })

  it('renders loading state when Places library is not yet loaded', () => {
    mockUseMapsLibrary.mockReturnValue(null)
    render(<AddressField {...defaultProps} />)
    expect(screen.getByText('Loading Places...')).toBeInTheDocument()
  })

  it('renders errors via FieldErrors', () => {
    mockUseMapsLibrary.mockReturnValue(createMockPlacesLib().lib)
    const errors = [
      { fieldPath: [0, 'address'], message: 'Address is required', rule: 'required' as const },
    ]
    render(<AddressField {...defaultProps} errors={errors} />)
    expect(screen.getByText('Address is required')).toBeInTheDocument()
  })

  it('debounces search by 300ms before fetching suggestions', async () => {
    const { lib, fetchAutocompleteSuggestions } = createMockPlacesLib()
    mockUseMapsLibrary.mockReturnValue(lib)
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })

    render(<AddressField {...defaultProps} />)
    const input = screen.getByPlaceholderText('Search for an address...')

    await user.type(input, '123')

    // Before 300ms, fetchAutocompleteSuggestions should not have been called
    expect(fetchAutocompleteSuggestions).not.toHaveBeenCalled()

    // Advance past debounce
    await act(async () => {
      vi.advanceTimersByTime(300)
    })

    expect(fetchAutocompleteSuggestions).toHaveBeenCalledTimes(1)
    expect(fetchAutocompleteSuggestions).toHaveBeenCalledWith(
      expect.objectContaining({ input: '123' }),
    )
  })

  it('shows suggestions after typing and debounce', async () => {
    const { lib } = createMockPlacesLib()
    mockUseMapsLibrary.mockReturnValue(lib)
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })

    render(<AddressField {...defaultProps} />)
    const input = screen.getByPlaceholderText('Search for an address...')

    await user.type(input, '123 Main')
    await act(async () => {
      vi.advanceTimersByTime(300)
    })

    expect(screen.getByText('123 Main St, Springfield, IL 62701')).toBeInTheDocument()
    expect(screen.getByText('456 Oak Ave, Springfield, MO 65801')).toBeInTheDocument()
  })

  it('selecting a suggestion calls onChange with address data object', async () => {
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
    mockUseMapsLibrary.mockReturnValue(lib)

    const onChange = vi.fn()
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })

    render(<AddressField {...defaultProps} onChange={onChange} />)
    const input = screen.getByPlaceholderText('Search for an address...')

    await user.type(input, '123')
    await act(async () => {
      vi.advanceTimersByTime(300)
    })

    // Click the suggestion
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

  it('clearing the input clears the value', async () => {
    const { lib } = createMockPlacesLib()
    mockUseMapsLibrary.mockReturnValue(lib)

    const onChange = vi.fn()
    const value = {
      formatted: '123 Main St',
      lat: 39.7817,
      lng: -89.6501,
      placeId: 'ChIJ_test123',
    }
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })

    render(<AddressField {...defaultProps} onChange={onChange} value={value} />)
    const input = screen.getByPlaceholderText('Search for an address...')
    expect(input).toHaveValue('123 Main St')

    await user.clear(input)

    // onChange should have been called with null
    expect(onChange).toHaveBeenCalledWith(null)
  })

  it('shows "No results found" when search returns empty', async () => {
    const emptyFetch = vi.fn().mockResolvedValue({ suggestions: [] })
    const lib = {
      AutocompleteSessionToken: vi.fn(),
      AutocompleteSuggestion: {
        fetchAutocompleteSuggestions: emptyFetch,
      },
    }
    mockUseMapsLibrary.mockReturnValue(lib)
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })

    render(<AddressField {...defaultProps} />)
    const input = screen.getByPlaceholderText('Search for an address...')

    await user.type(input, 'xyznonexistent')
    await act(async () => {
      vi.advanceTimersByTime(300)
    })

    expect(screen.getByText('No results found')).toBeInTheDocument()
  })

  it('passes includedRegionCodes when countries config is set', async () => {
    const { lib, fetchAutocompleteSuggestions } = createMockPlacesLib()
    mockUseMapsLibrary.mockReturnValue(lib)
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })

    render(<AddressField {...defaultProps} config={addressConfigWithCountries} />)
    const input = screen.getByPlaceholderText('Search for an address...')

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

  it('creates a session token on focus and passes it with requests', async () => {
    const mockToken = { id: 'mock-token' }
    const SessionTokenCtor = vi.fn(function MockToken() { return mockToken })
    const { lib, fetchAutocompleteSuggestions } = createMockPlacesLib()
    lib.AutocompleteSessionToken = SessionTokenCtor
    mockUseMapsLibrary.mockReturnValue(lib)
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })

    render(<AddressField {...defaultProps} />)
    const input = screen.getByPlaceholderText('Search for an address...')

    await user.click(input)
    await user.type(input, 'test')
    await act(async () => {
      vi.advanceTimersByTime(300)
    })

    expect(SessionTokenCtor).toHaveBeenCalled()
    expect(fetchAutocompleteSuggestions).toHaveBeenCalledWith(
      expect.objectContaining({
        sessionToken: mockToken,
      }),
    )
  })

  it('handles non-object value gracefully with empty input', () => {
    mockUseMapsLibrary.mockReturnValue(createMockPlacesLib().lib)
    render(<AddressField {...defaultProps} value="not-an-object" />)
    const input = screen.getByPlaceholderText('Search for an address...')
    expect(input).toHaveValue('')
  })
})

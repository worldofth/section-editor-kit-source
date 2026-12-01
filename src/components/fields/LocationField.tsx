import { useState, useEffect, useCallback, useRef } from 'react'
import { Map, AdvancedMarker, useMapsLibrary, useMap } from '@vis.gl/react-google-maps'
import { Command } from 'cmdk'
import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Label } from '@/components/ui/label'
import { FieldErrors } from './FieldErrors'
import { GoogleMapsProvider } from '@/components/maps/GoogleMapsProvider'
import { useCms } from '@/contexts/CmsContext'
import type { CompoundFieldProps } from './types'
import type { BaseFieldConfig, LocationFieldOptions } from '@/types/index'
import { fieldsStrings } from '@/strings/fields'

type LocationConfig = BaseFieldConfig & { type: 'location'; options?: LocationFieldOptions }

interface LocationData {
  formatted: string
  lat: number
  lng: number
  placeId?: string
}

function toLocationData(value: unknown): LocationData | null {
  if (value && typeof value === 'object' && typeof (value as LocationData).formatted === 'string') {
    return value as LocationData
  }
  return null
}

// Local interface for the Places library since @types/google.maps
// is not included in tsconfig types array.
interface PlacesLib {
  AutocompleteSessionToken: new () => unknown
  AutocompleteSuggestion: {
    fetchAutocompleteSuggestions: (request: {
      input: string
      sessionToken?: unknown
      includedRegionCodes?: string[]
    }) => Promise<{ suggestions: Suggestion[] }>
  }
}

interface Suggestion {
  placePrediction: {
    placeId: string
    text: { text: string }
    toPlace: () => {
      fetchFields: (opts: { fields: string[] }) => Promise<{
        place: {
          formattedAddress?: string | null
          location?: { lat: () => number; lng: () => number } | null
          id: string
        }
      }>
    }
  } | null
}

interface GeocodingLib {
  Geocoder: new () => {
    geocode: (request: { location: { lat: number; lng: number } }) => Promise<{
      results: Array<{ formatted_address: string }>
    }>
  }
}

const DEFAULT_CENTER = { lat: 51.5074, lng: -0.1278 }
const DEFAULT_ZOOM = 12

function LocationFieldInner({ config, path, value, errors, onChange, onBlur }: CompoundFieldProps) {
  const locationConfig = config as LocationConfig
  const inputId = `field-${path.join('.')}`
  const placeholder = locationConfig.options?.placeholder ?? fieldsStrings.addressSearchPlaceholder
  const countries = locationConfig.options?.countries
  const height = locationConfig.options?.height ?? 350
  const defaultCenter = locationConfig.options?.defaultCenter ?? DEFAULT_CENTER
  const defaultZoom = locationConfig.options?.defaultZoom ?? DEFAULT_ZOOM

  const { googleMapsMapId } = useCms()
  const mapId = googleMapsMapId || 'DEMO_MAP_ID'

  const placesLib = useMapsLibrary('places') as PlacesLib | null
  const geocodingLib = useMapsLibrary('geocoding') as GeocodingLib | null
  const geocoderRef = useRef<InstanceType<GeocodingLib['Geocoder']> | null>(null)

  const internalChange = useRef(false)
  const sourceRef = useRef<'address' | 'map' | null>(null)
  const mountedRef = useRef(true)
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined)
  const reverseGeocodeDebounceRef = useRef<ReturnType<typeof setTimeout>>(undefined)
  const sessionTokenRef = useRef<unknown>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  const [inputValue, setInputValue] = useState<string>(() => {
    const data = toLocationData(value)
    return data?.formatted ?? ''
  })
  const [position, setPosition] = useState<{ lat: number; lng: number } | null>(() => {
    const data = toLocationData(value)
    return data ? { lat: data.lat, lng: data.lng } : null
  })
  const [initialCenter] = useState<{ lat: number; lng: number }>(() => {
    const data = toLocationData(value)
    return data ? { lat: data.lat, lng: data.lng } : defaultCenter
  })
  const map = useMap()
  const [open, setOpen] = useState(false)
  const [suggestions, setSuggestions] = useState<Suggestion[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [selectError, setSelectError] = useState(false)

  useEffect(() => {
    if (geocodingLib && !geocoderRef.current) {
      geocoderRef.current = new geocodingLib.Geocoder()
    }
  }, [geocodingLib])

  useEffect(() => {
    if (internalChange.current) {
      internalChange.current = false
      return
    }
    const data = toLocationData(value)
    setInputValue(data?.formatted ?? '')
    if (data) {
      setPosition({ lat: data.lat, lng: data.lng })
      map?.panTo({ lat: data.lat, lng: data.lng })
    } else {
      setPosition(null)
    }
  }, [value, map])

  const getSessionToken = useCallback(() => {
    if (!placesLib) return undefined
    if (!sessionTokenRef.current) {
      sessionTokenRef.current = new placesLib.AutocompleteSessionToken()
    }
    return sessionTokenRef.current
  }, [placesLib])

  const resetSessionToken = useCallback(() => {
    sessionTokenRef.current = null
  }, [])

  const fetchSuggestions = useCallback(
    async (input: string) => {
      if (!placesLib || !input.trim()) {
        setSuggestions([])
        setIsSearching(false)
        return
      }

      setIsSearching(true)
      setSelectError(false)
      try {
        const request: {
          input: string
          sessionToken?: unknown
          includedRegionCodes?: string[]
        } = {
          input,
          sessionToken: getSessionToken(),
        }
        if (countries?.length) {
          request.includedRegionCodes = countries
        }
        const { suggestions: results } =
          await placesLib.AutocompleteSuggestion.fetchAutocompleteSuggestions(request)
        if (!mountedRef.current) return
        setSuggestions(results)
      } catch {
        if (!mountedRef.current) return
        setSuggestions([])
      } finally {
        if (mountedRef.current) setIsSearching(false)
      }
    },
    [placesLib, getSessionToken, countries],
  )

  const handleInputChange = useCallback(
    (newValue: string) => {
      setInputValue(newValue)
      if (!newValue.trim()) {
        internalChange.current = true
        onChange(null)
        setSuggestions([])
        setPosition(null)
        return
      }
      setOpen(true)
      if (debounceRef.current) clearTimeout(debounceRef.current)
      debounceRef.current = setTimeout(() => fetchSuggestions(newValue), 300)
    },
    [fetchSuggestions, onChange],
  )

  const handleSelect = useCallback(
    async (index: string) => {
      const suggestion = suggestions[Number(index)]
      if (!suggestion?.placePrediction) return

      try {
        const place = suggestion.placePrediction.toPlace()
        const { place: resolved } = await place.fetchFields({
          fields: ['location', 'formattedAddress', 'displayName'],
        })
        if (!mountedRef.current) return

        const locationData: LocationData = {
          formatted: resolved.formattedAddress ?? '',
          lat: resolved.location?.lat() ?? 0,
          lng: resolved.location?.lng() ?? 0,
          placeId: resolved.id,
        }

        sourceRef.current = 'address'
        setInputValue(locationData.formatted)
        setPosition({ lat: locationData.lat, lng: locationData.lng })
        map?.panTo({ lat: locationData.lat, lng: locationData.lng })
        internalChange.current = true
        onChange(locationData)
        setSuggestions([])
        setOpen(false)
        resetSessionToken()
      } catch {
        if (mountedRef.current) setSelectError(true)
      }
    },
    [suggestions, onChange, resetSessionToken, map],
  )

  const doReverseGeocode = useCallback(
    async (lat: number, lng: number) => {
      if (!geocoderRef.current) return
      try {
        const result = await geocoderRef.current.geocode({ location: { lat, lng } })
        if (!mountedRef.current) return
        if (result.results.length > 0) {
          const formatted = result.results[0].formatted_address
          setInputValue(formatted)
          const locationData: LocationData = { formatted, lat, lng }
          internalChange.current = true
          onChange(locationData)
        }
      } catch {
        // Geocoding failure is non-critical
      }
    },
    [onChange],
  )

  const handleMapClick = useCallback(
    (e: { detail: { latLng: { lat: number; lng: number } | null } }) => {
      const latLng = e.detail.latLng
      if (!latLng) return

      sourceRef.current = 'map'
      setPosition({ lat: latLng.lat, lng: latLng.lng })
      map?.panTo({ lat: latLng.lat, lng: latLng.lng })

      // Immediately emit value with coordinates
      const locationData: LocationData = {
        formatted: inputValue,
        lat: latLng.lat,
        lng: latLng.lng,
      }
      internalChange.current = true
      onChange(locationData)
      onBlur()

      // Reverse geocode to update the address
      if (reverseGeocodeDebounceRef.current) clearTimeout(reverseGeocodeDebounceRef.current)
      reverseGeocodeDebounceRef.current = setTimeout(() => {
        doReverseGeocode(latLng.lat, latLng.lng)
      }, 300)
    },
    [inputValue, onChange, onBlur, doReverseGeocode, map],
  )

  const handleDragEnd = useCallback(
    (e: { latLng?: { lat: () => number; lng: () => number } | null }) => {
      if (!e.latLng) return
      const lat = e.latLng.lat()
      const lng = e.latLng.lng()

      sourceRef.current = 'map'
      setPosition({ lat, lng })
      map?.panTo({ lat, lng })

      const locationData: LocationData = {
        formatted: inputValue,
        lat,
        lng,
      }
      internalChange.current = true
      onChange(locationData)
      onBlur()

      if (reverseGeocodeDebounceRef.current) clearTimeout(reverseGeocodeDebounceRef.current)
      reverseGeocodeDebounceRef.current = setTimeout(() => {
        doReverseGeocode(lat, lng)
      }, 300)
    },
    [inputValue, onChange, onBlur, doReverseGeocode, map],
  )

  const handleFocus = useCallback(() => {
    getSessionToken()
    if (suggestions.length > 0) setOpen(true)
  }, [getSessionToken, suggestions.length])

  const handleBlur = useCallback(
    (e: React.FocusEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.relatedTarget as Node)) {
        setOpen(false)
        onBlur()
      }
    },
    [onBlur],
  )

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
      }
    },
    [],
  )

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      if (debounceRef.current) clearTimeout(debounceRef.current)
      if (reverseGeocodeDebounceRef.current) clearTimeout(reverseGeocodeDebounceRef.current)
    }
  }, [])

  if (!placesLib) {
    return (
      <div className="space-y-2">
        <Label>{config.label}</Label>
        {config.description && (
          <p className="text-sm text-muted-foreground">{config.description}</p>
        )}
        <div className="flex min-h-9 items-center rounded-md border px-3 py-1.5">
          <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
          <span className="ml-2 text-sm text-muted-foreground">{fieldsStrings.loadingPlaces}</span>
        </div>
        <FieldErrors id={`${inputId}-errors`} errors={errors} />
      </div>
    )
  }

  return (
    <div className="space-y-2">
      <Label>{config.label}</Label>
      {config.description && (
        <p className="text-sm text-muted-foreground">{config.description}</p>
      )}
      <div
        ref={containerRef}
        className="relative"
        onBlur={handleBlur}
      >
        <Command shouldFilter={false}>
          <div
            className={cn(
              'border-input flex min-h-9 items-center rounded-md border bg-transparent px-3',
              'focus-within:border-ring focus-within:ring-ring/50 focus-within:ring-[3px]',
              errors.length > 0 && 'border-destructive',
            )}
          >
            <Command.Input
              id={inputId}
              value={inputValue}
              onValueChange={handleInputChange}
              onFocus={handleFocus}
              onKeyDown={handleKeyDown}
              placeholder={placeholder}
              className="w-full bg-transparent py-1.5 text-sm outline-none placeholder:text-muted-foreground"
              aria-invalid={errors.length > 0}
              aria-describedby={errors.length > 0 ? `${inputId}-errors` : undefined}
            />
            {isSearching && (
              <Loader2 className="h-4 w-4 shrink-0 animate-spin text-muted-foreground" />
            )}
          </div>
          {open && (
            <Command.List className="absolute z-50 mt-1 max-h-60 w-full overflow-auto rounded-md border bg-popover p-1 shadow-md">
              {isSearching && suggestions.length === 0 && (
                <Command.Loading>
                  <p className="px-2 py-1.5 text-sm text-muted-foreground">{fieldsStrings.addressSearching}</p>
                </Command.Loading>
              )}
              {!isSearching && suggestions.length === 0 && inputValue.trim() && (
                <Command.Empty className="px-2 py-1.5 text-sm text-muted-foreground">
                  {fieldsStrings.addressNoResults}
                </Command.Empty>
              )}
              {suggestions.map((suggestion, index) => (
                <Command.Item
                  key={suggestion.placePrediction?.placeId ?? index}
                  value={String(index)}
                  onSelect={handleSelect}
                  className="relative flex cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none data-[selected=true]:bg-accent data-[selected=true]:text-accent-foreground"
                >
                  {suggestion.placePrediction?.text.text ?? fieldsStrings.addressUnknownPlace}
                </Command.Item>
              ))}
            </Command.List>
          )}
        </Command>
      </div>
      {selectError && (
        <p className="text-sm text-destructive">{fieldsStrings.addressLoadFailed}</p>
      )}
      <div
        className="overflow-hidden rounded-md border"
        aria-describedby={errors.length > 0 ? `${inputId}-errors` : undefined}
      >
        <Map
          mapId={mapId}
          defaultCenter={initialCenter}
          defaultZoom={defaultZoom}
          style={{ width: '100%', height: `${height}px` }}
          onClick={handleMapClick}
        >
          {position && (
            <AdvancedMarker
              position={position}
              draggable
              onDragEnd={handleDragEnd}
            />
          )}
        </Map>
      </div>
      <FieldErrors id={`${inputId}-errors`} errors={errors} />
    </div>
  )
}

export function LocationField(props: CompoundFieldProps) {
  return (
    <GoogleMapsProvider>
      <LocationFieldInner {...props} />
    </GoogleMapsProvider>
  )
}

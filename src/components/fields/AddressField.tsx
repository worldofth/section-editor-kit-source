import { useState, useEffect, useCallback, useRef } from 'react'
import { useMapsLibrary } from '@vis.gl/react-google-maps'
import { Command } from 'cmdk'
import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Label } from '@/components/ui/label'
import { FieldErrors } from './FieldErrors'
import { GoogleMapsProvider } from '@/components/maps/GoogleMapsProvider'
import type { CompoundFieldProps } from './types'
import type { BaseFieldConfig, AddressFieldOptions } from '@/types/index'
import { fieldsStrings } from '@/strings/fields'

type AddressConfig = BaseFieldConfig & { type: 'address'; options?: AddressFieldOptions }

interface AddressData {
  formatted: string
  lat: number
  lng: number
  placeId: string
}

function toAddressData(value: unknown): AddressData | null {
  if (value && typeof value === 'object' && typeof (value as AddressData).formatted === 'string') {
    return value as AddressData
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

function AddressAutocomplete({
  config,
  path,
  value,
  errors,
  onChange,
  onBlur,
}: CompoundFieldProps) {
  const addressConfig = config as AddressConfig
  const inputId = `field-${path.join('.')}`
  const placeholder = addressConfig.options?.placeholder ?? fieldsStrings.addressSearchPlaceholder
  const countries = addressConfig.options?.countries

  const placesLib = useMapsLibrary('places') as PlacesLib | null

  const internalChange = useRef(false)
  const mountedRef = useRef(true)
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined)
  const sessionTokenRef = useRef<unknown>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  const [inputValue, setInputValue] = useState<string>(() => {
    const data = toAddressData(value)
    return data?.formatted ?? ''
  })
  const [open, setOpen] = useState(false)
  const [suggestions, setSuggestions] = useState<Suggestion[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [selectError, setSelectError] = useState(false)

  useEffect(() => {
    if (internalChange.current) {
      internalChange.current = false
      return
    }
    const data = toAddressData(value)
    setInputValue(data?.formatted ?? '')
  }, [value])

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

        const addressData: AddressData = {
          formatted: resolved.formattedAddress ?? '',
          lat: resolved.location?.lat() ?? 0,
          lng: resolved.location?.lng() ?? 0,
          placeId: resolved.id,
        }

        setInputValue(addressData.formatted)
        internalChange.current = true
        onChange(addressData)
        setSuggestions([])
        setOpen(false)
        resetSessionToken()
      } catch {
        if (mountedRef.current) setSelectError(true)
      }
    },
    [suggestions, onChange, resetSessionToken],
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
      <FieldErrors id={`${inputId}-errors`} errors={errors} />
    </div>
  )
}

export function AddressField(props: CompoundFieldProps) {
  return (
    <GoogleMapsProvider>
      <AddressAutocomplete {...props} />
    </GoogleMapsProvider>
  )
}

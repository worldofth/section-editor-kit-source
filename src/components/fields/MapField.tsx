import { useState, useEffect, useCallback, useRef } from 'react'
import { Map, AdvancedMarker, useMapsLibrary } from '@vis.gl/react-google-maps'
import { Label } from '@/components/ui/label'
import { FieldErrors } from './FieldErrors'
import { GoogleMapsProvider } from '@/components/maps/GoogleMapsProvider'
import { useCms } from '@/contexts/CmsContext'
import type { CompoundFieldProps } from './types'
import type { BaseFieldConfig, MapFieldOptions } from '@/types/index'

type MapConfig = BaseFieldConfig & { type: 'map'; options?: MapFieldOptions }

interface MapData {
  lat: number
  lng: number
  address?: string
}

function toMapData(value: unknown): MapData | null {
  if (value && typeof value === 'object') {
    const obj = value as Record<string, unknown>
    if (typeof obj.lat === 'number' && typeof obj.lng === 'number') return value as MapData
  }
  return null
}

// Local interface for the Geocoding library since @types/google.maps
// is not included in tsconfig types array.
interface GeocodingLib {
  Geocoder: new () => {
    geocode: (request: { location: { lat: number; lng: number } }) => Promise<{
      results: Array<{ formatted_address: string }>
    }>
  }
}

const DEFAULT_CENTER = { lat: 51.5074, lng: -0.1278 }
const DEFAULT_ZOOM = 12

function MapFieldInner({ config, path, value, errors, onChange, onBlur }: CompoundFieldProps) {
  const mapConfig = config as MapConfig
  const inputId = `field-${path.join('.')}`
  const height = mapConfig.options?.height ?? 350
  const defaultCenter = mapConfig.options?.defaultCenter ?? DEFAULT_CENTER
  const defaultZoom = mapConfig.options?.defaultZoom ?? DEFAULT_ZOOM
  const reverseGeocode = mapConfig.options?.reverseGeocode ?? false

  const { googleMapsMapId } = useCms()
  const mapId = googleMapsMapId || 'DEMO_MAP_ID'

  const geocodingLib = useMapsLibrary('geocoding') as GeocodingLib | null
  const geocoderRef = useRef<InstanceType<GeocodingLib['Geocoder']> | null>(null)

  const internalChange = useRef(false)
  const reverseGeocodeDebounceRef = useRef<ReturnType<typeof setTimeout>>(undefined)
  const [mapData, setMapData] = useState<MapData | null>(() => {
    const initial = toMapData(value)
    return initial
  })
  const [address, setAddress] = useState<string>(() => {
    return toMapData(value)?.address ?? ''
  })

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
    const data = toMapData(value)
    setMapData(data) // eslint-disable-line react-hooks/set-state-in-effect -- guarded by internalChange ref to sync external value prop
    setAddress(data?.address ?? '')
  }, [value])

  const doReverseGeocode = useCallback(
    async (lat: number, lng: number): Promise<string | undefined> => {
      if (!reverseGeocode || !geocoderRef.current) return undefined
      try {
        const result = await geocoderRef.current.geocode({ location: { lat, lng } })
        if (result.results.length > 0) {
          return result.results[0].formatted_address
        }
      } catch {
        // Geocoding failure is non-critical
      }
      return undefined
    },
    [reverseGeocode],
  )

  useEffect(() => {
    return () => {
      if (reverseGeocodeDebounceRef.current) clearTimeout(reverseGeocodeDebounceRef.current)
    }
  }, [])

  const updatePosition = useCallback(
    (lat: number, lng: number) => {
      const newData: MapData = { lat, lng }
      setMapData(newData)
      internalChange.current = true
      onChange(newData)
      onBlur()

      // Debounce reverse geocoding to avoid excessive API calls on rapid clicks
      if (reverseGeocodeDebounceRef.current) clearTimeout(reverseGeocodeDebounceRef.current)
      reverseGeocodeDebounceRef.current = setTimeout(async () => {
        const resolvedAddress = await doReverseGeocode(lat, lng)
        if (resolvedAddress) {
          setAddress(resolvedAddress)
          const withAddress: MapData = { lat, lng, address: resolvedAddress }
          internalChange.current = true
          onChange(withAddress)
        } else {
          setAddress('')
        }
      }, 300)
    },
    [doReverseGeocode, onChange, onBlur],
  )

  const handleMapClick = useCallback(
    (e: { detail: { latLng: { lat: number; lng: number } | null } }) => {
      const latLng = e.detail.latLng
      if (!latLng) return
      updatePosition(latLng.lat, latLng.lng)
    },
    [updatePosition],
  )

  const handleDragEnd = useCallback(
    (e: { latLng?: { lat: () => number; lng: () => number } | null }) => {
      if (!e.latLng) return
      updatePosition(e.latLng.lat(), e.latLng.lng())
    },
    [updatePosition],
  )

  const center = mapData ?? defaultCenter

  return (
    <div className="space-y-2">
      <Label>{config.label}</Label>
      {config.description && (
        <p className="text-sm text-muted-foreground">{config.description}</p>
      )}
      <div
        className="overflow-hidden rounded-md border"
        aria-describedby={errors.length > 0 ? `${inputId}-errors` : undefined}
      >
        <Map
          mapId={mapId}
          defaultCenter={center}
          defaultZoom={defaultZoom}
          style={{ width: '100%', height: `${height}px` }}
          onClick={handleMapClick}
        >
          {mapData && (
            <AdvancedMarker
              position={mapData}
              draggable
              onDragEnd={handleDragEnd}
            />
          )}
        </Map>
      </div>
      {address && (
        <p className="text-xs text-muted-foreground">{address}</p>
      )}
      <FieldErrors id={`${inputId}-errors`} errors={errors} />
    </div>
  )
}

export function MapField(props: CompoundFieldProps) {
  return (
    <GoogleMapsProvider>
      <MapFieldInner {...props} />
    </GoogleMapsProvider>
  )
}

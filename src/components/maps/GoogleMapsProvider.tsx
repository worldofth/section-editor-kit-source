import type { ReactNode } from 'react'
import { APIProvider } from '@vis.gl/react-google-maps'
import { fieldsStrings } from '@/strings/fields'
import { useCms } from '@/contexts/CmsContext'

interface GoogleMapsProviderProps {
  children: ReactNode
}

export function GoogleMapsProvider({ children }: GoogleMapsProviderProps) {
  const { googleMapsKey: apiKey } = useCms()

  if (!apiKey) {
    return (
      <div className="flex items-center justify-center rounded-md border border-dashed p-4 text-sm text-muted-foreground">
        {fieldsStrings.googleMapsKeyMissing}
      </div>
    )
  }

  return <APIProvider apiKey={apiKey}>{children}</APIProvider>
}

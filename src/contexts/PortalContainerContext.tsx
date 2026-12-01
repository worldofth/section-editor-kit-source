/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext } from 'react'

/**
 * Provides the DOM container element for Radix portals (Dialog, Popover, Select).
 *
 * When embedded in WordPress, portals must render inside `.sek-editor`
 * so they receive scoped Tailwind utilities and preflight styles. Without this,
 * portals render to document.body where they get no styling.
 */
const PortalContainerContext = createContext<HTMLElement | undefined>(undefined)

export function PortalContainerProvider({
  container,
  children,
}: {
  container: HTMLElement | undefined
  children: React.ReactNode
}) {
  return (
    <PortalContainerContext.Provider value={container}>
      {children}
    </PortalContainerContext.Provider>
  )
}

export function usePortalContainer(): HTMLElement | undefined {
  return useContext(PortalContainerContext)
}

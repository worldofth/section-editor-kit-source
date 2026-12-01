/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext } from 'react'

type ScrollToSection = (sectionId: string) => void

const noop: ScrollToSection = () => {}

const PreviewScrollContext = createContext<ScrollToSection>(noop)

export function PreviewScrollProvider({
  scrollToSection,
  children,
}: {
  scrollToSection: ScrollToSection
  children: React.ReactNode
}) {
  return (
    <PreviewScrollContext.Provider value={scrollToSection}>
      {children}
    </PreviewScrollContext.Provider>
  )
}

export function usePreviewScroll(): ScrollToSection {
  return useContext(PreviewScrollContext)
}

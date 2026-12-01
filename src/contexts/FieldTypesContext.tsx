/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, type ReactNode } from 'react'
import type { SectionLists } from '@/lib/sectionLists'

export type { SectionLists } from '@/lib/sectionLists'
export { resolveSections } from '@/lib/sectionLists'

const FieldTypesContext = createContext<SectionLists>({})

export function FieldTypesProvider({
  sectionLists,
  children,
}: {
  sectionLists: SectionLists
  children: ReactNode
}) {
  return (
    <FieldTypesContext.Provider value={sectionLists}>
      {children}
    </FieldTypesContext.Provider>
  )
}

export function useSectionLists(): SectionLists {
  return useContext(FieldTypesContext)
}

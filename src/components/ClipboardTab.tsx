import { useEffect, useState, useMemo } from 'react'
import { toast } from 'sonner'
import { useContext } from 'react'
import { Info } from 'lucide-react'
import { CmsContext } from '@/contexts/CmsContext'
import { useConfig } from '@/contexts/ConfigContext'
import * as clipboardApi from '@/lib/clipboardApi'
import { ClipboardCard } from './ClipboardCard'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { editorStrings } from '@/strings/editor'
import type { SectionConfig } from '@/types'
import type { ClipboardEntry } from '@/types/clipboard'

const MAX_CLIPBOARD_ENTRIES = 50
const SOFT_CAP_THRESHOLD = 45

export interface ClipboardTabProps {
  onSelect: (config: SectionConfig, initialValues?: Record<string, unknown>) => void
  /** pa-5-4 will use this to grey out sections disallowed on the target destination.
   *  For pa-5-3, the prop is received but NOT yet used for any check. */
  availableSections: SectionConfig[]
}

/**
 * ClipboardTab fetches the user's clipboard entries on mount and renders
 * a list of ClipboardCards. Each card supports paste (calls onSelect with
 * the stored section_data as initialValues) and remove (deletes the entry
 * from the server and updates local state).
 *
 * The mountedRef guard follows the StrictMode-friendly pattern from pa-3-5
 * (see pa-3-5): set to true at effect start, cleaned up to false
 * on unmount so async callbacks from a stale effect don't update state.
 */
export function ClipboardTab({ onSelect, availableSections }: ClipboardTabProps) {
  const cmsContext = useContext(CmsContext)
  const { getSectionConfig } = useConfig()

  const allowedHandles = useMemo(
    () => new Set(availableSections.map(s => s.handle)),
    [availableSections]
  )
  const [entries, setEntries] = useState<ClipboardEntry[]>([])
  // isLoading is only meaningful when a fetch will actually run (cmsContext present).
  // Initialising from a lazy function avoids a synchronous setState inside the effect.
  const [isLoading, setIsLoading] = useState(() => cmsContext !== null)

  useEffect(() => {
    const mountedRef = { current: true }

    if (!cmsContext) {
      // No fetch will run; loading stays false (set by the lazy initialiser).
      return
    }

    clipboardApi.list(cmsContext.apiFetch)
      .then((data) => {
        if (!mountedRef.current) return
        setEntries(data)
        setIsLoading(false)
      })
      .catch((err: unknown) => {
        if (!mountedRef.current) return
        toast.error(editorStrings.failedToLoadClipboardEntries)
        console.error('ClipboardTab: list() failed', err)
        setIsLoading(false)
      })

    return () => {
      mountedRef.current = false
    }
  }, [cmsContext])

  const handlePaste = (entry: ClipboardEntry) => {
    const config = getSectionConfig(entry.section_handle)
    if (!config) return
    onSelect(config, entry.section_data)
  }

  const handleRemove = (entry: ClipboardEntry) => {
    if (!cmsContext) return

    clipboardApi.remove(cmsContext.apiFetch, entry.id)
      .then(() => {
        setEntries((prev) => prev.filter((e) => e.id !== entry.id))
      })
      .catch((err: unknown) => {
        toast.error(editorStrings.failedToRemoveClipboardEntry)
        console.error('ClipboardTab: remove() failed', err)
      })
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-40 text-sm text-muted-foreground">
        {editorStrings.loadingEllipsis}
      </div>
    )
  }

  if (entries.length === 0) {
    return (
      <div className="flex items-center justify-center h-40 text-center text-sm text-muted-foreground px-4">
        {editorStrings.noClipboardEntries}
      </div>
    )
  }

  const isNearCap = entries.length >= SOFT_CAP_THRESHOLD

  return (
    <div className="h-80 overflow-y-auto mt-3 p-1 flex flex-col gap-2">
      {isNearCap && (
        <div className="flex items-center gap-1 px-1 pb-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <Info className="h-4 w-4 text-muted-foreground cursor-help" aria-label={editorStrings.clipboardNearCapacityAria} />
            </TooltipTrigger>
            <TooltipContent>
              {editorStrings.clipboardCapacityMessage(entries.length, MAX_CLIPBOARD_ENTRIES)}
            </TooltipContent>
          </Tooltip>
        </div>
      )}
      {entries.map((entry) => (
        <ClipboardCard
          key={entry.id}
          entry={entry}
          disabled={!allowedHandles.has(entry.section_handle)}
          onPaste={() => handlePaste(entry)}
          onRemove={() => handleRemove(entry)}
        />
      ))}
    </div>
  )
}

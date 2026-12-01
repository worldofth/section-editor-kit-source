import { useEffect } from 'react'

export function useUndoRedoShortcuts(undo: () => void, redo: () => void) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      // Skip if active element is contenteditable or inside TinyMCE iframe
      const active = document.activeElement
      if (active) {
        if ((active as HTMLElement).isContentEditable) return
        // TinyMCE uses iframes with id like "field_name_ifr"
        if (active.tagName === 'IFRAME' && (active as HTMLIFrameElement).id?.endsWith('_ifr')) return
      }

      const platform = (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData?.platform ?? navigator.platform ?? ''
      const isMac = /Mac|iPod|iPhone|iPad/i.test(platform)
      const modifier = isMac ? e.metaKey : e.ctrlKey

      if (!modifier) return

      if (e.key === 'z' && !e.shiftKey) {
        e.preventDefault()
        undo()
      } else if (e.key === 'z' && e.shiftKey) {
        e.preventDefault()
        redo()
      } else if (e.key === 'y' && !isMac) {
        e.preventDefault()
        redo()
      }
    }

    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [undo, redo])
}

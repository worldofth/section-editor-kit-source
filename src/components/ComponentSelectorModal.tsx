import { useState, useMemo, useRef, useCallback, useId, useEffect, useContext, Suspense } from 'react'
import { LayoutGrid, List } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { TooltipProvider } from '@/components/ui/tooltip'
import { CmsContext } from '@/contexts/CmsContext'
import { ComponentSearch } from './ComponentSearch'
import { CategoryFilter } from './CategoryFilter'
import { ComponentGridItem } from './ComponentGridItem'
import { ComponentListItem } from './ComponentListItem'
import { ClipboardTab } from './ClipboardTab'
import { editorStrings } from '@/strings/editor'
import { getSelectorTabs, type SelectorMode } from '@/editor/registries'
import type { SectionConfig } from '@/types'

export interface ComponentSelectorModalProps {
  /** Whether the modal is open */
  open: boolean

  /** Called when the modal should close */
  onOpenChange: (open: boolean) => void

  /** Available section types to choose from */
  availableSections: SectionConfig[]

  /** Called when a section is selected (single-select mode).
   *  The optional initialValues argument is passed from the clipboard paste path
   *  to pre-populate the new section with the copied values. */
  onSelect: (config: SectionConfig, initialValues?: Record<string, unknown>) => void

  /** Selection mode — defaults to 'single-select' */
  mode?: SelectorMode

  /** Called when Done is clicked in multi-select mode, with the selected handles */
  onDone?: (handles: string[]) => void

  /** Pre-selected handles when reopening in multi-select mode */
  initialSelection?: string[]

  /** Dialog title (default: "Add a section") */
  title?: string
}

/**
 * ComponentSelectorModal displays a modal for selecting component types.
 * Includes search filtering, category filtering, and a grid of component cards.
 */
export function ComponentSelectorModal({
  open,
  onOpenChange,
  availableSections,
  onSelect,
  mode = 'single-select',
  onDone,
  initialSelection,
  title = editorStrings.addASectionLabel,
}: ComponentSelectorModalProps) {
  // Null-safe access: the modal may mount in contexts where CmsContext is not
  // available (e.g. test environments that don't wrap with TestCmsProvider).
  const cmsContext = useContext(CmsContext)
  // Extension tabs (src/editor/registries.ts) render between the built-in
  // Sections and Clipboard tabs when their own gate allows; the gate reads
  // the CMS context value and the selection mode.
  const extensionTabs = getSelectorTabs().filter((tab) =>
    tab.isVisible({ cms: cmsContext, mode }),
  )

  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [viewMode, setViewMode] = useState<'grid' | 'list'>(() => {
    const stored = localStorage.getItem('sek-selector-view')
    return stored === 'grid' || stored === 'list' ? stored : 'grid'
  })
  // Multi-select only — in single-select mode this Set is empty and unused.
  // React hooks cannot be called conditionally, so we always declare the state.
  const [selectedHandles, setSelectedHandles] = useState<Set<string>>(
    () => new Set(mode === 'multi-select' ? (initialSelection ?? []) : [])
  )
  const popoverRef = useRef<HTMLDivElement>(null)
  const popoverImgRef = useRef<HTMLImageElement>(null)
  const popoverId = useId()

  // Reinitialise selected handles when the modal transitions from closed to open
  // in multi-select mode. We reset only when open/mode changes — intentionally
  // omitting initialSelection so reopening with different pre-selections works.
  useEffect(() => {
    if (open && mode === 'multi-select') {
      setSelectedHandles(new Set(initialSelection ?? []))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentionally omit initialSelection: we only want to reset on open transition
  }, [open, mode])

  // Persist view mode preference
  useEffect(() => {
    localStorage.setItem('sek-selector-view', viewMode)
  }, [viewMode])

  // Extract unique categories from available sections
  const categories = useMemo(() => {
    const categorySet = new Set(availableSections.map((s) => s.category))
    return Array.from(categorySet).sort()
  }, [availableSections])

  // Filter sections by search query and category
  const filteredSections = useMemo(() => {
    return availableSections.filter((section) => {
      // Filter by search query (case-insensitive, matches label or handle)
      const matchesSearch =
        searchQuery === '' ||
        section.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
        section.handle.toLowerCase().includes(searchQuery.toLowerCase())

      // Filter by category
      const matchesCategory =
        selectedCategory === null || section.category === selectedCategory

      return matchesSearch && matchesCategory
    })
  }, [availableSections, searchQuery, selectedCategory])

  const handleSelect = (config: SectionConfig, initialValues?: Record<string, unknown>) => {
    if (mode === 'multi-select') {
      // Toggle handle membership — do NOT reset filters or close modal
      setSelectedHandles((prev) => {
        const next = new Set(prev)
        if (next.has(config.handle)) {
          next.delete(config.handle)
        } else {
          next.add(config.handle)
        }
        return next
      })
      return
    }
    onSelect(config, initialValues)
    onOpenChange(false)
    // Reset filters for next open
    setSearchQuery('')
    setSelectedCategory(null)
  }

  const handleDone = () => {
    onDone?.(Array.from(selectedHandles))
    onOpenChange(false)
    // Reset filters and selection for next open
    setSearchQuery('')
    setSelectedCategory(null)
    setSelectedHandles(new Set())
  }

  const handleImageHover = useCallback((imageSrc: string) => {
    if (popoverImgRef.current) {
      popoverImgRef.current.src = imageSrc
    }
    try {
      popoverRef.current?.showPopover()
    } catch {
      // showPopover may not be available in test environments
    }
  }, [])

  const handleImageLeave = useCallback(() => {
    try {
      popoverRef.current?.hidePopover()
    } catch {
      // hidePopover may not be available in test environments
    }
  }, [])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl p-0">
        <TooltipProvider>
        <div className="p-4">
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>
              {editorStrings.addSectionDialogDescription}
            </DialogDescription>
          </DialogHeader>

          <Tabs defaultValue="sections" className="mt-3">
            <TabsList>
              <TabsTrigger value="sections">{editorStrings.sectionsTabLabel}</TabsTrigger>
              {extensionTabs.map((tab) => (
                <TabsTrigger key={tab.id} value={tab.id}>{tab.label}</TabsTrigger>
              ))}
              <TabsTrigger value="clipboard">{editorStrings.clipboardTabLabel}</TabsTrigger>
            </TabsList>

            <TabsContent value="sections">
              <div className="space-y-3 mt-3">
                <div className="flex items-center gap-2">
                  <div className="flex-1">
                    <ComponentSearch
                      value={searchQuery}
                      onChange={setSearchQuery}
                    />
                  </div>
                  <Button
                    type="button"
                    variant={viewMode === 'grid' ? 'secondary' : 'outline'}
                    size="icon"
                    onClick={() => setViewMode('grid')}
                    aria-label={editorStrings.gridViewAria}
                    aria-pressed={viewMode === 'grid'}
                  >
                    <LayoutGrid className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    variant={viewMode === 'list' ? 'secondary' : 'outline'}
                    size="icon"
                    onClick={() => setViewMode('list')}
                    aria-label={editorStrings.listViewAria}
                    aria-pressed={viewMode === 'list'}
                  >
                    <List className="h-4 w-4" />
                  </Button>
                </div>

                {categories.length > 0 && (
                  <CategoryFilter
                    categories={categories}
                    selected={selectedCategory}
                    onSelect={setSelectedCategory}
                  />
                )}
              </div>

              <div className="h-80 overflow-y-auto mt-3 p-1">
                {filteredSections.length === 0 ? (
                  <div className="text-center py-6 text-muted-foreground">
                    {editorStrings.noSectionsFound}
                  </div>
                ) : viewMode === 'grid' ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {filteredSections.map((section) => (
                      <ComponentGridItem
                        key={section.handle}
                        config={section}
                        onSelect={() => handleSelect(section)}
                        onImageHover={handleImageHover}
                        onImageLeave={handleImageLeave}
                        isSelected={mode === 'multi-select' ? selectedHandles.has(section.handle) : undefined}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col gap-2">
                    {filteredSections.map((section) => (
                      <ComponentListItem
                        key={section.handle}
                        config={section}
                        onSelect={() => handleSelect(section)}
                        onImageHover={handleImageHover}
                        onImageLeave={handleImageLeave}
                        isSelected={mode === 'multi-select' ? selectedHandles.has(section.handle) : undefined}
                      />
                    ))}
                  </div>
                )}
              </div>
            </TabsContent>

            {extensionTabs.map(({ id, Component }) => (
              <TabsContent key={id} value={id}>
                <Suspense fallback={null}>
                  <Component onSelect={handleSelect} />
                </Suspense>
              </TabsContent>
            ))}

            <TabsContent value="clipboard">
              <ClipboardTab
                onSelect={handleSelect}
                availableSections={availableSections}
              />
            </TabsContent>
          </Tabs>

          {mode === 'multi-select' && (
            <div className="pt-3 border-t border-border">
              <Button
                type="button"
                className="w-full"
                onClick={handleDone}
              >
                {editorStrings.doneWithCount(selectedHandles.size)}
              </Button>
            </div>
          )}
        </div>
        <div
          ref={popoverRef}
          id={popoverId}
          popover="hint"
          className="pointer-events-none fixed inset-0 m-auto w-fit h-fit max-w-[min(500px,70vw)] p-2 rounded-lg border border-border bg-popover shadow-lg"
        >
          <img
            ref={popoverImgRef}
            src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
            alt={editorStrings.sectionPreviewAlt}
            className="w-full h-auto object-contain"
          />
        </div>
        </TooltipProvider>
      </DialogContent>
    </Dialog>
  )
}

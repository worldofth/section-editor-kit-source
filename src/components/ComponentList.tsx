import { useState, useRef, useCallback, useEffect } from 'react'
import { DndContext, DragOverlay, closestCenter, type DragStartEvent, type DragEndEvent } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { ChevronsDownUp, ChevronsUpDown, GripVertical } from 'lucide-react'
import { Accordion } from '@/components/ui/accordion'
import { Button } from '@/components/ui/button'
import { ComponentCard } from './ComponentCard'
import { AddComponentButton } from './AddComponentButton'
import { InsertionPoint } from './InsertionPoint'
import { useEditorState } from '@/contexts/EditorStateContext'
import { useConfig } from '@/contexts/ConfigContext'
import { usePreviewScroll } from '@/contexts/PreviewScrollContext'
import { cn } from '@/lib/utils'
import { editorStrings } from '@/strings/editor'
import type { SectionConfig, Section, Path } from '@/types'

/** Arrival-stagger cap (sba-5-3 motion ladder): items beyond this index share
 *  the max delay rather than growing unboundedly for long section lists. */
const STAGGER_MAX_INDEX = 8

/** What a list's items are called in its chrome. */
export type ComponentListItemKind = 'section' | 'field'

const LIST_LABELS = {
  section: {
    add: editorStrings.addASectionLabel,
    insertText: editorStrings.addSectionText,
    insertAt: editorStrings.insertSectionAt,
    empty: editorStrings.noSectionsAddedYet,
    expandAllAria: editorStrings.expandAllAria,
    collapseAllAria: editorStrings.collapseAllAria,
  },
  field: {
    add: editorStrings.addAFieldLabel,
    insertText: editorStrings.addAFieldLabel,
    insertAt: editorStrings.insertFieldAt,
    empty: editorStrings.noFieldsAddedYet,
    expandAllAria: editorStrings.expandAllFieldsAria,
    collapseAllAria: editorStrings.collapseAllFieldsAria,
  },
} as const

export interface ComponentListProps {
  /** Sections to render (from state or nested field value) */
  sections: Section[]

  /** Available section types that can be added */
  availableSections: SectionConfig[]

  /** Path to the target Section[] array (e.g. ['content'] for root level) */
  path: Path

  /** Whether to show drag handles on cards (default: true) */
  showDragHandles?: boolean

  /** Whether to show action buttons on cards (default: true) */
  showActions?: boolean

  /**
   * Set of section IDs whose source was an inline section object (not a
   * handle-reference string) in the parent children field config. Used to
   * render the visual inline-section distinction badge on ComponentCard.
   * IDs (not handles) are used because multiple child-section instances
   * share the same handle ("child-section") in the config-editor scenario.
   */
  inlineSectionHandles?: ReadonlySet<string>

  /**
   * What the list's items are called in its add button, insertion points,
   * picker title, empty state and expand/collapse labels (default: 'section').
   * 'field' is for a list of field types (see listsFieldTypes).
   */
  itemKind?: ComponentListItemKind
}

/**
 * ComponentList renders a list of sections as accordion items with drag-and-drop
 * reordering support.
 *
 * Drag-and-drop architecture:
 * Each ComponentList creates its own DndContext + SortableContext pair. This means
 * nested ChildrenField lists (which render their own ComponentList) automatically
 * get independent drag contexts. Items can only be reordered within their own list,
 * preventing cross-layer dragging. For example:
 *
 *   Root ComponentList (DndContext A)
 *     Hero Section
 *     Tabs Section
 *       ChildrenField "tabs" -> ComponentList (DndContext B)
 *         Tab 1
 *         Tab 2
 *     CTA Section
 *
 * Dragging Tab 1 only reorders within DndContext B (sibling tabs).
 * Dragging Hero Section only reorders within DndContext A (root sections).
 * Cross-context dragging is not possible.
 *
 * Path handling:
 * - Root level: path=['content'] -> section paths become ['content', 0], ['content', 1], etc.
 * - Nested: path=['content', 0, 'tabs'] -> section paths become ['content', 0, 'tabs', 0], etc.
 */
export function ComponentList({
  sections,
  availableSections,
  path,
  showDragHandles = true,
  showActions = true,
  inlineSectionHandles,
  itemKind = 'section',
}: ComponentListProps) {
  const labels = LIST_LABELS[itemKind]
  const { moveSection } = useEditorState()
  const { getSectionConfig } = useConfig()
  const scrollToSection = usePreviewScroll()
  const [expandedValues, setExpandedValues] = useState<string[]>([])
  const [activeId, setActiveId] = useState<string | null>(null)
  const prevSectionIdsRef = useRef<Set<string>>(new Set(sections.map((s) => s.id)))
  const prevExpandedRef = useRef<Set<string>>(new Set<string>())
  const isRootLevel = path.length <= 1

  // Arrival-stagger guard (sba-5-3 motion ladder): a `useState` LAZY
  // INITIALIZER computes the mount-time stagger-delay map exactly once and
  // its setter is never called, so re-renders (add/delete/reorder via
  // moveSection, expand/collapse) never touch it and never re-stagger. This
  // is the compiler-safe replacement for a "hasAnimatedRef" mounted-ref
  // pattern — `react-hooks/refs` (this repo's lint config) forbids reading
  // `ref.current` during render entirely, so the guard can't live in a ref
  // read at render time. Section ids absent from the map (added after
  // mount) render unstaggered. dnd-kit reordering only changes array
  // order/positions, not each item's `key={section.id}`, so an item present
  // at mount keeps its original captured delay forever, even after a drag
  // reorder changes its index.
  const [staggerDelayMap] = useState(
    () => new Map(sections.map((s, index) => [s.id, Math.min(index, STAGGER_MAX_INDEX)]))
  )

  // Effect ordering matters: auto-expand must run before scroll detection so that
  // newly added sections are in expandedValues before the scroll effect checks for them.
  // React guarantees effects fire in declaration order within a component.

  // Auto-expand newly added sections by detecting new IDs.
  // Uses useEffect to avoid reading/writing refs during render.
  useEffect(() => {
    const currentIds = new Set(sections.map((s) => s.id))
    const newIds = sections.filter((s) => !prevSectionIdsRef.current.has(s.id)).map((s) => s.id)
    if (newIds.length > 0) {
      setExpandedValues((prev) => [...prev, ...newIds])
    }
    prevSectionIdsRef.current = currentIds
  }, [sections])

  // Detect newly expanded sections and send scroll messages to the preview iframe.
  // Only root-level ComponentList (path.length === 0) sends scroll messages, since
  // nested lists represent sub-sections without their own templates in the preview.
  useEffect(() => {
    if (!isRootLevel) {
      prevExpandedRef.current = new Set(expandedValues)
      return
    }

    const prevExpanded = prevExpandedRef.current
    const newlyExpanded = expandedValues.filter((id) => !prevExpanded.has(id))
    prevExpandedRef.current = new Set(expandedValues)

    // Skip bulk expand (Expand All) — when many sections are newly expanded at once,
    // the user's intent is to see all sections, not navigate to a specific one.
    if (newlyExpanded.length === 1) {
      scrollToSection(newlyExpanded[0])
    }
  }, [expandedValues, isRootLevel, scrollToSection])

  const items = sections.map((s) => s.id)

  const handleDragStart = useCallback(
    (event: DragStartEvent) => {
      setActiveId(String(event.active.id))
    },
    []
  )

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      setActiveId(null)
      const { active, over } = event
      if (!over || active.id === over.id) return

      const fromIndex = sections.findIndex((s) => s.id === active.id)
      const toIndex = sections.findIndex((s) => s.id === over.id)
      if (fromIndex === -1 || toIndex === -1) return

      moveSection(path, fromIndex, toIndex)
    },
    [sections, path, moveSection]
  )

  const activeSection = activeId ? sections.find((s) => s.id === activeId) : null
  const activeSectionConfig = activeSection ? getSectionConfig(activeSection.handle) : null

  const allExpanded = sections.length > 0 && expandedValues.length === sections.length
  const handleExpandAll = () => setExpandedValues(sections.map((s) => s.id))
  const handleCollapseAll = () => setExpandedValues([])

  return (
    <div className="space-y-2 flex flex-col">
      {sections.length > 1 && (
        <div className={cn(
          'inline-flex gap-1 ml-auto',
          !isRootLevel
            ? 'rounded-lg bg-surface-1 px-1 py-0.5'
            : 'justify-end'
        )}>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-6 text-xs text-muted-foreground"
            onClick={handleExpandAll}
            disabled={allExpanded}
            aria-label={labels.expandAllAria}
          >
            <ChevronsUpDown className="h-3.5 w-3.5 mr-1" />
            {editorStrings.expandAllLabel}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-6 text-xs text-muted-foreground"
            onClick={handleCollapseAll}
            disabled={expandedValues.length === 0}
            aria-label={labels.collapseAllAria}
          >
            <ChevronsDownUp className="h-3.5 w-3.5 mr-1" />
            {editorStrings.collapseAllLabel}
          </Button>
        </div>
      )}

      {sections.length > 0 ? (
        <DndContext
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <SortableContext items={items} strategy={verticalListSortingStrategy}>
            <Accordion
              type="multiple"
              className="w-full"
              value={expandedValues}
              onValueChange={setExpandedValues}
            >
              {sections.map((section, index) => {
                const staggerDelay = staggerDelayMap.get(section.id)
                return (
                <div
                  key={section.id}
                  data-slot="component-list-item"
                  className={
                    staggerDelay === undefined
                      ? undefined
                      : 'animate-in fade-in-0 slide-in-from-bottom-1 fill-mode-backwards'
                  }
                  style={
                    staggerDelay === undefined
                      ? undefined
                      : { animationDelay: `calc(var(--sek-motion-stagger-xs) * ${staggerDelay})` }
                  }
                >
                  <InsertionPoint
                    availableSections={availableSections}
                    path={path}
                    insertAtIndex={index}
                    label={labels.insertText}
                    insertAtLabel={labels.insertAt}
                  />
                  <ComponentCard
                    section={section}
                    index={index}
                    parentPath={path}
                    showDragHandle={showDragHandles}
                    showActions={showActions}
                    isInline={inlineSectionHandles?.has(section.id)}
                  />
                </div>
                )
              })}
            </Accordion>
          </SortableContext>
          <DragOverlay dropAnimation={null}>
            {activeSectionConfig ? (
              <div className="border border-border rounded bg-card shadow-lg px-3 py-2.5 flex items-center gap-2 text-[13px] font-medium">
                <GripVertical className="h-4 w-4 text-primary/40" />
                <span>{activeSectionConfig.label}</span>
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      ) : (
        <div className="text-center py-4 text-muted-foreground text-xs border border-dashed rounded">
          {labels.empty}
        </div>
      )}

      <AddComponentButton
        availableSections={availableSections}
        path={path}
        label={labels.add}
      />
    </div>
  )
}


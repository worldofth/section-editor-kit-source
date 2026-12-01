import { useState } from 'react'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useEditorState } from '@/contexts/EditorStateContext'
import { ComponentSelectorModal } from './ComponentSelectorModal'
import { isRegisteredSectionConfig } from '@/editor/registries'
import { editorStrings } from '@/strings/editor'
import type { SectionConfig, Path } from '@/types'

export interface InsertionPointProps {
  /** Available section types that can be added at this position */
  availableSections: SectionConfig[]

  /** Path to the parent array containing the sections */
  path: Path

  /** The index in the parent array where the new section should be inserted.
   *  Mapped to afterIndex = insertAtIndex - 1 for the addSection API.
   *  insertAtIndex=0 inserts before the first item (afterIndex=-1).
   *  insertAtIndex=1 inserts after the first item (afterIndex=0). */
  insertAtIndex: number

  /** Visible button text, also the picker title (default: "Add a section") */
  label?: string

  /** Accessible name for the 1-based position (default: "Insert section at position n") */
  insertAtLabel?: (position: number) => string
}

/**
 * InsertionPoint renders a hover-activated add button between ComponentCards.
 *
 * By default, the insertion point is a thin target area that expands on hover
 * to reveal a plus button. Clicking the button either auto-adds the section
 * (when only one type is available) or opens the component selector modal
 * (when multiple types are available).
 */
export function InsertionPoint({
  availableSections,
  path,
  insertAtIndex,
  label = editorStrings.addSectionText,
  insertAtLabel = editorStrings.insertSectionAt,
}: InsertionPointProps) {
  const { addSection } = useEditorState()
  const [isModalOpen, setIsModalOpen] = useState(false)

  if (availableSections.length === 0) return null

  const afterIndex = insertAtIndex - 1

  const handleClick = () => {
    if (availableSections.length === 1) {
      addSection(path, availableSections[0].handle, afterIndex)
    } else {
      setIsModalOpen(true)
    }
  }

  const handleSelect = (config: SectionConfig, initialValues?: Record<string, unknown>) => {
    // A config from a registered section list (an extension tab's selection)
    // is not in the YAML-derived field configs addSection looks up by path, so
    // it travels with the call as syntheticConfig.
    const syntheticConfig = isRegisteredSectionConfig(config) ? config : undefined
    addSection(path, config.handle, afterIndex, initialValues, syntheticConfig)
  }

  return (
    <div
      className="group relative py-1"
      role="group"
      aria-label={insertAtLabel(insertAtIndex + 1)}
    >
      <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-0.5 bg-transparent group-hover:bg-primary/20 transition-colors" />

      <div className="relative z-10 flex justify-center opacity-0 group-hover:opacity-100 transition-opacity">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-6 rounded-full bg-card shadow-sm gap-1 px-3 text-xs"
          onClick={handleClick}
          aria-label={insertAtLabel(insertAtIndex + 1)}
        >
          <Plus className="h-3 w-3" />
          {label}
        </Button>
      </div>

      {availableSections.length > 1 && (
        <ComponentSelectorModal
          open={isModalOpen}
          onOpenChange={setIsModalOpen}
          availableSections={availableSections}
          onSelect={handleSelect}
          title={label}
        />
      )}
    </div>
  )
}

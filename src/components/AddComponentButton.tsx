import { useState } from 'react'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useEditorState } from '@/contexts/EditorStateContext'
import { ComponentSelectorModal } from './ComponentSelectorModal'
import { isRegisteredSectionConfig } from '@/editor/registries'
import { editorStrings } from '@/strings/editor'
import type { SectionConfig, Path } from '@/types'

export interface AddComponentButtonProps {
  /** Available section types that can be added */
  availableSections: SectionConfig[]

  /** Path to the parent array where sections will be added (empty for root level) */
  path: Path

  /** Button text when more than one type can be added, also the picker title (default: "Add a section") */
  label?: string
}

/**
 * AddComponentButton renders a button that adds new sections.
 *
 * Behavior depends on the number of available sections:
 * - Single section available: Adds it immediately on click
 * - Multiple sections available: Opens component selector modal
 */
export function AddComponentButton({
  availableSections,
  path,
  label = editorStrings.addASectionLabel,
}: AddComponentButtonProps) {
  const { addSection } = useEditorState()
  const [isModalOpen, setIsModalOpen] = useState(false)

  const handleClick = () => {
    if (availableSections.length === 0) {
      // No sections available - this shouldn't happen in practice
      // but handle gracefully
      return
    }

    if (availableSections.length === 1) {
      // Single section available - add it immediately
      const sectionConfig = availableSections[0]
      addSection(path, sectionConfig.handle)
    } else {
      // Multiple sections available - open modal
      setIsModalOpen(true)
    }
  }

  const handleSelect = (config: SectionConfig, initialValues?: Record<string, unknown>) => {
    // A config from a registered section list (an extension tab's selection)
    // is not in the YAML-derived field configs addSection looks up by path, so
    // it travels with the call as syntheticConfig.
    const syntheticConfig = isRegisteredSectionConfig(config) ? config : undefined
    addSection(path, config.handle, undefined, initialValues, syntheticConfig)
  }

  // Don't render if no sections are available to add
  if (availableSections.length === 0) {
    return null
  }

  return (
    <>
      <Button
        type="button"
        variant="outline"
        className="w-full mt-2"
        onClick={handleClick}
        aria-label={
          availableSections.length === 1
            ? editorStrings.addSectionLabel(availableSections[0].label)
            : label
        }
      >
        <Plus className="h-3.5 w-3.5 mr-1.5" />
        {availableSections.length === 1 ? editorStrings.addSectionLabel(availableSections[0].label) : label}
      </Button>

      {availableSections.length > 1 && (
        <ComponentSelectorModal
          open={isModalOpen}
          onOpenChange={setIsModalOpen}
          availableSections={availableSections}
          onSelect={handleSelect}
          title={label}
        />
      )}
    </>
  )
}

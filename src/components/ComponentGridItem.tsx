import { createElement } from 'react'
import { cn } from '@/lib/utils'
import { getIcon } from '@/lib/iconRegistry'
import { editorStrings } from '@/strings/editor'
import type { SectionConfig } from '@/types'

export interface ComponentGridItemProps {
  /** Section configuration to display */
  config: SectionConfig

  /** Called when the component is selected */
  onSelect: () => void

  /** Called when the user hovers over an image thumbnail */
  onImageHover?: (imageSrc: string) => void

  /** Called when the user stops hovering over an image thumbnail */
  onImageLeave?: () => void

  /** Whether this item is currently selected (multi-select mode) */
  isSelected?: boolean
}

/**
 * ComponentGridItem renders a selectable card for a component type.
 * Displays an image or icon (top), label (middle), and category badge (bottom).
 * When config.image is present, renders an img element; otherwise falls back to
 * the Lucide icon resolved from config.icon.
 * Used in the ComponentSelectorModal grid.
 */
export function ComponentGridItem({ config, onSelect, onImageHover, onImageLeave, isSelected }: ComponentGridItemProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        'flex flex-col items-center gap-1.5 p-3 rounded border border-border',
        'bg-card text-card-foreground',
        'hover:bg-accent hover:border-accent-foreground/20',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        'transition-colors cursor-pointer',
        isSelected && 'ring-2 ring-primary bg-primary/5 border-primary/30 focus-visible:ring-ring'
      )}
      aria-label={isSelected !== undefined ? editorStrings.toggleSectionAria(config.label) : editorStrings.addSectionAria(config.label)}
    >
      <div
        className="flex items-center justify-center"
        onMouseEnter={config.image ? () => onImageHover?.(config.image!) : undefined}
        onMouseLeave={config.image ? () => onImageLeave?.() : undefined}
      >
        {config.image ? (
          <img
            src={config.image}
            alt={config.label}
            className="h-8 w-8 object-contain"
          />
        ) : (
          createElement(getIcon(config.icon), { className: 'h-8 w-8 text-muted-foreground' })
        )}
      </div>
      <span className="text-sm font-medium text-center">{config.label}</span>
      <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
        {config.category}
      </span>
    </button>
  )
}

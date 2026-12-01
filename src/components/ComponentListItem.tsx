import { createElement } from 'react'
import { cn } from '@/lib/utils'
import { getIcon } from '@/lib/iconRegistry'
import { editorStrings } from '@/strings/editor'
import type { SectionConfig } from '@/types'

export interface ComponentListItemProps {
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
 * ComponentListItem renders a selectable horizontal row for a component type.
 * Displays a 180x180 image/icon area on the left, with label, category badge,
 * and description on the right. Used in the ComponentSelectorModal list view.
 */
export function ComponentListItem({ config, onSelect, onImageHover, onImageLeave, isSelected }: ComponentListItemProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        'flex items-center gap-4 w-full p-3 rounded border border-border',
        'bg-card text-card-foreground text-left',
        'hover:bg-accent hover:border-accent-foreground/20',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        'transition-colors cursor-pointer',
        isSelected && 'ring-2 ring-primary bg-primary/5 border-primary/30 focus-visible:ring-ring'
      )}
      aria-label={isSelected !== undefined ? editorStrings.toggleSectionAria(config.label) : editorStrings.addSectionAria(config.label)}
    >
      <div
        className="flex-shrink-0 w-[180px] h-[180px] flex items-center justify-center rounded bg-muted/50"
        onMouseEnter={config.image ? () => onImageHover?.(config.image!) : undefined}
        onMouseLeave={config.image ? () => onImageLeave?.() : undefined}
      >
        {config.image ? (
          <img
            src={config.image}
            alt={config.label}
            className="max-w-full max-h-full object-contain"
          />
        ) : (
          createElement(getIcon(config.icon), { className: 'h-16 w-16 text-muted-foreground' })
        )}
      </div>
      <div className="flex flex-col gap-1.5 min-w-0">
        <span className="text-base font-medium">{config.label}</span>
        {/* Category names are developer-controlled in YAML configs — truncation not needed */}
        <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full w-fit">
          {config.category}
        </span>
        {config.description && (
          <p className="text-sm text-muted-foreground">{config.description}</p>
        )}
      </div>
    </button>
  )
}

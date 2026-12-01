import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { editorStrings } from '@/strings/editor'

export interface CategoryFilterProps {
  /** List of category names to display */
  categories: string[]

  /** Currently selected category (null for "All") */
  selected: string | null

  /** Called when a category is selected */
  onSelect: (category: string | null) => void
}

/**
 * CategoryFilter renders a horizontal list of category filter buttons.
 * Includes an "All" option that clears the category filter.
 * Used in ComponentSelectorModal to filter components by category.
 */
export function CategoryFilter({
  categories,
  selected,
  onSelect,
}: CategoryFilterProps) {
  return (
    <div className="flex flex-wrap gap-1.5" role="group" aria-label={editorStrings.filterByCategoryAria}>
      <Button
        type="button"
        variant={selected === null ? 'secondary' : 'ghost'}
        size="sm"
        onClick={() => onSelect(null)}
        className={cn(
          'rounded-full',
          selected === null && 'ring-1 ring-ring'
        )}
      >
        {editorStrings.allCategoryFilter}
      </Button>
      {categories.map((category) => (
        <Button
          key={category}
          type="button"
          variant={selected === category ? 'secondary' : 'ghost'}
          size="sm"
          onClick={() => onSelect(category)}
          className={cn(
            'rounded-full',
            selected === category && 'ring-1 ring-ring'
          )}
        >
          {category}
        </Button>
      ))}
    </div>
  )
}

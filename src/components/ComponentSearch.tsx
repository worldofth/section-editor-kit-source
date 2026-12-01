import { Search } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { editorStrings } from '@/strings/editor'

export interface ComponentSearchProps {
  /** Current search query value */
  value: string

  /** Called when the search query changes */
  onChange: (value: string) => void

  /** Optional placeholder text (default: "Search components...") */
  placeholder?: string
}

/**
 * ComponentSearch renders a search input with a search icon.
 * Used in ComponentSelectorModal to filter available components.
 */
export function ComponentSearch({
  value,
  onChange,
  placeholder = editorStrings.searchSectionsPlaceholder,
}: ComponentSearchProps) {
  return (
    <div className="relative">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
      <Input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="pl-9"
        aria-label={editorStrings.searchSectionsAria}
      />
    </div>
  )
}

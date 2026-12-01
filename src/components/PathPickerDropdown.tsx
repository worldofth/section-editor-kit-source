import type { PathOption } from '@/lib/migrations/pathOptions'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { editorStrings } from '@/strings/editor'

type PathPickerDropdownProps = {
  value: string
  onChange: (next: string) => void
  options: PathOption[]
  placeholder?: string
  disabled?: boolean
  ariaLabel?: string
}

export function PathPickerDropdown({
  value,
  onChange,
  options,
  placeholder = editorStrings.selectAPathPlaceholder,
  disabled = false,
  ariaLabel = editorStrings.pathPickerAria,
}: PathPickerDropdownProps) {
  const isEmpty = options.length === 0

  return (
    <Select
      value={value}
      onValueChange={onChange}
      disabled={disabled || isEmpty}
    >
      <SelectTrigger aria-label={ariaLabel} className="w-full">
        <SelectValue placeholder={isEmpty ? editorStrings.noDestinationsAvailable : placeholder} />
      </SelectTrigger>
      <SelectContent>
        {options.map((opt) => (
          <SelectItem key={opt.value} value={opt.value}>
            {opt.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

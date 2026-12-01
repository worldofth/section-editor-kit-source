import { useState, useEffect, useCallback, useRef } from 'react'
import { Check, Plus, Trash2, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { ComboboxSelect } from '@/components/ui/combobox-select'
import { FieldErrors } from './FieldErrors'
import type { CompoundFieldProps } from './types'
import type { BaseFieldConfig, BlockPaddingFieldOptions, BlockPaddingEntry } from '@/types/index'
import { fieldsStrings } from '@/strings/fields'

type BlockPaddingConfig = BaseFieldConfig & {
  type: 'block-padding'
  options: BlockPaddingFieldOptions
}

type BlockPaddingInternalEntry = BlockPaddingEntry & { _id: string }

function toInternalEntries(value: unknown, defaults?: BlockPaddingEntry[]): BlockPaddingInternalEntry[] {
  if (!value || !Array.isArray(value)) {
    if (defaults?.length) {
      return defaults.map(d => ({ ...d, _id: crypto.randomUUID() }))
    }
    return []
  }
  return (value as BlockPaddingEntry[]).map((entry) => ({ ...entry, _id: crypto.randomUUID() }))
}

function toExternalEntries(entries: BlockPaddingInternalEntry[]): BlockPaddingEntry[] {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- destructure to exclude _id from output
  return entries.map(({ _id, ...rest }) => rest)
}

export function BlockPaddingField({ config, path, value, errors, onChange, onBlur }: CompoundFieldProps) {
  const bpConfig = config as BlockPaddingConfig
  const { breakpoints, presets, defaults } = bpConfig.options

  const inputId = `field-${path.join('.')}`
  const internalChange = useRef(false)
  const isFirstRender = useRef(true)

  const [entries, setEntries] = useState<BlockPaddingInternalEntry[]>(() =>
    toInternalEntries(value, defaults),
  )

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false
      return
    }
    if (internalChange.current) {
      internalChange.current = false
      return
    }
    setEntries(toInternalEntries(value, defaults)) // eslint-disable-line react-hooks/set-state-in-effect -- guarded by internalChange ref to sync external value prop
  }, [value]) // eslint-disable-line react-hooks/exhaustive-deps -- only re-parse on external value change

  const updateEntries = useCallback(
    (next: BlockPaddingInternalEntry[]) => {
      setEntries(next)
      internalChange.current = true
      onChange(toExternalEntries(next))
    },
    [onChange],
  )

  const handleBreakpointChange = useCallback(
    (entryId: string, breakpoint: string) => {
      setEntries((prev) => {
        const next = prev.map((entry) =>
          entry._id === entryId ? { ...entry, breakpoint } : entry,
        )
        internalChange.current = true
        onChange(toExternalEntries(next))
        return next
      })
    },
    [onChange],
  )

  const handlePaddingChange = useCallback(
    (entryId: string, field: 'start' | 'end', val: string) => {
      setEntries((prev) => {
        const next = prev.map((entry) =>
          entry._id === entryId ? { ...entry, [field]: val } : entry,
        )
        internalChange.current = true
        onChange(toExternalEntries(next))
        return next
      })
    },
    [onChange],
  )

  const addEntry = useCallback(() => {
    const usedBreakpoints = new Set(entries.map((e) => e.breakpoint))
    const firstAvailable = breakpoints.find((bp) => !usedBreakpoints.has(bp.value))
    const newEntry: BlockPaddingInternalEntry = {
      _id: crypto.randomUUID(),
      breakpoint: firstAvailable?.value ?? breakpoints[0]?.value ?? '',
      start: '',
      end: '',
    }
    updateEntries([...entries, newEntry])
  }, [entries, breakpoints, updateEntries])

  const [confirmingDeleteId, setConfirmingDeleteId] = useState<string | null>(null)

  const removeEntry = useCallback(
    (id: string) => {
      updateEntries(entries.filter((e) => e._id !== id))
      setConfirmingDeleteId(null)
    },
    [entries, updateEntries],
  )

  return (
    <div className="space-y-1">
      <Label className={errors.length > 0 ? 'text-destructive' : undefined}>
        {config.label}
        {config.validation?.some((v) => v.type === 'required') && (
          <span className="ml-1 text-destructive">{fieldsStrings.requiredMarker}</span>
        )}
      </Label>

      {config.description && (
        <p className="text-xs text-muted-foreground">{config.description}</p>
      )}

      <div className="space-y-2 pt-1">
        {entries.length > 0 && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="w-30">{fieldsStrings.breakpointColumnLabel}</span>
            <span className="flex-1">{fieldsStrings.paddingStartColumnLabel}</span>
            <span className="flex-1">{fieldsStrings.paddingEndColumnLabel}</span>
            <span className="w-13" />
          </div>
        )}
        {entries.map((entry, index) => (
          <div key={entry._id} className="flex items-start gap-2" data-testid={`bp-entry-${index}`}>
            <Select
              value={entry.breakpoint}
              onValueChange={(v) => handleBreakpointChange(entry._id, v)}
            >
              <SelectTrigger
                className="w-30"
                aria-label={fieldsStrings.breakpointForEntryAria(index + 1)}
              >
                <SelectValue placeholder={fieldsStrings.breakpointColumnLabel} />
              </SelectTrigger>
              <SelectContent>
                {breakpoints.map((bp) => (
                  <SelectItem key={bp.value} value={bp.value}>
                    {bp.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <ComboboxSelect
              options={presets}
              value={entry.start}
              onChange={(v) => handlePaddingChange(entry._id, 'start', v)}
              onBlur={onBlur}
              placeholder={fieldsStrings.paddingStartPlaceholder}
              className="flex-1"
              id={`${inputId}-${index}-start`}
            />

            <ComboboxSelect
              options={presets}
              value={entry.end}
              onChange={(v) => handlePaddingChange(entry._id, 'end', v)}
              onBlur={onBlur}
              placeholder={fieldsStrings.paddingEndPlaceholder}
              className="flex-1"
              id={`${inputId}-${index}-end`}
            />

            {confirmingDeleteId === entry._id ? (
              <>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  className="bg-destructive/15 text-destructive hover:bg-destructive/30 hover:text-destructive"
                  onClick={() => removeEntry(entry._id)}
                  aria-label={fieldsStrings.confirmRemoveEntryAria(index + 1)}
                >
                  <Check className="h-3.5 w-3.5" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  className="bg-muted/60 hover:bg-muted"
                  onClick={() => setConfirmingDeleteId(null)}
                  aria-label={fieldsStrings.cancelRemoveEntryAria(index + 1)}
                >
                  <X className="h-3.5 w-3.5" />
                </Button>
              </>
            ) : (
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                onClick={() => setConfirmingDeleteId(entry._id)}
                aria-label={fieldsStrings.removeEntryAria(index + 1)}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>
        ))}
      </div>

      <Button
        type="button"
        variant="outline"
        size="sm"
        className="mt-2"
        onClick={addEntry}
        disabled={entries.length >= breakpoints.length}
      >
        <Plus className="h-4 w-4" />
        {fieldsStrings.addBreakpointButton}
      </Button>

      <FieldErrors id={`${inputId}-errors`} errors={errors} />
    </div>
  )
}

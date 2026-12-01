import { useState, useCallback, useMemo } from 'react'
import { Trash2, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { FieldErrors } from './FieldErrors'
import { useRegisteredShortcodes } from '@/hooks/useRegisteredShortcodes'
import type { CompoundFieldProps } from './types'
import { fieldsStrings } from '@/strings/fields'

interface ShortcodeFieldValue {
  tag: string
  atts: Record<string, string>
  content?: string
}

// Each attribute row carries a stable synthetic id for React reconciliation.
// We must NOT use the attribute key as the React key because the key field is
// editable — typing changes the key string, causing React to destroy/recreate
// the focused input mid-keystroke.
interface AttRow {
  id: string
  key: string
  value: string
}

function makeId(): string {
  // crypto.randomUUID() is available in all modern browsers and Node 14+.
  // Fallback to Date.now + Math.random for environments that lack it.
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `${Date.now()}-${Math.random()}`
}

function attRecordToRows(atts: Record<string, string>): AttRow[] {
  return Object.entries(atts).map(([key, value]) => ({ id: makeId(), key, value }))
}

function rowsToAttRecord(rows: AttRow[]): Record<string, string> {
  const result: Record<string, string> = {}
  for (const row of rows) {
    // Exclude rows with empty keys to keep the stored value clean.
    if (row.key.trim() !== '') {
      result[row.key] = row.value
    }
  }
  return result
}

export function ShortcodeField({ config, value, onChange, onBlur, errors, path }: CompoundFieldProps) {
  // value may be undefined / null on first render; provide a defensive default.
  // Wrapped in useMemo to give fieldValue referential stability when value is
  // nullish — without this, the inline object literal creates a new reference on
  // every render, causing all 5 useCallback hooks that depend on fieldValue to
  // re-instantiate per render (and producing react-hooks/exhaustive-deps warnings).
  const fieldValue = useMemo<ShortcodeFieldValue>(
    () => (value as ShortcodeFieldValue) ?? { tag: '', atts: {} },
    [value],
  )

  const { shortcodes, loading, error } = useRegisteredShortcodes()

  // Maintain a parallel array of rows with stable synthetic IDs so React
  // reconciliation works correctly as the user edits keys mid-keystroke.
  const [rows, setRows] = useState<AttRow[]>(() => attRecordToRows(fieldValue.atts ?? {}))

  const inputId = `field-${path.join('.')}`

  // --- Tag picker -----------------------------------------------------------

  // __none__ is the Radix-Select sentinel for "no value selected" — translated
  // to empty string in storage. Radix `<SelectItem value="">` is rejected at
  // mount time because the empty string is reserved for "no selection"; the
  // sentinel sidesteps that constraint while still letting the user explicitly
  // pick "None" from the dropdown.
  const handleTagChange = useCallback(
    (tag: string) => {
      if (tag === '__none__') {
        onChange({ ...fieldValue, tag: '' })
      } else {
        onChange({ ...fieldValue, tag })
      }
      onBlur()
    },
    [fieldValue, onChange, onBlur],
  )

  // --- Attribute editor -----------------------------------------------------

  const handleRowKeyChange = useCallback(
    (id: string, newKey: string) => {
      const nextRows = rows.map((r) => (r.id === id ? { ...r, key: newKey } : r))
      setRows(nextRows)
      onChange({ ...fieldValue, atts: rowsToAttRecord(nextRows) })
    },
    [rows, fieldValue, onChange],
  )

  const handleRowValueChange = useCallback(
    (id: string, newValue: string) => {
      const nextRows = rows.map((r) => (r.id === id ? { ...r, value: newValue } : r))
      setRows(nextRows)
      onChange({ ...fieldValue, atts: rowsToAttRecord(nextRows) })
    },
    [rows, fieldValue, onChange],
  )

  const handleAddRow = useCallback(() => {
    const nextRows = [...rows, { id: makeId(), key: '', value: '' }]
    setRows(nextRows)
    // Empty-key row is excluded from atts; no onChange needed for a blank row.
  }, [rows])

  const handleRemoveRow = useCallback(
    (id: string) => {
      const nextRows = rows.filter((r) => r.id !== id)
      setRows(nextRows)
      onChange({ ...fieldValue, atts: rowsToAttRecord(nextRows) })
      onBlur()
    },
    [rows, fieldValue, onChange, onBlur],
  )

  // --- Content textarea -----------------------------------------------------

  const handleContentChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      const content = e.target.value
      const newValue: ShortcodeFieldValue =
        content === ''
          ? { tag: fieldValue.tag, atts: fieldValue.atts }
          : { tag: fieldValue.tag, atts: fieldValue.atts, content }
      onChange(newValue)
    },
    [fieldValue, onChange],
  )

  return (
    <div className="space-y-4">
      <Label>{config.label}</Label>
      {config.description && (
        <p className="text-xs text-muted-foreground">{config.description}</p>
      )}

      {error && (
        <p className="text-xs text-destructive">{error.message}</p>
      )}

      {/* Tag picker */}
      <div className="space-y-1">
        <Label htmlFor={`${inputId}-tag`} className="text-xs text-muted-foreground">
          {fieldsStrings.shortcodeTagLabel}
        </Label>
        <Select
          value={fieldValue.tag || undefined}
          onValueChange={handleTagChange}
          onOpenChange={(open) => { if (!open) onBlur() }}
        >
          <SelectTrigger id={`${inputId}-tag`}>
            <SelectValue
              placeholder={
                loading
                  ? fieldsStrings.loadingShortcodesPlaceholder
                  : (config as { placeholder?: string }).placeholder ?? fieldsStrings.selectAShortcodePlaceholder
              }
            />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="__none__" className="text-muted-foreground">
              {fieldsStrings.shortcodeNoneOption}
            </SelectItem>
            {shortcodes.map((sc) => (
              <SelectItem key={sc.tag} value={sc.tag}>
                {sc.tag}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Attribute editor */}
      <div className="space-y-2">
        <Label className="text-xs text-muted-foreground">{fieldsStrings.attributesLabel}</Label>
        {rows.length > 0 && (
          <div className="space-y-2">
            {rows.map((row) => (
              <div key={row.id} className="flex items-center gap-2">
                <Input
                  aria-label={fieldsStrings.attributeKeyAria}
                  placeholder={fieldsStrings.attributeKeyPlaceholder}
                  value={row.key}
                  onChange={(e) => handleRowKeyChange(row.id, e.target.value)}
                  onBlur={onBlur}
                  className="flex-1"
                />
                <Input
                  aria-label={fieldsStrings.attributeValueAria}
                  placeholder={fieldsStrings.attributeValuePlaceholder}
                  value={row.value}
                  onChange={(e) => handleRowValueChange(row.id, e.target.value)}
                  onBlur={onBlur}
                  className="flex-1"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  aria-label={fieldsStrings.removeAttributeAria}
                  onClick={() => handleRemoveRow(row.id)}
                >
                  <Trash2 className="h-4 w-4" aria-hidden />
                </Button>
              </div>
            ))}
          </div>
        )}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleAddRow}
        >
          <Plus className="mr-1.5 h-3.5 w-3.5" aria-hidden />
          {fieldsStrings.addAttributeButton}
        </Button>
      </div>

      {/* Content textarea (for enclosing shortcodes) */}
      <div className="space-y-1">
        <Label htmlFor={`${inputId}-content`} className="text-xs text-muted-foreground">
          {fieldsStrings.innerContentLabel}
        </Label>
        <Textarea
          id={`${inputId}-content`}
          value={fieldValue.content ?? ''}
          onChange={handleContentChange}
          onBlur={onBlur}
          placeholder={fieldsStrings.innerContentPlaceholder}
        />
      </div>

      <FieldErrors id={`${inputId}-errors`} errors={errors} />
    </div>
  )
}

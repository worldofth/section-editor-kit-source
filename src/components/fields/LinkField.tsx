import { useState, useEffect, useCallback, useRef, useMemo } from 'react'
import { X } from 'lucide-react'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { ComboboxSelect } from '@/components/ui/combobox-select'
import { SearchCombobox } from '@/components/ui/search-combobox'
import { FieldErrors } from './FieldErrors'
import { usePostSearch } from '@/hooks/usePostSearch'
import type { SearchResult } from '@/contexts/CmsContext'
import type { CompoundFieldProps } from './types'
import type { BaseFieldConfig, LinkFieldOptions, FieldOption } from '@/types/index'
import { fieldsStrings } from '@/strings/fields'

type LinkConfig = BaseFieldConfig & { type: 'link'; options?: LinkFieldOptions }

interface LinkData {
  label: string
  type: string
  url: string
  page: string
  pageTitle: string
  anchor: string
  target: string
}

const DEFAULT_LINK: LinkData = {
  label: '',
  type: 'url',
  url: '',
  page: '',
  pageTitle: '',
  anchor: '',
  target: '_self',
}

const DEFAULT_TYPES: FieldOption[] = [
  { label: 'URL', value: 'url' },
  { label: 'Page', value: 'page' },
  { label: 'Anchor', value: 'anchor' },
]

const DEFAULT_ANCHORS: FieldOption[] = [
  { label: 'Top', value: '#top' },
  { label: 'Content', value: '#content' },
  { label: 'Footer', value: '#footer' },
]

const DEFAULT_TARGETS: FieldOption[] = [
  { label: 'Same Tab', value: '_self' },
  { label: 'New Tab', value: '_blank' },
]

function toLinkData(value: unknown): LinkData {
  if (value && typeof value === 'object') {
    return { ...DEFAULT_LINK, ...(value as LinkData) }
  }
  return { ...DEFAULT_LINK }
}

export function LinkField({ config, path, value, errors, onChange, onBlur }: CompoundFieldProps) {
  const linkConfig = config as LinkConfig
  const inputId = `field-${path.join('.')}`
  const internalChange = useRef(false)

  const types = linkConfig.options?.types
    ? DEFAULT_TYPES.filter((t) => linkConfig.options!.types!.includes(t.value))
    : DEFAULT_TYPES
  const anchors = linkConfig.options?.anchors ?? DEFAULT_ANCHORS

  const [linkData, setLinkData] = useState<LinkData>(() => toLinkData(value))
  const [pageSearchTerm, setPageSearchTerm] = useState('')

  const { results: rawPageResults, loading, error: queryError } = usePostSearch({
    search: pageSearchTerm,
    postType: 'page',
    perPage: 10,
  })

  // Map PostSearchResult to SearchResult shape expected by SearchCombobox.
  // PostSearchResult uses `subtype` where SearchResult uses `type`.
  const results: SearchResult[] = useMemo(
    () => rawPageResults.map((r) => ({ id: r.id, title: r.title, type: r.subtype, url: r.url })),
    [rawPageResults],
  )

  // Normalise error to string | null for SearchCombobox
  const error: string | null = queryError instanceof Error ? queryError.message : queryError ? String(queryError) : null

  useEffect(() => {
    if (internalChange.current) {
      internalChange.current = false
      return
    }
    setLinkData(toLinkData(value)) // eslint-disable-line react-hooks/set-state-in-effect -- guarded by internalChange ref to sync external value prop
  }, [value])

  const updateField = useCallback(
    (field: keyof LinkData, val: string) => {
      setLinkData((prev) => {
        const next = { ...prev, [field]: val }
        internalChange.current = true
        onChange(next)
        return next
      })
    },
    [onChange],
  )

  const handlePageSearch = useCallback((query: string) => setPageSearchTerm(query), [])

  const handlePageSelect = useCallback(
    (item: SearchResult) => {
      setLinkData((prev) => {
        const next = { ...prev, page: String(item.id), pageTitle: item.title }
        internalChange.current = true
        onChange(next)
        return next
      })
      onBlur()
    },
    [onChange, onBlur],
  )

  const handlePageClear = useCallback(() => {
    setLinkData((prev) => {
      const next = { ...prev, page: '', pageTitle: '' }
      internalChange.current = true
      onChange(next)
      return next
    })
    onBlur()
  }, [onChange, onBlur])

  const hasPageSelection = linkData.page !== ''

  return (
    <div className="space-y-2">
      <Label>{config.label}</Label>
      {config.description && (
        <p className="text-xs text-muted-foreground">{config.description}</p>
      )}
      <div className="rounded-md border p-3 space-y-3">
        {/* Label input */}
        <div className="space-y-1">
          <label className="text-xs font-medium text-muted-foreground">{fieldsStrings.linkSubLabelLabel}</label>
          <Input
            value={linkData.label}
            onChange={(e) => updateField('label', e.target.value)}
            onBlur={onBlur}
            placeholder={fieldsStrings.linkTextPlaceholder}
          />
        </div>

        {/* Link type select */}
        <div className="space-y-1">
          <label className="text-xs font-medium text-muted-foreground" id={`${inputId}-type-label`}>{fieldsStrings.linkSubLabelType}</label>
          <Select
            value={linkData.type}
            onValueChange={(v) => updateField('type', v)}
            onOpenChange={(open) => { if (!open) onBlur() }}
          >
            <SelectTrigger aria-labelledby={`${inputId}-type-label`}>
              <SelectValue placeholder={fieldsStrings.linkSelectTypePlaceholder} />
            </SelectTrigger>
            <SelectContent>
              {types.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Conditional destination fields */}
        {linkData.type === 'url' && (
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground">{fieldsStrings.linkSubLabelUrl}</label>
            <Input
              value={linkData.url}
              onChange={(e) => updateField('url', e.target.value)}
              onBlur={onBlur}
              placeholder={fieldsStrings.linkUrlPlaceholder}
            />
          </div>
        )}

        {linkData.type === 'page' && (
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground">{fieldsStrings.linkSubLabelPage}</label>
            {hasPageSelection ? (
              <div className="flex items-center gap-2 rounded-md border px-3 py-2">
                <span className="flex-1 text-sm">
                  {linkData.pageTitle || fieldsStrings.linkPageFallback(linkData.page)}
                </span>
                <button
                  type="button"
                  onClick={handlePageClear}
                  className="rounded-sm p-0.5 hover:bg-muted"
                  aria-label={fieldsStrings.clearPageSelectionAria}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <SearchCombobox
                onSearch={handlePageSearch}
                results={results}
                loading={loading}
                error={error}
                value={null}
                onSelect={handlePageSelect}
                placeholder={fieldsStrings.searchPagesPlaceholder}
              />
            )}
          </div>
        )}

        {linkData.type === 'anchor' && (
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted-foreground">{fieldsStrings.linkSubLabelAnchor}</label>
            <ComboboxSelect
              options={anchors}
              value={linkData.anchor}
              onChange={(v) => updateField('anchor', v)}
              onBlur={onBlur}
              placeholder={fieldsStrings.linkAnchorPlaceholder}
            />
          </div>
        )}

        {/* Target select */}
        <div className="space-y-1">
          <label className="text-xs font-medium text-muted-foreground" id={`${inputId}-target-label`}>{fieldsStrings.linkSubLabelTarget}</label>
          <Select
            value={linkData.target}
            onValueChange={(v) => updateField('target', v)}
            onOpenChange={(open) => { if (!open) onBlur() }}
          >
            <SelectTrigger aria-labelledby={`${inputId}-target-label`}>
              <SelectValue placeholder={fieldsStrings.linkSelectTargetPlaceholder} />
            </SelectTrigger>
            <SelectContent>
              {DEFAULT_TARGETS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

      </div>
      <FieldErrors id={`${inputId}-errors`} errors={errors} />
    </div>
  )
}

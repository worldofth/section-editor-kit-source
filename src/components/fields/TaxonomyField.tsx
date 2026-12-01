import { useState, useCallback, useMemo } from 'react'
import { X } from 'lucide-react'
import { Label } from '@/components/ui/label'
import { SearchCombobox } from '@/components/ui/search-combobox'
import { FieldErrors } from './FieldErrors'
import { useTermSearch } from '@/hooks/useTermSearch'
import type { SearchResult } from '@/contexts/CmsContext'
import type { CompoundFieldProps } from './types'
import type { BaseFieldConfig, TaxonomyFieldOptions } from '@/types/index'
import { fieldsStrings } from '@/strings/fields'

type TaxonomyConfig = BaseFieldConfig & { type: 'taxonomy'; options?: TaxonomyFieldOptions }

interface TaxonomyTermData {
  id: number
  name: string
  slug: string
  taxonomy: string
}

const TAXONOMY_REST_BASES: Record<string, string> = {
  category: 'categories',
  post_tag: 'tags',
}

function getRestBase(taxonomy: string): string {
  return TAXONOMY_REST_BASES[taxonomy] ?? taxonomy
}

function toSingleTerm(value: unknown): TaxonomyTermData | null {
  if (value && typeof value === 'object' && !Array.isArray(value) && 'id' in value) {
    return value as TaxonomyTermData
  }
  return null
}

function toMultipleTerms(value: unknown): TaxonomyTermData[] {
  if (Array.isArray(value)) return value as TaxonomyTermData[]
  return []
}

interface FlattenedResult {
  item: SearchResult
  depth: number
}

function buildHierarchicalOrder(results: SearchResult[]): FlattenedResult[] {
  const byParent = new Map<number, SearchResult[]>()
  for (const item of results) {
    const parentId = item.parent ?? 0
    const children = byParent.get(parentId)
    if (children) {
      children.push(item)
    } else {
      byParent.set(parentId, [item])
    }
  }

  const flattened: FlattenedResult[] = []

  function walk(parentId: number, depth: number) {
    const children = byParent.get(parentId)
    if (!children) return
    for (const child of children) {
      flattened.push({ item: child, depth })
      walk(child.id, depth + 1)
    }
  }

  walk(0, 0)

  // Any items whose parent is not in the result set and parent !== 0 are orphans;
  // add them at depth 0 so they still appear
  const flattenedIds = new Set(flattened.map((f) => f.item.id))
  for (const item of results) {
    if (!flattenedIds.has(item.id)) {
      flattened.push({ item, depth: 0 })
    }
  }

  return flattened
}

export function TaxonomyField({ config, path, value, errors, onChange, onBlur }: CompoundFieldProps) {
  const taxConfig = config as TaxonomyConfig
  const inputId = `field-${path.join('.')}`

  const taxonomy = taxConfig.options?.taxonomy ?? 'category'
  const isMultiple = taxConfig.options?.multiple ?? false
  const placeholder = taxConfig.options?.placeholder ?? fieldsStrings.searchTermsPlaceholder
  const restBase = useMemo(() => getRestBase(taxonomy), [taxonomy])

  const [searchTerm, setSearchTerm] = useState('')
  const { results: rawResults, loading, error: queryError } = useTermSearch({
    taxonomy: restBase,
    search: searchTerm,
    perPage: 20,
  })

  // Map TermSearchResult to SearchResult shape expected by SearchCombobox.
  // TermSearchResult uses `name` where SearchResult uses `title`; both are preserved.
  const results: SearchResult[] = useMemo(
    () => rawResults.map((r) => ({ id: r.id, title: r.name, name: r.name, slug: r.slug, parent: r.parent })),
    [rawResults],
  )

  // Normalise error to string | null for SearchCombobox
  const error: string | null = queryError instanceof Error ? queryError.message : queryError ? String(queryError) : null

  const singleTerm = useMemo(() => (isMultiple ? null : toSingleTerm(value)), [isMultiple, value])
  const multipleTerms = useMemo(() => (isMultiple ? toMultipleTerms(value) : []), [isMultiple, value])
  const hasSingleSelection = !isMultiple && singleTerm !== null

  // Build hierarchical ordering for results (hook returns raw terms; hierarchical sort in field)
  const hierarchicalResults = useMemo(() => buildHierarchicalOrder(results), [results])
  const orderedResults = useMemo(() => hierarchicalResults.map((f) => f.item), [hierarchicalResults])
  const depthMap = useMemo(() => {
    const map = new Map<number, number>()
    for (const { item, depth } of hierarchicalResults) {
      map.set(item.id, depth)
    }
    return map
  }, [hierarchicalResults])

  const selectedValue: SearchResult | SearchResult[] | null = isMultiple
    ? multipleTerms.map((t) => ({ id: t.id, title: t.name, name: t.name, slug: t.slug, taxonomy: t.taxonomy }))
    : singleTerm
      ? { id: singleTerm.id, title: singleTerm.name, name: singleTerm.name, slug: singleTerm.slug, taxonomy: singleTerm.taxonomy }
      : null

  const handleSearch = useCallback((query: string) => {
    setSearchTerm(query)
  }, [])

  const handleSelect = useCallback(
    (item: SearchResult) => {
      const termData: TaxonomyTermData = {
        id: item.id,
        name: item.name ?? item.title,
        slug: item.slug ?? '',
        taxonomy,
      }
      if (isMultiple) {
        const current = toMultipleTerms(value)
        // Avoid duplicates
        if (current.some((t) => t.id === termData.id)) return
        onChange([...current, termData])
      } else {
        onChange(termData)
      }
      onBlur()
    },
    [onChange, onBlur, isMultiple, taxonomy, value],
  )

  const handleRemove = useCallback(
    (item: SearchResult) => {
      if (isMultiple) {
        const current = toMultipleTerms(value)
        const updated = current.filter((t) => t.id !== item.id)
        onChange(updated.length > 0 ? updated : [])
        onBlur()
      }
    },
    [onChange, onBlur, isMultiple, value],
  )

  const handleClear = useCallback(() => {
    onChange(null)
    onBlur()
  }, [onChange, onBlur])

  const renderResult = useCallback(
    (item: SearchResult) => {
      const depth = depthMap.get(item.id) ?? 0
      return (
        <div style={{ paddingLeft: `${depth * 16}px` }} data-depth={depth}>
          <span>{item.title}</span>
        </div>
      )
    },
    [depthMap],
  )

  return (
    <div className="space-y-2">
      <Label>{config.label}</Label>
      {config.description && (
        <p className="text-xs text-muted-foreground">{config.description}</p>
      )}

      {hasSingleSelection && (
        <div className="flex items-center gap-2 rounded-md border px-3 py-2">
          <span className="flex-1 text-sm">{singleTerm!.name}</span>
          <span className="rounded bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">
            {taxonomy}
          </span>
          <button
            type="button"
            onClick={handleClear}
            className="rounded-sm p-0.5 hover:bg-muted"
            aria-label={fieldsStrings.clearSelectionAria}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {!hasSingleSelection && (
        <SearchCombobox
          onSearch={handleSearch}
          results={orderedResults}
          loading={loading}
          error={error}
          value={selectedValue}
          onSelect={handleSelect}
          onRemove={isMultiple ? handleRemove : undefined}
          placeholder={placeholder}
          multiple={isMultiple}
          renderResult={renderResult}
        />
      )}

      <FieldErrors id={`${inputId}-errors`} errors={errors} />
    </div>
  )
}

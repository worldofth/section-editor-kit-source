import { useState, useCallback, useMemo } from 'react'
import { X } from 'lucide-react'
import { Label } from '@/components/ui/label'
import { SearchCombobox } from '@/components/ui/search-combobox'
import { FieldErrors } from './FieldErrors'
import { usePostSearch } from '@/hooks/usePostSearch'
import type { SearchResult } from '@/contexts/CmsContext'
import type { CompoundFieldProps } from './types'
import type { BaseFieldConfig, PostObjectFieldOptions } from '@/types/index'
import { fieldsStrings } from '@/strings/fields'

type PostObjectConfig = BaseFieldConfig & { type: 'post-object'; options?: PostObjectFieldOptions }

interface PostObjectData {
  id: number
  title: string
  type: string
  url: string
}

const DEFAULT_POST: PostObjectData = {
  id: 0,
  title: '',
  type: '',
  url: '',
}

function toPostData(value: unknown): PostObjectData {
  if (value && typeof value === 'object') {
    return { ...DEFAULT_POST, ...(value as Partial<PostObjectData>) }
  }
  return { ...DEFAULT_POST }
}

function getSubtypes(options?: PostObjectFieldOptions): string {
  if (!options?.post_type) return 'post'
  const types = Array.isArray(options.post_type) ? options.post_type : [options.post_type]
  // Convert REST base names (posts→post, pages→page) to subtype names for /wp/v2/search
  return types.map((t) => t.replace(/s$/, '')).join(',')
}

function renderPostResult(item: SearchResult) {
  return (
    <div className="flex items-center gap-2">
      <span>{item.title}</span>
      {item.type && (
        <span className="rounded bg-muted px-1.5 py-0.5 text-xs text-muted-foreground capitalize">
          {item.type}
        </span>
      )}
      {item.status && item.status !== 'publish' && (
        <span className="text-xs text-muted-foreground italic">
          {item.status}
        </span>
      )}
    </div>
  )
}

export function PostObjectField({ config, path, value, errors, onChange, onBlur }: CompoundFieldProps) {
  const postConfig = config as PostObjectConfig
  const inputId = `field-${path.join('.')}`

  const subtypes = useMemo(() => getSubtypes(postConfig.options), [postConfig.options])
  const placeholder = postConfig.options?.placeholder ?? fieldsStrings.searchPostsPlaceholder

  const [searchTerm, setSearchTerm] = useState('')
  const { results: rawResults, loading, error: queryError } = usePostSearch({
    search: searchTerm,
    postType: subtypes,
    perPage: 10,
  })

  // Map PostSearchResult to SearchResult shape expected by SearchCombobox.
  // PostSearchResult uses `subtype` where SearchResult uses `type`.
  const results: SearchResult[] = useMemo(
    () => rawResults.map((r) => ({ id: r.id, title: r.title, type: r.subtype, url: r.url })),
    [rawResults],
  )

  // Normalise error to string | null for SearchCombobox
  const error: string | null = queryError instanceof Error ? queryError.message : queryError ? String(queryError) : null

  const postData = useMemo(() => toPostData(value), [value])
  const hasSelection = postData.id > 0

  const selectedValue: SearchResult | null = hasSelection
    ? { id: postData.id, title: postData.title, type: postData.type, url: postData.url }
    : null

  const handleSearch = useCallback((query: string) => {
    setSearchTerm(query)
  }, [])

  const handleSelect = useCallback(
    (item: SearchResult) => {
      const stored: PostObjectData = {
        id: item.id,
        title: item.title,
        type: item.type ?? '',
        url: item.url ?? '',
      }
      onChange(stored)
      onBlur()
    },
    [onChange, onBlur],
  )

  const handleRemove = useCallback(() => {
    onChange(null)
    onBlur()
  }, [onChange, onBlur])

  return (
    <div className="space-y-2">
      <Label>{config.label}</Label>
      {config.description && (
        <p className="text-xs text-muted-foreground">{config.description}</p>
      )}

      {hasSelection && (
        <div className="flex items-center gap-2 rounded-md border px-3 py-2">
          <span className="flex-1 text-sm">{postData.title}</span>
          {postData.type && (
            <span className="rounded bg-muted px-1.5 py-0.5 text-xs text-muted-foreground capitalize">
              {postData.type}
            </span>
          )}
          <button
            type="button"
            onClick={handleRemove}
            className="rounded-sm p-0.5 hover:bg-muted"
            aria-label={fieldsStrings.clearSelectionAria}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {!hasSelection && (
        <SearchCombobox
          onSearch={handleSearch}
          results={results}
          loading={loading}
          error={error}
          value={selectedValue}
          onSelect={handleSelect}
          placeholder={placeholder}
          renderResult={renderPostResult}
        />
      )}

      <FieldErrors id={`${inputId}-errors`} errors={errors} />
    </div>
  )
}

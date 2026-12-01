import { useState, useCallback, useMemo } from 'react'
import { X } from 'lucide-react'
import { Label } from '@/components/ui/label'
import { SearchCombobox } from '@/components/ui/search-combobox'
import { FieldErrors } from './FieldErrors'
import { useUserSearch } from '@/hooks/useUserSearch'
import { useCmsCapabilities } from '@/contexts/CmsContext'
import type { SearchResult } from '@/contexts/CmsContext'
import type { CompoundFieldProps } from './types'
import type { BaseFieldConfig, UserFieldOptions } from '@/types/index'
import { fieldsStrings } from '@/strings/fields'

type UserConfig = BaseFieldConfig & { type: 'user'; options?: UserFieldOptions }

interface UserData {
  id: number
  name: string
  avatar: string
}

const DEFAULT_USER: UserData = {
  id: 0,
  name: '',
  avatar: '',
}

function toUserData(value: unknown): UserData {
  if (value && typeof value === 'object') {
    return { ...DEFAULT_USER, ...(value as Partial<UserData>) }
  }
  return { ...DEFAULT_USER }
}

function renderUserResult(item: SearchResult) {
  return (
    <div className="flex items-center gap-2">
      {item.avatar && (
        <img
          src={item.avatar}
          alt=""
          className="h-6 w-6 rounded-full object-cover"
        />
      )}
      <span>{item.title}</span>
    </div>
  )
}

export function UserField({ config, path, value, errors, onChange, onBlur }: CompoundFieldProps) {
  const userConfig = config as UserConfig
  const inputId = `field-${path.join('.')}`
  const capabilities = useCmsCapabilities()

  const [searchTerm, setSearchTerm] = useState('')

  const { results: rawResults, loading, error: queryError } = useUserSearch({
    search: searchTerm,
    restrictToAuthors: !capabilities.list_users,
    perPage: 10,
  })

  // Map UserSearchResult to SearchResult shape expected by SearchCombobox.
  // UserSearchResult uses avatar_urls (96px key) where SearchResult uses avatar.
  const results: SearchResult[] = useMemo(
    () => rawResults.map((r) => ({
      id: r.id,
      title: r.name,
      name: r.name,
      slug: r.slug,
      avatar: r.avatar_urls?.['96'] ?? r.avatar_urls?.['48'] ?? Object.values(r.avatar_urls ?? {})[0] ?? '',
    })),
    [rawResults],
  )

  // Normalise error to string | null for SearchCombobox
  const error: string | null = queryError instanceof Error ? queryError.message : queryError ? String(queryError) : null

  const placeholder = userConfig.options?.placeholder ?? fieldsStrings.searchUsersPlaceholder

  const userData = useMemo(() => toUserData(value), [value])
  const hasSelection = userData.id > 0

  const selectedValue: SearchResult | null = hasSelection
    ? { id: userData.id, title: userData.name, avatar: userData.avatar }
    : null

  const handleSearch = useCallback((query: string) => setSearchTerm(query), [])

  const handleSelect = useCallback(
    (item: SearchResult) => {
      const stored: UserData = {
        id: item.id,
        name: item.name ?? item.title,
        avatar: item.avatar ?? '',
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
          {userData.avatar && (
            <img
              src={userData.avatar}
              alt=""
              className="h-6 w-6 rounded-full object-cover"
            />
          )}
          <span className="flex-1 text-sm">{userData.name}</span>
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
          renderResult={renderUserResult}
        />
      )}

      <FieldErrors id={`${inputId}-errors`} errors={errors} />
    </div>
  )
}

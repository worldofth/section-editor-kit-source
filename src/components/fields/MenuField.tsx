import { useCallback, useMemo } from 'react'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { FieldErrors } from './FieldErrors'
import { useMenuList } from '@/hooks/useMenuList'
import { useCmsCapabilities } from '@/contexts/CmsContext'
import type { CompoundFieldProps } from './types'
import type { BaseFieldConfig, MenuFieldOptions } from '@/types/index'
import { fieldsStrings } from '@/strings/fields'

type MenuConfig = BaseFieldConfig & { type: 'menu'; options?: MenuFieldOptions }

interface MenuData {
  id: number
  name: string
  slug: string
  locations: string[]
}

const DEFAULT_MENU: MenuData = {
  id: 0,
  name: '',
  slug: '',
  locations: [],
}

function toMenuData(value: unknown): MenuData {
  if (value && typeof value === 'object') {
    return { ...DEFAULT_MENU, ...(value as Partial<MenuData>) }
  }
  return { ...DEFAULT_MENU }
}

export function MenuField({ config, path, value, errors, onChange, onBlur }: CompoundFieldProps) {
  const menuConfig = config as MenuConfig
  const inputId = `field-${path.join('.')}`
  const capabilities = useCmsCapabilities()

  const placeholder = menuConfig.options?.placeholder ?? fieldsStrings.selectMenuPlaceholder

  const menuData = useMemo(() => toMenuData(value), [value])

  const hasPermission = capabilities.edit_theme_options
  const isDisabled = !hasPermission

  // useMenuList fetches on mount automatically when enabled; replaces the
  // previous useEffect + legacy hook mount-time fetch pattern.
  const { results, loading, error: queryError } = useMenuList({ enabled: hasPermission })

  // Normalise error to string | null for the error UI
  const error: string | null = queryError instanceof Error ? queryError.message : queryError ? String(queryError) : null

  const handleSelect = useCallback(
    (menuId: string) => {
      if (menuId === '__none__') {
        onChange(null)
        onBlur()
        return
      }
      const selected = results.find((m) => String(m.id) === menuId)
      if (!selected) return
      const stored: MenuData = {
        id: selected.id,
        name: selected.name,
        slug: selected.slug,
        locations: selected.locations,
      }
      onChange(stored)
      onBlur()
    },
    [results, onChange, onBlur],
  )

  return (
    <div className="space-y-2">
      <Label>{config.label}</Label>
      {config.description && (
        <p className="text-xs text-muted-foreground">{config.description}</p>
      )}

      {isDisabled ? (
        <div className="flex items-center rounded-md border px-3 py-2 opacity-50">
          <span className="text-sm text-muted-foreground">
            {menuData.id > 0 ? menuData.name : fieldsStrings.noPermissionToManageMenus}
          </span>
        </div>
      ) : error ? (
        <div className="flex items-center rounded-md border border-destructive px-3 py-2">
          <span className="text-sm text-destructive">
            {fieldsStrings.failedToLoadMenus(error)}
          </span>
        </div>
      ) : (
        <Select
          value={menuData.id > 0 ? String(menuData.id) : undefined}
          onValueChange={handleSelect}
          onOpenChange={(open) => { if (!open) onBlur() }}
        >
          <SelectTrigger>
            <SelectValue placeholder={loading ? fieldsStrings.loadingMenus : placeholder} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="__none__" className="text-muted-foreground">
              {fieldsStrings.menuNoneOption}
            </SelectItem>
            {results.map((menu) => (
              <SelectItem key={menu.id} value={String(menu.id)}>
                {menu.name}
                {menu.locations && menu.locations.length > 0 && (
                  <span className="text-xs text-muted-foreground ml-2">
                    {fieldsStrings.menuLocationsSuffix(menu.locations.join(', '))}
                  </span>
                )}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

      <FieldErrors id={`${inputId}-errors`} errors={errors} />
    </div>
  )
}

import { memo, useState } from 'react'
import { Loader2 } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { FieldErrors } from './FieldErrors'
import { useOEmbedPreview } from '@/hooks/useOEmbedPreview'
import { useCms } from '@/contexts/CmsContext'
import { cn } from '@/lib/utils'
import type { TextFieldProps } from './types'
import type { BaseFieldConfig, OEmbedFieldOptions } from '@/types/index'
import { fieldsStrings } from '@/strings/fields'

type OEmbedConfig = BaseFieldConfig & { type: 'oembed'; options?: OEmbedFieldOptions }

/**
 * OEmbedField is wrapped in React.memo to prevent unnecessary re-renders.
 *
 * Without memoization, any parent re-render (e.g. editing a sibling text field)
 * would re-render OEmbedField even when its own value, errors, and path haven't
 * changed. This causes the embedded iframe (YouTube, Vimeo, etc.) to reload and
 * flicker, which is visually disruptive and wastes network requests.
 *
 * The props passed by FieldRow (via ComponentBody) are stable across sibling
 * edits: config is a module-level constant reference, path is memoized in FieldRow,
 * onChange/onBlur are stable useCallback references from FieldRow, errors is the
 * EMPTY_ERRORS stable sentinel when no errors are present, and value only changes
 * when the oembed field itself is edited.
 */
export const OEmbedField = memo(function OEmbedField({ config, path, value, errors, onChange, onBlur }: TextFieldProps) {
  const oembedConfig = config as OEmbedConfig
  const inputId = `field-${path.join('.')}`
  const [isDirty, setIsDirty] = useState(false)
  const visibleErrors = isDirty ? errors : []
  const hasErrors = visibleErrors.length > 0
  const { available } = useCms()
  const { fetchPreview, preview, loading, error } = useOEmbedPreview()
  const [hasFetched, setHasFetched] = useState(false)

  if (!available.editor) {
    return (
      <div className="space-y-1">
        <Label>{config.label}</Label>
        {config.description && (
          <p className="text-xs text-muted-foreground">{config.description}</p>
        )}
        {value ? (
          <a
            href={value}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-primary underline break-all"
          >
            {value}
          </a>
        ) : (
          <p className="text-sm text-muted-foreground">{fieldsStrings.noUrlSet}</p>
        )}
        <FieldErrors id={`${inputId}-errors`} errors={visibleErrors} />
      </div>
    )
  }

  const handleChange = (url: string) => {
    onChange(url)
    setHasFetched(true)
    fetchPreview(url)
  }

  const showPreviewPanel = value && hasFetched

  return (
    <div className="space-y-1">
      <Label htmlFor={inputId} className={hasErrors ? 'text-destructive' : undefined}>
        {config.label}
        {config.validation?.some((v) => v.type === 'required') && (
          <span className="ml-1 text-destructive">{fieldsStrings.requiredMarker}</span>
        )}
      </Label>

      {config.description && (
        <p className="text-xs text-muted-foreground">{config.description}</p>
      )}

      <Input
        id={inputId}
        type="url"
        value={value ?? ''}
        placeholder={oembedConfig.options?.placeholder}
        onChange={(e) => handleChange(e.target.value)}
        onBlur={() => { setIsDirty(true); onBlur() }}
        className={hasErrors ? 'border-destructive' : undefined}
        aria-invalid={hasErrors}
        aria-describedby={hasErrors ? `${inputId}-errors` : undefined}
      />

      {showPreviewPanel && (
        <div className={cn('mt-2 rounded-md border p-3')}>
          {loading && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>{fieldsStrings.loadingPreview}</span>
            </div>
          )}
          {!loading && preview && (
            <div className="space-y-2">
              <p className="text-xs text-muted-foreground">
                {fieldsStrings.previewProviderTitle(preview.provider_name, preview.title ?? '')}
              </p>
              <div
                className="overflow-hidden"
                style={{ maxWidth: '600px' }}
                dangerouslySetInnerHTML={{ __html: preview.html }}
              />
            </div>
          )}
          {!loading && !preview && (
            <p className="text-sm text-muted-foreground">
              {error ?? fieldsStrings.noPreviewAvailable}
            </p>
          )}
        </div>
      )}

      <FieldErrors id={`${inputId}-errors`} errors={visibleErrors} />
    </div>
  )
})

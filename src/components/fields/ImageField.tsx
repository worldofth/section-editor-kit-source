import { useState, useEffect, useCallback, useRef } from 'react'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { FieldErrors } from './FieldErrors'
import { useCms, useCmsCapabilities } from '@/contexts/CmsContext'
import type { ImageAttachment } from '@/contexts/CmsContext'
import type { CompoundFieldProps } from './types'
import { fieldsStrings } from '@/strings/fields'

interface ImageData {
  id: number
  url: string
  alt: string
  thumbnail: string
}

const DEFAULT_IMAGE: ImageData = {
  id: 0,
  url: '',
  alt: '',
  thumbnail: '',
}

function toImageData(value: unknown): ImageData {
  if (value && typeof value === 'object') {
    return { ...DEFAULT_IMAGE, ...(value as Partial<ImageData>) }
  }
  return { ...DEFAULT_IMAGE }
}

export function ImageField({ config, path, value, errors, onChange, onBlur }: CompoundFieldProps) {
  const inputId = `field-${path.join('.')}`
  const internalChange = useRef(false)
  const { openMediaPicker, available } = useCms()
  const { upload_files } = useCmsCapabilities()

  const [imageData, setImageData] = useState<ImageData>(() => toImageData(value))

  useEffect(() => {
    if (internalChange.current) {
      internalChange.current = false
      return
    }
    setImageData(toImageData(value)) // eslint-disable-line react-hooks/set-state-in-effect -- guarded by internalChange ref to sync external value prop
  }, [value])

  const canSelect = available.media && upload_files

  const handleSelect = useCallback(async () => {
    const result = await openMediaPicker({
      title: fieldsStrings.selectImageDialogTitle,
      type: 'image',
      multiple: false,
      buttonText: fieldsStrings.useThisImageButtonText,
    })

    const attachment = (Array.isArray(result) ? result[0] : result) as ImageAttachment
    if (!attachment) return

    const next: ImageData = {
      id: attachment.id,
      url: attachment.url,
      alt: attachment.alt ?? '',
      thumbnail: attachment.thumbnail ?? attachment.url,
    }

    internalChange.current = true
    setImageData(next)
    onChange(next)
    onBlur()
  }, [openMediaPicker, onChange, onBlur])

  const handleRemove = useCallback(() => {
    internalChange.current = true
    setImageData({ ...DEFAULT_IMAGE })
    onChange(null)
    onBlur()
  }, [onChange, onBlur])

  const hasImage = imageData.id > 0 && imageData.url

  return (
    <div className="space-y-2">
      <Label>{config.label}</Label>
      {config.description && (
        <p className="text-xs text-muted-foreground">{config.description}</p>
      )}

      <div className="rounded-md border p-3 space-y-3">
        {hasImage && (
          <div className="space-y-2">
            <img
              src={imageData.thumbnail || imageData.url}
              alt={imageData.alt || ''}
              className="max-w-full max-h-48 rounded-md object-contain"
            />
          </div>
        )}

        {canSelect ? (
          <div className="flex gap-2">
            {hasImage ? (
              <>
                <Button type="button" variant="outline" size="sm" onClick={handleSelect}>
                  {fieldsStrings.changeButton}
                </Button>
                <Button type="button" variant="outline" size="sm" onClick={handleRemove}>
                  {fieldsStrings.removeButton}
                </Button>
              </>
            ) : (
              <Button type="button" variant="outline" size="sm" onClick={handleSelect}>
                {fieldsStrings.selectImageButton}
              </Button>
            )}
          </div>
        ) : (
          !hasImage && (
            <p className="text-sm text-muted-foreground">{fieldsStrings.noImageSelected}</p>
          )
        )}
      </div>

      <FieldErrors id={`${inputId}-errors`} errors={errors} />
    </div>
  )
}

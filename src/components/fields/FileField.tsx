import { useState, useEffect, useCallback, useRef } from 'react'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { FieldErrors } from './FieldErrors'
import { useCms, useCmsCapabilities } from '@/contexts/CmsContext'
import type { MediaAttachment } from '@/contexts/CmsContext'
import type { CompoundFieldProps } from './types'
import { fieldsStrings } from '@/strings/fields'

interface FileData {
  id: number
  url: string
  filename: string
  mime: string
  filesize: string
  icon: string
}

const DEFAULT_FILE: FileData = {
  id: 0,
  url: '',
  filename: '',
  mime: '',
  filesize: '',
  icon: '',
}

function toFileData(value: unknown): FileData {
  if (value && typeof value === 'object') {
    return { ...DEFAULT_FILE, ...(value as Partial<FileData>) }
  }
  return { ...DEFAULT_FILE }
}

export function FileField({ config, path, value, errors, onChange, onBlur }: CompoundFieldProps) {
  const inputId = `field-${path.join('.')}`
  const internalChange = useRef(false)
  const { openMediaPicker, available } = useCms()
  const { upload_files } = useCmsCapabilities()

  const [fileData, setFileData] = useState<FileData>(() => toFileData(value))

  useEffect(() => {
    if (internalChange.current) {
      internalChange.current = false
      return
    }
    setFileData(toFileData(value)) // eslint-disable-line react-hooks/set-state-in-effect -- guarded by internalChange ref to sync external value prop
  }, [value])

  const canSelect = available.media && upload_files

  const handleSelect = useCallback(async () => {
    const result = await openMediaPicker({
      title: fieldsStrings.selectFileDialogTitle,
      multiple: false,
      buttonText: fieldsStrings.selectFileButtonText,
    })

    const attachment = (Array.isArray(result) ? result[0] : result) as MediaAttachment
    if (!attachment) return

    const next: FileData = {
      id: attachment.id,
      url: attachment.url,
      filename: attachment.filename ?? '',
      mime: attachment.mime ?? '',
      filesize: attachment.filesize ?? '',
      icon: attachment.icon ?? '',
    }

    internalChange.current = true
    setFileData(next)
    onChange(next)
    onBlur()
  }, [openMediaPicker, onChange, onBlur])

  const handleRemove = useCallback(() => {
    internalChange.current = true
    setFileData({ ...DEFAULT_FILE })
    onChange(null)
    onBlur()
  }, [onChange, onBlur])

  const hasFile = fileData.id > 0 && fileData.url

  return (
    <div className="space-y-2">
      <Label>{config.label}</Label>
      {config.description && (
        <p className="text-xs text-muted-foreground">{config.description}</p>
      )}

      <div className="rounded-md border p-3 space-y-3">
        {hasFile && (
          <div className="flex items-start gap-3">
            {fileData.icon && (
              <img
                src={fileData.icon}
                alt={fieldsStrings.fileTypeIconAlt}
                className="h-6 w-6 shrink-0"
              />
            )}
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">{fileData.filename}</p>
              <p className="text-xs text-muted-foreground">
                {[fileData.filesize, fileData.mime].filter(Boolean).join(' \u2022 ')}
              </p>
            </div>
          </div>
        )}

        {canSelect ? (
          <div className="flex gap-2">
            {hasFile ? (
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
                {fieldsStrings.selectFileButton}
              </Button>
            )}
          </div>
        ) : (
          !hasFile && (
            <p className="text-sm text-muted-foreground">{fieldsStrings.noFileSelected}</p>
          )
        )}
      </div>

      <FieldErrors id={`${inputId}-errors`} errors={errors} />
    </div>
  )
}

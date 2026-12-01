import { useEffect, useRef, useState } from 'react'
import { Label } from '@/components/ui/label'
import { FieldErrors } from './FieldErrors'
import { useCms } from '@/contexts/CmsContext'
import { cn } from '@/lib/utils'
import type { TextFieldProps } from './types'
import type { BaseFieldConfig, WysiwygFieldOptions } from '@/types/index'
import { fieldsStrings } from '@/strings/fields'

type WysiwygConfig = BaseFieldConfig & { type: 'wysiwyg'; options?: WysiwygFieldOptions }

export function WysiwygField({ config, path, value, errors, onChange, onBlur }: TextFieldProps) {
  const wysiwygConfig = config as WysiwygConfig
  const id = `wysiwyg-${path.join('-')}`
  const inputId = `field-${path.join('.')}`
  const { editor, available } = useCms()

  const [isDirty, setIsDirty] = useState(false)
  const visibleErrors = isDirty ? errors : []

  const mountedRef = useRef(false)
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined)
  const onChangeRef = useRef(onChange)
  useEffect(() => { onChangeRef.current = onChange }, [onChange])
  const onBlurRef = useRef(onBlur)
  useEffect(() => { onBlurRef.current = onBlur }, [onBlur])
  const valueRef = useRef(value)
  useEffect(() => { valueRef.current = value }, [value])

  useEffect(() => {
    if (!available.editor) return

    mountedRef.current = true

    const handleContentChange = (content: string) => {
      if (!mountedRef.current) return
      if (debounceRef.current) clearTimeout(debounceRef.current)
      debounceRef.current = setTimeout(() => {
        if (!mountedRef.current) return
        onChangeRef.current(content)
        setIsDirty(true)
        onBlurRef.current()
      }, 500)
    }

    editor.initialize(id, {
      toolbar: wysiwygConfig.options?.toolbar || 'bold,italic,bullist,numlist,link',
      onContentChange: handleContentChange,
      initialValue: valueRef.current,
    })

    return () => {
      mountedRef.current = false
      if (debounceRef.current) clearTimeout(debounceRef.current)
      editor.remove(id)
    }
  }, [id, available.editor, editor, wysiwygConfig.options?.toolbar])

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{config.label}</Label>
      {config.description && (
        <p className="text-xs text-muted-foreground">{config.description}</p>
      )}

      {available.editor ? (
        <textarea id={id} defaultValue={value} />
      ) : (
        <div
          className={cn(
            'min-h-[100px] rounded-md border bg-muted/50 p-3 text-sm text-muted-foreground',
            !value && 'flex items-center justify-center',
          )}
        >
          {value ? (
            <div dangerouslySetInnerHTML={{ __html: value }} />
          ) : (
            <span>{fieldsStrings.noEditorAvailable}</span>
          )}
        </div>
      )}

      <FieldErrors id={`${inputId}-errors`} errors={visibleErrors} />
    </div>
  )
}

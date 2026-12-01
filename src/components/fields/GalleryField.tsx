import { useState, useEffect, useCallback, useRef } from 'react'
import { DndContext, closestCenter, type DragEndEvent } from '@dnd-kit/core'
import { SortableContext, rectSortingStrategy, useSortable, arrayMove } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { X } from 'lucide-react'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { FieldErrors } from './FieldErrors'
import { useCms, useCmsCapabilities } from '@/contexts/CmsContext'
import type { ImageAttachment } from '@/contexts/CmsContext'
import type { CompoundFieldProps } from './types'
import type { GalleryFieldOptions } from '@/types/index'
import { fieldsStrings } from '@/strings/fields'

interface GalleryImage {
  id: number
  url: string
  alt: string
  thumbnail: string
  _id: string
}

function toInternalImages(value: unknown): GalleryImage[] {
  if (!Array.isArray(value)) return []
  return value.map((item: Omit<GalleryImage, '_id'>) => ({
    id: item.id ?? 0,
    url: item.url ?? '',
    alt: item.alt ?? '',
    thumbnail: item.thumbnail ?? '',
    _id: crypto.randomUUID(),
  }))
}

function toExternalImages(images: GalleryImage[]): Omit<GalleryImage, '_id'>[] {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- destructure to exclude _id from output
  return images.map(({ _id, ...rest }) => rest)
}

interface SortableGalleryItemRenderProps {
  style: React.CSSProperties
  nodeRef: (node: HTMLElement | null) => void
  dragProps: React.HTMLAttributes<HTMLElement>
}

function SortableGalleryItem({ id, children }: { id: string; children: (props: SortableGalleryItemRenderProps) => React.ReactNode }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id })
  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : undefined,
  }
  return <>{children({ style, nodeRef: setNodeRef, dragProps: { ...attributes, ...listeners } as React.HTMLAttributes<HTMLElement> })}</>
}

export function GalleryField({ config, path, value, errors, onChange, onBlur }: CompoundFieldProps) {
  const inputId = `field-${path.join('.')}`
  const internalChange = useRef(false)
  const { openMediaPicker, available } = useCms()
  const { upload_files } = useCmsCapabilities()

  const options = (config as { options?: GalleryFieldOptions }).options
  const maxImages = options?.max

  const [images, setImages] = useState<GalleryImage[]>(() => toInternalImages(value))

  useEffect(() => {
    if (internalChange.current) {
      internalChange.current = false
      return
    }
    setImages(toInternalImages(value)) // eslint-disable-line react-hooks/set-state-in-effect -- guarded by internalChange ref to sync external value prop
  }, [value])

  const canSelect = available.media && upload_files

  const handleAdd = useCallback(async () => {
    const result = await openMediaPicker({
      title: fieldsStrings.selectImagesDialogTitle,
      type: 'image',
      multiple: true,
      buttonText: fieldsStrings.addToGalleryButtonText,
    })

    if (!result) return
    const attachments = (Array.isArray(result) ? result : [result]) as ImageAttachment[]
    if (!attachments.length) return

    const newImages: GalleryImage[] = attachments.map((attachment) => ({
      id: attachment.id,
      url: attachment.url,
      alt: attachment.alt ?? '',
      thumbnail: attachment.thumbnail ?? attachment.url,
      _id: crypto.randomUUID(),
    }))

    // Set internalChange inside the updater so onChange uses the computed next state.
    // ImageField/FileField set it before setState because they don't need prev.
    setImages((prev) => {
      let next = [...prev, ...newImages]
      if (maxImages !== undefined) {
        next = next.slice(0, maxImages)
      }
      internalChange.current = true
      onChange(toExternalImages(next))
      return next
    })
    onBlur()
  }, [openMediaPicker, onChange, onBlur, maxImages])

  const handleRemove = useCallback((id: string) => {
    setImages((prev) => {
      const next = prev.filter((img) => img._id !== id)
      internalChange.current = true
      onChange(next.length > 0 ? toExternalImages(next) : null)
      return next
    })
    onBlur()
  }, [onChange, onBlur])

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return
    setImages((prev) => {
      const oldIndex = prev.findIndex((img) => img._id === active.id)
      const newIndex = prev.findIndex((img) => img._id === over.id)
      if (oldIndex === -1 || newIndex === -1) return prev
      const next = arrayMove(prev, oldIndex, newIndex)
      internalChange.current = true
      onChange(toExternalImages(next))
      return next
    })
  }, [onChange])

  const atLimit = maxImages !== undefined && images.length >= maxImages

  return (
    <div className="space-y-2">
      <Label>{config.label}</Label>
      {config.description && (
        <p className="text-xs text-muted-foreground">{config.description}</p>
      )}

      <div className="rounded-md border p-3 space-y-3">
        {images.length > 0 && (
          <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={images.map((img) => img._id)} strategy={rectSortingStrategy}>
              <div className="grid grid-cols-3 gap-2">
                {images.map((image) => (
                  <SortableGalleryItem key={image._id} id={image._id}>
                    {({ style, nodeRef, dragProps }) => (
                      <div
                        ref={nodeRef}
                        style={style}
                        {...dragProps}
                        className="relative group cursor-grab touch-none"
                      >
                        <img
                          src={image.thumbnail || image.url}
                          alt={image.alt || ''}
                          className="w-full aspect-square rounded-md object-cover"
                        />
                        {canSelect && (
                          <button
                            type="button"
                            className="absolute top-1 right-1 rounded-full bg-foreground/60 p-0.5 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={() => handleRemove(image._id)}
                            aria-label={fieldsStrings.removeImageAria(image.id)}
                          >
                            <X className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    )}
                  </SortableGalleryItem>
                ))}
              </div>
            </SortableContext>
          </DndContext>
        )}

        {canSelect && (
          <Button type="button" variant="outline" size="sm" onClick={handleAdd} disabled={atLimit}>
            {fieldsStrings.addImagesButton}
          </Button>
        )}

        {!canSelect && images.length === 0 && (
          <p className="text-sm text-muted-foreground">{fieldsStrings.noImagesSelected}</p>
        )}
      </div>

      <FieldErrors id={`${inputId}-errors`} errors={errors} />
    </div>
  )
}

import { AlertCircle } from 'lucide-react'
import type { ValidationError } from '@/types/index'

interface FieldErrorsProps {
  /** HTML id for the error container, linked via aria-describedby on the input. */
  id: string
  /** Validation errors to display. Empty array renders nothing. */
  errors: ValidationError[]
}

/**
 * Renders validation error messages for a field.
 * Connected to the field input via aria-describedby for accessibility.
 */
export function FieldErrors({ id, errors }: FieldErrorsProps) {
  if (errors.length === 0) return null

  return (
    <div id={id} className="space-y-1" role="alert" aria-live="polite">
      {errors.map((error, index) => (
        <p key={index} className="flex items-center gap-1.5 text-sm text-destructive">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          {error.message}
        </p>
      ))}
    </div>
  )
}

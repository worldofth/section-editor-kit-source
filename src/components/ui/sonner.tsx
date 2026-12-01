import { Toaster as SonnerToaster } from 'sonner'
import { cn } from '@/lib/utils'

type ToasterProps = React.ComponentProps<typeof SonnerToaster>

export function Toaster({ className, ...props }: ToasterProps) {
  return (
    <SonnerToaster
      className={cn(className)}
      toastOptions={{
        classNames: {
          // Sonner ships its own unlayered injected stylesheet (font-family,
          // 8px border-radius — inside the banned 6-16px band per rules.json
          // "_global") that a plain Tailwind utility class cannot beat on
          // specificity/layer order alone (unlayered CSS always outranks any
          // @layer-declared utility, regardless of source order). The `!`
          // important-modifier is required here, not stylistic, so these
          // classes reliably win against sonner's own rules.
          toast: 'rounded! font-sans!',
          // rules.json "toast": info toasts carry the lavender moment.
          info: 'bg-selection! text-selection-foreground! border-selection!',
          // rules.json "toast": error toasts are the consequence moment —
          // full error-red tint, matching the tinted-surface idiom used for
          // ComponentCard's destructive confirm step (bg-destructive/15).
          error: 'bg-destructive/15! text-destructive! border-destructive/40!',
          // Prompt Section 6: "success stays green-family" — same
          // tinted-surface idiom, primary green instead of error red.
          success: 'bg-primary/10! text-primary! border-primary/40!',
        },
      }}
      {...props}
    />
  )
}

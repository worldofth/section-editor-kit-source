import { Skeleton } from '@/components/ui/skeleton'

interface FieldSkeletonProps {
  variant?: 'single-line' | 'multi-line'
}

export function FieldSkeleton({ variant = 'single-line' }: FieldSkeletonProps) {
  return (
    <div data-testid="field-skeleton">
      <Skeleton className="mb-2 h-4 w-[30%]" />
      <Skeleton className={variant === 'multi-line' ? 'h-24 w-full' : 'h-10 w-full'} />
    </div>
  )
}

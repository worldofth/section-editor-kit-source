import React from 'react'
import { cn } from '@/lib/utils'
import { getIcon } from '@/lib/iconRegistry'
import type { BaseFieldConfig } from '@/types'

function renderIcon(name?: string): React.ReactNode {
  if (!name) return null
  const Comp = getIcon(name)
  return <Comp className="h-4 w-4" />
}

interface InputAdornmentProps {
  adornment?: BaseFieldConfig['adornment']
  hasErrors?: boolean
  children: React.ReactElement<{ className?: string }>
}

export function InputAdornment({ adornment, hasErrors, children }: InputAdornmentProps) {
  const hasPre = adornment?.pre && (adornment.pre.icon || adornment.pre.text)
  const hasPost = adornment?.post && (adornment.post.icon || adornment.post.text)

  if (!hasPre && !hasPost) return children

  const child = React.cloneElement(children, {
    className: cn(
      children.props.className,
      hasPre && 'rounded-l-none',
      hasPost && 'rounded-r-none',
    ),
  })

  return (
    <div className="flex">
      {hasPre && <Segment position="pre" config={adornment!.pre!} hasErrors={hasErrors} />}
      {child}
      {hasPost && <Segment position="post" config={adornment!.post!} hasErrors={hasErrors} />}
    </div>
  )
}

function Segment({
  position,
  config,
  hasErrors,
}: {
  position: 'pre' | 'post'
  config: { icon?: string; text?: string }
  hasErrors?: boolean
}) {
  return (
    <div
      className={cn(
        'flex items-center bg-muted border border-input px-2.5 text-muted-foreground',
        position === 'pre' && 'rounded-l-md border-r-0',
        position === 'post' && 'rounded-r-md border-l-0',
        hasErrors && 'border-destructive',
      )}
    >
      {renderIcon(config.icon)}
      {config.icon && config.text && <span className="ml-1.5">{config.text}</span>}
      {!config.icon && config.text && <span>{config.text}</span>}
    </div>
  )
}

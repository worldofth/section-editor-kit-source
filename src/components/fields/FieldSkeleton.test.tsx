import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { FieldSkeleton } from './FieldSkeleton'

describe('FieldSkeleton', () => {
  it('renders a label skeleton and input skeleton', () => {
    render(<FieldSkeleton />)

    const container = screen.getByTestId('field-skeleton')
    const skeletons = container.querySelectorAll('[data-slot="skeleton"]')
    expect(skeletons).toHaveLength(2)
  })

  it('defaults to single-line variant', () => {
    const { container: c1 } = render(<FieldSkeleton />)
    const { container: c2 } = render(<FieldSkeleton variant="single-line" />)

    const skeletons1 = c1.querySelectorAll('[data-slot="skeleton"]')
    const skeletons2 = c2.querySelectorAll('[data-slot="skeleton"]')

    // Default and explicit single-line should produce the same input skeleton
    expect(skeletons1[1].className).toBe(skeletons2[1].className)
  })

  it('renders different input heights for each variant', () => {
    const { unmount } = render(<FieldSkeleton variant="single-line" />)
    const singleLineInput = screen.getByTestId('field-skeleton').querySelectorAll('[data-slot="skeleton"]')[1]
    const singleLineClass = singleLineInput.className
    unmount()

    render(<FieldSkeleton variant="multi-line" />)
    const multiLineInput = screen.getByTestId('field-skeleton').querySelectorAll('[data-slot="skeleton"]')[1]
    const multiLineClass = multiLineInput.className

    // The two variants should produce different styling on the input skeleton
    expect(singleLineClass).not.toBe(multiLineClass)
  })

  it('renders label skeleton before input skeleton', () => {
    render(<FieldSkeleton />)

    const container = screen.getByTestId('field-skeleton')
    const skeletons = container.querySelectorAll('[data-slot="skeleton"]')

    // First skeleton (label) should be styled differently from second (input)
    expect(skeletons[0].className).not.toBe(skeletons[1].className)
  })
})

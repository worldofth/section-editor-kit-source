import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { InputAdornment } from './InputAdornment'

describe('InputAdornment', () => {
  it('renders children unchanged when no adornment', () => {
    render(
      <InputAdornment>
        <input data-testid="child-input" />
      </InputAdornment>
    )

    expect(screen.getByTestId('child-input')).toBeInTheDocument()
  })

  it('renders pre icon before input', () => {
    const { container } = render(
      <InputAdornment adornment={{ pre: { icon: 'mail' } }}>
        <input data-testid="child-input" />
      </InputAdornment>
    )

    const svg = container.querySelector('svg')
    expect(svg).toBeInTheDocument()

    const input = screen.getByTestId('child-input')
    const flex = input.parentElement!
    const children = Array.from(flex.children)
    const svgParent = svg!.closest('[class*="flex"]')!
    const svgIndex = children.indexOf(svgParent as Element)
    const inputIndex = children.indexOf(input)
    expect(svgIndex).toBeLessThan(inputIndex)
  })

  it('renders post text after input', () => {
    render(
      <InputAdornment adornment={{ post: { text: '$' } }}>
        <input data-testid="child-input" />
      </InputAdornment>
    )

    expect(screen.getByText('$')).toBeInTheDocument()

    const input = screen.getByTestId('child-input')
    const flex = input.parentElement!
    const children = Array.from(flex.children)
    const textEl = screen.getByText('$').closest('[class*="flex"]')!
    const textIndex = children.indexOf(textEl as Element)
    const inputIndex = children.indexOf(input)
    expect(textIndex).toBeGreaterThan(inputIndex)
  })

  it('renders both pre and post', () => {
    const { container } = render(
      <InputAdornment adornment={{ pre: { icon: 'mail' }, post: { text: '$' } }}>
        <input data-testid="child-input" />
      </InputAdornment>
    )

    expect(container.querySelector('svg')).toBeInTheDocument()
    expect(screen.getByText('$')).toBeInTheDocument()
  })

  it('applies border-destructive when hasErrors', () => {
    const { container } = render(
      <InputAdornment adornment={{ pre: { icon: 'mail' } }} hasErrors>
        <input data-testid="child-input" />
      </InputAdornment>
    )

    const segment = container.querySelector('svg')!.parentElement!
    expect(segment.className).toContain('border-destructive')
  })
})

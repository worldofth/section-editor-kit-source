import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import type { SectionConfigField, ValidationError } from '@/types/index'

vi.mock('@/hooks/useSvgSprite', () => ({
  useSvgSprite: () => ({
    loading: false,
    error: null,
    renderIcon: (symbolId: string, props?: Record<string, unknown>) => (
      <svg data-testid={`icon-${symbolId}`} {...props}>
        <use href={`#${symbolId}`} />
      </svg>
    ),
  }),
}))

vi.mock('@/components/ui/popover', () => ({
  Popover: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  PopoverTrigger: ({ children, asChild }: { children: React.ReactNode; asChild?: boolean }) => {
    if (asChild) return children
    return <div>{children}</div>
  },
  PopoverContent: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}))

vi.mock('@/components/ui/input', () => ({
  Input: (props: React.InputHTMLAttributes<HTMLInputElement>) => <input {...props} />,
}))

import { IconField } from './IconField'

const baseConfig: SectionConfigField = {
  handle: 'feature_icon',
  label: 'Feature Icon',
  type: 'icon',
  options: {
    svgPath: '/icons/feature-icons.svg',
    icons: [
      { label: 'Arrow Right', value: 'arrow-right' },
      { label: 'Check', value: 'check' },
      { label: 'Star', value: 'star' },
      { label: 'Heart', value: 'heart' },
      { label: 'Home', value: 'home' },
    ],
    searchable: true,
  },
}

describe('IconField', () => {
  it('renders "Select icon" placeholder when no value is set', () => {
    render(
      <IconField
        config={baseConfig}
        path={[0, 'feature_icon']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByText('Feature Icon')).toBeInTheDocument()
    expect(screen.getByText('Select icon')).toBeInTheDocument()
  })

  it('renders icon grid with icons from config.options.icons', () => {
    render(
      <IconField
        config={baseConfig}
        path={[0, 'feature_icon']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByTestId('icon-arrow-right')).toBeInTheDocument()
    expect(screen.getByTestId('icon-check')).toBeInTheDocument()
    expect(screen.getByTestId('icon-star')).toBeInTheDocument()
    expect(screen.getByTestId('icon-heart')).toBeInTheDocument()
    expect(screen.getByTestId('icon-home')).toBeInTheDocument()
  })

  it('renders icon grid buttons with title attributes for tooltips', () => {
    render(
      <IconField
        config={baseConfig}
        path={[0, 'feature_icon']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    const iconButtons = screen.getAllByRole('button').filter(
      (btn) => btn.getAttribute('title') !== null
    )
    expect(iconButtons).toHaveLength(5)
    expect(iconButtons[0]).toHaveAttribute('title', 'Arrow Right')
    expect(iconButtons[1]).toHaveAttribute('title', 'Check')
  })

  it('search input filters icons by label', () => {
    render(
      <IconField
        config={baseConfig}
        path={[0, 'feature_icon']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    const searchInput = screen.getByPlaceholderText('Search icons...')
    fireEvent.change(searchInput, { target: { value: 'star' } })

    expect(screen.getByTestId('icon-star')).toBeInTheDocument()
    expect(screen.queryByTestId('icon-arrow-right')).not.toBeInTheDocument()
    expect(screen.queryByTestId('icon-check')).not.toBeInTheDocument()
    expect(screen.queryByTestId('icon-heart')).not.toBeInTheDocument()
    expect(screen.queryByTestId('icon-home')).not.toBeInTheDocument()
  })

  it('clicking an icon calls onChange with the icon value', () => {
    const onChange = vi.fn()
    render(
      <IconField
        config={baseConfig}
        path={[0, 'feature_icon']}
        value=""
        errors={[]}
        onChange={onChange}
        onBlur={() => {}}
      />
    )

    const starButton = screen.getAllByRole('button').find(
      (btn) => btn.getAttribute('title') === 'Star'
    )!
    fireEvent.click(starButton)

    expect(onChange).toHaveBeenCalledWith('star')
  })

  it('displays selected icon in the trigger button', () => {
    render(
      <IconField
        config={baseConfig}
        path={[0, 'feature_icon']}
        value="star"
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    // The trigger button (no title attr) should show the selected icon label
    const triggerButton = screen.getAllByRole('button').find(
      (btn) => !btn.getAttribute('title')
    )!
    expect(triggerButton).toHaveTextContent('Star')
    // The placeholder should not be visible
    expect(screen.queryByText('Select icon')).not.toBeInTheDocument()
  })

  it('hides search input when searchable is false', () => {
    const nonSearchableConfig: SectionConfigField = {
      handle: 'feature_icon',
      label: 'Feature Icon',
      type: 'icon',
      options: {
        svgPath: '/icons/feature-icons.svg',
        icons: [
          { label: 'Arrow Right', value: 'arrow-right' },
          { label: 'Star', value: 'star' },
        ],
        searchable: false,
      },
    }

    render(
      <IconField
        config={nonSearchableConfig}
        path={[0, 'feature_icon']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.queryByPlaceholderText('Search icons...')).not.toBeInTheDocument()
    // Icons should still render
    expect(screen.getByTestId('icon-arrow-right')).toBeInTheDocument()
    expect(screen.getByTestId('icon-star')).toBeInTheDocument()
  })

  it('renders required indicator when required=true', () => {
    const requiredConfig: SectionConfigField = {
      ...baseConfig,
      validation: [{ type: 'required' }],
    }

    render(
      <IconField
        config={requiredConfig}
        path={[0, 'feature_icon']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByText('*')).toBeInTheDocument()
  })

  it('renders description text when provided', () => {
    const descConfig: SectionConfigField = {
      ...baseConfig,
      description: 'Choose an icon for this feature',
    }

    render(
      <IconField
        config={descConfig}
        path={[0, 'feature_icon']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.getByText('Choose an icon for this feature')).toBeInTheDocument()
  })

  it('hides errors before interaction (dirty-state gating)', () => {
    const errors: ValidationError[] = [
      { fieldPath: [0, 'feature_icon'], message: 'Icon is required', rule: 'required' },
    ]

    render(
      <IconField
        config={{ ...baseConfig, validation: [{ type: 'required' }] }}
        path={[0, 'feature_icon']}
        value=""
        errors={errors}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(screen.queryByText('Icon is required')).not.toBeInTheDocument()
  })

  it('shows errors after interaction (clicking an icon marks dirty)', () => {
    const onChange = vi.fn()
    const errors: ValidationError[] = [
      { fieldPath: [0, 'feature_icon'], message: 'Icon is required', rule: 'required' },
    ]

    render(
      <IconField
        config={{ ...baseConfig, validation: [{ type: 'required' }] }}
        path={[0, 'feature_icon']}
        value=""
        errors={errors}
        onChange={onChange}
        onBlur={() => {}}
      />
    )

    const starButton = screen.getAllByRole('button').find(
      (btn) => btn.getAttribute('title') === 'Star'
    )!
    fireEvent.click(starButton)

    expect(screen.getByText('Icon is required')).toBeInTheDocument()
  })

  it('selected icon uses inset ring to prevent clipping by overflow container', () => {
    render(
      <IconField
        config={baseConfig}
        path={[0, 'feature_icon']}
        value="star"
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    const starButton = screen.getAllByRole('button').find(
      (btn) => btn.getAttribute('title') === 'Star'
    )!
    expect(starButton.className).toContain('ring-inset')
    expect(starButton.className).toContain('ring-primary')
  })

  it('shows "No icons found" when search matches nothing', () => {
    render(
      <IconField
        config={baseConfig}
        path={[0, 'feature_icon']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    const searchInput = screen.getByPlaceholderText('Search icons...')
    fireEvent.change(searchInput, { target: { value: 'zzzzzzz' } })

    expect(screen.getByText('No icons found')).toBeInTheDocument()
  })
})

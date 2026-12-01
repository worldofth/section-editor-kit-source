import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import type { SectionConfigField, ValidationError } from '@/types/index'

// --------------------------------------------------------------------------
// useSvgSprite mock (vi-hoisted-for-vi-mock-factory discipline)
// --------------------------------------------------------------------------
const { mockUseSvgSprite } = vi.hoisted(() => ({
  mockUseSvgSprite: vi.fn(),
}))

vi.mock('@/hooks/useSvgSprite', () => ({
  useSvgSprite: mockUseSvgSprite,
}))

// --------------------------------------------------------------------------
// Module-level renderIcon constant (mock-referential-stability)
// Declared at module level so its identity is stable across renders.
// --------------------------------------------------------------------------
const renderIcon = (symbolId: string, props?: Record<string, unknown>) => (
  <svg data-testid={`icon-${symbolId}`} {...props}>
    <use href={`#${symbolId}`} />
  </svg>
)

// --------------------------------------------------------------------------
// Module-level mock return value constants (mock-referential-stability)
// --------------------------------------------------------------------------
const MOCK_RETURN_LOADED = { loading: false, error: null, renderIcon }
const MOCK_RETURN_LOADING = { loading: true, error: null, renderIcon }
const MOCK_RETURN_ERROR = { loading: false, error: 'Failed to fetch SVG sprite', renderIcon }

vi.mock('@/components/ui/popover', () => ({
  Popover: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  PopoverTrigger: ({ children, asChild }: { children: React.ReactNode; asChild?: boolean }) => {
    if (asChild) return children
    return <div>{children}</div>
  },
  PopoverContent: ({ children }: { children: React.ReactNode }) => <div data-testid="popover-content">{children}</div>,
}))

vi.mock('react-colorful', () => ({
  HexColorPicker: ({ color, onChange }: { color: string; onChange: (c: string) => void }) => (
    <div data-testid="hex-color-picker" data-color={color} onClick={() => onChange('#ff0000')} />
  ),
  HexColorInput: ({ color, onChange, ...props }: { color: string; onChange: (c: string) => void; className?: string }) => (
    <input
      data-testid="hex-color-input"
      value={color?.replace('#', '') || ''}
      onChange={(e) => onChange(`#${e.target.value}`)}
      {...props}
    />
  ),
}))

import { ColorField } from './ColorField'

const baseConfig: SectionConfigField = {
  handle: 'bg_color',
  label: 'Background Color',
  type: 'color',
  options: {
    swatches: [
      { label: 'Red', value: '#ff0000' },
      { label: 'Blue', value: '#0000ff' },
      { label: 'Green', value: '#00ff00' },
    ],
  },
}

const swatchesOnlyConfig: SectionConfigField = {
  handle: 'bg_color',
  label: 'Background Color',
  type: 'color',
  options: {
    swatchesOnly: true,
    swatches: [
      { label: 'Red', value: '#ff0000' },
      { label: 'Blue', value: '#0000ff' },
    ],
  },
}

const freeformFalseConfig: SectionConfigField = {
  handle: 'bg_color',
  label: 'Background Color',
  type: 'color',
  options: {
    freeform: false,
    swatches: [
      { label: 'Red', value: '#ff0000' },
    ],
  },
}

const freeformOnlyConfig: SectionConfigField = {
  handle: 'bg_color',
  label: 'Background Color',
  type: 'color',
}

const requiredConfig: SectionConfigField = {
  ...baseConfig,
  validation: [{ type: 'required' }],
}

const descriptionConfig: SectionConfigField = {
  ...baseConfig,
  description: 'Choose a background color',
}

const iconSwatchConfig: SectionConfigField = {
  handle: 'theme_color',
  label: 'Theme Color',
  type: 'color',
  options: {
    svgPath: '/sprites/colors.svg',
    swatches: [
      { label: 'Primary', value: '#3b82f6', icon: 'color-primary' },
      { label: 'Secondary', value: '#8b5cf6', icon: 'color-secondary' },
    ],
  },
}

describe('ColorField', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockUseSvgSprite.mockReturnValue(MOCK_RETURN_LOADED)
  })

  describe('swatch mode', () => {
    it('renders label and trigger button', () => {
      render(
        <ColorField
          config={baseConfig}
          path={[0, 'bg_color']}
          value=""
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.getByText('Background Color')).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /select color/i })).toBeInTheDocument()
    })

    it('displays current color value in trigger button', () => {
      render(
        <ColorField
          config={baseConfig}
          path={[0, 'bg_color']}
          value="#ff0000"
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.getByText('#ff0000')).toBeInTheDocument()
    })

    it('displays swatch buttons from config options', () => {
      render(
        <ColorField
          config={baseConfig}
          path={[0, 'bg_color']}
          value=""
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      const swatchButtons = screen.getAllByRole('button').filter(
        (btn) => btn.getAttribute('title') === 'Red' ||
                 btn.getAttribute('title') === 'Blue' ||
                 btn.getAttribute('title') === 'Green'
      )
      expect(swatchButtons).toHaveLength(3)
    })

    it('clicking a swatch calls onChange with the swatch hex value', () => {
      const onChange = vi.fn()
      render(
        <ColorField
          config={baseConfig}
          path={[0, 'bg_color']}
          value=""
          errors={[]}
          onChange={onChange}
          onBlur={() => {}}
        />
      )

      const redSwatch = screen.getAllByRole('button').find(
        (btn) => btn.getAttribute('title') === 'Red'
      )!
      fireEvent.click(redSwatch)
      expect(onChange).toHaveBeenCalledWith('#ff0000')
    })

    it('currently selected swatch is visually highlighted', () => {
      render(
        <ColorField
          config={baseConfig}
          path={[0, 'bg_color']}
          value="#0000ff"
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      const blueSwatch = screen.getAllByRole('button').find(
        (btn) => btn.getAttribute('title') === 'Blue'
      )!
      expect(blueSwatch.className).toContain('ring-2')
      expect(blueSwatch.className).toContain('border-primary')
    })

    it('unselected swatch does not have selected styling', () => {
      render(
        <ColorField
          config={baseConfig}
          path={[0, 'bg_color']}
          value="#0000ff"
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      const redSwatch = screen.getAllByRole('button').find(
        (btn) => btn.getAttribute('title') === 'Red'
      )!
      expect(redSwatch.className).not.toContain('ring-2 ring-primary')
    })
  })

  describe('freeform mode', () => {
    it('renders HexColorPicker inside popover', () => {
      render(
        <ColorField
          config={freeformOnlyConfig}
          path={[0, 'bg_color']}
          value="#000000"
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.getByTestId('hex-color-picker')).toBeInTheDocument()
    })

    it('renders hex input', () => {
      render(
        <ColorField
          config={freeformOnlyConfig}
          path={[0, 'bg_color']}
          value="#aabbcc"
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.getByTestId('hex-color-input')).toBeInTheDocument()
    })

    it('typing a valid hex in the input calls onChange', () => {
      const onChange = vi.fn()
      render(
        <ColorField
          config={freeformOnlyConfig}
          path={[0, 'bg_color']}
          value="#000000"
          errors={[]}
          onChange={onChange}
          onBlur={() => {}}
        />
      )

      const input = screen.getByTestId('hex-color-input')
      fireEvent.change(input, { target: { value: 'ff5500' } })
      expect(onChange).toHaveBeenCalledWith('#ff5500')
    })
  })

  describe('mode variations', () => {
    it('when swatchesOnly is true, freeform section is hidden', () => {
      render(
        <ColorField
          config={swatchesOnlyConfig}
          path={[0, 'bg_color']}
          value=""
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.queryByTestId('hex-color-picker')).not.toBeInTheDocument()
      expect(screen.queryByTestId('hex-color-input')).not.toBeInTheDocument()
    })

    it('when freeform is false, freeform section is hidden', () => {
      render(
        <ColorField
          config={freeformFalseConfig}
          path={[0, 'bg_color']}
          value=""
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.queryByTestId('hex-color-picker')).not.toBeInTheDocument()
      expect(screen.queryByTestId('hex-color-input')).not.toBeInTheDocument()
    })

    it('default mode shows both swatches and freeform', () => {
      render(
        <ColorField
          config={baseConfig}
          path={[0, 'bg_color']}
          value=""
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      // Swatches present
      const swatchButtons = screen.getAllByRole('button').filter(
        (btn) => btn.getAttribute('title') === 'Red' ||
                 btn.getAttribute('title') === 'Blue' ||
                 btn.getAttribute('title') === 'Green'
      )
      expect(swatchButtons.length).toBeGreaterThan(0)

      // Freeform present
      expect(screen.getByTestId('hex-color-picker')).toBeInTheDocument()
      expect(screen.getByTestId('hex-color-input')).toBeInTheDocument()
    })
  })

  describe('standard field features', () => {
    it('displays required indicator', () => {
      render(
        <ColorField
          config={requiredConfig}
          path={[0, 'bg_color']}
          value=""
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.getByText('*')).toBeInTheDocument()
    })

    it('displays description', () => {
      render(
        <ColorField
          config={descriptionConfig}
          path={[0, 'bg_color']}
          value=""
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.getByText('Choose a background color')).toBeInTheDocument()
    })

    it('hides errors before interaction (dirty-state gating)', () => {
      const errors: ValidationError[] = [
        { fieldPath: [0, 'bg_color'], message: 'Color is required', rule: 'required' },
      ]
      render(
        <ColorField
          config={requiredConfig}
          path={[0, 'bg_color']}
          value=""
          errors={errors}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.queryByText('Color is required')).not.toBeInTheDocument()
    })

    it('shows errors after interaction (clicking a swatch marks dirty)', () => {
      const onChange = vi.fn()
      const errors: ValidationError[] = [
        { fieldPath: [0, 'bg_color'], message: 'Color is required', rule: 'required' },
      ]
      render(
        <ColorField
          config={requiredConfig}
          path={[0, 'bg_color']}
          value=""
          errors={errors}
          onChange={onChange}
          onBlur={() => {}}
        />
      )

      // Click a swatch to mark dirty
      const redSwatch = screen.getAllByRole('button').find(
        (btn) => btn.getAttribute('title') === 'Red'
      )!
      fireEvent.click(redSwatch)

      expect(screen.getByText('Color is required')).toBeInTheDocument()
    })

    it('sets aria-invalid when errors present and dirty', () => {
      const onChange = vi.fn()
      const errors: ValidationError[] = [
        { fieldPath: [0, 'bg_color'], message: 'Required', rule: 'required' },
      ]
      render(
        <ColorField
          config={requiredConfig}
          path={[0, 'bg_color']}
          value=""
          errors={errors}
          onChange={onChange}
          onBlur={() => {}}
        />
      )

      const trigger = screen.getByRole('button', { name: /select color/i })

      // Before interaction, aria-invalid is false
      expect(trigger).toHaveAttribute('aria-invalid', 'false')

      // Click a swatch to become dirty
      const redSwatch = screen.getAllByRole('button').find(
        (btn) => btn.getAttribute('title') === 'Red'
      )!
      fireEvent.click(redSwatch)

      // After interaction, aria-invalid is true
      expect(trigger).toHaveAttribute('aria-invalid', 'true')
    })
  })

  describe('SVG icon swatches', () => {
    it('renders icons on swatches when icons and svgPath are set', () => {
      render(
        <ColorField
          config={iconSwatchConfig}
          path={[0, 'theme_color']}
          value=""
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.getByTestId('icon-color-primary')).toBeInTheDocument()
      expect(screen.getByTestId('icon-color-secondary')).toBeInTheDocument()
    })
  })

  describe('hex output format', () => {
    it('onChange receives hex string from swatch click', () => {
      const onChange = vi.fn()
      render(
        <ColorField
          config={baseConfig}
          path={[0, 'bg_color']}
          value=""
          errors={[]}
          onChange={onChange}
          onBlur={() => {}}
        />
      )

      const blueSwatch = screen.getAllByRole('button').find(
        (btn) => btn.getAttribute('title') === 'Blue'
      )!
      fireEvent.click(blueSwatch)
      expect(onChange).toHaveBeenCalledWith('#0000ff')
    })

    it('onChange receives hex string from picker interaction', () => {
      const onChange = vi.fn()
      render(
        <ColorField
          config={freeformOnlyConfig}
          path={[0, 'bg_color']}
          value="#000000"
          errors={[]}
          onChange={onChange}
          onBlur={() => {}}
        />
      )

      // Our mock picker fires onChange('#ff0000') on click
      fireEvent.click(screen.getByTestId('hex-color-picker'))
      expect(onChange).toHaveBeenCalledWith('#ff0000')
    })
  })

  describe('SVG sprite loading/error states', () => {
    it('shows loading indicator in popover when useSvgSprite is loading and svgPath is set', () => {
      mockUseSvgSprite.mockReturnValue(MOCK_RETURN_LOADING)
      render(
        <ColorField
          config={iconSwatchConfig}
          path={[0, 'theme_color']}
          value=""
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.getByText('Loading icons...')).toBeInTheDocument()
    })

    it('shows error message in popover when useSvgSprite errors and svgPath is set', () => {
      mockUseSvgSprite.mockReturnValue(MOCK_RETURN_ERROR)
      render(
        <ColorField
          config={iconSwatchConfig}
          path={[0, 'theme_color']}
          value=""
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.getByText('Failed to fetch SVG sprite')).toBeInTheDocument()
    })

    it('does not show loading indicator when no svgPath is set', () => {
      mockUseSvgSprite.mockReturnValue(MOCK_RETURN_LOADING)
      render(
        <ColorField
          config={baseConfig}
          path={[0, 'bg_color']}
          value=""
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.queryByText('Loading icons...')).not.toBeInTheDocument()
    })

    it('does not show error when no svgPath is set', () => {
      mockUseSvgSprite.mockReturnValue(MOCK_RETURN_ERROR)
      render(
        <ColorField
          config={baseConfig}
          path={[0, 'bg_color']}
          value=""
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.queryByText('Failed to fetch SVG sprite')).not.toBeInTheDocument()
    })
  })
})

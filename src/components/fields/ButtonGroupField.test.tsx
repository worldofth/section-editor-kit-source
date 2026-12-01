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

import { ButtonGroupField } from './ButtonGroupField'

const textConfig: SectionConfigField = {
  handle: 'alignment',
  label: 'Alignment',
  type: 'button-group',
  options: {
    display: 'text',
    multiple: false,
    options: [
      { label: 'Left', value: 'left' },
      { label: 'Center', value: 'center' },
      { label: 'Right', value: 'right' },
    ],
  },
}

const multipleConfig: SectionConfigField = {
  handle: 'features',
  label: 'Features',
  type: 'button-group',
  options: {
    display: 'text',
    multiple: true,
    options: [
      { label: 'Bold', value: 'bold' },
      { label: 'Italic', value: 'italic' },
      { label: 'Underline', value: 'underline' },
    ],
  },
}

const iconConfig: SectionConfigField = {
  handle: 'align_icon',
  label: 'Alignment',
  type: 'button-group',
  options: {
    display: 'icon',
    multiple: false,
    svgPath: '/sprites/icons.svg',
    options: [
      { label: 'Left', value: 'left', icon: 'align-left' },
      { label: 'Center', value: 'center', icon: 'align-center' },
      { label: 'Right', value: 'right', icon: 'align-right' },
    ],
  },
}

const iconTextConfig: SectionConfigField = {
  handle: 'align_icon_text',
  label: 'Alignment',
  type: 'button-group',
  options: {
    display: 'icon-text',
    multiple: false,
    svgPath: '/sprites/icons.svg',
    options: [
      { label: 'Left', value: 'left', icon: 'align-left' },
      { label: 'Center', value: 'center', icon: 'align-center' },
    ],
  },
}

const requiredConfig: SectionConfigField = {
  ...textConfig,
  validation: [{ type: 'required' }],
}

const configWithDescription: SectionConfigField = {
  ...textConfig,
  description: 'Choose text alignment',
}

describe('ButtonGroupField', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockUseSvgSprite.mockReturnValue(MOCK_RETURN_LOADED)
  })

  describe('text mode', () => {
    it('renders label and option buttons', () => {
      render(
        <ButtonGroupField
          config={textConfig}
          path={[0, 'alignment']}
          value=""
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.getByText('Alignment')).toBeInTheDocument()
      expect(screen.getByText('Left')).toBeInTheDocument()
      expect(screen.getByText('Center')).toBeInTheDocument()
      expect(screen.getByText('Right')).toBeInTheDocument()
    })

    it('single selection: clicking button calls onChange with option value', () => {
      const onChange = vi.fn()
      render(
        <ButtonGroupField
          config={textConfig}
          path={[0, 'alignment']}
          value=""
          errors={[]}
          onChange={onChange}
          onBlur={() => {}}
        />
      )

      fireEvent.click(screen.getByText('Center'))
      expect(onChange).toHaveBeenCalledWith('center')
    })

    it('single selection: clicking already-selected button calls onChange with empty string', () => {
      const onChange = vi.fn()
      render(
        <ButtonGroupField
          config={textConfig}
          path={[0, 'alignment']}
          value="center"
          errors={[]}
          onChange={onChange}
          onBlur={() => {}}
        />
      )

      fireEvent.click(screen.getByText('Center'))
      expect(onChange).toHaveBeenCalledWith('')
    })

    it('multiple selection: toggling adds value to string[]', () => {
      const onChange = vi.fn()
      render(
        <ButtonGroupField
          config={multipleConfig}
          path={[0, 'features']}
          value={['bold'] as unknown as string}
          errors={[]}
          onChange={onChange}
          onBlur={() => {}}
        />
      )

      fireEvent.click(screen.getByText('Italic'))
      expect(onChange).toHaveBeenCalledWith(['bold', 'italic'])
    })

    it('multiple selection: toggling removes value from string[]', () => {
      const onChange = vi.fn()
      render(
        <ButtonGroupField
          config={multipleConfig}
          path={[0, 'features']}
          value={['bold', 'italic'] as unknown as string}
          errors={[]}
          onChange={onChange}
          onBlur={() => {}}
        />
      )

      fireEvent.click(screen.getByText('Bold'))
      expect(onChange).toHaveBeenCalledWith(['italic'])
    })

    it('shows required indicator when validation includes required', () => {
      render(
        <ButtonGroupField
          config={requiredConfig}
          path={[0, 'alignment']}
          value=""
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.getByText('*')).toBeInTheDocument()
    })

    it('displays description when provided', () => {
      render(
        <ButtonGroupField
          config={configWithDescription}
          path={[0, 'alignment']}
          value=""
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.getByText('Choose text alignment')).toBeInTheDocument()
    })

    it('hides errors before interaction', () => {
      const errors: ValidationError[] = [
        { fieldPath: [0, 'alignment'], message: 'Selection required', rule: 'required' },
      ]
      render(
        <ButtonGroupField
          config={requiredConfig}
          path={[0, 'alignment']}
          value=""
          errors={errors}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.queryByText('Selection required')).not.toBeInTheDocument()
    })

    it('shows errors after blur', () => {
      const errors: ValidationError[] = [
        { fieldPath: [0, 'alignment'], message: 'Selection required', rule: 'required' },
      ]
      render(
        <ButtonGroupField
          config={requiredConfig}
          path={[0, 'alignment']}
          value=""
          errors={errors}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      fireEvent.blur(screen.getByRole('group'))
      expect(screen.getByText('Selection required')).toBeInTheDocument()
    })
  })

  describe('icon mode', () => {
    it('renders icons via useSvgSprite with correct symbol IDs', () => {
      render(
        <ButtonGroupField
          config={iconConfig}
          path={[0, 'align_icon']}
          value=""
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.getByTestId('icon-align-left')).toBeInTheDocument()
      expect(screen.getByTestId('icon-align-center')).toBeInTheDocument()
      expect(screen.getByTestId('icon-align-right')).toBeInTheDocument()
    })

    it('renders use elements with correct href', () => {
      render(
        <ButtonGroupField
          config={iconConfig}
          path={[0, 'align_icon']}
          value=""
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      const icon = screen.getByTestId('icon-align-left')
      const useEl = icon.querySelector('use')
      expect(useEl).toHaveAttribute('href', '#align-left')
    })

    it('does not render label text in icon-only mode', () => {
      render(
        <ButtonGroupField
          config={iconConfig}
          path={[0, 'align_icon']}
          value=""
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      // Single toggle group uses radio semantics in Radix
      const items = screen.getAllByRole('radio')
      items.forEach((item) => {
        expect(item.querySelector('span')).not.toBeInTheDocument()
      })
    })
  })

  describe('icon-text mode', () => {
    it('shows both icon and label text', () => {
      render(
        <ButtonGroupField
          config={iconTextConfig}
          path={[0, 'align_icon_text']}
          value=""
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.getByTestId('icon-align-left')).toBeInTheDocument()
      expect(screen.getByTestId('icon-align-center')).toBeInTheDocument()
      expect(screen.getByText('Left')).toBeInTheDocument()
      expect(screen.getByText('Center')).toBeInTheDocument()
    })
  })

  describe('icon sprite loading/error states', () => {
    it('shows loading indicator when useSvgSprite is loading and display includes icons', () => {
      mockUseSvgSprite.mockReturnValue(MOCK_RETURN_LOADING)
      render(
        <ButtonGroupField
          config={iconConfig}
          path={[0, 'align_icon']}
          value=""
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.getByText('Loading icons...')).toBeInTheDocument()
    })

    it('shows error message when useSvgSprite errors and display includes icons', () => {
      mockUseSvgSprite.mockReturnValue(MOCK_RETURN_ERROR)
      render(
        <ButtonGroupField
          config={iconConfig}
          path={[0, 'align_icon']}
          value=""
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.getByText('Failed to fetch SVG sprite')).toBeInTheDocument()
    })

    it('does not show loading indicator when display is text (no icon)', () => {
      mockUseSvgSprite.mockReturnValue(MOCK_RETURN_LOADING)
      render(
        <ButtonGroupField
          config={textConfig}
          path={[0, 'alignment']}
          value=""
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.queryByText('Loading icons...')).not.toBeInTheDocument()
    })

    it('does not show error when display is text (no icon)', () => {
      mockUseSvgSprite.mockReturnValue(MOCK_RETURN_ERROR)
      render(
        <ButtonGroupField
          config={textConfig}
          path={[0, 'alignment']}
          value=""
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.queryByText('Failed to fetch SVG sprite')).not.toBeInTheDocument()
    })
  })

  describe('accessibility', () => {
    it('sets data-state="on" on selected items and "off" on unselected', () => {
      render(
        <ButtonGroupField
          config={textConfig}
          path={[0, 'alignment']}
          value="center"
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      // Single toggle group uses radio semantics in Radix
      const items = screen.getAllByRole('radio')
      const leftBtn = items.find((b) => b.textContent === 'Left')!
      const centerBtn = items.find((b) => b.textContent === 'Center')!
      const rightBtn = items.find((b) => b.textContent === 'Right')!

      expect(leftBtn).toHaveAttribute('data-state', 'off')
      expect(centerBtn).toHaveAttribute('data-state', 'on')
      expect(rightBtn).toHaveAttribute('data-state', 'off')
    })

    it('has role="group" on the container', () => {
      render(
        <ButtonGroupField
          config={textConfig}
          path={[0, 'alignment']}
          value=""
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.getByRole('group')).toBeInTheDocument()
    })

    it('sets aria-invalid when errors are present and field is dirty', () => {
      const errors: ValidationError[] = [
        { fieldPath: [0, 'alignment'], message: 'Required', rule: 'required' },
      ]
      render(
        <ButtonGroupField
          config={requiredConfig}
          path={[0, 'alignment']}
          value=""
          errors={errors}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      // Before blur, aria-invalid should be false (errors are gated)
      expect(screen.getByRole('group')).toHaveAttribute('aria-invalid', 'false')

      // After blur, aria-invalid should be true
      fireEvent.blur(screen.getByRole('group'))
      expect(screen.getByRole('group')).toHaveAttribute('aria-invalid', 'true')
    })
  })
})

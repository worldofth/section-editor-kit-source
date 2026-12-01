import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { RangeField } from './RangeField'
import type { SectionConfigField, ValidationError } from '@/types/index'

const baseConfig: SectionConfigField = {
  handle: 'volume',
  label: 'Volume',
  type: 'range',
}

const configWithOptions: SectionConfigField = {
  handle: 'volume',
  label: 'Volume',
  type: 'range',
  options: { min: 10, max: 90, step: 5 },
}

const dualConfig: SectionConfigField = {
  handle: 'price_range',
  label: 'Price Range',
  type: 'range',
  options: { min: 0, max: 1000, step: 10, dual: true },
}

const requiredConfig: SectionConfigField = {
  ...baseConfig,
  validation: [{ type: 'required' }],
}

const configWithDescription: SectionConfigField = {
  ...baseConfig,
  description: 'Adjust the volume level',
}

describe('RangeField', () => {
  describe('single mode', () => {
    it('renders slider with label', () => {
      render(
        <RangeField
          config={baseConfig}
          path={[0, 'volume']}
          value="50"
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.getByText('Volume')).toBeInTheDocument()
      expect(screen.getByRole('slider')).toBeInTheDocument()
    })

    it('displays current value', () => {
      render(
        <RangeField
          config={baseConfig}
          path={[0, 'volume']}
          value="75"
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow', '75')
      expect(screen.getByText('75')).toBeInTheDocument()
    })

    it('uses default min=0, max=100, step=1 when no options', () => {
      render(
        <RangeField
          config={baseConfig}
          path={[0, 'volume']}
          value="50"
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      const slider = screen.getByRole('slider')
      expect(slider).toHaveAttribute('aria-valuemin', '0')
      expect(slider).toHaveAttribute('aria-valuemax', '100')
    })

    it('passes min, max from config.options', () => {
      render(
        <RangeField
          config={configWithOptions}
          path={[0, 'volume']}
          value="50"
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      const slider = screen.getByRole('slider')
      expect(slider).toHaveAttribute('aria-valuemin', '10')
      expect(slider).toHaveAttribute('aria-valuemax', '90')
    })

    it('calls onChange when slider value changes via keyboard', () => {
      const onChange = vi.fn()
      render(
        <RangeField
          config={baseConfig}
          path={[0, 'volume']}
          value="50"
          errors={[]}
          onChange={onChange}
          onBlur={() => {}}
        />
      )

      fireEvent.keyDown(screen.getByRole('slider'), { key: 'ArrowRight' })
      expect(onChange).toHaveBeenCalledWith('51')
    })

    it('calls onBlur via onValueCommit when pointer interaction ends', () => {
      const onBlur = vi.fn()
      render(
        <RangeField
          config={baseConfig}
          path={[0, 'volume']}
          value="50"
          errors={[]}
          onChange={() => {}}
          onBlur={onBlur}
        />
      )

      fireEvent.keyDown(screen.getByRole('slider'), { key: 'ArrowRight' })
      fireEvent.keyUp(screen.getByRole('slider'), { key: 'ArrowRight' })
      expect(onBlur).toHaveBeenCalled()
    })

    it('shows required indicator', () => {
      render(
        <RangeField
          config={requiredConfig}
          path={[0, 'volume']}
          value="50"
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.getByText('*')).toBeInTheDocument()
    })

    it('displays description when provided', () => {
      render(
        <RangeField
          config={configWithDescription}
          path={[0, 'volume']}
          value="50"
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.getByText('Adjust the volume level')).toBeInTheDocument()
    })

    it('shows errors only after value commit', () => {
      const errors: ValidationError[] = [
        { fieldPath: [0, 'volume'], message: 'Value out of range', rule: 'required' },
      ]
      render(
        <RangeField
          config={requiredConfig}
          path={[0, 'volume']}
          value=""
          errors={errors}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.queryByText('Value out of range')).not.toBeInTheDocument()

      const slider = screen.getByRole('slider')
      fireEvent.keyDown(slider, { key: 'ArrowRight' })
      fireEvent.keyUp(slider, { key: 'ArrowRight' })
      expect(screen.getByText('Value out of range')).toBeInTheDocument()
    })
  })

  describe('dual mode', () => {
    it('renders two slider thumbs', () => {
      render(
        <RangeField
          config={dualConfig}
          path={[0, 'price_range']}
          value="100,500"
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      const sliders = screen.getAllByRole('slider')
      expect(sliders).toHaveLength(2)
    })

    it('displays low-high range text', () => {
      render(
        <RangeField
          config={dualConfig}
          path={[0, 'price_range']}
          value="100,500"
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.getByText(/100.*500/)).toBeInTheDocument()
    })

    it('sets correct aria-valuenow on each thumb', () => {
      render(
        <RangeField
          config={dualConfig}
          path={[0, 'price_range']}
          value="100,500"
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      const sliders = screen.getAllByRole('slider')
      expect(sliders[0]).toHaveAttribute('aria-valuenow', '100')
      expect(sliders[1]).toHaveAttribute('aria-valuenow', '500')
    })

    it('calls onChange with comma-separated value when low thumb changes', () => {
      const onChange = vi.fn()
      render(
        <RangeField
          config={dualConfig}
          path={[0, 'price_range']}
          value="100,500"
          errors={[]}
          onChange={onChange}
          onBlur={() => {}}
        />
      )

      const lowThumb = screen.getAllByRole('slider')[0]
      fireEvent.keyDown(lowThumb, { key: 'ArrowRight' })
      expect(onChange).toHaveBeenCalledWith('110,500')
    })

    it('calls onChange with comma-separated value when high thumb changes', () => {
      const onChange = vi.fn()
      render(
        <RangeField
          config={dualConfig}
          path={[0, 'price_range']}
          value="100,500"
          errors={[]}
          onChange={onChange}
          onBlur={() => {}}
        />
      )

      const highThumb = screen.getAllByRole('slider')[1]
      fireEvent.focus(highThumb)
      fireEvent.keyDown(highThumb, { key: 'ArrowRight' })
      expect(onChange).toHaveBeenCalledWith('100,510')
    })

    it('prevents thumbs from overlapping via minStepsBetweenThumbs', () => {
      const onChange = vi.fn()
      render(
        <RangeField
          config={dualConfig}
          path={[0, 'price_range']}
          value="490,500"
          errors={[]}
          onChange={onChange}
          onBlur={() => {}}
        />
      )

      const lowThumb = screen.getAllByRole('slider')[0]
      fireEvent.focus(lowThumb)
      fireEvent.keyDown(lowThumb, { key: 'ArrowRight' })
      // minStepsBetweenThumbs=1 with step=10: low=490 + 10 = 500, but that would
      // violate minStepsBetweenThumbs since 500-500=0 steps. So either Radix blocks
      // the move or clamps it. Either way, low should not exceed high - step.
      if (onChange.mock.calls.length > 0) {
        const calledValue = onChange.mock.calls[0][0]
        const [low, high] = calledValue.split(',').map(Number)
        expect(high - low).toBeGreaterThanOrEqual(10)
      } else {
        // Radix blocked the move entirely -- thumbs stay at 490,500
        const sliders = screen.getAllByRole('slider')
        expect(sliders[0]).toHaveAttribute('aria-valuenow', '490')
        expect(sliders[1]).toHaveAttribute('aria-valuenow', '500')
      }
    })
  })
})

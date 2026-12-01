import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import { HiddenField } from './HiddenField'
import type { SectionConfigField } from '@/types/index'

const hiddenConfig: SectionConfigField = {
  handle: 'secret_value',
  label: 'Secret Value',
  type: 'hidden',
}

describe('HiddenField', () => {
  it('renders nothing', () => {
    const { container } = render(
      <HiddenField
        config={hiddenConfig}
        path={[0, 'secret_value']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(container.innerHTML).toBe('')
  })

  it('does not throw with a value', () => {
    expect(() =>
      render(
        <HiddenField
          config={hiddenConfig}
          path={[0, 'secret_value']}
          value="stored-data"
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )
    ).not.toThrow()
  })
})

import React from 'react'
import { describe, it, expect, vi } from 'vitest'
import { render } from '@testing-library/react'
import type { SectionConfigField } from '@/types/index'
import { AutoUuidField } from './AutoUuidField'

const baseConfig: SectionConfigField = {
  handle: 'section_id',
  label: 'Section ID',
  type: 'auto-uuid',
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

describe('AutoUuidField', () => {
  it('renders nothing', () => {
    const { container } = render(
      <AutoUuidField
        config={baseConfig}
        path={[0, 'section_id']}
        value=""
        errors={[]}
        onChange={() => {}}
        onBlur={() => {}}
      />
    )

    expect(container.firstChild).toBeNull()
  })

  it('calls onChange with a UUID-shaped string when value is empty on mount', () => {
    const onChange = vi.fn()

    render(
      <AutoUuidField
        config={baseConfig}
        path={[0, 'section_id']}
        value=""
        errors={[]}
        onChange={onChange}
        onBlur={() => {}}
      />
    )

    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledWith(expect.stringMatching(UUID_REGEX))
  })

  it('does not call onChange when value is already non-empty', () => {
    const onChange = vi.fn()

    render(
      <AutoUuidField
        config={baseConfig}
        path={[0, 'section_id']}
        value="existing-id"
        errors={[]}
        onChange={onChange}
        onBlur={() => {}}
      />
    )

    expect(onChange).not.toHaveBeenCalled()
  })

  it('does not call onChange repeatedly across re-renders', () => {
    const onChange = vi.fn()

    const { rerender } = render(
      <AutoUuidField
        config={baseConfig}
        path={[0, 'section_id']}
        value=""
        errors={[]}
        onChange={onChange}
        onBlur={() => {}}
      />
    )

    expect(onChange).toHaveBeenCalledTimes(1)

    rerender(
      <AutoUuidField
        config={baseConfig}
        path={[0, 'section_id']}
        value=""
        errors={[]}
        onChange={onChange}
        onBlur={() => {}}
      />
    )

    expect(onChange).toHaveBeenCalledTimes(1)
  })

  it('does not call onChange in StrictMode after the initial generation', () => {
    const onChange = vi.fn()

    render(
      <React.StrictMode>
        <AutoUuidField
          config={baseConfig}
          path={[0, 'section_id']}
          value=""
          errors={[]}
          onChange={onChange}
          onBlur={() => {}}
        />
      </React.StrictMode>
    )

    // StrictMode mounts twice in dev (mount-cleanup-remount). The generatedRef
    // persists across the cycle via useRef, so the second mount finds
    // generatedRef.current === true and short-circuits. Exactly one onChange call.
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledWith(expect.stringMatching(UUID_REGEX))
  })
})

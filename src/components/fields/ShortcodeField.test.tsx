/**
 * ShortcodeField.test.tsx
 *
 * Vitest coverage for ShortcodeField — 7 named scenarios per wpi-6-6 spec.
 *
 * Lessons applied:
 *   vi-hoisted-for-vi-mock-factory (weight 2): useRegisteredShortcodes mock
 *     declared via vi.hoisted so the vi.mock factory can close over it.
 *   mock-referential-stability (weight 3): reusable mock return values
 *     declared as module-level constants, not inline objects inside it blocks.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ShortcodeField } from './ShortcodeField'
import type { SectionConfigField } from '@/types/index'

// --------------------------------------------------------------------------
// useRegisteredShortcodes mock (vi-hoisted-for-vi-mock-factory discipline)
// --------------------------------------------------------------------------
const { mockUseRegisteredShortcodes } = vi.hoisted(() => ({
  mockUseRegisteredShortcodes: vi.fn(),
}))

vi.mock('@/hooks/useRegisteredShortcodes', () => ({
  useRegisteredShortcodes: mockUseRegisteredShortcodes,
}))

// --------------------------------------------------------------------------
// Module-level mock return value constants (mock-referential-stability)
// --------------------------------------------------------------------------
const MOCK_RETURN_EMPTY = {
  shortcodes: [],
  loading: false,
  error: null,
}

const MOCK_RETURN_LOADED = {
  shortcodes: [{ tag: 'contact-form-7' }, { tag: 'embed' }],
  loading: false,
  error: null,
}

const MOCK_RETURN_LOADING = {
  shortcodes: [],
  loading: true,
  error: null,
}

const MOCK_RETURN_ERROR = {
  shortcodes: [],
  loading: false,
  error: new Error('Failed to load shortcodes'),
}

// --------------------------------------------------------------------------
// Shared test fixtures
// --------------------------------------------------------------------------
const shortcodeConfig: SectionConfigField = {
  handle: 'my_shortcode',
  label: 'Shortcode',
  type: 'shortcode',
}

const defaultPath = [0, 'my_shortcode'] as (string | number)[]

// --------------------------------------------------------------------------
// Tests
// --------------------------------------------------------------------------
describe('ShortcodeField', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockUseRegisteredShortcodes.mockReturnValue(MOCK_RETURN_EMPTY)
  })

  it('renders without crashing', () => {
    // Scenario 1: mount with minimal props, assert no throw.
    expect(() => {
      render(
        <ShortcodeField
          config={shortcodeConfig}
          path={defaultPath}
          value={undefined}
          errors={[]}
          onChange={vi.fn()}
          onBlur={vi.fn()}
        />,
      )
    }).not.toThrow()

    expect(screen.getByText('Shortcode')).toBeInTheDocument()
  })

  it('tag picker populates from mocked useRegisteredShortcodes', async () => {
    // Scenario 2: mock returns [{tag:'contact-form-7'},{tag:'embed'}],
    // open the picker, assert both options are visible.
    mockUseRegisteredShortcodes.mockReturnValue(MOCK_RETURN_LOADED)
    const user = userEvent.setup()

    render(
      <ShortcodeField
        config={shortcodeConfig}
        path={defaultPath}
        value={undefined}
        errors={[]}
        onChange={vi.fn()}
        onBlur={vi.fn()}
      />,
    )

    // Open the select dropdown
    await user.click(screen.getByRole('combobox'))

    await waitFor(() => {
      expect(screen.getByText('contact-form-7')).toBeInTheDocument()
      expect(screen.getByText('embed')).toBeInTheDocument()
    })
  })

  it('selecting a tag updates value.tag', async () => {
    // Scenario 3: mock onChange; select an option; assert onChange called with
    // { tag: 'contact-form-7', atts: {} }.
    mockUseRegisteredShortcodes.mockReturnValue(MOCK_RETURN_LOADED)
    const onChange = vi.fn()
    const user = userEvent.setup()

    render(
      <ShortcodeField
        config={shortcodeConfig}
        path={defaultPath}
        value={undefined}
        errors={[]}
        onChange={onChange}
        onBlur={vi.fn()}
      />,
    )

    await user.click(screen.getByRole('combobox'))

    await waitFor(() => {
      expect(screen.getByText('contact-form-7')).toBeInTheDocument()
    })

    await user.click(screen.getByText('contact-form-7'))

    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ tag: 'contact-form-7', atts: {} }),
    )
  })

  it('adding an attribute row updates value.atts', async () => {
    // Scenario 4: click "Add attribute"; type "id" + "123";
    // assert onChange called with { tag: '', atts: { id: '123' } }.
    mockUseRegisteredShortcodes.mockReturnValue(MOCK_RETURN_EMPTY)
    const onChange = vi.fn()
    const user = userEvent.setup()

    render(
      <ShortcodeField
        config={shortcodeConfig}
        path={defaultPath}
        value={{ tag: '', atts: {} }}
        errors={[]}
        onChange={onChange}
        onBlur={vi.fn()}
      />,
    )

    await user.click(screen.getByRole('button', { name: /add attribute/i }))

    const keyInputs = screen.getAllByPlaceholderText('key')
    const valueInputs = screen.getAllByPlaceholderText('value')

    // Type "id" in the key input
    await user.type(keyInputs[keyInputs.length - 1], 'id')
    // Type "123" in the value input
    await user.type(valueInputs[valueInputs.length - 1], '123')

    // The last onChange call should include atts: { id: '123' }
    const calls = onChange.mock.calls
    const lastCall = calls[calls.length - 1][0] as { tag: string; atts: Record<string, string> }
    expect(lastCall.atts).toEqual({ id: '123' })
  })

  it('removing an attribute row removes the corresponding entry', async () => {
    // Scenario 5: start with a row, click remove; assert onChange called with
    // empty atts.
    mockUseRegisteredShortcodes.mockReturnValue(MOCK_RETURN_EMPTY)
    const onChange = vi.fn()
    const user = userEvent.setup()

    render(
      <ShortcodeField
        config={shortcodeConfig}
        path={defaultPath}
        value={{ tag: 'gallery', atts: { id: '42' } }}
        errors={[]}
        onChange={onChange}
        onBlur={vi.fn()}
      />,
    )

    // There should be one remove button visible
    const removeButtons = screen.getAllByRole('button', { name: /remove attribute/i })
    expect(removeButtons).toHaveLength(1)

    await user.click(removeButtons[0])

    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ atts: {} }),
    )
  })

  it('typing in the content textarea updates value.content', () => {
    // Scenario 6: type "inner" via fireEvent.change (simulates pasting/setting
    // full value at once); assert onChange called with { tag: '...', atts: {},
    // content: 'inner' }.
    // Note: userEvent.type fires one onChange per character against the same
    // controlled-from-outside value prop — only fireEvent.change reliably tests
    // the full-string path in a unit-test with uncontrolled value.
    mockUseRegisteredShortcodes.mockReturnValue(MOCK_RETURN_EMPTY)
    const onChange = vi.fn()

    render(
      <ShortcodeField
        config={shortcodeConfig}
        path={defaultPath}
        value={{ tag: 'gallery', atts: {} }}
        errors={[]}
        onChange={onChange}
        onBlur={vi.fn()}
      />,
    )

    const textarea = screen.getByPlaceholderText(/optional inner content/i)
    // fireEvent.change sets the full value in one call
    fireEvent.change(textarea, { target: { value: 'inner' } })

    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ content: 'inner' }),
    )
  })

  it('empty content omits the content key', async () => {
    // Scenario 7: clear content from a value that has it;
    // assert the onChange value does NOT have a content key.
    mockUseRegisteredShortcodes.mockReturnValue(MOCK_RETURN_EMPTY)
    const onChange = vi.fn()
    const user = userEvent.setup()

    render(
      <ShortcodeField
        config={shortcodeConfig}
        path={defaultPath}
        value={{ tag: 'gallery', atts: {}, content: 'some text' }}
        errors={[]}
        onChange={onChange}
        onBlur={vi.fn()}
      />,
    )

    const textarea = screen.getByPlaceholderText(/optional inner content/i)

    // Clear the textarea — select all then delete
    await user.tripleClick(textarea)
    await user.keyboard('{Delete}')

    const calls = onChange.mock.calls
    const lastCall = calls[calls.length - 1][0] as Record<string, unknown>
    expect(lastCall).not.toHaveProperty('content')
  })

  it('shows loading placeholder when shortcodes are being fetched', () => {
    // Bonus coverage: loading state shows appropriate placeholder text.
    mockUseRegisteredShortcodes.mockReturnValue(MOCK_RETURN_LOADING)

    render(
      <ShortcodeField
        config={shortcodeConfig}
        path={defaultPath}
        value={undefined}
        errors={[]}
        onChange={vi.fn()}
        onBlur={vi.fn()}
      />,
    )

    expect(screen.getByText(/loading shortcodes/i)).toBeInTheDocument()
  })

  it('shows error message when useRegisteredShortcodes returns an error', () => {
    // error is an Error object — error.message must be rendered, not error itself.
    mockUseRegisteredShortcodes.mockReturnValue(MOCK_RETURN_ERROR)

    render(
      <ShortcodeField
        config={shortcodeConfig}
        path={defaultPath}
        value={undefined}
        errors={[]}
        onChange={vi.fn()}
        onBlur={vi.fn()}
      />,
    )

    expect(screen.getByText('Failed to load shortcodes')).toBeInTheDocument()
  })
})

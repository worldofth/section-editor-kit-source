import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import { ConfigProvider } from './ConfigContext'
import { EditorStateProvider, useEditorState } from './EditorStateContext'
import { ValidationProvider, useValidation } from './ValidationContext'
import type { PageTypeConfig, SectionConfig, SectionConfigField, Section, Field } from '@/types/index'
import { valuesOf, configOf } from '@/test/testUtils'

const mockHeroSection: SectionConfig = {
  handle: 'hero',
  label: 'Hero',
  category: 'sections',
  templatePath: 'sections/hero.blade.php',
  fields: [
    { handle: 'heading', label: 'Heading', type: 'text', validation: [{ type: 'required' }] },
    {
      handle: 'email',
      label: 'Contact Email',
      type: 'email',
      validation: [{ type: 'required' }, { type: 'email' }],
    },
    { handle: 'description', label: 'Description', type: 'text' },
  ],
}

const mockConfig = configOf([mockHeroSection])

function TestConsumer({ onRender }: { onRender?: (state: { validation: ReturnType<typeof useValidation>; editor: ReturnType<typeof useEditorState> }) => void }) {
  const validation = useValidation()
  const editor = useEditorState()
  onRender?.({ validation, editor })
  return (
    <div>
      <span data-testid="error-count">{validation.errors.length}</span>
      <span data-testid="errors-json">{JSON.stringify(validation.errors)}</span>
    </div>
  )
}

function renderWithProviders(
  ui: React.ReactElement,
  {
    initialSections = [],
    debounceMs = 0,
    config = mockConfig,
  }: { initialSections?: Section[]; debounceMs?: number; config?: PageTypeConfig } = {}
) {
  return render(
    <ConfigProvider config={config}>
      <EditorStateProvider initialValues={valuesOf(initialSections)}>
        <ValidationProvider debounceMs={debounceMs}>{ui}</ValidationProvider>
      </EditorStateProvider>
    </ConfigProvider>
  )
}

describe('ValidationProvider', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('provides initial empty errors', () => {
    renderWithProviders(<TestConsumer />, { debounceMs: 0 })
    act(() => {
      vi.runAllTimers()
    })
    expect(screen.getByTestId('error-count')).toHaveTextContent('0')
  })

  it('validates required fields', () => {
    const initialSections: Section[] = [
      {
        id: 'test-hero-1',
        handle: 'hero',
        templatePath: 'sections/hero.blade.php',
        values: { heading: '', email: '', description: '' },
      },
    ]
    renderWithProviders(<TestConsumer />, { initialSections, debounceMs: 0 })
    act(() => {
      vi.runAllTimers()
    })

    const errors = JSON.parse(screen.getByTestId('errors-json').textContent || '[]')
    expect(errors.length).toBe(2)
    expect(errors.find((e: { fieldPath: (string | number)[] }) => e.fieldPath.join('.') === 'content.0.heading')).toBeTruthy()
    expect(errors.find((e: { fieldPath: (string | number)[] }) => e.fieldPath.join('.') === 'content.0.email')).toBeTruthy()
  })

  it('validates email format', () => {
    const initialSections: Section[] = [
      {
        id: 'test-hero-1',
        handle: 'hero',
        templatePath: 'sections/hero.blade.php',
        values: { heading: 'Hello', email: 'not-an-email', description: '' },
      },
    ]
    renderWithProviders(<TestConsumer />, { initialSections, debounceMs: 0 })
    act(() => {
      vi.runAllTimers()
    })

    const errors = JSON.parse(screen.getByTestId('errors-json').textContent || '[]')
    expect(errors.length).toBe(1)
    expect(errors[0].rule).toBe('email')
    expect(errors[0].fieldPath).toEqual(['content', 0, 'email'])
  })

  it('passes validation for valid email', () => {
    const initialSections: Section[] = [
      {
        id: 'test-hero-1',
        handle: 'hero',
        templatePath: 'sections/hero.blade.php',
        values: { heading: 'Hello', email: 'test@example.com', description: '' },
      },
    ]
    renderWithProviders(<TestConsumer />, { initialSections, debounceMs: 0 })
    act(() => {
      vi.runAllTimers()
    })

    expect(screen.getByTestId('error-count')).toHaveTextContent('0')
  })

  it('debounces validation on state change', async () => {
    let state: { validation: ReturnType<typeof useValidation>; editor: ReturnType<typeof useEditorState> } | undefined
    const initialSections: Section[] = [
      {
        id: 'test-hero-1',
        handle: 'hero',
        templatePath: 'sections/hero.blade.php',
        values: { heading: 'Valid', email: 'test@example.com', description: '' },
      },
    ]
    renderWithProviders(<TestConsumer onRender={(s) => (state = s)} />, {
      initialSections,
      debounceMs: 100,
    })

    // Initial validation should run after debounce
    act(() => {
      vi.advanceTimersByTime(100)
    })
    expect(screen.getByTestId('error-count')).toHaveTextContent('0')

    // Update field to invalid value
    act(() => {
      state?.editor.updateField(['content', 0, 'heading'], '')
    })

    // Errors should not appear immediately
    expect(screen.getByTestId('error-count')).toHaveTextContent('0')

    // After debounce, errors should appear
    act(() => {
      vi.advanceTimersByTime(100)
    })
    expect(screen.getByTestId('error-count')).toHaveTextContent('1')
  })
})

describe('useValidation', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('throws when used outside ValidationProvider', () => {
    const consoleError = console.error
    console.error = () => {}

    expect(() => {
      render(
        <ConfigProvider config={mockConfig}>
          <EditorStateProvider>
            <TestConsumer />
          </EditorStateProvider>
        </ConfigProvider>
      )
    }).toThrow('useValidation must be used within a ValidationProvider')

    console.error = consoleError
  })
})

describe('getErrorsForPath', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('filters errors by path', () => {
    let state: { validation: ReturnType<typeof useValidation>; editor: ReturnType<typeof useEditorState> } | undefined
    const initialSections: Section[] = [
      {
        id: 'test-hero-1',
        handle: 'hero',
        templatePath: 'sections/hero.blade.php',
        values: { heading: '', email: 'invalid', description: '' },
      },
    ]
    renderWithProviders(<TestConsumer onRender={(s) => (state = s)} />, {
      initialSections,
      debounceMs: 0,
    })
    act(() => {
      vi.runAllTimers()
    })

    const headingErrors = state?.validation.getErrorsForPath(['content', 0, 'heading']) ?? []
    expect(headingErrors.length).toBe(1)
    expect(headingErrors[0].rule).toBe('required')

    const emailErrors = state?.validation.getErrorsForPath(['content', 0, 'email']) ?? []
    expect(emailErrors.length).toBe(1)
    expect(emailErrors[0].rule).toBe('email')

    const descErrors = state?.validation.getErrorsForPath(['content', 0, 'description']) ?? []
    expect(descErrors.length).toBe(0)
  })
})

describe('validateSingleField', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('validates a single field and updates errors', () => {
    let state: { validation: ReturnType<typeof useValidation>; editor: ReturnType<typeof useEditorState> } | undefined
    const initialSections: Section[] = [
      {
        id: 'test-hero-1',
        handle: 'hero',
        templatePath: 'sections/hero.blade.php',
        values: { heading: 'Valid', email: 'test@example.com', description: '' },
      },
    ]
    renderWithProviders(<TestConsumer onRender={(s) => (state = s)} />, {
      initialSections,
      debounceMs: 0,
    })
    act(() => {
      vi.runAllTimers()
    })

    expect(screen.getByTestId('error-count')).toHaveTextContent('0')

    // Validate single field with invalid value
    act(() => {
      state?.validation.validateSingleField(['content', 0, 'heading'], '')
    })

    expect(screen.getByTestId('error-count')).toHaveTextContent('1')
    const errors = JSON.parse(screen.getByTestId('errors-json').textContent || '[]')
    expect(errors[0].fieldPath).toEqual(['content', 0, 'heading'])
  })

  it('clears errors when field becomes valid', () => {
    let state: { validation: ReturnType<typeof useValidation>; editor: ReturnType<typeof useEditorState> } | undefined
    const initialSections: Section[] = [
      {
        id: 'test-hero-1',
        handle: 'hero',
        templatePath: 'sections/hero.blade.php',
        values: { heading: '', email: 'test@example.com', description: '' },
      },
    ]
    renderWithProviders(<TestConsumer onRender={(s) => (state = s)} />, {
      initialSections,
      debounceMs: 0,
    })
    act(() => {
      vi.runAllTimers()
    })

    expect(screen.getByTestId('error-count')).toHaveTextContent('1')

    // Validate single field with valid value
    act(() => {
      state?.validation.validateSingleField(['content', 0, 'heading'], 'Now Valid')
    })

    expect(screen.getByTestId('error-count')).toHaveTextContent('0')
  })
})

describe('clearErrors', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('clears all errors', () => {
    let state: { validation: ReturnType<typeof useValidation>; editor: ReturnType<typeof useEditorState> } | undefined
    const initialSections: Section[] = [
      {
        id: 'test-hero-1',
        handle: 'hero',
        templatePath: 'sections/hero.blade.php',
        values: { heading: '', email: '', description: '' },
      },
    ]
    renderWithProviders(<TestConsumer onRender={(s) => (state = s)} />, {
      initialSections,
      debounceMs: 0,
    })
    act(() => {
      vi.runAllTimers()
    })

    expect(screen.getByTestId('error-count')).toHaveTextContent('2')

    act(() => {
      state?.validation.clearErrors()
    })

    expect(screen.getByTestId('error-count')).toHaveTextContent('0')
  })
})

describe('minLength and maxLength validation', () => {
  const mockLengthSection: SectionConfig = {
    handle: 'profile',
    label: 'Profile',
    category: 'sections',
    templatePath: 'sections/profile.blade.php',
    fields: [
      {
        handle: 'bio',
        label: 'Bio',
        type: 'text',
        validation: [{ type: 'minLength', value: 5 }, { type: 'maxLength', value: 20 }],
      },
      {
        handle: 'tagline',
        label: 'Tagline',
        type: 'text',
        validation: [{ type: 'minLength', value: 3, message: 'Too short!' }, { type: 'maxLength', value: 10, message: 'Too long!' }],
      },
    ],
  }

  const mockLengthConfig = configOf([mockLengthSection])

  function renderWithLengthProviders(
    ui: React.ReactElement,
    {
      initialSections = [],
      debounceMs = 0,
    }: { initialSections?: Section[]; debounceMs?: number } = {}
  ) {
    return render(
      <ConfigProvider config={mockLengthConfig}>
        <EditorStateProvider initialValues={valuesOf(initialSections)}>
          <ValidationProvider debounceMs={debounceMs}>{ui}</ValidationProvider>
        </EditorStateProvider>
      </ConfigProvider>
    )
  }

  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('shows error when value is shorter than minLength', () => {
    const initialSections: Section[] = [
      {
        id: 'test-profile-1',
        handle: 'profile',
        templatePath: 'sections/profile.blade.php',
        values: { bio: 'Hi', tagline: 'Hey there' },
      },
    ]
    renderWithLengthProviders(<TestConsumer />, { initialSections, debounceMs: 0 })
    act(() => {
      vi.runAllTimers()
    })

    const errors = JSON.parse(screen.getByTestId('errors-json').textContent || '[]')
    expect(errors.length).toBe(1)
    expect(errors[0].rule).toBe('minLength')
    expect(errors[0].fieldPath).toEqual(['content', 0, 'bio'])
    expect(errors[0].message).toBe('Minimum length is 5 characters')
  })

  it('shows error when value exceeds maxLength', () => {
    const initialSections: Section[] = [
      {
        id: 'test-profile-1',
        handle: 'profile',
        templatePath: 'sections/profile.blade.php',
        values: { bio: 'This string is way too long!', tagline: 'Hey' },
      },
    ]
    renderWithLengthProviders(<TestConsumer />, { initialSections, debounceMs: 0 })
    act(() => {
      vi.runAllTimers()
    })

    const errors = JSON.parse(screen.getByTestId('errors-json').textContent || '[]')
    expect(errors.length).toBe(1)
    expect(errors[0].rule).toBe('maxLength')
    expect(errors[0].fieldPath).toEqual(['content', 0, 'bio'])
    expect(errors[0].message).toBe('Maximum length is 20 characters')
  })

  it('shows no errors when value is within bounds', () => {
    const initialSections: Section[] = [
      {
        id: 'test-profile-1',
        handle: 'profile',
        templatePath: 'sections/profile.blade.php',
        values: { bio: 'A valid bio text', tagline: 'Hey there' },
      },
    ]
    renderWithLengthProviders(<TestConsumer />, { initialSections, debounceMs: 0 })
    act(() => {
      vi.runAllTimers()
    })

    expect(screen.getByTestId('error-count')).toHaveTextContent('0')
  })

  it('uses custom message for minLength violation', () => {
    const initialSections: Section[] = [
      {
        id: 'test-profile-1',
        handle: 'profile',
        templatePath: 'sections/profile.blade.php',
        values: { bio: 'Valid bio text', tagline: 'Hi' },
      },
    ]
    renderWithLengthProviders(<TestConsumer />, { initialSections, debounceMs: 0 })
    act(() => {
      vi.runAllTimers()
    })

    const errors = JSON.parse(screen.getByTestId('errors-json').textContent || '[]')
    expect(errors.length).toBe(1)
    expect(errors[0].rule).toBe('minLength')
    expect(errors[0].fieldPath).toEqual(['content', 0, 'tagline'])
    expect(errors[0].message).toBe('Too short!')
  })

  it('uses custom message for maxLength violation', () => {
    const initialSections: Section[] = [
      {
        id: 'test-profile-1',
        handle: 'profile',
        templatePath: 'sections/profile.blade.php',
        values: { bio: 'Valid bio text', tagline: 'Way too long!' },
      },
    ]
    renderWithLengthProviders(<TestConsumer />, { initialSections, debounceMs: 0 })
    act(() => {
      vi.runAllTimers()
    })

    const errors = JSON.parse(screen.getByTestId('errors-json').textContent || '[]')
    expect(errors.length).toBe(1)
    expect(errors[0].rule).toBe('maxLength')
    expect(errors[0].fieldPath).toEqual(['content', 0, 'tagline'])
    expect(errors[0].message).toBe('Too long!')
  })

  it('skips validation when value is empty', () => {
    const initialSections: Section[] = [
      {
        id: 'test-profile-1',
        handle: 'profile',
        templatePath: 'sections/profile.blade.php',
        values: { bio: '', tagline: '' },
      },
    ]
    renderWithLengthProviders(<TestConsumer />, { initialSections, debounceMs: 0 })
    act(() => {
      vi.runAllTimers()
    })

    expect(screen.getByTestId('error-count')).toHaveTextContent('0')
  })
})

describe('validateAll', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('validates all fields and sets errors', () => {
    let state: { validation: ReturnType<typeof useValidation>; editor: ReturnType<typeof useEditorState> } | undefined
    const initialSections: Section[] = [
      {
        id: 'test-hero-1',
        handle: 'hero',
        templatePath: 'sections/hero.blade.php',
        values: { heading: '', email: 'invalid', description: '' },
      },
    ]
    renderWithProviders(<TestConsumer onRender={(s) => (state = s)} />, {
      initialSections,
      debounceMs: 1000,
    })

    // Clear any errors and call validateAll manually
    act(() => {
      state?.validation.clearErrors()
    })
    expect(screen.getByTestId('error-count')).toHaveTextContent('0')

    act(() => {
      state?.validation.validateAll()
    })

    expect(screen.getByTestId('error-count')).toHaveTextContent('2')
  })
})

describe('validation after sections change', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('runs validation after setValues with invalid data', () => {
    let state: { validation: ReturnType<typeof useValidation>; editor: ReturnType<typeof useEditorState> } | undefined
    renderWithProviders(<TestConsumer onRender={(s) => (state = s)} />, {
      debounceMs: 0,
    })

    // Start with no sections and no errors
    act(() => {
      vi.runAllTimers()
    })
    expect(screen.getByTestId('error-count')).toHaveTextContent('0')

    // Set values with invalid data (empty required fields)
    act(() => {
      state?.editor.setValues(valuesOf([
        {
          id: 'hero-1',
          handle: 'hero',
          templatePath: 'sections/hero.blade.php',
          values: { heading: '', email: '', description: 'some text' },
        },
      ]))
    })

    // After debounce, validation should detect errors
    act(() => {
      vi.runAllTimers()
    })

    const errors = JSON.parse(screen.getByTestId('errors-json').textContent || '[]')
    expect(errors.length).toBe(2)
    expect(errors.find((e: { fieldPath: (string | number)[] }) => e.fieldPath.join('.') === 'content.0.heading')).toBeTruthy()
    expect(errors.find((e: { fieldPath: (string | number)[] }) => e.fieldPath.join('.') === 'content.0.email')).toBeTruthy()
  })

  it('runs validation after setValues with invalid email format', () => {
    let state: { validation: ReturnType<typeof useValidation>; editor: ReturnType<typeof useEditorState> } | undefined
    renderWithProviders(<TestConsumer onRender={(s) => (state = s)} />, {
      debounceMs: 0,
    })

    act(() => {
      vi.runAllTimers()
    })
    expect(screen.getByTestId('error-count')).toHaveTextContent('0')

    act(() => {
      state?.editor.setValues(valuesOf([
        {
          id: 'hero-1',
          handle: 'hero',
          templatePath: 'sections/hero.blade.php',
          values: { heading: 'Valid Heading', email: 'not-an-email', description: '' },
        },
      ]))
    })

    act(() => {
      vi.runAllTimers()
    })

    const errors = JSON.parse(screen.getByTestId('errors-json').textContent || '[]')
    expect(errors.length).toBe(1)
    expect(errors[0].rule).toBe('email')
    expect(errors[0].fieldPath).toEqual(['content', 0, 'email'])
  })

  it('shows no errors after setValues with fully valid data', () => {
    let state: { validation: ReturnType<typeof useValidation>; editor: ReturnType<typeof useEditorState> } | undefined
    renderWithProviders(<TestConsumer onRender={(s) => (state = s)} />, {
      debounceMs: 0,
    })

    act(() => {
      vi.runAllTimers()
    })

    act(() => {
      state?.editor.setValues(valuesOf([
        {
          id: 'hero-1',
          handle: 'hero',
          templatePath: 'sections/hero.blade.php',
          values: { heading: 'Valid', email: 'test@example.com', description: 'Desc' },
        },
      ]))
    })

    act(() => {
      vi.runAllTimers()
    })

    expect(screen.getByTestId('error-count')).toHaveTextContent('0')
  })
})

describe('validateSingleField — tabs navigation', () => {
  const tabsSectionConfig: SectionConfig = {
    handle: 'section_with_tabs',
    label: 'Section With Tabs',
    category: 'layout',
    templatePath: 'sections/withTabs.blade.php',
    fields: [
      { handle: 'title', label: 'Title', type: 'text' },
      {
        handle: 'my_tabs',
        label: 'My Tabs',
        type: 'tabs',
        fields: [
          {
            handle: 'content',
            label: 'Content',
            type: 'tab',
            fields: [
              { handle: 'heading', label: 'Heading', type: 'text', validation: [{ type: 'required' }] },
              { handle: 'body', label: 'Body', type: 'textarea' },
            ],
          },
          {
            handle: 'settings',
            label: 'Settings',
            type: 'tab',
            fields: [
              { handle: 'email', label: 'Contact', type: 'email', validation: [{ type: 'email' }] },
            ],
          },
        ],
      },
    ],
  }

  const tabsConfig = configOf([tabsSectionConfig])

  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('validates a required field inside a tab', () => {
    let state: { validation: ReturnType<typeof useValidation>; editor: ReturnType<typeof useEditorState> } | undefined
    const initialSections: Section[] = [
      {
        id: 'tabs-1',
        handle: 'section_with_tabs',
        templatePath: 'sections/withTabs.blade.php',
        values: {
          title: 'Title',
          my_tabs: {
            content: { heading: 'Hello', body: '' },
            settings: { email: '' },
          },
        },
      },
    ]
    renderWithProviders(<TestConsumer onRender={(s) => (state = s)} />, {
      initialSections,
      debounceMs: 0,
      config: tabsConfig,
    })
    act(() => { vi.runAllTimers() })

    expect(screen.getByTestId('error-count')).toHaveTextContent('0')

    // Validate the heading field inside the content tab with an empty value
    act(() => {
      state?.validation.validateSingleField(['content', 0, 'my_tabs', 'content', 'heading'], '')
    })

    expect(screen.getByTestId('error-count')).toHaveTextContent('1')
    const errors = JSON.parse(screen.getByTestId('errors-json').textContent || '[]')
    expect(errors[0].fieldPath).toEqual(['content', 0, 'my_tabs', 'content', 'heading'])
    expect(errors[0].rule).toBe('required')
  })

  it('validates an email field inside a tab', () => {
    let state: { validation: ReturnType<typeof useValidation>; editor: ReturnType<typeof useEditorState> } | undefined
    const initialSections: Section[] = [
      {
        id: 'tabs-1',
        handle: 'section_with_tabs',
        templatePath: 'sections/withTabs.blade.php',
        values: {
          title: 'Title',
          my_tabs: {
            content: { heading: 'Hello', body: '' },
            settings: { email: '' },
          },
        },
      },
    ]
    renderWithProviders(<TestConsumer onRender={(s) => (state = s)} />, {
      initialSections,
      debounceMs: 0,
      config: tabsConfig,
    })
    act(() => { vi.runAllTimers() })

    // Validate email field inside settings tab with invalid value
    act(() => {
      state?.validation.validateSingleField(['content', 0, 'my_tabs', 'settings', 'email'], 'not-an-email')
    })

    expect(screen.getByTestId('error-count')).toHaveTextContent('1')
    const errors = JSON.parse(screen.getByTestId('errors-json').textContent || '[]')
    expect(errors[0].fieldPath).toEqual(['content', 0, 'my_tabs', 'settings', 'email'])
    expect(errors[0].rule).toBe('email')
  })

  it('clears errors when tab field becomes valid', () => {
    let state: { validation: ReturnType<typeof useValidation>; editor: ReturnType<typeof useEditorState> } | undefined
    const initialSections: Section[] = [
      {
        id: 'tabs-1',
        handle: 'section_with_tabs',
        templatePath: 'sections/withTabs.blade.php',
        values: {
          title: 'Title',
          my_tabs: {
            content: { heading: '', body: '' },
            settings: { email: '' },
          },
        },
      },
    ]
    renderWithProviders(<TestConsumer onRender={(s) => (state = s)} />, {
      initialSections,
      debounceMs: 0,
      config: tabsConfig,
    })
    act(() => { vi.runAllTimers() })

    // First set an error
    act(() => {
      state?.validation.validateSingleField(['content', 0, 'my_tabs', 'content', 'heading'], '')
    })
    expect(screen.getByTestId('error-count')).toHaveTextContent('1')

    // Then clear it with a valid value
    act(() => {
      state?.validation.validateSingleField(['content', 0, 'my_tabs', 'content', 'heading'], 'Now Valid')
    })
    expect(screen.getByTestId('error-count')).toHaveTextContent('0')
  })

  it('returns no validation for a field without rules inside a tab', () => {
    let state: { validation: ReturnType<typeof useValidation>; editor: ReturnType<typeof useEditorState> } | undefined
    const initialSections: Section[] = [
      {
        id: 'tabs-1',
        handle: 'section_with_tabs',
        templatePath: 'sections/withTabs.blade.php',
        values: {
          title: 'Title',
          my_tabs: {
            content: { heading: 'Hello', body: '' },
            settings: { email: '' },
          },
        },
      },
    ]
    renderWithProviders(<TestConsumer onRender={(s) => (state = s)} />, {
      initialSections,
      debounceMs: 0,
      config: tabsConfig,
    })
    act(() => { vi.runAllTimers() })

    // Body has no validation rules -- should remain at 0 errors
    act(() => {
      state?.validation.validateSingleField(['content', 0, 'my_tabs', 'content', 'body'], '')
    })
    expect(screen.getByTestId('error-count')).toHaveTextContent('0')
  })
})

describe('validateSectionsRecursive — tabs recursion', () => {
  const tabsSectionConfig: SectionConfig = {
    handle: 'page',
    label: 'Page',
    category: 'layout',
    templatePath: 'sections/page.blade.php',
    fields: [
      { handle: 'title', label: 'Title', type: 'text' },
      {
        handle: 'my_tabs',
        label: 'My Tabs',
        type: 'tabs',
        fields: [
          {
            handle: 'content',
            label: 'Content',
            type: 'tab',
            fields: [
              { handle: 'heading', label: 'Heading', type: 'text', validation: [{ type: 'required' }] },
              { handle: 'body', label: 'Body', type: 'textarea' },
            ],
          },
          {
            handle: 'settings',
            label: 'Settings',
            type: 'tab',
            fields: [
              { handle: 'email', label: 'Contact', type: 'email', validation: [{ type: 'required' }, { type: 'email' }] },
            ],
          },
        ],
      },
    ],
  }

  const tabsConfig = configOf([tabsSectionConfig])

  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('produces errors for required fields inside tabs via validateAll', () => {
    const initialSections: Section[] = [
      {
        id: 'page-1',
        handle: 'page',
        templatePath: 'sections/page.blade.php',
        values: {
          title: 'My Page',
          my_tabs: {
            content: { heading: '', body: '' },
            settings: { email: '' },
          },
        },
      },
    ]
    renderWithProviders(<TestConsumer />, {
      initialSections,
      debounceMs: 0,
      config: tabsConfig,
    })
    act(() => { vi.runAllTimers() })

    const errors = JSON.parse(screen.getByTestId('errors-json').textContent || '[]')
    // heading required + email required = 2 errors
    expect(errors.length).toBe(2)
    expect(errors.find((e: { fieldPath: (string | number)[] }) =>
      e.fieldPath.join('.') === 'content.0.my_tabs.content.heading'
    )).toBeTruthy()
    expect(errors.find((e: { fieldPath: (string | number)[] }) =>
      e.fieldPath.join('.') === 'content.0.my_tabs.settings.email'
    )).toBeTruthy()
  })

  it('produces email format error for invalid email inside a tab', () => {
    const initialSections: Section[] = [
      {
        id: 'page-1',
        handle: 'page',
        templatePath: 'sections/page.blade.php',
        values: {
          title: 'My Page',
          my_tabs: {
            content: { heading: 'Valid', body: '' },
            settings: { email: 'not-an-email' },
          },
        },
      },
    ]
    renderWithProviders(<TestConsumer />, {
      initialSections,
      debounceMs: 0,
      config: tabsConfig,
    })
    act(() => { vi.runAllTimers() })

    const errors = JSON.parse(screen.getByTestId('errors-json').textContent || '[]')
    expect(errors.length).toBe(1)
    expect(errors[0].fieldPath).toEqual(['content', 0, 'my_tabs', 'settings', 'email'])
    expect(errors[0].rule).toBe('email')
  })

  it('produces no errors when all tab fields are valid', () => {
    const initialSections: Section[] = [
      {
        id: 'page-1',
        handle: 'page',
        templatePath: 'sections/page.blade.php',
        values: {
          title: 'My Page',
          my_tabs: {
            content: { heading: 'Hello', body: '' },
            settings: { email: 'test@example.com' },
          },
        },
      },
    ]
    renderWithProviders(<TestConsumer />, {
      initialSections,
      debounceMs: 0,
      config: tabsConfig,
    })
    act(() => { vi.runAllTimers() })

    expect(screen.getByTestId('error-count')).toHaveTextContent('0')
  })
})

describe('validateSectionsRecursive — children inside tabs', () => {
  const childSectionConfig: SectionConfig = {
    handle: 'card',
    label: 'Card',
    category: 'content',
    fields: [
      { handle: 'card_title', label: 'Card Title', type: 'text', validation: [{ type: 'required' }] },
    ],
  }

  const tabsWithChildrenConfig: SectionConfig = {
    handle: 'page',
    label: 'Page',
    category: 'layout',
    templatePath: 'sections/page.blade.php',
    fields: [
      {
        handle: 'my_tabs',
        label: 'My Tabs',
        type: 'tabs',
        fields: [
          {
            handle: 'content',
            label: 'Content',
            type: 'tab',
            fields: [
              { handle: 'heading', label: 'Heading', type: 'text', validation: [{ type: 'required' }] },
              {
                handle: 'cards',
                label: 'Cards',
                type: 'children',
                sections: [childSectionConfig],
              },
            ],
          },
        ],
      },
    ],
  }

  const config = configOf([tabsWithChildrenConfig])

  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('validates required fields inside children inside tabs', () => {
    const initialSections: Section[] = [
      {
        id: 'page-1',
        handle: 'page',
        templatePath: 'sections/page.blade.php',
        values: {
          my_tabs: {
            content: {
              heading: 'Valid Heading',
              cards: [
                {
                  id: 'card-1',
                  handle: 'card',
                  values: { card_title: '' },
                },
              ],
            },
          },
        },
      },
    ]
    renderWithProviders(<TestConsumer />, {
      initialSections,
      debounceMs: 0,
      config,
    })
    act(() => { vi.runAllTimers() })

    const errors = JSON.parse(screen.getByTestId('errors-json').textContent || '[]')
    expect(errors.length).toBe(1)
    expect(errors[0].fieldPath).toEqual(['content', 0, 'my_tabs', 'content', 'cards', 0, 'card_title'])
    expect(errors[0].rule).toBe('required')
  })

  it('produces no errors when children inside tabs are valid', () => {
    const initialSections: Section[] = [
      {
        id: 'page-1',
        handle: 'page',
        templatePath: 'sections/page.blade.php',
        values: {
          my_tabs: {
            content: {
              heading: 'Valid Heading',
              cards: [
                {
                  id: 'card-1',
                  handle: 'card',
                  values: { card_title: 'Card Title' },
                },
              ],
            },
          },
        },
      },
    ]
    renderWithProviders(<TestConsumer />, {
      initialSections,
      debounceMs: 0,
      config,
    })
    act(() => { vi.runAllTimers() })

    expect(screen.getByTestId('error-count')).toHaveTextContent('0')
  })

  it('validates multiple children inside tabs', () => {
    const initialSections: Section[] = [
      {
        id: 'page-1',
        handle: 'page',
        templatePath: 'sections/page.blade.php',
        values: {
          my_tabs: {
            content: {
              heading: 'Valid Heading',
              cards: [
                {
                  id: 'card-1',
                  handle: 'card',
                  values: { card_title: '' },
                },
                {
                  id: 'card-2',
                  handle: 'card',
                  values: { card_title: '' },
                },
              ],
            },
          },
        },
      },
    ]
    renderWithProviders(<TestConsumer />, {
      initialSections,
      debounceMs: 0,
      config,
    })
    act(() => { vi.runAllTimers() })

    const errors = JSON.parse(screen.getByTestId('errors-json').textContent || '[]')
    expect(errors.length).toBe(2)
    expect(errors[0].fieldPath).toEqual(['content', 0, 'my_tabs', 'content', 'cards', 0, 'card_title'])
    expect(errors[1].fieldPath).toEqual(['content', 0, 'my_tabs', 'content', 'cards', 1, 'card_title'])
  })
})

describe('validateSectionsRecursive — showWhen skip', () => {
  const showWhenSectionConfig: SectionConfig = {
    handle: 'hero',
    label: 'Hero',
    category: 'sections',
    templatePath: 'sections/hero.blade.php',
    fields: [
      {
        handle: 'layout',
        label: 'Layout',
        type: 'select',
        options: { options: [{ label: 'Simple', value: 'simple' }, { label: 'Advanced', value: 'advanced' }] },
      },
      {
        handle: 'subtitle',
        label: 'Subtitle',
        type: 'text',
        validation: [{ type: 'required' }],
        showWhen: { field: 'layout', value: 'advanced' },
      },
      { handle: 'heading', label: 'Heading', type: 'text', validation: [{ type: 'required' }] },
    ],
  }

  const showWhenConfig = configOf([showWhenSectionConfig])

  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('skips validation when showWhen condition is not met', () => {
    const initialSections: Section[] = [
      {
        id: 'hero-1',
        handle: 'hero',
        templatePath: 'sections/hero.blade.php',
        values: { layout: 'simple', subtitle: '', heading: 'Title' },
      },
    ]
    renderWithProviders(<TestConsumer />, {
      initialSections,
      debounceMs: 0,
      config: showWhenConfig,
    })
    act(() => { vi.runAllTimers() })

    // subtitle is required but hidden (layout !== 'advanced'), so no error
    expect(screen.getByTestId('error-count')).toHaveTextContent('0')
  })

  it('validates field when showWhen condition is met', () => {
    const initialSections: Section[] = [
      {
        id: 'hero-1',
        handle: 'hero',
        templatePath: 'sections/hero.blade.php',
        values: { layout: 'advanced', subtitle: '', heading: 'Title' },
      },
    ]
    renderWithProviders(<TestConsumer />, {
      initialSections,
      debounceMs: 0,
      config: showWhenConfig,
    })
    act(() => { vi.runAllTimers() })

    const errors = JSON.parse(screen.getByTestId('errors-json').textContent || '[]')
    expect(errors.length).toBe(1)
    expect(errors[0].fieldPath).toEqual(['content', 0, 'subtitle'])
    expect(errors[0].rule).toBe('required')
  })

  it('skips validation when showWhen references a nonexistent field', () => {
    const missingFieldConfig: SectionConfig = {
      handle: 'widget',
      label: 'Widget',
      category: 'sections',
      templatePath: 'sections/widget.blade.php',
      fields: [
        {
          handle: 'detail',
          label: 'Detail',
          type: 'text',
          validation: [{ type: 'required' }],
          showWhen: { field: 'does_not_exist', value: 'yes' },
        },
      ],
    }
    const config = configOf([missingFieldConfig])
    const initialSections: Section[] = [
      {
        id: 'widget-1',
        handle: 'widget',
        templatePath: 'sections/widget.blade.php',
        values: { detail: '' },
      },
    ]
    renderWithProviders(<TestConsumer />, {
      initialSections,
      debounceMs: 0,
      config,
    })
    act(() => { vi.runAllTimers() })

    // sibling field doesn't exist, so condition not met, skip validation
    expect(screen.getByTestId('error-count')).toHaveTextContent('0')
  })
})

describe('validateSectionsRecursive — showWhen inside tabs', () => {
  const tabsShowWhenConfig: SectionConfig = {
    handle: 'page',
    label: 'Page',
    category: 'layout',
    templatePath: 'sections/page.blade.php',
    fields: [
      {
        handle: 'my_tabs',
        label: 'My Tabs',
        type: 'tabs',
        fields: [
          {
            handle: 'settings',
            label: 'Settings',
            type: 'tab',
            fields: [
              {
                handle: 'mode',
                label: 'Mode',
                type: 'select',
                options: { options: [{ label: 'Basic', value: 'basic' }, { label: 'Pro', value: 'pro' }] },
              },
              {
                handle: 'api_key',
                label: 'API Key',
                type: 'text',
                validation: [{ type: 'required' }],
                showWhen: { field: 'mode', value: 'pro' },
              },
            ],
          },
        ],
      },
    ],
  }

  const config = configOf([tabsShowWhenConfig])

  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('skips tab field validation when showWhen condition is not met', () => {
    const initialSections: Section[] = [
      {
        id: 'page-1',
        handle: 'page',
        templatePath: 'sections/page.blade.php',
        values: {
          my_tabs: {
            settings: { mode: 'basic', api_key: '' },
          },
        },
      },
    ]
    renderWithProviders(<TestConsumer />, {
      initialSections,
      debounceMs: 0,
      config,
    })
    act(() => { vi.runAllTimers() })

    // api_key is required but mode is 'basic', so showWhen skips it
    expect(screen.getByTestId('error-count')).toHaveTextContent('0')
  })

  it('validates tab field when showWhen condition is met', () => {
    const initialSections: Section[] = [
      {
        id: 'page-1',
        handle: 'page',
        templatePath: 'sections/page.blade.php',
        values: {
          my_tabs: {
            settings: { mode: 'pro', api_key: '' },
          },
        },
      },
    ]
    renderWithProviders(<TestConsumer />, {
      initialSections,
      debounceMs: 0,
      config,
    })
    act(() => { vi.runAllTimers() })

    const errors = JSON.parse(screen.getByTestId('errors-json').textContent || '[]')
    expect(errors.length).toBe(1)
    expect(errors[0].fieldPath).toEqual(['content', 0, 'my_tabs', 'settings', 'api_key'])
    expect(errors[0].rule).toBe('required')
  })

  it('skips tab field when showWhen references nonexistent sibling in tab', () => {
    const badRefConfig: SectionConfig = {
      handle: 'page',
      label: 'Page',
      category: 'layout',
      templatePath: 'sections/page.blade.php',
      fields: [
        {
          handle: 'my_tabs',
          label: 'My Tabs',
          type: 'tabs',
          fields: [
            {
              handle: 'tab1',
              label: 'Tab 1',
              type: 'tab',
              fields: [
                {
                  handle: 'secret',
                  label: 'Secret',
                  type: 'text',
                  validation: [{ type: 'required' }],
                  showWhen: { field: 'nonexistent', value: 'yes' },
                },
              ],
            },
          ],
        },
      ],
    }
    const initialSections: Section[] = [
      {
        id: 'page-1',
        handle: 'page',
        templatePath: 'sections/page.blade.php',
        values: {
          my_tabs: { tab1: { secret: '' } },
        },
      },
    ]
    renderWithProviders(<TestConsumer />, {
      initialSections,
      debounceMs: 0,
      config: configOf([badRefConfig]),
    })
    act(() => { vi.runAllTimers() })

    // nonexistent sibling means condition not met, skip validation
    expect(screen.getByTestId('error-count')).toHaveTextContent('0')
  })
})

describe('validateTopLevelFields', () => {
  function renderWithTopLevel(
    ui: React.ReactElement,
    {
      initialValues = {},
      debounceMs = 0,
      fields = [] as SectionConfigField[],
    }: { initialValues?: Record<string, Field>; debounceMs?: number; fields?: SectionConfigField[] } = {}
  ) {
    const config: PageTypeConfig = { fields }
    return render(
      <ConfigProvider config={config}>
        <EditorStateProvider initialValues={initialValues}>
          <ValidationProvider debounceMs={debounceMs}>{ui}</ValidationProvider>
        </EditorStateProvider>
      </ConfigProvider>
    )
  }

  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  describe('top-level required fields', () => {
    it('validates required top-level primitive fields', () => {
      const fields: SectionConfigField[] = [
        { handle: 'title', label: 'Title', type: 'text', validation: [{ type: 'required' }] },
        { handle: 'subtitle', label: 'Subtitle', type: 'text' },
      ]
      renderWithTopLevel(<TestConsumer />, {
        fields,
        initialValues: { title: '', subtitle: '' },
      })
      act(() => { vi.runAllTimers() })

      const errors = JSON.parse(screen.getByTestId('errors-json').textContent || '[]')
      expect(errors.length).toBe(1)
      expect(errors[0].fieldPath).toEqual(['title'])
      expect(errors[0].rule).toBe('required')
    })

    it('produces no errors when required top-level field is filled', () => {
      const fields: SectionConfigField[] = [
        { handle: 'title', label: 'Title', type: 'text', validation: [{ type: 'required' }] },
      ]
      renderWithTopLevel(<TestConsumer />, {
        fields,
        initialValues: { title: 'Hello' },
      })
      act(() => { vi.runAllTimers() })

      expect(screen.getByTestId('error-count')).toHaveTextContent('0')
    })

    it('validates sections fields inside top-level fields with correct path prefix', () => {
      const heroConfig: SectionConfig = {
        handle: 'hero',
        label: 'Hero',
        category: 'content',
        fields: [
          { handle: 'heading', label: 'Heading', type: 'text', validation: [{ type: 'required' }] },
        ],
      }
      const fields: SectionConfigField[] = [
        { handle: 'title', label: 'Title', type: 'text', validation: [{ type: 'required' }] },
        { handle: 'content', label: 'Content', type: 'sections' as const, sections: [heroConfig] },
      ]
      const initialValues = {
        title: '',
        content: [
          { id: 'hero-1', handle: 'hero', values: { heading: '' } },
        ],
      }
      renderWithTopLevel(<TestConsumer />, {
        fields,
        initialValues,
      })
      act(() => { vi.runAllTimers() })

      const errors = JSON.parse(screen.getByTestId('errors-json').textContent || '[]')
      expect(errors.length).toBe(2)
      expect(errors.find((e: { fieldPath: (string | number)[] }) => e.fieldPath.join('.') === 'title')).toBeTruthy()
      expect(errors.find((e: { fieldPath: (string | number)[] }) => e.fieldPath.join('.') === 'content.0.heading')).toBeTruthy()
    })
  })

  describe('top-level showWhen', () => {
    it('skips validation when top-level showWhen condition is not met', () => {
      const fields: SectionConfigField[] = [
        {
          handle: 'mode',
          label: 'Mode',
          type: 'select',
          options: { options: [{ label: 'Simple', value: 'simple' }, { label: 'Advanced', value: 'advanced' }] },
        },
        {
          handle: 'advanced_setting',
          label: 'Advanced Setting',
          type: 'text',
          validation: [{ type: 'required' }],
          showWhen: { field: 'mode', value: 'advanced' },
        },
      ]
      renderWithTopLevel(<TestConsumer />, {
        fields,
        initialValues: { mode: 'simple', advanced_setting: '' },
      })
      act(() => { vi.runAllTimers() })

      // advanced_setting is required but hidden (mode !== 'advanced'), so no error
      expect(screen.getByTestId('error-count')).toHaveTextContent('0')
    })

    it('validates field when top-level showWhen condition is met', () => {
      const fields: SectionConfigField[] = [
        {
          handle: 'mode',
          label: 'Mode',
          type: 'select',
          options: { options: [{ label: 'Simple', value: 'simple' }, { label: 'Advanced', value: 'advanced' }] },
        },
        {
          handle: 'advanced_setting',
          label: 'Advanced Setting',
          type: 'text',
          validation: [{ type: 'required' }],
          showWhen: { field: 'mode', value: 'advanced' },
        },
      ]
      renderWithTopLevel(<TestConsumer />, {
        fields,
        initialValues: { mode: 'advanced', advanced_setting: '' },
      })
      act(() => { vi.runAllTimers() })

      const errors = JSON.parse(screen.getByTestId('errors-json').textContent || '[]')
      expect(errors.length).toBe(1)
      expect(errors[0].fieldPath).toEqual(['advanced_setting'])
      expect(errors[0].rule).toBe('required')
    })

    it('skips validation when showWhen references nonexistent top-level field', () => {
      const fields: SectionConfigField[] = [
        {
          handle: 'hidden_field',
          label: 'Hidden',
          type: 'text',
          validation: [{ type: 'required' }],
          showWhen: { field: 'nonexistent', value: 'yes' },
        },
      ]
      renderWithTopLevel(<TestConsumer />, {
        fields,
        initialValues: { hidden_field: '' },
      })
      act(() => { vi.runAllTimers() })

      expect(screen.getByTestId('error-count')).toHaveTextContent('0')
    })
  })

  describe('top-level tabs validation', () => {
    it('validates required fields inside a top-level tabs field', () => {
      const fields: SectionConfigField[] = [
        {
          handle: 'settings_tabs',
          label: 'Settings',
          type: 'tabs',
          fields: [
            {
              handle: 'general',
              label: 'General',
              type: 'tab',
              fields: [
                { handle: 'site_title', label: 'Site Title', type: 'text', validation: [{ type: 'required' }] },
                { handle: 'tagline', label: 'Tagline', type: 'text' },
              ],
            },
            {
              handle: 'seo',
              label: 'SEO',
              type: 'tab',
              fields: [
                { handle: 'meta_desc', label: 'Meta Description', type: 'text', validation: [{ type: 'required' }] },
              ],
            },
          ],
        },
      ]
      renderWithTopLevel(<TestConsumer />, {
        fields,
        initialValues: {
          settings_tabs: {
            general: { site_title: '', tagline: '' },
            seo: { meta_desc: '' },
          },
        },
      })
      act(() => { vi.runAllTimers() })

      const errors = JSON.parse(screen.getByTestId('errors-json').textContent || '[]')
      expect(errors.length).toBe(2)
      expect(errors.find((e: { fieldPath: (string | number)[] }) =>
        e.fieldPath.join('.') === 'settings_tabs.general.site_title'
      )).toBeTruthy()
      expect(errors.find((e: { fieldPath: (string | number)[] }) =>
        e.fieldPath.join('.') === 'settings_tabs.seo.meta_desc'
      )).toBeTruthy()
    })

    it('produces no errors when top-level tab fields are valid', () => {
      const fields: SectionConfigField[] = [
        {
          handle: 'settings_tabs',
          label: 'Settings',
          type: 'tabs',
          fields: [
            {
              handle: 'general',
              label: 'General',
              type: 'tab',
              fields: [
                { handle: 'site_title', label: 'Site Title', type: 'text', validation: [{ type: 'required' }] },
              ],
            },
          ],
        },
      ]
      renderWithTopLevel(<TestConsumer />, {
        fields,
        initialValues: {
          settings_tabs: {
            general: { site_title: 'My Site' },
          },
        },
      })
      act(() => { vi.runAllTimers() })

      expect(screen.getByTestId('error-count')).toHaveTextContent('0')
    })
  })
})

import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'

vi.mock('@/hooks/useFieldVisibility', () => ({
  useFieldVisibility: () => true,
}))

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

vi.mock('@/components/ui/calendar', () => ({
  Calendar: ({ selected, onSelect }: { selected?: Date | { from?: Date; to?: Date }; onSelect?: (date: Date) => void }) => (
    <div data-testid="calendar-picker" data-selected={
      selected instanceof Date ? selected.toISOString() : JSON.stringify(selected)
    }>
      <button data-testid="select-date-btn" onClick={() => onSelect?.(new Date('2026-06-15'))}>
        Select June 15
      </button>
    </div>
  ),
}))

vi.mock('date-fns', () => ({
  format: (date: Date, formatStr: string) => `formatted:${formatStr}:${date.toISOString().split('T')[0]}`,
}))

vi.mock('@/components/ui/time-picker', () => ({
  TimePicker: ({ value, onChange, use12Hour }: {
    value?: { hours: number; minutes: number }
    onChange?: (time: { hours: number; minutes: number }) => void
    use12Hour?: boolean
  }) => (
    <div
      data-testid="time-picker"
      data-hours={value?.hours}
      data-minutes={value?.minutes}
      data-use12hour={use12Hour}
    >
      <button
        data-testid="change-time-btn"
        onClick={() => onChange?.({ hours: 14, minutes: 30 })}
      >
        Set 2:30 PM
      </button>
    </div>
  ),
}))

vi.mock('./SectionsField', () => ({
  SectionsField: (props: Record<string, unknown>) => (
    <div data-testid="sections-field" data-config={JSON.stringify(props.config)}>
      Sections Field Mock
    </div>
  ),
}))

vi.mock('react-colorful', () => ({
  HexColorPicker: ({ color }: { color: string }) => (
    <div data-testid="hex-color-picker" data-color={color} />
  ),
  HexColorInput: ({ color, ...props }: { color: string; className?: string }) => (
    <input data-testid="hex-color-input" value={color?.replace('#', '') || ''} readOnly {...props} />
  ),
}))

import { FieldRenderer } from './FieldRenderer'
import { ConfigProvider } from '@/contexts/ConfigContext'
import { EditorStateProvider } from '@/contexts/EditorStateContext'
import { ValidationProvider } from '@/contexts/ValidationContext'
import type { SectionConfigField, ValidationError, Section, PageTypeConfig } from '@/types/index'
import { valuesOf } from '@/test/testUtils'
import { registerFieldComponent, resetFieldComponentsForTests } from '@/editor/registries'

const textConfig: SectionConfigField = {
  handle: 'heading',
  label: 'Heading',
  type: 'text',
}

const emailConfig: SectionConfigField = {
  handle: 'email',
  label: 'Email Address',
  type: 'email',
}

const numberConfig: SectionConfigField = {
  handle: 'quantity',
  label: 'Quantity',
  type: 'number',
}

const numberConfigWithOptions: SectionConfigField = {
  handle: 'quantity',
  label: 'Quantity',
  type: 'number',
  options: { min: 1, max: 99, step: 1 },
}

const passwordConfig: SectionConfigField = {
  handle: 'secret',
  label: 'Password',
  type: 'password',
}

const urlConfig: SectionConfigField = {
  handle: 'website',
  label: 'Website URL',
  type: 'url',
}

const textareaConfig: SectionConfigField = {
  handle: 'description',
  label: 'Description',
  type: 'textarea',
}

const rangeConfig: SectionConfigField = {
  handle: 'volume',
  label: 'Volume',
  type: 'range',
}

const selectConfig: SectionConfigField = {
  handle: 'color',
  label: 'Color',
  type: 'select',
  options: {
    options: [
      { label: 'Red', value: 'red' },
      { label: 'Green', value: 'green' },
      { label: 'Blue', value: 'blue' },
    ],
  },
}

const radioConfig: SectionConfigField = {
  handle: 'size',
  label: 'Size',
  type: 'radio',
  options: {
    options: [
      { label: 'Small', value: 'small' },
      { label: 'Medium', value: 'medium' },
      { label: 'Large', value: 'large' },
    ],
  },
}

const checkboxConfig: SectionConfigField = {
  handle: 'toppings',
  label: 'Toppings',
  type: 'checkbox',
  options: {
    options: [
      { label: 'Cheese', value: 'cheese' },
      { label: 'Pepperoni', value: 'pepperoni' },
    ],
  },
}

const switchConfig: SectionConfigField = {
  handle: 'enabled',
  label: 'Enabled',
  type: 'switch',
}

const buttonGroupConfig: SectionConfigField = {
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

const colorConfig: SectionConfigField = {
  handle: 'bg_color',
  label: 'Background Color',
  type: 'color',
  options: {
    swatches: [
      { label: 'Red', value: '#ff0000' },
      { label: 'Blue', value: '#0000ff' },
    ],
  },
}

const calendarConfig: SectionConfigField = {
  handle: 'event_date',
  label: 'Event Date',
  type: 'calendar',
}

const timeConfig: SectionConfigField = {
  handle: 'start_time',
  label: 'Start Time',
  type: 'time',
}

const datetimeConfig: SectionConfigField = {
  handle: 'event_datetime',
  label: 'Event Date & Time',
  type: 'datetime',
}

const dateRangeConfig: SectionConfigField = {
  handle: 'booking_dates',
  label: 'Booking Dates',
  type: 'date-range',
}

const iconConfig: SectionConfigField = {
  handle: 'feature_icon',
  label: 'Feature Icon',
  type: 'icon',
  options: {
    svgPath: '/icons/test.svg',
    icons: [
      { label: 'Star', value: 'star' },
      { label: 'Heart', value: 'heart' },
    ],
    searchable: true,
  },
}

const repeaterConfig: SectionConfigField = {
  handle: 'links',
  label: 'Links',
  type: 'repeater',
  fields: [
    { handle: 'title', label: 'Title', type: 'text' as const },
    { handle: 'url', label: 'URL', type: 'url' as const },
  ],
} as SectionConfigField

const childrenConfig: SectionConfigField = {
  handle: 'tabs',
  label: 'Tab Items',
  type: 'children',
  sections: [
    {
      handle: 'tab',
      label: 'Tab',
      category: 'Layout',
      fields: [],
    },
  ],
}

const singleChildConfig: SectionConfigField = {
  handle: 'button',
  label: 'Button Settings',
  type: 'children',
  multiple: false,
  sections: [
    {
      handle: 'button_config',
      label: 'Button',
      category: 'Actions',
      fields: [
        { handle: 'btn_text', label: 'Button Text', type: 'text' as const },
      ],
    },
  ],
}

// PageTypeConfig for the single child test (parent section that contains the children field)
const singleChildPageConfig: PageTypeConfig = {
  fields: [
    {
      handle: 'content',
      label: 'Content',
      type: 'sections' as const,
      sections: [
        {
          handle: 'cta',
          label: 'CTA',
          category: 'content',
          fields: [singleChildConfig],
        },
      ],
    },
  ],
}

const sectionsConfig: SectionConfigField = {
  handle: 'content',
  label: 'Content Sections',
  type: 'sections',
  sections: [
    {
      handle: 'hero',
      label: 'Hero',
      category: 'Layout',
      fields: [
        { handle: 'heading', label: 'Heading', type: 'text' as const },
      ],
    },
  ],
}

describe('FieldRenderer', () => {
  describe('text field', () => {
    it('renders TextField for type="text"', () => {
      render(
        <FieldRenderer
          config={textConfig}
          path={[0, 'heading']}
          value="Test heading"
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.getByLabelText('Heading')).toBeInTheDocument()
      expect(screen.getByRole('textbox')).toHaveValue('Test heading')
      expect(screen.getByRole('textbox')).toHaveAttribute('type', 'text')
    })

    it('passes onChange to TextField', () => {
      const onChange = vi.fn()
      render(
        <FieldRenderer
          config={textConfig}
          path={[0, 'heading']}
          value=""
          errors={[]}
          onChange={onChange}
          onBlur={() => {}}
        />
      )

      fireEvent.change(screen.getByRole('textbox'), { target: { value: 'New value' } })
      expect(onChange).toHaveBeenCalledWith('New value')
    })

    it('passes errors to TextField (visible after blur)', () => {
      const errors: ValidationError[] = [
        { fieldPath: [0, 'heading'], message: 'Required', rule: 'required' },
      ]
      render(
        <FieldRenderer
          config={{ ...textConfig, validation: [{ type: 'required' }] }}
          path={[0, 'heading']}
          value=""
          errors={errors}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.queryByText('Required')).not.toBeInTheDocument()
      fireEvent.blur(screen.getByRole('textbox'))
      expect(screen.getByText('Required')).toBeInTheDocument()
    })
  })

  describe('email field', () => {
    it('renders EmailField for type="email"', () => {
      render(
        <FieldRenderer
          config={emailConfig}
          path={[0, 'email']}
          value="test@example.com"
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.getByLabelText('Email Address')).toBeInTheDocument()
      expect(screen.getByRole('textbox')).toHaveValue('test@example.com')
      expect(screen.getByRole('textbox')).toHaveAttribute('type', 'email')
    })

    it('passes onChange to EmailField', () => {
      const onChange = vi.fn()
      render(
        <FieldRenderer
          config={emailConfig}
          path={[0, 'email']}
          value=""
          errors={[]}
          onChange={onChange}
          onBlur={() => {}}
        />
      )

      fireEvent.change(screen.getByRole('textbox'), { target: { value: 'new@test.com' } })
      expect(onChange).toHaveBeenCalledWith('new@test.com')
    })
  })

  describe('number field', () => {
    it('renders NumberField for type="number"', () => {
      render(
        <FieldRenderer
          config={numberConfig}
          path={[0, 'quantity']}
          value="42"
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.getByLabelText('Quantity')).toBeInTheDocument()
      expect(screen.getByRole('spinbutton')).toHaveValue(42)
      expect(screen.getByRole('spinbutton')).toHaveAttribute('type', 'number')
    })

    it('passes onChange to NumberField', () => {
      const onChange = vi.fn()
      render(
        <FieldRenderer
          config={numberConfig}
          path={[0, 'quantity']}
          value=""
          errors={[]}
          onChange={onChange}
          onBlur={() => {}}
        />
      )

      fireEvent.change(screen.getByRole('spinbutton'), { target: { value: '10' } })
      expect(onChange).toHaveBeenCalledWith('10')
    })

    it('passes min/max/step from config.options', () => {
      render(
        <FieldRenderer
          config={numberConfigWithOptions}
          path={[0, 'quantity']}
          value=""
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      const input = screen.getByRole('spinbutton')
      expect(input).toHaveAttribute('min', '1')
      expect(input).toHaveAttribute('max', '99')
      expect(input).toHaveAttribute('step', '1')
    })
  })

  describe('password field', () => {
    it('renders PasswordField for type="password"', () => {
      render(
        <FieldRenderer
          config={passwordConfig}
          path={[0, 'secret']}
          value="hidden-text"
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.getByLabelText('Password')).toBeInTheDocument()
      expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'password')
      expect(screen.getByLabelText('Password')).toHaveValue('hidden-text')
    })

    it('passes onChange to PasswordField', () => {
      const onChange = vi.fn()
      render(
        <FieldRenderer
          config={passwordConfig}
          path={[0, 'secret']}
          value=""
          errors={[]}
          onChange={onChange}
          onBlur={() => {}}
        />
      )

      fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'new-pass' } })
      expect(onChange).toHaveBeenCalledWith('new-pass')
    })
  })

  describe('url field', () => {
    it('renders UrlField for type="url"', () => {
      render(
        <FieldRenderer
          config={urlConfig}
          path={[0, 'website']}
          value="https://example.com"
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.getByLabelText('Website URL')).toBeInTheDocument()
      expect(screen.getByRole('textbox')).toHaveValue('https://example.com')
      expect(screen.getByRole('textbox')).toHaveAttribute('type', 'url')
    })

    it('passes onChange to UrlField', () => {
      const onChange = vi.fn()
      render(
        <FieldRenderer
          config={urlConfig}
          path={[0, 'website']}
          value=""
          errors={[]}
          onChange={onChange}
          onBlur={() => {}}
        />
      )

      fireEvent.change(screen.getByRole('textbox'), { target: { value: 'https://new.com' } })
      expect(onChange).toHaveBeenCalledWith('https://new.com')
    })
  })


  describe('textarea field', () => {
    it('renders TextareaField for type="textarea"', () => {
      render(
        <FieldRenderer
          config={textareaConfig}
          path={[0, 'description']}
          value="Some long text"
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.getByLabelText('Description')).toBeInTheDocument()
      expect(screen.getByRole('textbox')).toHaveValue('Some long text')
    })

    it('passes onChange to TextareaField', () => {
      const onChange = vi.fn()
      render(
        <FieldRenderer
          config={textareaConfig}
          path={[0, 'description']}
          value=""
          errors={[]}
          onChange={onChange}
          onBlur={() => {}}
        />
      )

      fireEvent.change(screen.getByRole('textbox'), { target: { value: 'New content' } })
      expect(onChange).toHaveBeenCalledWith('New content')
    })
  })


  describe('range field', () => {
    it('renders RangeField for type="range"', () => {
      render(
        <FieldRenderer
          config={rangeConfig}
          path={[0, 'volume']}
          value="50"
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.getByLabelText('Volume')).toBeInTheDocument()
      expect(screen.getByRole('slider')).toBeInTheDocument()
    })

    it('passes onChange to RangeField', () => {
      const onChange = vi.fn()
      render(
        <FieldRenderer
          config={rangeConfig}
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
  })


  describe('select field', () => {
    it('renders SelectField for type="select"', () => {
      render(
        <FieldRenderer
          config={selectConfig}
          path={[0, 'color']}
          value=""
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.getByText('Color')).toBeInTheDocument()
      expect(screen.getByRole('combobox')).toBeInTheDocument()
    })
  })


  describe('radio field', () => {
    it('renders RadioField for type="radio"', () => {
      render(
        <FieldRenderer
          config={radioConfig}
          path={[0, 'size']}
          value="medium"
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.getByText('Size')).toBeInTheDocument()
      expect(screen.getByRole('radiogroup')).toBeInTheDocument()
      expect(screen.getByRole('radio', { name: 'Medium' })).toBeChecked()
    })
  })

  describe('checkbox field', () => {
    it('renders CheckboxField for type="checkbox"', () => {
      render(
        <FieldRenderer
          config={checkboxConfig}
          path={[0, 'toppings']}
          value="cheese"
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.getByText('Toppings')).toBeInTheDocument()
      expect(screen.getByRole('group')).toBeInTheDocument()
      expect(screen.getByRole('checkbox', { name: 'Cheese' })).toBeChecked()
      expect(screen.getByRole('checkbox', { name: 'Pepperoni' })).not.toBeChecked()
    })
  })


  describe('switch field', () => {
    it('renders SwitchField for type="switch"', () => {
      render(
        <FieldRenderer
          config={switchConfig}
          path={[0, 'enabled']}
          value="true"
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.getByText('Enabled')).toBeInTheDocument()
      expect(screen.getByRole('switch')).toBeInTheDocument()
      expect(screen.getByRole('switch')).toBeChecked()
    })
  })

  describe('button-group field', () => {
    it('renders ButtonGroupField for type="button-group"', () => {
      render(
        <FieldRenderer
          config={buttonGroupConfig}
          path={[0, 'alignment']}
          value="center"
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.getByText('Alignment')).toBeInTheDocument()
      expect(screen.getByRole('group')).toBeInTheDocument()
      expect(screen.getByText('Left')).toBeInTheDocument()
      expect(screen.getByText('Center')).toBeInTheDocument()
      expect(screen.getByText('Right')).toBeInTheDocument()
    })
  })

  describe('color field', () => {
    it('renders ColorField for type="color"', async () => {
      render(
        <FieldRenderer
          config={colorConfig}
          path={[0, 'bg_color']}
          value="#ff0000"
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(await screen.findByText('Background Color')).toBeInTheDocument()
      expect(screen.getByText('#ff0000')).toBeInTheDocument()
    })
  })

  describe('calendar field', () => {
    it('renders CalendarField for type="calendar"', async () => {
      render(
        <FieldRenderer
          config={calendarConfig}
          path={[0, 'event_date']}
          value="2026-01-15"
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(await screen.findByText('Event Date')).toBeInTheDocument()
      expect(screen.getByText(/formatted:PPP:2026-01-15/)).toBeInTheDocument()
    })
  })

  describe('time field', () => {
    it('renders TimeField for type="time"', () => {
      render(
        <FieldRenderer
          config={timeConfig}
          path={[0, 'start_time']}
          value="14:30"
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.getByText('Start Time')).toBeInTheDocument()
      expect(screen.getByTestId('time-picker')).toBeInTheDocument()
      expect(screen.getByTestId('time-picker')).toHaveAttribute('data-hours', '14')
      expect(screen.getByTestId('time-picker')).toHaveAttribute('data-minutes', '30')
    })
  })

  describe('datetime field', () => {
    it('renders DatetimeField for type="datetime"', async () => {
      render(
        <FieldRenderer
          config={datetimeConfig}
          path={[0, 'event_datetime']}
          value="2026-01-15T10:30:00"
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(await screen.findByText('Event Date & Time')).toBeInTheDocument()
      expect(screen.getByTestId('calendar-picker')).toBeInTheDocument()
      expect(screen.getByTestId('time-picker')).toBeInTheDocument()
      expect(screen.getByTestId('time-picker')).toHaveAttribute('data-hours', '10')
      expect(screen.getByTestId('time-picker')).toHaveAttribute('data-minutes', '30')
    })
  })

  describe('icon field', () => {
    it('renders IconField for type="icon"', async () => {
      render(
        <FieldRenderer
          config={iconConfig}
          path={[0, 'feature_icon']}
          value="star"
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(await screen.findByText('Feature Icon')).toBeInTheDocument()
      await waitFor(() => {
        // The trigger button (no title attr) should show the selected icon label
        const triggerButton = screen.getAllByRole('button').find(
          (btn) => !btn.getAttribute('title')
        )!
        expect(triggerButton).toHaveTextContent('Star')
        // The selected icon appears in both trigger and grid
        expect(screen.getAllByTestId('icon-star').length).toBeGreaterThan(0)
        expect(screen.getByTestId('icon-heart')).toBeInTheDocument()
      })
    })
  })

  describe('date-range field', () => {
    it('renders DateRangeField for type="date-range"', async () => {
      render(
        <FieldRenderer
          config={dateRangeConfig}
          path={[0, 'booking_dates']}
          value="2026-03-01,2026-03-15"
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(await screen.findByText('Booking Dates')).toBeInTheDocument()
      expect(screen.getByText(/formatted:PPP:2026-03-01/)).toBeInTheDocument()
      expect(screen.getByText(/formatted:PPP:2026-03-15/)).toBeInTheDocument()
    })
  })

  describe('repeater field', () => {
    it('renders RepeaterField for type="repeater"', async () => {
      render(
        <FieldRenderer
          config={repeaterConfig}
          path={[0, 'links']}
          value={[]}
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(await screen.findByText('Links')).toBeInTheDocument()
      expect(screen.getByText('Add Entry')).toBeInTheDocument()
    })
  })

  describe('compound field dispatch', () => {
    it('passes null value as-is to compound fields without string coercion', async () => {
      const onChange = vi.fn()
      const linkConfig: SectionConfigField = {
        handle: 'my_link',
        label: 'My Link',
        type: 'link',
      }

      render(
        <FieldRenderer
          config={linkConfig}
          path={[0, 'my_link']}
          value={null}
          errors={[]}
          onChange={onChange}
          onBlur={() => {}}
        />
      )

      // LinkField requires CmsProvider, so error boundary renders.
      // This proves the compound dispatch path loaded the component (not string coercion path).
      expect(await screen.findByText(/My Link.*failed to render/)).toBeInTheDocument()
    })

    it('passes object value as-is to compound fields without string coercion', async () => {
      const imageConfig: SectionConfigField = {
        handle: 'hero_image',
        label: 'Hero Image',
        type: 'image',
      }

      const imageValue = { id: 1, url: 'https://example.com/img.jpg', alt: 'Hero' }

      render(
        <FieldRenderer
          config={imageConfig}
          path={[0, 'hero_image']}
          value={imageValue}
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      // ImageField requires CmsProvider, so error boundary renders.
      // This proves the compound dispatch path loaded the component (not string coercion path).
      expect(await screen.findByText(/Hero Image.*failed to render/)).toBeInTheDocument()
    })
  })

  describe('children field', () => {
    it('renders ChildrenField for type="children" with label and empty list', () => {
      const sections: Section[] = [
        {
          id: 'parent-1',
          handle: 'parent',
          values: { tabs: [] },
        },
      ]

      const parentPageConfig: PageTypeConfig = {
        fields: [
          {
            handle: 'content',
            label: 'Content',
            type: 'sections' as const,
            sections: [
              {
                handle: 'parent',
                label: 'Parent',
                category: 'content',
                fields: [childrenConfig],
              },
            ],
          },
        ],
      }

      render(
        <ConfigProvider config={parentPageConfig}>
          <EditorStateProvider initialValues={valuesOf(sections)}>
            <ValidationProvider debounceMs={0}>
              <FieldRenderer
                config={childrenConfig}
                path={['content', 0, 'tabs']}
                value={[]}
                errors={[]}
                onChange={() => {}}
                onBlur={() => {}}
              />
            </ValidationProvider>
          </EditorStateProvider>
        </ConfigProvider>
      )

      expect(screen.getByText('Tab Items')).toBeInTheDocument()
      expect(screen.getByText('No sections added yet. Add one below to get started.')).toBeInTheDocument()
    })

    it('defaults to multiple=true when not specified and renders ComponentList', () => {
      const sections: Section[] = [
        {
          id: 'parent-1',
          handle: 'parent',
          values: { tabs: [] },
        },
      ]

      const parentPageConfig: PageTypeConfig = {
        fields: [
          {
            handle: 'content',
            label: 'Content',
            type: 'sections' as const,
            sections: [
              {
                handle: 'parent',
                label: 'Parent',
                category: 'content',
                fields: [childrenConfig],
              },
            ],
          },
        ],
      }

      render(
        <ConfigProvider config={parentPageConfig}>
          <EditorStateProvider initialValues={valuesOf(sections)}>
            <ValidationProvider debounceMs={0}>
              <FieldRenderer
                config={childrenConfig}
                path={['content', 0, 'tabs']}
                value={[]}
                errors={[]}
                onChange={() => {}}
                onBlur={() => {}}
              />
            </ValidationProvider>
          </EditorStateProvider>
        </ConfigProvider>
      )

      // ComponentList renders "No sections added yet. Add one below to get started." when empty
      expect(screen.getByText('No sections added yet. Add one below to get started.')).toBeInTheDocument()
      // Add button should be visible
      expect(screen.getByText('Add Tab')).toBeInTheDocument()
    })

    it('passes multiple=false to ChildrenField when specified', () => {
      const sections: Section[] = [
        {
          id: 'cta-1',
          handle: 'cta',
          values: {
            button: [{
              id: 'btn-1',
              handle: 'button_config',
              values: { btn_text: '' },
            }],
          },
        },
      ]

      render(
        <ConfigProvider config={singleChildPageConfig}>
          <EditorStateProvider initialValues={valuesOf(sections)}>
            <ValidationProvider debounceMs={0}>
              <FieldRenderer
                config={singleChildConfig}
                path={['content', 0, 'button']}
                value={null}
                errors={[]}
                onChange={() => {}}
                onBlur={() => {}}
              />
            </ValidationProvider>
          </EditorStateProvider>
        </ConfigProvider>
      )

      // Single mode renders fields directly (always expanded, no accordion)
      expect(screen.getByText('Button Settings')).toBeInTheDocument()
      expect(screen.getByLabelText(/Button Text/)).toBeInTheDocument()
    })
  })

  describe('sections field', () => {
    it('renders SectionsField for type="sections"', () => {
      const sectionsValue: Section[] = [
        {
          id: 'hero-1',
          handle: 'hero',
          values: { heading: 'Hello' },
        },
      ]

      render(
        <FieldRenderer
          config={sectionsConfig}
          path={['content']}
          value={sectionsValue}
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.getByTestId('sections-field')).toBeInTheDocument()
      expect(screen.getByText('Sections Field Mock')).toBeInTheDocument()
    })

    it('passes config with sections array to SectionsField', () => {
      render(
        <FieldRenderer
          config={sectionsConfig}
          path={['content']}
          value={[]}
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      const el = screen.getByTestId('sections-field')
      const passedConfig = JSON.parse(el.getAttribute('data-config')!)
      expect(passedConfig.type).toBe('sections')
      expect(passedConfig.sections).toHaveLength(1)
      expect(passedConfig.sections[0].handle).toBe('hero')
    })
  })

  describe('onBlur handling', () => {
    it('passes onBlur to text field', () => {
      const onBlur = vi.fn()
      render(
        <FieldRenderer
          config={textConfig}
          path={[0, 'heading']}
          value=""
          errors={[]}
          onChange={() => {}}
          onBlur={onBlur}
        />
      )

      fireEvent.blur(screen.getByRole('textbox'))
      expect(onBlur).toHaveBeenCalled()
    })

    it('passes onBlur to email field', () => {
      const onBlur = vi.fn()
      render(
        <FieldRenderer
          config={emailConfig}
          path={[0, 'email']}
          value=""
          errors={[]}
          onChange={() => {}}
          onBlur={onBlur}
        />
      )

      fireEvent.blur(screen.getByRole('textbox'))
      expect(onBlur).toHaveBeenCalled()
    })
  })

  describe('null/undefined value handling', () => {
    it('handles null value for text field', () => {
      render(
        <FieldRenderer
          config={textConfig}
          path={[0, 'heading']}
          value={null}
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.getByRole('textbox')).toHaveValue('')
    })

    it('handles undefined value for text field', () => {
      render(
        <FieldRenderer
          config={textConfig}
          path={[0, 'heading']}
          value={undefined}
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.getByRole('textbox')).toHaveValue('')
    })
  })

  describe('eager vs lazy loading', () => {
    it('renders an eager field without any skeleton flash', () => {
      render(
        <FieldRenderer
          config={textConfig}
          path={[0, 'heading']}
          value="Hello"
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.getByRole('textbox')).toHaveValue('Hello')
      expect(screen.queryByTestId('field-skeleton')).not.toBeInTheDocument()
    })

    it('renders a lazy field correctly after Suspense resolution', async () => {
      render(
        <FieldRenderer
          config={iconConfig}
          path={[0, 'feature_icon']}
          value="star"
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(await screen.findByText('Feature Icon')).toBeInTheDocument()
      await waitFor(() => {
        expect(screen.getAllByTestId('icon-star').length).toBeGreaterThan(0)
      })
    })
  })

  describe('unknown field type', () => {
    it('renders the error message for an unrecognized field type', () => {
      render(
        <FieldRenderer
          config={{ handle: 'test', label: 'Test', type: 'nonexistent' } as unknown as SectionConfigField}
          path={[0, 'test']}
          value=""
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.getByText('Unknown field type: nonexistent')).toBeInTheDocument()
    })

    it('renders the unknown path for an extension type when nothing is registered', () => {
      render(
        <FieldRenderer
          config={{ handle: 'reference', label: 'Reference', type: 'probe-extension-field' } as unknown as SectionConfigField}
          path={[0, 'reference']}
          value={{ ref: 'abc' }}
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )

      expect(screen.getByText('Unknown field type: probe-extension-field')).toBeInTheDocument()
    })
  })

  describe('registered extension field types (registerFieldComponent)', () => {
    afterEach(() => {
      resetFieldComponentsForTests()
    })

    function ProbeField({ value }: { value: unknown }) {
      return <div data-testid="probe-field">{JSON.stringify(value)}</div>
    }

    function renderProbe(type: string, value: unknown) {
      return render(
        <FieldRenderer
          config={{ handle: 'probe', label: 'Probe', type } as unknown as SectionConfigField}
          path={[0, 'probe']}
          value={value}
          errors={[]}
          onChange={() => {}}
          onBlur={() => {}}
        />
      )
    }

    it('passes a compound registered field its value uncoerced', () => {
      registerFieldComponent('probe-compound', { component: ProbeField, compound: true })

      renderProbe('probe-compound', null)

      // The string path would coerce null to '' (renders `""`); compound keeps null.
      expect(screen.getByTestId('probe-field')).toHaveTextContent('null')
    })

    it('passes a non-compound registered field a string value', () => {
      registerFieldComponent('probe-text', { component: ProbeField })

      renderProbe('probe-text', undefined)

      expect(screen.getByTestId('probe-field')).toHaveTextContent('""')
    })

    it('renders a lazily loaded registered field after its chunk resolves', async () => {
      registerFieldComponent('probe-lazy', {
        load: () => Promise.resolve({ default: ProbeField }),
        compound: true,
      })

      renderProbe('probe-lazy', { a: 1 })

      expect(await screen.findByTestId('probe-field')).toHaveTextContent('{"a":1}')
    })

    it('replaces an earlier registration of the same type (last registration wins)', () => {
      function OtherField() {
        return <div data-testid="other-field" />
      }
      registerFieldComponent('probe-dup', { component: ProbeField, compound: true })
      registerFieldComponent('probe-dup', { component: OtherField, compound: true })

      renderProbe('probe-dup', {})

      expect(screen.getByTestId('other-field')).toBeInTheDocument()
      expect(screen.queryByTestId('probe-field')).not.toBeInTheDocument()
    })

    it('keeps a free field type ahead of a registration under the same type', () => {
      registerFieldComponent('text', { component: ProbeField })

      renderProbe('text', 'hello')

      expect(screen.queryByTestId('probe-field')).not.toBeInTheDocument()
      expect(screen.getByDisplayValue('hello')).toBeInTheDocument()
    })
  })
})

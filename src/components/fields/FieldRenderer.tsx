import { lazy, Suspense, type ComponentType, type LazyExoticComponent } from 'react'
import { FieldErrorBoundary } from './FieldErrorBoundary'
import { FieldSkeleton } from './FieldSkeleton'
import type { Path, Section, SectionConfigField, ValidationError } from '@/types/index'
import type { TextFieldProps, MultiValueFieldProps } from './types'
import { COMPOUND_OBJECT_TYPES, COMPOUND_ARRAY_TYPES, isMultiValueField } from '@/lib/sectionsDataLayer'
import { useFieldVisibility } from '@/hooks/useFieldVisibility'
import { fieldsStrings } from '@/strings/fields'
import { getRegisteredFieldComponent } from '@/editor/registries'
import { TextField } from './TextField'
import { EmailField } from './EmailField'
import { NumberField } from './NumberField'
import { PasswordField } from './PasswordField'
import { UrlField } from './UrlField'
import { TextareaField } from './TextareaField'
import { RangeField } from './RangeField'
import { SelectField } from './SelectField'
import { RadioField } from './RadioField'
import { ChildrenField } from './ChildrenField'
import { TabsField } from './TabsField'
import { CheckboxField } from './CheckboxField'
import { SwitchField } from './SwitchField'
import { ButtonGroupField } from './ButtonGroupField'
import { TimeField } from './TimeField'
import { HiddenField } from './HiddenField'
import { AutoUuidField } from './AutoUuidField'
import { SectionsField } from './SectionsField'
import { SectionPickerField } from './SectionPickerField'
import { MigrationPathField } from './MigrationPathField'

/**
 * Eagerly-loaded core fields — statically imported, included in the main bundle.
 *
 * Note: select, checkbox, and button-group are NOT in this registry because their
 * multi-value variants are dispatched before this map is consulted (see the
 * isMultiValueField branch in FieldRenderer). Single-mode select and button-group
 * are registered here so they receive a string value when not in multi mode.
 */
const EAGER_FIELD_COMPONENTS: Record<string, ComponentType<TextFieldProps>> = {
  text: TextField,
  email: EmailField,
  number: NumberField,
  password: PasswordField,
  url: UrlField,
  textarea: TextareaField,
  range: RangeField,
  select: SelectField,
  radio: RadioField,
  'button-group': ButtonGroupField,
  switch: SwitchField,
  time: TimeField,
  hidden: HiddenField,
  'auto-uuid': AutoUuidField,
  'migration-path': MigrationPathField,
}

/**
 * Lazily-loaded specialized fields — dynamically imported, split into separate chunks.
 * Each entry is guarded by a compile-time feature flag constant. When a flag is false,
 * Vite/Rollup tree-shakes the dead branch including the dynamic import() call,
 * so the chunk is never generated in the build output.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- heterogeneous registry: holds both TextFieldProps and CompoundFieldProps components
const LAZY_FIELD_COMPONENTS: Record<string, LazyExoticComponent<ComponentType<any>>> = {}

if (__FEATURE_FIELD_COLOR__) {
  LAZY_FIELD_COMPONENTS['color'] = lazy(() => import('./ColorField').then(m => ({ default: m.ColorField })))
}
if (__FEATURE_FIELD_CALENDAR__) {
  LAZY_FIELD_COMPONENTS['calendar'] = lazy(() => import('./CalendarField').then(m => ({ default: m.CalendarField })))
}
if (__FEATURE_FIELD_DATETIME__) {
  LAZY_FIELD_COMPONENTS['datetime'] = lazy(() => import('./DatetimeField').then(m => ({ default: m.DatetimeField })))
}
if (__FEATURE_FIELD_DATE_RANGE__) {
  LAZY_FIELD_COMPONENTS['date-range'] = lazy(() => import('./DateRangeField').then(m => ({ default: m.DateRangeField })))
}
if (__FEATURE_FIELD_ICON__) {
  LAZY_FIELD_COMPONENTS['icon'] = lazy(() => import('./IconField').then(m => ({ default: m.IconField })))
}
if (__FEATURE_FIELD_REPEATER__) {
  LAZY_FIELD_COMPONENTS['repeater'] = lazy(() => import('./RepeaterField').then(m => ({ default: m.RepeaterField })))
}
if (__FEATURE_FIELD_BLOCK_PADDING__) {
  LAZY_FIELD_COMPONENTS['block-padding'] = lazy(() => import('./BlockPaddingField').then(m => ({ default: m.BlockPaddingField })))
}
if (__FEATURE_FIELD_LINK__) {
  LAZY_FIELD_COMPONENTS['link'] = lazy(() => import('./LinkField').then(m => ({ default: m.LinkField })))
}
if (__FEATURE_FIELD_ADDRESS__) {
  LAZY_FIELD_COMPONENTS['address'] = lazy(() => import('./AddressField').then(m => ({ default: m.AddressField })))
}
if (__FEATURE_FIELD_MAP__) {
  LAZY_FIELD_COMPONENTS['map'] = lazy(() => import('./MapField').then(m => ({ default: m.MapField })))
}
if (__FEATURE_FIELD_LOCATION__) {
  LAZY_FIELD_COMPONENTS['location'] = lazy(() => import('./LocationField').then(m => ({ default: m.LocationField })))
}
if (__FEATURE_FIELD_IMAGE__) {
  LAZY_FIELD_COMPONENTS['image'] = lazy(() => import('./ImageField').then(m => ({ default: m.ImageField })))
}
if (__FEATURE_FIELD_FILE__) {
  LAZY_FIELD_COMPONENTS['file'] = lazy(() => import('./FileField').then(m => ({ default: m.FileField })))
}
if (__FEATURE_FIELD_GALLERY__) {
  LAZY_FIELD_COMPONENTS['gallery'] = lazy(() => import('./GalleryField').then(m => ({ default: m.GalleryField })))
}
if (__FEATURE_FIELD_POST_OBJECT__) {
  LAZY_FIELD_COMPONENTS['post-object'] = lazy(() => import('./PostObjectField').then(m => ({ default: m.PostObjectField })))
}
if (__FEATURE_FIELD_TAXONOMY__) {
  LAZY_FIELD_COMPONENTS['taxonomy'] = lazy(() => import('./TaxonomyField').then(m => ({ default: m.TaxonomyField })))
}
if (__FEATURE_FIELD_USER__) {
  LAZY_FIELD_COMPONENTS['user'] = lazy(() => import('./UserField').then(m => ({ default: m.UserField })))
}
if (__FEATURE_FIELD_MENU__) {
  LAZY_FIELD_COMPONENTS['menu'] = lazy(() => import('./MenuField').then(m => ({ default: m.MenuField })))
}
if (__FEATURE_FIELD_WYSIWYG__) {
  LAZY_FIELD_COMPONENTS['wysiwyg'] = lazy(() => import('./WysiwygField').then(m => ({ default: m.WysiwygField })))
}
if (__FEATURE_FIELD_OEMBED__) {
  LAZY_FIELD_COMPONENTS['oembed'] = lazy(() => import('./OEmbedField').then(m => ({ default: m.OEmbedField })))
}
if (__FEATURE_FIELD_SHORTCODE__) {
  LAZY_FIELD_COMPONENTS['shortcode'] = lazy(() =>
    import('./ShortcodeField').then((m) => ({ default: m.ShortcodeField }))
  )
}

// Compound fields store objects/arrays — value must not be coerced to string.
// An extension field registered with `compound: true` (src/editor/registries.ts)
// is treated the same way without being listed here.
const COMPOUND_FIELD_TYPES = new Set([
  ...COMPOUND_OBJECT_TYPES,
  ...COMPOUND_ARRAY_TYPES,
  'shortcode',      // Stores { tag, atts, content? } — wpi-6-6
])

// All free field types — used to distinguish unknown types from feature-flagged-out
// types. A registered extension field never reaches that branch (it renders).
const ALL_KNOWN_FIELD_TYPES = new Set([
  // eager core fields
  'text', 'email', 'number', 'password', 'url', 'textarea', 'range',
  'select', 'radio', 'checkbox', 'switch', 'button-group', 'time',
  'hidden', 'auto-uuid',
  // eager layout fields
  'children', 'tabs', 'tab', 'sections', 'section-picker',
  // lazy fields
  'color', 'calendar', 'datetime', 'date-range',
  'icon', 'repeater', 'block-padding', 'link', 'address', 'map',
  'location', 'image', 'file', 'gallery', 'post-object', 'taxonomy',
  'user', 'menu', 'wysiwyg', 'oembed', 'shortcode',
  // migrations editor
  'migration-path',
])

// Handles that appear in every standard field-type YAML and belong in the Options tab
// (cef-6-2 partitions the field editor into Content + Options using this list)
export const COMMON_OPTION_HANDLES = [
  'showWhenField',
  'showWhenValue',
  'validation',
  'adornment',
  'triggersPreviewRefresh',
] as const

export interface FieldRendererProps {
  /** Field configuration from section config */
  config: SectionConfigField

  /** Path to this field in the sections data structure */
  path: Path

  /** Current field value */
  value: unknown

  /** Validation errors for this field */
  errors: ValidationError[]

  /** Called when field value changes */
  onChange: (value: unknown) => void

  /** Called when field loses focus (triggers validation) */
  onBlur: () => void
}

/**
 * FieldRenderer dispatches to the appropriate field component based on config.type.
 *
 * Uses a component registry map for standard fields that share the TextFieldProps
 * interface. Special cases (like ChildrenField) that need different props are
 * handled explicitly before the registry lookup.
 *
 * To add a new free field type: import the component and add it to
 * EAGER_FIELD_COMPONENTS or LAZY_FIELD_COMPONENTS. An extension field type is
 * registered with registerFieldComponent() (src/editor/registries.ts) and is
 * looked up after the free maps, so a free type always wins over a registration.
 */
export function FieldRenderer({
  config,
  path,
  value,
  errors,
  onChange,
  onBlur,
}: FieldRendererProps) {
  // Hook must be called unconditionally (React rules of hooks)
  const isVisible = useFieldVisibility(config.showWhen, path.slice(0, -1))

  if (!isVisible) return null

  // Special case: tab types are consumed internally by TabsField, never rendered directly
  if (config.type === 'tab') {
    return null
  }

  // Special case: TabsField manages its own sub-field iteration
  if (config.type === 'tabs') {
    return (
      <FieldErrorBoundary fieldType={config.type} fieldLabel={config.label}>
        <TabsField
          config={config}
          path={path}
          value={value}
          errors={errors}
          onChange={onChange}
          onBlur={onBlur}
        />
      </FieldErrorBoundary>
    )
  }

  // Special case: ChildrenField has a different prop interface
  if (config.type === 'children') {
    return (
      <FieldErrorBoundary fieldType={config.type} fieldLabel={config.label}>
        <ChildrenField
          config={config}
          path={path}
          value={value}
          errors={errors}
          onChange={onChange}
          onBlur={onBlur}
          multiple={config.multiple ?? true}
        />
      </FieldErrorBoundary>
    )
  }

  // Special case: SectionsField has a different prop interface (Section[] value)
  if (config.type === 'sections') {
    return (
      <FieldErrorBoundary fieldType={config.type} fieldLabel={config.label}>
        <SectionsField
          config={config}
          path={path}
          value={value as Section[]}
          errors={errors}
          onChange={onChange as (value: Section[]) => void}
          onBlur={onBlur}
        />
      </FieldErrorBoundary>
    )
  }

  // Special case: SectionPickerField stores string[] of section handles
  if (config.type === 'section-picker') {
    return (
      <FieldErrorBoundary fieldType={config.type} fieldLabel={config.label}>
        <SectionPickerField
          config={config}
          path={path}
          value={(value as string[]) ?? []}
          errors={errors}
          onChange={onChange as (value: string[]) => void}
          onBlur={onBlur}
        />
      </FieldErrorBoundary>
    )
  }

  // Multi-value fields: checkbox is always multi-value; select and button-group are
  // multi-value only when options.multiple === true. Pass value as string[] and
  // onChange as (string[]) => void so stored arrays reach the component directly.
  if (isMultiValueField(config)) {
    // Normalise legacy comma-string values to arrays at the render boundary.
    // reconcileValues performs this same migration on load, but we guard here
    // too in case a value bypasses reconciliation (e.g. optimistic state updates).
    let multiValue: string[]
    if (Array.isArray(value)) {
      multiValue = value as string[]
    } else if (typeof value === 'string' && value !== '') {
      multiValue = value.split(',')
    } else {
      multiValue = []
    }

    const MultiComponent = (config.type === 'select'
      ? SelectField
      : config.type === 'checkbox'
        ? CheckboxField
        : ButtonGroupField) as unknown as ComponentType<MultiValueFieldProps>

    return (
      <FieldErrorBoundary fieldType={config.type} fieldLabel={config.label}>
        <MultiComponent
          config={config}
          path={path}
          value={multiValue}
          errors={errors}
          onChange={onChange as (value: string[]) => void}
          onBlur={onBlur}
        />
      </FieldErrorBoundary>
    )
  }

  // Single-value select and button-group (non-multiple mode) — fall through to
  // the string dispatch path below. They are registered in EAGER_FIELD_COMPONENTS
  // via the explicit entries added after the multi-value branch.

  const registered = getRegisteredFieldComponent(config.type)

  // Compound fields: pass value as-is (object/array/null), no string coercion
  if (COMPOUND_FIELD_TYPES.has(config.type) || registered?.compound) {
    const LazyComponent = LAZY_FIELD_COMPONENTS[config.type] ?? registered?.Component
    if (LazyComponent) {
      const skeletonVariant = 'single-line' as const
      return (
        <FieldErrorBoundary fieldType={config.type} fieldLabel={config.label}>
          <Suspense fallback={<FieldSkeleton variant={skeletonVariant} />}>
            <LazyComponent
              config={config}
              path={path}
              value={value}
              errors={errors}
              onChange={onChange}
              onBlur={onBlur}
            />
          </Suspense>
        </FieldErrorBoundary>
      )
    }
  }

  const fieldProps = {
    config,
    path,
    value: (value as string) ?? '',
    errors,
    onChange: onChange as (value: string) => void,
    onBlur,
  }

  const EagerComponent = EAGER_FIELD_COMPONENTS[config.type]
  if (EagerComponent) {
    return (
      <FieldErrorBoundary fieldType={config.type} fieldLabel={config.label}>
        <EagerComponent {...fieldProps} />
      </FieldErrorBoundary>
    )
  }

  const LazyComponent = LAZY_FIELD_COMPONENTS[config.type] ?? registered?.Component
  if (LazyComponent) {
    // wysiwyg renders a tall editor area; all other lazy fields are single-line inputs
    const skeletonVariant = config.type === 'wysiwyg' ? 'multi-line' : 'single-line'
    return (
      <FieldErrorBoundary fieldType={config.type} fieldLabel={config.label}>
        <Suspense fallback={<FieldSkeleton variant={skeletonVariant} />}>
          <LazyComponent {...fieldProps} />
        </Suspense>
      </FieldErrorBoundary>
    )
  }

  if (ALL_KNOWN_FIELD_TYPES.has(config.type)) {
    return (
      <div className="rounded-md border bg-muted/50 p-3 text-sm text-muted-foreground">
        {fieldsStrings.fieldTypeNotAvailable(config.type)}
      </div>
    )
  }

  return (
    <div className="rounded-md border border-destructive bg-destructive/10 p-3 text-sm text-destructive">
      {fieldsStrings.unknownFieldType(String(config.type))}
    </div>
  )
}

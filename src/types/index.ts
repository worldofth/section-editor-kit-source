/**
 * Type definitions for WordPress Component Editor
 *
 * This module defines two parallel type hierarchies:
 *
 * **Config types** (`SectionConfig`, `SectionConfigField`, `PageTypeConfig`) describe
 * the structure loaded from YAML at initialization. They are read-only after the
 * editor mounts and define what section types exist, what fields each section
 * contains, which validation rules apply, and which nested section types are
 * available inside children fields.
 *
 * **Runtime types** (`Section`, `Field`) describe the mutable data stored as JSON
 * in the hidden input. A `Section` is a concrete instance of a `SectionConfig`,
 * identified by a shared `handle` string. The config says "a hero section has a
 * heading field"; the runtime section holds the actual heading value the user typed.
 *
 * The two hierarchies mirror each other structurally: `SectionConfig.fields` maps
 * to `Section.values`, and a children field's `SectionConfig[]` maps to the
 * `Section[]` stored in that field's runtime value. Reconciliation
 * (`sectionsDataLayer.reconcileSections`) aligns runtime data with config changes
 * on every load, preserving user data and tracking orphaned values in `lostValues`.
 *
 * All state operations, validation, and config lookups use the same `Path` type
 * to address locations within the nested tree, ensuring a single consistent
 * addressing scheme across the entire editor.
 */

// ============================================================================
// Field Types
// ============================================================================

/**
 * Field types built into the editor.
 *
 * Each type maps to a component rendered by `FieldRenderer`, either from its
 * own static maps or from a component registered with `registerFieldComponent`
 * (src/editor/registries.ts).
 */
type CoreFieldType =
  | 'text' | 'email' | 'children'
  | 'number' | 'password' | 'url' | 'textarea' | 'range'
  | 'select' | 'radio' | 'checkbox' | 'switch' | 'button-group'
  | 'color' | 'calendar' | 'time' | 'datetime' | 'date-range' | 'icon'
  | 'tabs' | 'tab' | 'repeater'
  | 'block-padding'
  | 'link'
  | 'address'
  | 'map'
  | 'location'
  | 'image'
  | 'file'
  | 'gallery'
  | 'post-object'
  | 'taxonomy'
  | 'user'
  | 'menu'
  | 'wysiwyg'
  | 'oembed'
  | 'hidden'
  | 'auto-uuid'
  | 'sections'
  | 'section-picker'
  | 'migration-path'
  | 'shortcode'

/**
 * Field types an extension adds, by declaration merging:
 *
 * ```ts
 * declare module '@/types/index' {
 *   interface FieldTypeExtensions {
 *     'my-field': { someOption?: string }
 *   }
 * }
 * ```
 *
 * Each key is a field type; its value is the config properties the type adds
 * to `BaseFieldConfig` (`Record<never, never>` for none). The key joins
 * `FieldType`, and `BaseFieldConfig & { type: key } & value` joins the
 * `SectionConfigField` union. Free declares no members.
 */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type -- filled by declaration merging
export interface FieldTypeExtensions {}

/** Available field types in the editor: the built-in types plus every extension type. */
export type FieldType = CoreFieldType | keyof FieldTypeExtensions

/**
 * One `SectionConfigField` member per extension field type (none in free).
 * `@hidden` keeps it out of the generated JSON schemas, which describe the
 * built-in field types (ts-json-schema-generator reads a hidden type as never).
 *
 * @hidden
 */
type ExtensionFieldConfig = {
  [K in keyof FieldTypeExtensions]: BaseFieldConfig & { type: K } & FieldTypeExtensions[K]
}[keyof FieldTypeExtensions]

/**
 * Validation rule types supported by the validation engine.
 *
 * - `required`: value must not be `undefined`, `null`, or empty string
 * - `email`: value must match `/^[^\s@]+@[^\s@]+\.[^\s@]+$/` (only checked
 *   when value is non-empty, so an optional email field should omit `required`)
 *
 * Rules are evaluated in order. Multiple rules on the same field can each
 * produce an independent `ValidationError`.
 */
export type ValidationRuleType = 'required' | 'email' | 'minLength' | 'maxLength'

/**
 * A single validation rule attached to a field in the config.
 *
 * @example
 * // Required field with custom message
 * { type: 'required', message: 'Heading cannot be blank' }
 *
 * @example
 * // Email validation using the default error message
 * { type: 'email' }
 */
export interface ValidationRule {
  /** Which validation check to perform. */
  type: ValidationRuleType
  /** Custom error message displayed when the rule fails. When omitted,
   *  the validator supplies a sensible default per rule type. */
  message?: string
  /** Threshold value for minLength/maxLength rules. */
  value?: number
}

// ============================================================================
// Field Option and Per-Type Option Interfaces
// ============================================================================

/**
 * A single option entry used by options-based fields (select, radio, checkbox, button group, etc.).
 *
 * @example
 * ```yaml
 * options:
 *   - label: Left
 *     value: left
 *   - label: Center
 *     value: center
 *     icon: align-center
 *   - label: Right
 *     value: right
 * ```
 */
export interface FieldOption {
  /** Human-readable text displayed for this option in the UI. */
  label: string
  /** Machine-readable identifier stored as the field's value when this option is selected. */
  value: string
  /** SVG sprite symbol ID, used by button-group icon/icon-text display modes,
   *  color swatch icons, and icon field options. */
  icon?: string
}

/**
 * Options for number fields. Controls the allowed numeric range and increment.
 *
 * @example
 * ```yaml
 * - label: Display Order
 *   handle: displayOrder
 *   type: number
 *   description: Numeric position for sorting this section
 *   options:
 *     min: 1
 *     max: 100
 *     step: 1
 * ```
 */
export interface NumberFieldOptions {
  /** Minimum allowed value. The input rejects values below this. */
  min?: number
  /** Maximum allowed value. The input rejects values above this. */
  max?: number
  /** Increment step for the stepper arrows and keyboard nudge. */
  step?: number
}

/**
 * Options for textarea fields. Controls character length constraints and
 * enables the character-count indicator when limits are set.
 *
 * @example
 * ```yaml
 * - label: Description
 *   handle: description
 *   type: textarea
 *   description: Detailed description (50-500 characters)
 *   options:
 *     minLength: 50
 *     maxLength: 500
 * ```
 */
export interface TextareaFieldOptions {
  /** Minimum number of characters. Shown in the character-count indicator. */
  minLength?: number
  /** Maximum number of characters. Input is soft-capped at this length. */
  maxLength?: number
}

/**
 * Options for range (slider) fields. Supports both single-handle and
 * dual-handle modes. In dual mode the field stores a comma-separated
 * pair of values representing the lower and upper bounds.
 *
 * @example
 * ```yaml
 * # Single-handle slider
 * - label: Content Width
 *   handle: contentWidth
 *   type: range
 *   description: Single-handle - percentage of viewport width
 *   options:
 *     min: 40
 *     max: 100
 *     step: 5
 *
 * # Dual-handle slider
 * - label: Price Range
 *   handle: priceRange
 *   type: range
 *   description: Dual-handle - min/max price filter
 *   options:
 *     min: 0
 *     max: 1000
 *     step: 10
 *     dual: true
 *     defaultMin: 100
 *     defaultMax: 500
 * ```
 */
export interface RangeFieldOptions {
  /** Lower bound of the slider track. */
  min?: number
  /** Upper bound of the slider track. */
  max?: number
  /** Snap increment for the handle(s). */
  step?: number
  /** When `true`, renders two handles for selecting a range. */
  dual?: boolean
  /** Default value for single mode. */
  defaultValue?: number
  /** Default lower bound for dual mode. Only meaningful when `dual` is `true`. */
  defaultMin?: number
  /** Default upper bound for dual mode. Only meaningful when `dual` is `true`. */
  defaultMax?: number
}

/**
 * Options for select fields. Supports single-select dropdown, multi-select
 * with chips, transfer-list, and combobox display variants.
 *
 * @example
 * ```yaml
 * # Single-select dropdown
 * - label: Layout Style
 *   handle: layoutStyle
 *   type: select
 *   options:
 *     options:
 *       - label: Single Column
 *         value: single
 *       - label: Two Columns
 *         value: two-col
 *
 * # Multi-select transfer list
 * - label: Featured Items
 *   handle: featuredItems
 *   type: select
 *   options:
 *     multiple: true
 *     display: transfer
 *     searchable: true
 *     options:
 *       - label: Hero Banner
 *         value: hero-banner
 *       - label: Testimonials
 *         value: testimonials
 * ```
 */
export interface SelectFieldOptions {
  /** The list of selectable options. */
  options: FieldOption[]
  /** When `true`, allows selecting more than one option. */
  multiple?: boolean
  /** Visual variant for the select control. Defaults to `'dropdown'`. */
  display?: 'dropdown' | 'transfer' | 'combobox'
  /** Enables a search/filter input within the options list. */
  searchable?: boolean
}

/**
 * Options for radio fields. Renders a group of mutually exclusive
 * radio buttons, one per option.
 *
 * @example
 * ```yaml
 * - label: Content Alignment
 *   handle: contentAlignment
 *   type: radio
 *   description: Horizontal alignment of the section content
 *   options:
 *     options:
 *       - label: Left
 *         value: left
 *       - label: Center
 *         value: center
 *       - label: Right
 *         value: right
 * ```
 */
export interface RadioFieldOptions {
  /** The list of mutually exclusive options. */
  options: FieldOption[]
}

/**
 * Options for checkbox fields. Renders a group of independently
 * toggleable checkboxes. The stored value is an array of selected
 * option values (e.g. `["animations", "dark-mode"]`).
 *
 * @example
 * ```yaml
 * - label: Features Enabled
 *   handle: featuresEnabled
 *   type: checkbox
 *   description: Select which features are active for this section
 *   options:
 *     options:
 *       - label: Animations
 *         value: animations
 *       - label: Lazy Loading
 *         value: lazy-load
 *       - label: Dark Mode
 *         value: dark-mode
 * ```
 */
export interface CheckboxFieldOptions {
  /** The list of toggleable options. */
  options: FieldOption[]
}

/**
 * Options for button-group fields. Renders a row of toggle buttons that
 * can display text labels, icons from an SVG sprite, or both.
 *
 * @example
 * ```yaml
 * # Icon-only button group
 * - label: Content Position
 *   handle: contentPosition
 *   type: button-group
 *   options:
 *     display: icon
 *     svgPath: public/icons/sprite.svg
 *     options:
 *       - label: Align Left
 *         value: left
 *         icon: arrow-left
 *       - label: Align Center
 *         value: center
 *         icon: settings
 *       - label: Align Right
 *         value: right
 *         icon: arrow-right
 *
 * # Icon+text multi-select
 * - label: Social Platforms
 *   handle: socialPlatforms
 *   type: button-group
 *   options:
 *     display: icon-text
 *     multiple: true
 *     svgPath: public/icons/sprite.svg
 *     options:
 *       - label: Email
 *         value: email
 *         icon: mail
 *       - label: Search
 *         value: search
 *         icon: search
 * ```
 */
export interface ButtonGroupFieldOptions {
  /** The list of toggle-button options. */
  options: FieldOption[]
  /** When `true`, allows selecting more than one button. */
  multiple?: boolean
  /** Visual mode for the buttons. Defaults to `'text'`. */
  display?: 'icon' | 'text' | 'icon-text'
  /** Path to SVG sprite file. Required when `display` is `'icon'` or
   *  `'icon-text'`; each option's `icon` property references a symbol ID
   *  within this sprite. Relative paths (no URL scheme, not starting with `/`) resolve against the active theme's URL, the directory that holds `.sek.yml`, and a single leading `./` is dropped; absolute URLs and root-relative paths (`/...`) are used as given. The plugin resolves the path before the editor loads it; the YAML keeps the value as written. */
  svgPath?: string
}

/**
 * Options for color fields. Supports freeform hex color input, a
 * predefined swatch palette, or both. When no options are provided
 * the field renders as a freeform color picker.
 *
 * @example
 * ```yaml
 * # Swatch-only palette
 * - label: Background Color
 *   handle: backgroundColor
 *   type: color
 *   options:
 *     swatchesOnly: true
 *     swatches:
 *       - label: White
 *         value: "#ffffff"
 *       - label: Light Gray
 *         value: "#f3f4f6"
 *       - label: Warm Beige
 *         value: "#fef3c7"
 *
 * # Swatches + freeform
 * - label: Accent Color
 *   handle: accentColor
 *   type: color
 *   options:
 *     swatches:
 *       - label: Red
 *         value: "#ef4444"
 *       - label: Blue
 *         value: "#3b82f6"
 * ```
 */
export interface ColorFieldOptions {
  /** Predefined color swatches. Each swatch's `value` is a hex color string.
   *  When swatches use the `icon` property, `svgPath` must also be provided. */
  swatches?: FieldOption[]
  /** When `true`, hides the freeform input and only allows swatch selection. */
  swatchesOnly?: boolean
  /** When `true`, enables the freeform hex color input alongside swatches. */
  freeform?: boolean
  /** Path to SVG sprite file. Required when swatches use the `icon` property
   *  to display icons within swatch buttons. Relative paths (no URL scheme, not starting with `/`) resolve against the active theme's URL, the directory that holds `.sek.yml`, and a single leading `./` is dropped; absolute URLs and root-relative paths (`/...`) are used as given. The plugin resolves the path before the editor loads it; the YAML keeps the value as written. */
  svgPath?: string
}

/**
 * Options for calendar (date picker) fields. Renders a calendar popover
 * for selecting a single date.
 *
 * @example
 * ```yaml
 * - label: Publish Date
 *   handle: publishDate
 *   type: calendar
 *   description: Date this section goes live on the site
 * ```
 */
export interface CalendarFieldOptions {
  /** Date display format string (e.g. `'yyyy-MM-dd'`). */
  format?: string
}

/**
 * Options for time picker fields. Renders hour/minute selectors
 * for choosing a time of day.
 *
 * @example
 * ```yaml
 * - label: Daily Reminder
 *   handle: dailyReminder
 *   type: time
 *   description: Time of day for the automated reminder
 * ```
 */
export interface TimeFieldOptions {
  /** Time display format string (e.g. `'HH:mm'`). */
  format?: string
}

/**
 * Options for datetime fields. Combines a calendar date picker with
 * a time selector for choosing a specific moment.
 *
 * @example
 * ```yaml
 * - label: Event Start
 *   handle: eventStart
 *   type: datetime
 *   description: Combined date and time when the event begins
 * ```
 */
export interface DatetimeFieldOptions {
  /** Datetime display format string (e.g. `'yyyy-MM-dd HH:mm'`). */
  format?: string
}

/**
 * Options for date-range fields. Renders a calendar popover that
 * allows selecting a start and end date as a contiguous range.
 *
 * @example
 * ```yaml
 * - label: Promotion Period
 *   handle: promotionPeriod
 *   type: date-range
 *   description: Start and end dates for the promotional campaign
 * ```
 */
export interface DateRangeFieldOptions {
  /** Date display format string applied to both start and end dates. */
  format?: string
}

/**
 * Options for icon picker fields. Displays a grid of icons from an SVG
 * sprite file with optional search filtering.
 *
 * @example
 * ```yaml
 * - label: Section Icon
 *   handle: sectionIcon
 *   type: icon
 *   description: Icon picker with search enabled
 *   options:
 *     svgPath: public/icons/sprite.svg
 *     icons:
 *       - label: Home
 *         value: home
 *       - label: Search
 *         value: search
 *       - label: Settings
 *         value: settings
 *       - label: User
 *         value: user
 * ```
 */
export interface IconFieldOptions {
  /** Path to the SVG sprite file containing icon symbols. Relative paths (no URL scheme, not starting with `/`) resolve against the active theme's URL, the directory that holds `.sek.yml`, and a single leading `./` is dropped; absolute URLs and root-relative paths (`/...`) are used as given. The plugin resolves the path before the editor loads it; the YAML keeps the value as written. */
  svgPath: string
  /** The available icons. Each entry's `value` is a symbol ID within the sprite. */
  icons: FieldOption[]
  /** When `true` (the default), shows a search input to filter icons by label.
   *  Set to `false` to hide the search input. */
  searchable?: boolean
}

/**
 * Options for tabs layout fields. Controls display behavior of the
 * tabs container that groups child tab fields.
 *
 * @example
 * ```yaml
 * - label: Tabs
 *   handle: tabs
 *   type: tabs
 *   options:
 *     showTitle: false
 *   fields:
 *     - label: Content
 *       handle: content
 *       type: tab
 *       fields:
 *         - label: Heading
 *           handle: heading
 *           type: text
 *     - label: Settings
 *       handle: settings
 *       type: tab
 *       fields:
 *         - label: Background Color
 *           handle: bgColor
 *           type: color
 * ```
 */
export interface TabsFieldOptions {
  /** When `true`, displays the tabs field label above the tab bar.
   *  Defaults to `true`. Set to `false` to hide the label. */
  showTitle?: boolean
}

/**
 * Options for repeater fields. Controls entry limits and collapsibility
 * for a repeater that stores an array of structured entry objects.
 *
 * @example
 * ```yaml
 * - label: Social Links
 *   handle: socialLinks
 *   type: repeater
 *   options:
 *     maxEntries: 5
 *   fields:
 *     - label: Platform
 *       handle: platform
 *       type: select
 *       options:
 *         options:
 *           - label: Twitter
 *             value: twitter
 *           - label: GitHub
 *             value: github
 *     - label: URL
 *       handle: url
 *       type: url
 * ```
 */
export interface RepeaterFieldOptions {
  /** Maximum number of entries the user can add. The "Add" button is
   *  disabled once this limit is reached. When omitted, no upper limit
   *  is enforced. */
  maxEntries?: number
  /** Minimum number of entries required. When omitted, defaults to `0`
   *  (no entries required). */
  minEntries?: number
  /** When `true`, each repeater entry can be collapsed to save vertical
   *  space. Defaults to `false`. */
  collapsible?: boolean
}

/**
 * A single breakpoint's padding values within a block-padding field's
 * `defaults` array. Each entry maps a named breakpoint to its start
 * (top) and end (bottom) padding values.
 *
 * @example
 * ```yaml
 * defaults:
 *   - breakpoint: mobile
 *     start: 16px
 *     end: 16px
 *   - breakpoint: desktop
 *     start: 32px
 *     end: 32px
 * ```
 */
export interface BlockPaddingEntry {
  /** Breakpoint name matching a `value` in `BlockPaddingFieldOptions.breakpoints`. */
  breakpoint: string
  /** Top (block-start) padding value, typically a CSS length (e.g. `'16px'`). */
  start: string
  /** Bottom (block-end) padding value, typically a CSS length (e.g. `'16px'`). */
  end: string
}

/**
 * Options for block-padding fields. Configures responsive padding with
 * named breakpoints, preset size values, and optional default padding
 * per breakpoint. The field renders a tab per breakpoint with start/end
 * preset selectors.
 *
 * @example
 * ```yaml
 * - label: Block Padding
 *   handle: blockPadding
 *   type: block-padding
 *   options:
 *     breakpoints:
 *       - label: Mobile
 *         value: mobile
 *       - label: Tablet
 *         value: tablet
 *       - label: Desktop
 *         value: desktop
 *     presets:
 *       - label: None
 *         value: "0"
 *       - label: SM
 *         value: 16px
 *       - label: MD
 *         value: 24px
 *       - label: LG
 *         value: 32px
 *       - label: XL
 *         value: 48px
 *     defaults:
 *       - breakpoint: mobile
 *         start: 16px
 *         end: 16px
 *       - breakpoint: desktop
 *         start: 32px
 *         end: 32px
 * ```
 */
export interface BlockPaddingFieldOptions {
  /** Named breakpoints rendered as tabs. Each entry's `label` is
   *  displayed in the tab bar and `value` is the breakpoint identifier
   *  used in the stored JSON and in `defaults` entries. */
  breakpoints: FieldOption[]
  /** Preset padding sizes shown as selectable options for start and end
   *  values. Each entry's `label` is the display name (e.g. "SM") and
   *  `value` is the CSS length stored in the field data (e.g. `'16px'`). */
  presets: FieldOption[]
  /** Initial padding values per breakpoint. When omitted, all
   *  breakpoints start with empty start/end values. Only breakpoints
   *  listed here receive defaults; unlisted breakpoints remain empty. */
  defaults?: BlockPaddingEntry[]
}

/**
 * Options for link fields. Configures which link types are available
 * (URL, page, anchor) and provides a list of named anchors for the
 * anchor picker. The field stores an object with `type`, `url`,
 * `label`, and `target` properties.
 *
 * @example
 * ```yaml
 * - label: Call to Action
 *   handle: callToAction
 *   type: link
 *   options:
 *     types:
 *       - url
 *       - page
 *       - anchor
 *     anchors:
 *       - label: Header
 *         value: "#header"
 *       - label: Footer
 *         value: "#footer"
 *       - label: Section 1
 *         value: "#section-1"
 * ```
 */
export interface LinkFieldOptions {
  /** Allowed link type modes. Each string corresponds to a tab in the
   *  link type switcher. Common values are `'url'`, `'page'`, and
   *  `'anchor'`. When omitted, all types are available. */
  types?: string[]
  /** Named anchors available in the anchor picker dropdown. Each
   *  entry's `label` is the display name and `value` is the anchor
   *  href (e.g. `'#header'`). Only relevant when `'anchor'` is
   *  included in `types`. */
  anchors?: FieldOption[]
}

/**
 * Options for address fields. Renders a Google Maps Places autocomplete
 * input that resolves typed text into a structured address. Requires a
 * Google Maps API key with the Places library enabled.
 *
 * @example
 * ```yaml
 * - label: Office Address
 *   handle: officeAddress
 *   type: address
 *   description: Google Maps powered address lookup with autocomplete
 *   options:
 *     placeholder: Search for an address...
 *     countries:
 *       - gb
 *       - us
 * ```
 */
export interface AddressFieldOptions {
  /** Placeholder text shown in the autocomplete input before the user types. */
  placeholder?: string
  /** ISO 3166-1 alpha-2 country codes to restrict autocomplete results.
   *  When omitted, results are not filtered by country. */
  countries?: string[]
}

/**
 * Options for map fields. Renders an interactive Google Map where the user
 * can click to place a pin. Optionally reverse-geocodes the pin position
 * into a human-readable address. Requires a Google Maps API key.
 *
 * @example
 * ```yaml
 * - label: Pin Location
 *   handle: pinLocation
 *   type: map
 *   description: Interactive map with click-to-place pin
 *   options:
 *     defaultCenter:
 *       lat: 51.5074
 *       lng: -0.1278
 *     defaultZoom: 12
 *     reverseGeocode: true
 *     height: 350
 * ```
 */
export interface MapFieldOptions {
  /** Initial center coordinates when no pin has been placed yet. */
  defaultCenter?: { lat: number; lng: number }
  /** Initial zoom level for the map. Higher values zoom in closer. */
  defaultZoom?: number
  /** When `true`, reverse-geocodes the pin coordinates into a formatted
   *  address string stored alongside the lat/lng. */
  reverseGeocode?: boolean
  /** Height of the map container in pixels. */
  height?: number
}

/**
 * Options for location fields. Combines an address autocomplete input
 * with an interactive map, keeping both in sync: selecting an address
 * moves the map pin, and clicking the map updates the address. Requires
 * a Google Maps API key with the Places library enabled.
 *
 * @example
 * ```yaml
 * - label: Store Location
 *   handle: storeLocation
 *   type: location
 *   description: Combined address search and map
 *   options:
 *     placeholder: Search for a location...
 *     defaultCenter:
 *       lat: 51.5074
 *       lng: -0.1278
 *     defaultZoom: 12
 *     height: 350
 * ```
 */
export interface LocationFieldOptions {
  /** Placeholder text shown in the autocomplete input before the user types. */
  placeholder?: string
  /** ISO 3166-1 alpha-2 country codes to restrict autocomplete results.
   *  When omitted, results are not filtered by country. */
  countries?: string[]
  /** Initial center coordinates when no location has been selected yet. */
  defaultCenter?: { lat: number; lng: number }
  /** Initial zoom level for the map. Higher values zoom in closer. */
  defaultZoom?: number
  /** Height of the map container in pixels. */
  height?: number
}

/**
 * Options for gallery fields. Renders a WordPress media gallery picker
 * that allows selecting and reordering multiple images. Opens the
 * `wp.media` modal for image selection.
 *
 * @example
 * ```yaml
 * - label: Photo Gallery
 *   handle: photoGallery
 *   type: gallery
 *   description: Multi-image gallery with drag-to-reorder
 *   options:
 *     max: 6
 * ```
 */
export interface GalleryFieldOptions {
  /** Maximum number of images allowed in the gallery. The "Add" button
   *  is disabled once this limit is reached. When omitted, no upper
   *  limit is enforced. */
  max?: number
}

/**
 * Options for post-object fields. Renders a search input that queries
 * the WordPress REST API for posts and pages, allowing the user to
 * select a related post.
 *
 * @example
 * ```yaml
 * - label: Related Post
 *   handle: relatedPost
 *   type: post-object
 *   description: Post/page search via REST API
 *   options:
 *     post_type:
 *       - posts
 *       - pages
 * ```
 */
export interface PostObjectFieldOptions {
  /** WordPress post type(s) to search. Accepts a single string
   *  (e.g. `"posts"`) or an array of strings (e.g. `["posts", "pages"]`)
   *  to allow searching across multiple post types. When omitted,
   *  defaults to `"posts"`. */
  post_type?: string | string[]
  /** Placeholder text shown in the search input. */
  placeholder?: string
}

/**
 * Options for taxonomy fields. Renders a search input that queries the
 * WordPress REST API for taxonomy terms (categories, tags, or custom
 * taxonomies), with optional multi-select.
 *
 * @example
 * ```yaml
 * # Single category selection
 * - label: Primary Category
 *   handle: primaryCategory
 *   type: taxonomy
 *   options:
 *     taxonomy: category
 *
 * # Multi-tag selection
 * - label: Tags
 *   handle: tags
 *   type: taxonomy
 *   options:
 *     taxonomy: post_tag
 *     multiple: true
 * ```
 */
export interface TaxonomyFieldOptions {
  /** WordPress taxonomy slug to query (e.g. `"category"`, `"post_tag"`,
   *  or a custom taxonomy slug). */
  taxonomy?: string
  /** When `true`, allows selecting more than one term. */
  multiple?: boolean
  /** Placeholder text shown in the search input. */
  placeholder?: string
}

/**
 * Options for user fields. Renders a search input that queries the
 * WordPress REST API for users by name or email.
 *
 * @example
 * ```yaml
 * - label: Author
 *   handle: author
 *   type: user
 *   description: User search by name or email
 * ```
 */
export interface UserFieldOptions {
  /** Placeholder text shown in the search input. */
  placeholder?: string
}

/**
 * Options for menu fields. Renders a dropdown that lists registered
 * WordPress navigation menus, allowing the user to select one.
 *
 * @example
 * ```yaml
 * - label: Navigation Menu
 *   handle: navigationMenu
 *   type: menu
 *   description: Navigation menu selector
 * ```
 */
export interface MenuFieldOptions {
  /** Placeholder text shown in the menu selector. */
  placeholder?: string
}

/**
 * Options for wysiwyg fields. Renders a TinyMCE rich text editor
 * instance with configurable toolbar presets.
 *
 * @example
 * ```yaml
 * - label: Rich Text Editor
 *   handle: richTextEditor
 *   type: wysiwyg
 *   description: Rich text editor with TinyMCE integration
 *   options:
 *     toolbar: full
 * ```
 */
export interface WysiwygFieldOptions {
  /** TinyMCE toolbar preset name. Controls which formatting buttons
   *  are available in the editor toolbar. */
  toolbar?: string
}

/**
 * Options for oembed fields. Renders a URL input with a live oEmbed
 * preview that fetches and displays embedded content (videos, tweets,
 * etc.) from the entered URL via the WordPress oEmbed proxy endpoint.
 *
 * @example
 * ```yaml
 * - label: Embed Preview
 *   handle: embedPreview
 *   type: oembed
 *   description: URL with live oEmbed preview
 * ```
 */
export interface OEmbedFieldOptions {
  /** Placeholder text shown in the URL input. */
  placeholder?: string
}

// ============================================================================
// Section Configuration (from YAML)
// ============================================================================

/**
 * Base properties shared by all field config types.
 *
 * Extracted from the former flat `SectionConfigField` interface to support
 * the discriminated union pattern. Every field type variant extends this base.
 *
 * @example
 * ```yaml
 * - label: Heading
 *   handle: heading
 *   type: text
 *   description: Main heading displayed at the top of the section
 *   validation:
 *     - type: required
 *       message: Heading is required
 *   showWhen:
 *     field: layout
 *     value: hero
 * ```
 */
export interface BaseFieldConfig {
  /** Display name shown above the field input. */
  label: string
  /** Unique identifier within this section, used as the key in
   *  `Section.values` at runtime. */
  handle: string
  /** Optional help text displayed below the field input. */
  description?: string
  /** Validation rules evaluated by `ValidationProvider`. When omitted or
   *  empty, the field has no validation constraints. */
  validation?: ValidationRule[]
  /** Optional prefix/suffix adornments rendered inside the input container.
   *  Each position supports an icon (lucide name) and/or text label. */
  adornment?: {
    pre?: { icon?: string; text?: string }
    post?: { icon?: string; text?: string }
  }
  /** Conditional visibility rule. When present, this field is only visible
   *  when the sibling field identified by `field` has a value equal to `value`.
   *  Hidden fields are not rendered and skip validation. */
  showWhen?: { field: string; value: string | boolean }
  /** When `true`, changes to this field trigger a preview refresh.
   *  Defaults to `false`. */
  triggersPreviewRefresh?: boolean
}

/** A tab field config entry, used exclusively inside a tabs field's `fields` array. */
export type TabFieldConfig = BaseFieldConfig & { type: 'tab'; fields: SectionConfigField[] }

/**
 * Discriminated union of all field config types.
 *
 * The `type` property acts as a discriminator. TypeScript narrows the available
 * properties based on which `type` variant is active. For example, `options.min`
 * is only accessible when the type is narrowed to `'number'` or `'range'`.
 *
 * For `children` fields, `sections` lists the `SectionConfig` types the user
 * can add, and `multiple` controls whether the UI allows zero-or-one items
 * (single mode) or unlimited items (multiple mode).
 *
 * @discriminator type
 * @example
 * ```yaml
 * # A simple text field
 * - label: Title
 *   handle: title
 *   type: text
 *
 * # A select field with options
 * - label: Layout
 *   handle: layout
 *   type: select
 *   options:
 *     options:
 *       - label: Full Width
 *         value: full
 *       - label: Boxed
 *         value: boxed
 * ```
 */
export type SectionConfigField =
  | BaseFieldConfig & { type: 'text' }
  | BaseFieldConfig & { type: 'email' }
  | BaseFieldConfig & { type: 'children'; sections?: SectionConfig[] | string; multiple?: boolean }
  | BaseFieldConfig & { type: 'number'; options?: NumberFieldOptions }
  | BaseFieldConfig & { type: 'password' }
  | BaseFieldConfig & { type: 'url' }
  | BaseFieldConfig & { type: 'textarea'; options?: TextareaFieldOptions }
  | BaseFieldConfig & { type: 'range'; options?: RangeFieldOptions }
  | BaseFieldConfig & { type: 'select'; options: SelectFieldOptions }
  | BaseFieldConfig & { type: 'radio'; options: RadioFieldOptions }
  | BaseFieldConfig & { type: 'checkbox'; options: CheckboxFieldOptions }
  | BaseFieldConfig & { type: 'switch' }
  | BaseFieldConfig & { type: 'button-group'; options: ButtonGroupFieldOptions }
  | BaseFieldConfig & { type: 'color'; options?: ColorFieldOptions }
  | BaseFieldConfig & { type: 'calendar'; options?: CalendarFieldOptions }
  | BaseFieldConfig & { type: 'time'; options?: TimeFieldOptions }
  | BaseFieldConfig & { type: 'datetime'; options?: DatetimeFieldOptions }
  | BaseFieldConfig & { type: 'date-range'; options?: DateRangeFieldOptions }
  | BaseFieldConfig & { type: 'icon'; options: IconFieldOptions }
  | BaseFieldConfig & { type: 'tabs'; options?: TabsFieldOptions; fields: TabFieldConfig[] }
  | TabFieldConfig
  | BaseFieldConfig & { type: 'repeater'; options?: RepeaterFieldOptions; fields: SectionConfigField[] }
  | BaseFieldConfig & { type: 'block-padding'; options: BlockPaddingFieldOptions }
  | BaseFieldConfig & { type: 'link'; options?: LinkFieldOptions }
  | BaseFieldConfig & { type: 'address'; options?: AddressFieldOptions }
  | BaseFieldConfig & { type: 'map'; options?: MapFieldOptions }
  | BaseFieldConfig & { type: 'location'; options?: LocationFieldOptions }
  | BaseFieldConfig & { type: 'image' }
  | BaseFieldConfig & { type: 'file' }
  | BaseFieldConfig & { type: 'gallery'; options?: GalleryFieldOptions }
  | BaseFieldConfig & { type: 'post-object'; options?: PostObjectFieldOptions }
  | BaseFieldConfig & { type: 'taxonomy'; options?: TaxonomyFieldOptions }
  | BaseFieldConfig & { type: 'user'; options?: UserFieldOptions }
  | BaseFieldConfig & { type: 'menu'; options?: MenuFieldOptions }
  | BaseFieldConfig & { type: 'wysiwyg'; options?: WysiwygFieldOptions }
  | BaseFieldConfig & { type: 'oembed'; options?: OEmbedFieldOptions }
  | BaseFieldConfig & { type: 'hidden'; value?: string }
  | BaseFieldConfig & { type: 'auto-uuid' }
  | BaseFieldConfig & { type: 'sections'; sections: SectionConfig[] | string }
  | BaseFieldConfig & { type: 'section-picker'; sections?: string }
  | BaseFieldConfig & { type: 'migration-path' }
  | BaseFieldConfig & { type: 'shortcode'; placeholder?: string }
  | ExtensionFieldConfig

// ============================================================================
// Migration Types
// ============================================================================

/**
 * A single rule that maps a field handle from its old path to a new path, or
 * marks it for deletion.
 *
 * The discriminated union makes the two shapes mutually exclusive:
 * - `{ from, to }` — rename/move the field at `from` to `to`
 * - `{ from, delete: true }` — remove the field at `from`
 *
 * Both `from` and `to` are dotted-path handles using `.` as the path
 * delimiter (e.g. `"tabs.content.heading"`). The `.` character is explicitly
 * reserved by the handle-pattern constraint and must not appear inside a
 * single handle segment.
 *
 * @example
 * ```yaml
 * migrations:
 *   - from: oldHeading
 *     to: heading
 *   - from: legacyField
 *     delete: true
 * ```
 */
export type MigrationRule =
  | { from: string; to: string }
  | { from: string; delete: true }

/**
 * Defines a component type that users can add to the page.
 *
 * `SectionConfig` is the **schema** side of the system: it describes what a
 * section looks like and what fields it contains, but holds no user data.
 * Each runtime `Section` references a `SectionConfig` via the shared `handle`
 * string. Think of `SectionConfig` as the class and `Section` as the instance.
 *
 * Loaded from YAML in development (via `js-yaml`) or from a
 * `<script type="application/json" data-config>` tag in WordPress.
 *
 * `SectionConfig` is recursive: a field with `type: 'children'` carries its own
 * `SectionConfig[]` defining the section types available for nesting. This
 * recursion terminates naturally when a section has no children fields.
 *
 * @example
 * // A hero section with a heading, email, and nested tabs
 * {
 *   label: 'Hero',
 *   handle: 'hero',
 *   templatePath: 'sections.hero',
 *   category: 'Content',
 *   icon: 'layout',
 *   fields: [
 *     { label: 'Heading', handle: 'heading', type: 'text' },
 *     { label: 'Contact', handle: 'email', type: 'email' },
 *     { label: 'Tabs', handle: 'tabs', type: 'children', multiple: true,
 *       sections: [{ label: 'Tab', handle: 'tab', category: 'Layout', fields: [...] }] }
 *   ]
 * }
 *
 * @example
 * ```yaml
 * # configs/components/hero.yaml
 * label: Hero Section
 * handle: hero
 * templatePath: sections.hero
 * category: heroes
 * icon: layout
 * fields:
 *   - label: Heading
 *     handle: heading
 *     type: text
 *     description: Main heading displayed prominently at the top
 *     validation:
 *       - type: required
 *         message: Heading is required
 *
 *   - label: Subheading
 *     handle: subheading
 *     type: text
 *     description: Secondary text beneath the heading
 * ```
 */
export interface SectionConfig {
  /** Display name shown in the add-component selector and accordion header. */
  label: string
  /** Unique identifier for this section type. Must match across config and
   *  runtime data for reconciliation to work. */
  handle: string
  /** Blade template path used by WordPress for server-side rendering.
   *  Required for root-level sections; nested sections omit this because
   *  they render inside their parent's template. */
  templatePath?: string
  /** Grouping category shown in the add-component selector. */
  category: string
  /** Lucide icon name rendered next to the section label (e.g. 'layout'). */
  icon?: string
  /** Thumbnail image URL shown in the add-component selector. */
  image?: string
  /** Short description displayed beneath the label in the add-component selector. */
  description?: string
  /** Ordered list of field definitions for this section. */
  fields: SectionConfigField[]
  /** Optional list of field-handle migrations to apply when loading saved data
   *  for this section. Evaluated by the migration runner (Phase 3) in order.
   *  Each rule either renames a field (`from`→`to`) or deletes it (`delete: true`). */
  migrations?: MigrationRule[]
}

/**
 * Top-level configuration passed to the React application.
 *
 * Parsed from the `<script data-config>` JSON tag emitted by WordPress. The
 * `fields` array defines all root-level field types for the editor. One or
 * more fields may be `type: 'sections'` which contain their own
 * `SectionConfig[]` for nested section management.
 */
export interface PageTypeConfig {
  /** Root-level fields for this page type. One or more fields may be
   *  `type: 'sections'` which contain their own `SectionConfig[]`. */
  fields: SectionConfigField[]
  /** Whether live preview is enabled for this post type. */
  preview?: boolean
  /** Debounce interval in milliseconds for preview updates. */
  previewDebounce?: number
  /** Optional list of top-level field migrations for this post type. Applied by
   *  migrateAfterReconcile in initSectionEditors() (src/editor/bootstrap.tsx) before the editor mounts. */
  migrations?: MigrationRule[]
}

/**
 * Post-type configuration loaded from YAML files in `configs/post-types/`.
 *
 * Each post type (e.g. `page`, `post`, `landing-page`) has a YAML file that
 * lists which component handles are available for that post type. The config
 * resolution system reads these files to assemble the final `PageTypeConfig`
 * by loading the referenced component YAML files.
 *
 * The `main.yaml` file serves as the default fallback when no post-type-specific
 * file exists.
 *
 * @example
 * ```yaml
 * # configs/post-types/main.yaml
 * sections:
 *   - hero
 *   - tabs_container
 *   - cta
 *   - showcase
 * ```
 */
export interface PostTypeConfig {
  /** Array of component handles to include in this post type.
   *  Each handle references a YAML file in `configs/components/{handle}.yaml`.
   *  Optional when `fields` is present; the sections list is then nested inside
   *  a `type: 'sections'` field within `fields`. */
  sections?: string[]
  /** Root-level fields for this post type. When present, defines the field
   *  layout including one or more `type: 'sections'` fields. */
  fields?: SectionConfigField[]
  /** Whether live preview is enabled for this post type. */
  preview?: boolean
  /** Debounce interval in milliseconds for preview updates. */
  previewDebounce?: number
  /** Optional list of top-level field migrations for this post type. Applied by
   *  the migration runner (Phase 3) before section-level migrations. */
  migrations?: MigrationRule[]
}

/**
 * Configuration for a single field type, parsed from a YAML file in
 * `configs/field-types/`. Each field-type YAML describes a meta-field:
 * the label, icon, description, and grouping category shown in the
 * field-type picker, plus a `fields` array defining the configuration
 * form that an author fills out when adding this field to a section.
 *
 * Unlike `SectionConfig` (which defines a section's own fields), the
 * `fields` array here defines *what the author configures* for this
 * field type — not the runtime value the field produces.
 *
 * @example
 * ```yaml
 * # configs/field-types/text.yaml
 * label: Text
 * handle: text
 * icon: type
 * description: Single-line text input for short content like headings and labels.
 * category: Text
 * fields:
 *   - label: Label
 *     handle: label
 *     type: text
 * ```
 */
export interface FieldTypeConfig {
  /** User-facing name shown in the field-type picker (e.g. "Post Object"). */
  label: string
  /** Unique identifier; matches the FieldType union member (e.g. "post-object"). */
  handle: string
  /** Dashicon identifier used in the picker. */
  icon: string
  /** One-sentence tooltip describing the field type in the picker. */
  description: string
  /** Picker grouping category (e.g. "Text", "WordPress Relational"). */
  category: string
  /** The configuration form for this field type — what an author sets when adding it to a section. */
  fields: SectionConfigField[]
}

// ============================================================================
// Runtime Data (stored as JSON)
// ============================================================================

/**
 * Runtime value for a tabs field: a two-level record keyed by tab handle,
 * then by field handle within that tab.
 *
 * Declared as an interface (not a type alias) so TypeScript allows the
 * circular reference through `Field` -> `TabsValue` -> `Field`.
 *
 * @example
 * // A tabs field with "content" and "settings" tabs
 * { content: { heading: "Welcome" }, settings: { bgColor: "#fff" } }
 */
export interface TabsValue {
  [tabHandle: string]: Record<string, Field>
}

/**
 * A TabsValue tagged at runtime with a `__kind: 'tabs'` discriminator for
 * positive identification. At the TypeScript level, `TaggedTabsValue` is
 * an alias for `TabsValue` because the index signature
 * `[string]: Record<string, Field>` conflicts with `__kind: 'tabs'`.
 *
 * The `__kind` property is set/checked via runtime casts only:
 * - `isTabsValue()` checks `'__kind' in value && value.__kind === 'tabs'`
 * - `createEmptyValues()` and reconciliation set it via `Object.assign`
 *
 * Any iteration over a TaggedTabsValue's keys (Object.entries, Object.keys,
 * for...in) must filter out `__kind`: `.filter(([k]) => k !== '__kind')`.
 */
export type TaggedTabsValue = TabsValue

/**
 * A generic compound value stored as a plain object or array. Used by compound
 * fields (block-padding, link, address, map, location) when they transition from
 * JSON-stringified storage to real object storage (undo-redo spec Phase 2).
 *
 * Most compound fields store `Record<string, unknown>` (link, address, map,
 * location). Block-padding stores `BlockPaddingEntry[]` (an array), so the
 * type includes `Record<string, unknown>[]` to cover that case.
 */
export type CompoundValue = Record<string, unknown> | Record<string, unknown>[]

/**
 * The value stored for a single field at runtime.
 *
 * `Field` is a discriminated union where the active branch depends on the
 * corresponding `SectionConfigField.type`:
 *
 * - **`string`** for `text`, `email`, and most scalar field types. An empty field is `''`.
 * - **`string[]`** for multi-value fields: `checkbox` and `select` with `multiple: true`,
 *   and `button-group` with `multiple: true`. An empty multi-value field is `[]`.
 * - **`Section[]`** for `children` fields, regardless of the `multiple` setting.
 *   Single-mode children still use an array (length 0 or 1); the UI enforces
 *   the cardinality constraint, not the data model.
 * - **`TaggedTabsValue`** for `tabs` fields. A tagged record keyed by tab handle,
 *   then by field handle within each tab, with `__kind: 'tabs'` for positive identification.
 * - **`CompoundValue`** for compound fields that store structured data as real objects
 *   or arrays (block-padding stores `BlockPaddingEntry[]`, link/address/map/location
 *   store `Record<string, unknown>`).
 *
 * This union is intentionally loose at the type level because a `Record<string, Field>`
 * in `Section.values` maps field handles to heterogeneous value types. Consumers
 * that need type narrowing should check `value === null` for absent compound fields,
 * `typeof value === 'string'` for strings,
 * `Array.isArray(value) && value.every(v => typeof v === 'string')` for string[],
 * `Array.isArray(value) && value[0]?.id` for children (Section[]),
 * `'__kind' in value` for TaggedTabsValue, and the remaining object/array case
 * is CompoundValue.
 */
export type Field = string | string[] | Section[] | TaggedTabsValue | CompoundValue | null

/**
 * A concrete section instance holding user data.
 *
 * Where `SectionConfig` is the schema, `Section` is the instance. The two are
 * linked by the `handle` string: `Section.handle` always matches the
 * `SectionConfig.handle` it was created from.
 *
 * Sections are serialized to JSON and stored in a `<input type="hidden">`
 * element that WordPress reads on form submission. The entire editor state is
 * a `Section[]` at the root, with children fields containing nested `Section[]`
 * arrays at arbitrary depth.
 *
 * @example
 * // A hero section with a heading value and a tabs field (TabsValue)
 * {
 *   id: 'a1b2c3d4-...',
 *   handle: 'hero',
 *   templatePath: 'sections.hero',
 *   order: 0,
 *   values: {
 *     heading: 'Welcome',
 *     my_tabs: {
 *       content: { title: 'Hello', body: 'Lorem ipsum' },
 *       settings: { bgColor: '#fff', layout: 'wide' }
 *     }
 *   }
 * }
 */
export interface Section {
  /** UUID generated by `crypto.randomUUID()`. Stable across reordering so
   *  React can reconcile the DOM without remounting. Used as the key prop
   *  in `ComponentCard` and as the dnd-kit sortable ID. */
  id: string
  /** References `SectionConfig.handle`. Used by reconciliation to match
   *  runtime data against the current config, and by the UI to look up
   *  the section's label, icon, and field definitions. */
  handle: string
  /** Blade template path copied from `SectionConfig.templatePath` during
   *  creation and updated by reconciliation if the config value changes.
   *  Present on root sections, absent on nested children. */
  templatePath?: string
  /** Positional index maintained by `moveSection`. Reflects the section's
   *  visual order within its parent array after drag-and-drop reordering. */
  order?: number
  /** Current field values keyed by field handle. Each key corresponds to a
   *  `SectionConfigField.handle` in the matching config. The value type
   *  depends on the field type: `string` for text/email, `Section[]` for
   *  children. */
  values?: Record<string, Field>
  /** Orphaned data preserved when a config change removes or renames fields.
   *  Reconciliation moves unmatched values here so they can be recovered if
   *  the config is restored later. Same key-value shape as `values`. */
  lostValues?: Record<string, Field>
}

// ============================================================================
// Validation
// ============================================================================

/**
 * A validation failure bound to a specific field in the tree.
 *
 * `ValidationProvider` produces these by walking every section recursively,
 * evaluating each field's `ValidationRule[]` against its current runtime value.
 * Errors are stored in a flat array and queried by path using
 * `getErrorsForPath(path)`, which performs element-wise equality comparison
 * on `fieldPath`.
 *
 * Because `fieldPath` uses the same `Path` convention as all state operations,
 * field components can query their own errors with the same path they use for
 * `updateField` -- no translation layer is needed.
 *
 * @example
 * // Required heading in the first root section is blank
 * {
 *   fieldPath: [0, 'heading'],
 *   message: 'This field is required',
 *   rule: 'required'
 * }
 *
 * @example
 * // Invalid email in second tab of first section's tabs field
 * {
 *   fieldPath: [0, 'tabs', 1, 'email'],
 *   message: 'Please enter a valid email address',
 *   rule: 'email'
 * }
 */
export interface ValidationError {
  /** Full path from the root sections array to the failing field, using the
   *  same `Path` format as state operations (alternating numeric indices and
   *  string field handles). */
  fieldPath: (string | number)[]
  /** Human-readable error message displayed inline below the field. Either
   *  the custom `message` from the `ValidationRule` or the rule's default. */
  message: string
  /** Which rule produced this error, allowing consumers to style or group
   *  errors by rule type if needed. */
  rule: ValidationRuleType
}

// ============================================================================
// Path Navigation
// ============================================================================

/**
 * Address for any location in the nested sections tree.
 *
 * A `Path` is an array of alternating numeric indices and string field handles
 * that encodes the route from the root `Section[]` to a specific field at any
 * depth. The pattern is always `[sectionIndex, fieldHandle, sectionIndex, fieldHandle, ...]`.
 *
 * ```
 * Path                              Resolves to
 * ----                              -----------
 * []                                root sections array
 * [0]                               first section at root
 * [0, 'heading']                    'heading' field in first root section
 * [0, 'tabs']                       'tabs' children field (a Section[])
 * [0, 'tabs', 1]                    second child section within 'tabs'
 * [0, 'tabs', 1, 'title']          'title' field in that child section
 * [0, 'tabs', 1, 'buttons', 0]     first item in deeper 'buttons' nesting
 * ```
 *
 * Path construction is incremental: each component level appends its own
 * segment. `ComponentBody` appends the field handle to its `basePath`;
 * `ComponentList` appends the section index. This means a component only
 * needs its base path and local key to compute its children's paths.
 *
 * Resolution in `sectionsDataLayer.navigateToPath` alternates between array
 * index access (`sections[n]`) and property access (`section.values[handle]`).
 * The same path format is used for state mutation (`updateField`), validation
 * error matching (`ValidationError.fieldPath`), config lookup
 * (`getFieldConfig`), and component rendering (`basePath` prop).
 *
 * NOTE: `Path` is the field-address type for tree navigation. It is deliberately
 * NOT reused for the migration-failure path below — that carries a different
 * meaning (which section a failure is attributed to) and has its own named
 * alias (`SectionFailurePath`) so the contrast is explicit at every consumer
 * site.
 */
export type Path = (string | number)[]

/**
 * Human-readable identification of the section a migration failure is attributed to.
 *
 * Shape: `[sectionHandle, sectionId]` (both strings) — the handle gives operator
 * readability and the id disambiguates two instances of the same section type on
 * one page. Distinct from {@link Path} (a field-address into the nested tree):
 * this type answers "which section produced this failure?", not "where in the
 * tree is this field?".
 *
 * Consumers: `MigrationFailure.sectionPath` (`src/lib/migrations/failures.ts`),
 * the `migrateAfterReconcile` `sectionPath` param (`src/lib/migrations/runner.ts`),
 * the breadcrumb const in `src/lib/migrations/migrateSections.ts`, and the toast
 * drain in `src/hooks/useMigrationFailureDrain.ts` (reads element `[0]` as the handle).
 * The top-level (`PostTypeConfig`) call passes `[]` because no section context exists.
 */
export type SectionFailurePath = (string | number)[]

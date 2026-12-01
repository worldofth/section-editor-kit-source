/**
 * User-facing strings for the field-type components under src/components/fields/**
 * (~55 components). Where several field types render byte-identical copy
 * (loading states, "Clear selection", address-autocomplete chrome), a single
 * shared entry is used rather than one per field type. Confirm/cancel/remove
 * aria-label triplets keyed by an item label (rather than an index) live in
 * src/strings/editor.ts and are imported here — SectionPickerField is a field
 * component but renders the exact same label-keyed shape as ComponentCard /
 * ComponentHeader.
 */
import { editorStrings } from './editor'

export const fieldsStrings = {
  // Shared across most field types — the "*" required-field marker rendered
  // next to config.label when a `required` validation rule is present.
  requiredMarker: '*',

  // FieldErrorBoundary
  fieldFailedToRender: (fieldLabel: string) => `${fieldLabel} failed to render`,

  // FieldRenderer — unavailable / unknown field type fallback messages
  fieldTypeNotAvailable: (type: string) => `Field type “${type}” is not available in this build.`,
  unknownFieldType: (type: string) => `Unknown field type: ${type}`,

  // Shared "Clear selection" aria-label (PostObjectField, TaxonomyField, UserField)
  clearSelectionAria: 'Clear selection',

  // Shared "Loading icons..." (ButtonGroupField, ColorField, IconField)
  loadingIcons: 'Loading icons...',

  // GoogleMapsProvider — shared by AddressField, LocationField, MapField
  googleMapsKeyMissing: 'Google Maps API key not configured: set it in Config Editor → Google Maps',

  // AddressField / LocationField — shared address-autocomplete copy
  addressSearchPlaceholder: 'Search for an address...',
  loadingPlaces: 'Loading Places...',
  addressSearching: 'Searching...',
  addressNoResults: 'No results found',
  addressUnknownPlace: 'Unknown place',
  addressLoadFailed: 'Failed to load address details. Please try again.',

  // BlockPaddingField
  breakpointColumnLabel: 'Breakpoint',
  paddingStartColumnLabel: 'Padding Start',
  paddingEndColumnLabel: 'Padding End',
  breakpointForEntryAria: (n: number) => `Breakpoint for entry ${n}`,
  paddingStartPlaceholder: 'Start',
  paddingEndPlaceholder: 'End',
  addBreakpointButton: 'Add Breakpoint',

  // Shared index-keyed entry confirm/cancel/remove (BlockPaddingField, RepeaterField)
  confirmRemoveEntryAria: (n: number) => `Confirm remove entry ${n}`,
  cancelRemoveEntryAria: (n: number) => `Cancel remove entry ${n}`,
  removeEntryAria: (n: number) => `Remove entry ${n}`,

  // ChildrenField
  furtherNestingUnavailable: 'Further nesting is not available at this depth',

  // CalendarField / DateRangeField / DatetimeField
  pickADate: 'Pick a date',
  pickADateRange: 'Pick a date range',
  pickDateAndTime: 'Pick date & time',

  // ColorField
  selectColor: 'Select color',

  // FileField
  selectFileDialogTitle: 'Select a File',
  selectFileButtonText: 'Select this file',
  fileTypeIconAlt: 'File type icon',
  changeButton: 'Change',
  removeButton: 'Remove',
  selectFileButton: 'Select File',
  noFileSelected: 'No file selected',

  // GalleryField
  selectImagesDialogTitle: 'Select Images',
  addToGalleryButtonText: 'Add to gallery',
  removeImageAria: (id: number) => `Remove image ${id}`,
  addImagesButton: 'Add Images',
  noImagesSelected: 'No images selected',

  // ImageField
  selectImageDialogTitle: 'Select an Image',
  useThisImageButtonText: 'Use this image',
  selectImageButton: 'Select Image',
  noImageSelected: 'No image selected',

  // IconField
  selectIcon: 'Select icon',
  searchIconsPlaceholder: 'Search icons...',
  noIconsFound: 'No icons found',

  // LinkField
  linkSubLabelLabel: 'Label',
  linkSubLabelType: 'Link type',
  linkSubLabelUrl: 'URL',
  linkSubLabelPage: 'Page',
  linkSubLabelAnchor: 'Anchor',
  linkSubLabelTarget: 'Target',
  linkTextPlaceholder: 'Link text',
  linkUrlPlaceholder: 'https://example.com',
  linkSelectTypePlaceholder: 'Select type...',
  linkPageFallback: (page: string) => `Page #${page}`,
  clearPageSelectionAria: 'Clear page selection',
  searchPagesPlaceholder: 'Search pages...',
  linkAnchorPlaceholder: 'Type or select anchor...',
  linkSelectTargetPlaceholder: 'Select target...',

  // MenuField
  selectMenuPlaceholder: 'Select menu...',
  noPermissionToManageMenus: 'No permission to manage menus',
  failedToLoadMenus: (error: string) => `Failed to load menus: ${error}`,
  loadingMenus: 'Loading menus...',
  menuNoneOption: 'None',
  menuLocationsSuffix: (locations: string) => `— ${locations}`,

  // MigrationPathField
  migrationDestinationPathAria: 'Migration destination path',

  // OEmbedField
  noUrlSet: 'No URL set',
  loadingPreview: 'Loading preview...',
  noPreviewAvailable: 'No preview available',
  previewProviderTitle: (provider: string, title: string) =>
    `${provider}${title ? ` - ${title}` : ''}`,

  // PostObjectField / TaxonomyField / UserField search placeholders
  searchPostsPlaceholder: 'Search posts...',
  searchTermsPlaceholder: 'Search terms...',
  searchUsersPlaceholder: 'Search users...',

  // RepeaterField
  dragEntryAria: (n: number) => `Drag entry ${n}`,
  entryLabel: (n: number) => `Entry ${n}`,
  addEntryButton: 'Add Entry',

  // SectionPickerField — confirm/cancel/remove-by-label reuse editorStrings
  unknownSectionHandle: (handle: string) => `Unknown: ${handle}`,
  removeHandleAria: (handle: string) => `Remove ${handle}`,
  noSectionsSelected:
    'No sections selected. Click “Add sections” to choose from available sections.',
  addSectionsButton: 'Add sections',
  confirmRemoveAria: editorStrings.confirmRemoveAria,
  cancelRemoveAria: editorStrings.cancelRemoveAria,
  removeAria: editorStrings.removeAria,

  // SelectField
  selectOptionsPlaceholder: 'Select options...',
  selectAnOptionPlaceholder: 'Select an option...',

  // ShortcodeField
  shortcodeTagLabel: 'Shortcode tag',
  loadingShortcodesPlaceholder: 'Loading shortcodes…',
  selectAShortcodePlaceholder: 'Select a shortcode…',
  shortcodeNoneOption: 'None',
  attributesLabel: 'Attributes',
  attributeKeyAria: 'Attribute key',
  attributeKeyPlaceholder: 'key',
  attributeValueAria: 'Attribute value',
  attributeValuePlaceholder: 'value',
  removeAttributeAria: 'Remove attribute',
  addAttributeButton: 'Add attribute',
  innerContentLabel: 'Inner content',
  innerContentPlaceholder: 'Optional inner content for enclosing shortcodes',

  // TransferList
  transferAvailableAria: 'Available items',
  transferSelectedAria: 'Selected items',
  transferAvailableLabel: 'Available',
  transferSelectedLabel: 'Selected',
  transferSearchPlaceholder: 'Search...',

  // WysiwygField
  noEditorAvailable: 'No editor available',
} as const

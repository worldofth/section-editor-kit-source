/**
 * User-facing strings for the editor chrome — ComponentCard, ComponentHeader,
 * EditorToolbar, ComponentSelectorModal, ClipboardTab, ClipboardCard,
 * HistoryPanel, PreviewPanel, InsertionPoint,
 * InactiveFieldsPanel, AddComponentButton, ComponentListItem,
 * ComponentGridItem, ComponentSearch, CategoryFilter, ComponentBody,
 * ComponentList, TopLevelFields, PathPickerDropdown, SourceView.
 *
 * Flat const object; interpolated entries are functions whose output is
 * byte-identical to the template literal they replaced. See the sba-3-1
 * generator handoff for the naming and grouping conventions this module
 * establishes for sba-3-2 (admin apps) and sba-3-3 (PHP/CLI) to mirror.
 */
export const editorStrings = {
  // Shared confirm/cancel/remove/duplicate aria-label triplet, keyed by a
  // section/config label. Used by ComponentCard, ComponentHeader, and (via
  // cross-module import) SectionPickerField in src/strings/fields.ts.
  confirmRemoveAria: (label: string) => `Confirm remove ${label}`,
  cancelRemoveAria: (label: string) => `Cancel remove ${label}`,
  removeAria: (label: string) => `Remove ${label}`,
  duplicateAria: (label: string) => `Duplicate ${label}`,
  copyToClipboardAria: (label: string) => `Copy ${label} to clipboard`,

  // Shared "Loading…" (real ellipsis glyph) used by ClipboardTab and by registered selector tabs
  loadingEllipsis: 'Loading…',

  // Shared "Add a section" (ddp-05's exact form) — AddComponentButton's default
  // label prop and ComponentSelectorModal's dialog title render the same literal.
  // Named addASectionLabel (not addSectionLabel) to avoid colliding with the
  // pre-existing per-item addSectionLabel(label) function below, which renders a
  // different string ("Add {label}") for individual list/grid items.
  addASectionLabel: 'Add a section',

  // A ComponentList whose items are field types (the config editor's Fields
  // list, and every nested list that references the `fieldTypes` named list)
  // names its items "field", not "section" (pds-4-review M2a: the config
  // editor's add button read "Add a section" on a list of fields). The
  // section-noun counterparts are addASectionLabel, addSectionText,
  // insertSectionAt, noSectionsAddedYet, expandAllAria and collapseAllAria.
  addAFieldLabel: 'Add a field',
  insertFieldAt: (n: number) => `Insert field at position ${n}`,
  noFieldsAddedYet: 'No fields added yet. Add one below to get started.',
  expandAllFieldsAria: 'Expand all fields',
  collapseAllFieldsAria: 'Collapse all fields',

  // Content/Options tab labels — shared verbatim by ComponentBody and TopLevelFields
  contentTabLabel: 'Content',
  optionsTabLabel: 'Options',

  // ComponentCard
  unknownSectionType: (handle: string) => `Unknown section type: ${handle}`,
  sectionReference: (handle: string) => `Referenced section: ${handle}`,
  inlineSectionTooltip:
    'Defined inline: this section carries its own field definitions and is stored in this section rather than referenced by a handle',
  inlineBadge: 'Inline',
  fieldsLostBadge: (n: number) => `+${n} field${n !== 1 ? 's' : ''} lost`,
  sectionCopiedToClipboard: 'Section copied to clipboard',
  sectionCopyFailed: "Couldn't copy section",
  unknownError: 'Unknown error',

  // ComponentHeader — uses the shared aria helpers above only, no own strings.

  // EditorToolbar
  undoAria: 'Undo',
  redoAria: 'Redo',
  switchToVisualEditorAria: 'Switch to visual editor',
  switchToSourceViewAria: 'Switch to source view',
  visualEditorLabel: 'Visual Editor',
  sourceViewLabel: 'Source View',

  // ComponentSelectorModal
  addSectionDialogDescription: 'Choose a section to add to your page.',
  sectionsTabLabel: 'Sections',
  clipboardTabLabel: 'Clipboard',
  gridViewAria: 'Grid view',
  listViewAria: 'List view',
  noSectionsFound: 'No sections found',
  sectionPreviewAlt: 'Section preview',
  doneWithCount: (n: number) => `Done (${n} selected)`,

  // ClipboardTab
  // sba-7-2: owned-failure idiom, matching copyFailed/sectionCopyFailed.
  failedToLoadClipboardEntries: "Couldn't load clipboard entries",
  failedToRemoveClipboardEntry: "Couldn't remove clipboard entry",
  noClipboardEntries: 'No clipboard entries yet. Copy a section from any page to start.',
  clipboardNearCapacityAria: 'Clipboard near capacity',
  clipboardCapacityMessage: (count: number, max: number) =>
    `Clipboard at ${count}/${max}. Oldest entries are removed when the limit is reached.`,

  // ClipboardCard
  removeFromClipboardAria: (label: string) => `Remove ${label} from clipboard`,
  unknownSectionTypeShort: 'Unknown section type',
  pasteAria: (label: string) => `Paste ${label}`,
  pasteLabel: 'Paste',
  sectionNotAllowedTooltip: 'This section type is not allowed on this page.',
  emptyValueGlyph: '—',

  // HistoryPanel
  historyAria: 'History',
  // sba-7-2 iter-4 (empty-states-onboarding, ddp-06): the history popover's
  // zero-entry state is structurally an onboarding empty state, not part of
  // rules.json's "history-panel" matter-of-fact LISTING (that classification
  // covers the populated list — entry descriptions and the timestamp
  // formatters below — not the state shown instead of a list). Judged against
  // its siblings on the same ddp-06 entry (noSectionsAddedYet, noClipboardEntries):
  // the old copy showed only the shape with no equip
  // clause. "Edits you make appear here" is a verified claim — HistoryContext's
  // _onMutationRef pushes an entry on every field/section mutation — and "jump
  // back to any point" is verified true via goToEntry, which every rendered
  // entry wires to onClick.
  noChangesYet: 'No changes yet. Edits you make appear here, so you can jump back to any point.',
  justNow: 'just now',
  secondsAgo: (n: number) => `${n}s ago`,
  minutesAgo: (n: number) => `${n}m ago`,
  hoursAgo: (n: number) => `${n}h ago`,

  // PreviewPanel
  saveAsDraftToEnablePreview: 'Save as draft to enable preview',
  previewUpdateFailed: 'Preview update failed',
  previewLoading: 'Loading preview...',
  previewRequestFailed: (status: number) => `Preview request failed: ${status}`,
  previewFailedToLoad: 'Preview failed to load',
  previewWillAppearHere: 'Preview will appear here',
  livePreviewTitle: 'Live Preview',

  // InsertionPoint
  insertSectionAt: (n: number) => `Insert section at position ${n}`,
  addSectionText: 'Add a section',

  // InactiveFieldsPanel
  copiedToClipboard: 'Copied to clipboard',
  // sba-7-2: 'Copy failed' owned the event but not the failure. Aligned to the
  // "Couldn't X" idiom already established by sectionCopyFailed below.
  copyFailed: "Couldn't copy to clipboard",
  confirmRemoveInactiveFieldAria: (key: string) => `Confirm remove inactive field ${key}`,
  cancelRemoveInactiveFieldAria: (key: string) => `Cancel remove inactive field ${key}`,
  copyInactiveFieldAria: (key: string) => `Copy inactive field ${key} to clipboard`,
  removeInactiveFieldAria: (key: string) => `Remove inactive field ${key}`,
  inactiveFieldsTitle: 'Inactive Fields',
  // sba-7-2 rewrite (ddp-13, rules.json inactive-fields-panel): lead with recovery.
  // "Re-add ... value comes back automatically" is a verified claim — reconcileFields
  // Step 2 (src/lib/sectionsDataLayer.ts) reapplies a lostValues entry onto a field
  // that reappears in config and is currently empty.
  inactiveFieldsDescription:
    "Lost values from fields that aren't in the current config. Re-add a field with the same handle and its value comes back automatically. Copy or remove any entry below in the meantime.",

  // AddComponentButton / ComponentListItem / ComponentGridItem
  addSectionLabel: (label: string) => `Add ${label}`,
  toggleSectionAria: (label: string) => `Toggle ${label} section`,
  addSectionAria: (label: string) => `Add ${label} section`,

  // ComponentSearch
  searchSectionsPlaceholder: 'Search sections...',
  searchSectionsAria: 'Search sections',

  // CategoryFilter
  filterByCategoryAria: 'Filter by category',
  allCategoryFilter: 'All',

  // ComponentList
  expandAllAria: 'Expand all sections',
  collapseAllAria: 'Collapse all sections',
  expandAllLabel: 'Expand all',
  collapseAllLabel: 'Collapse all',
  // sba-7-2 iter-3 (empty-states-onboarding, ddp-06): named explicitly in this
  // task's Step 1 edit-surface list but missed a rewrite-table row in iter-1/iter-2.
  // The sibling empty state in this same store (noClipboardEntries) predicts the
  // learning cost ("Copy a section... to start."); this one previously showed
  // only the shape with no equip clause, an inconsistent register against its
  // own siblings. AddComponentButton renders
  // immediately below this text in ComponentList.tsx, so "below" is spatially true.
  noSectionsAddedYet: 'No sections added yet. Add one below to get started.',

  // PathPickerDropdown
  selectAPathPlaceholder: 'Select a path…',
  noDestinationsAvailable: 'No destinations available',
  pathPickerAria: 'Path picker',

  // SourceView
  sourceJsonAria: 'Source JSON',

  // useMigrationFailureDrain — sba-7-2 discovered straggler (Deviation, pre-approved,
  // budget_counted: false): moved off the hook, which previously built these toasts
  // inline and, in one branch, surfaced `JSON.stringify(failure.rule)` raw to the
  // editor (a ddp-03 violation — "never surface raw schema/rule internals to the
  // editor"). `sectionContext` is the pre-formatted " in section `handle`" suffix (or
  // '' with no section context) the hook builds from failure.sectionPath; kept in the
  // hook because it is failure-shape presentation logic, not brand copy.
  //
  // "the value stays where it was" is a verified claim, not reassurance-by-assertion:
  // src/lib/migrations/runner.ts's migrateAfterReconcile calls appendFailure() then
  // `continue`s on both REASON_TARGET_MISSING and REASON_TARGET_IS_ARRAY — neither
  // branch calls deleteAtPath / deleteAtPathFromLostValues, so the source value is left
  // exactly where reconciliation put it (in lostValues or values).
  migrationFailedTargetMissing: (sectionContext: string, to: string) =>
    `Migration failed${sectionContext}: target field \`${to}\` isn't in the current config, so the value stays where it was.`,
  migrationFailedTargetIsArray: (sectionContext: string, to: string) =>
    `Migration failed${sectionContext}: target field \`${to}\` holds a list, so migrations can't write there and the value stays where it was.`,
  // Forward-compat fallback for REASON_SOURCE_MISSING (reserved; not emitted by the v1
  // runner — see failures.ts). Shaped as prose per the prompt's explicit instruction:
  // the rule path and reason code stay IN the copy (jargon that points precisely for a
  // Roots/Sage dev reading the toast), just not as dumped JSON.
  migrationFailedGeneric: (sectionContext: string, from: string, reason: string) =>
    `Migration failed${sectionContext}: moving \`${from}\` didn't work (${reason}), so the value stays where it was.`,
} as const

# Implementation Plan: Config Editor v2

**Spec**: `.claude/specs/config-editor-v2/spec.md`
**Created**: 2026-04-13
**Total Complexity**: ~38hr across 15 tasks

## Approach

We're replacing the showWhen-driven meta-config approach with a section-list-modal-driven experience where each field type has its own YAML definition file. The strategy is:

1. Author field-type YAML definitions first (Phase 1), establishing the data layer before any code changes
2. Build PHP discovery and React multi-select modal in parallel-capable phases (Phase 2 and 3)
3. Wire up the section config editing experience (Phase 4) — the highest-risk phase that validates the entire architectural approach
4. Update the ConfigTransformer to handle new form shapes (Phase 5) — tightly coupled with Phase 4
5. Build content-type editing using the multi-select modal (Phase 6)
6. Add .wce.yml onboarding (Phase 7) — independent, can be built alongside other phases
7. Clean up old code (Phase 8)

We're reusing the existing PHP infrastructure (ConfigFileManager, ConfigFormHandler, AdminPages) because the research confirmed these classes are modular with clear separation of concerns. The save/load flow (AdminPages:194-250 renders editor, ConfigFormHandler:20-93 processes submissions) stays structurally identical — only the data shapes change.

We're extending ComponentSelectorModal (src/components/ComponentSelectorModal.tsx) with a mode prop rather than creating a separate component because the research confirmed the rendering logic (grid/list items, search, category filter, image preview) is identical across all use cases — only selection mechanics differ.

### Alternatives Considered

- **Separate FieldTypeSelectorModal component**: Rejected — would duplicate 90% of ComponentSelectorModal's rendering logic (search, categories, grid/list, popovers). A mode prop keeps the code DRY.
- **Transform first, UI second (Phase 5 before Phase 4)**: Considered but rejected — the transformer needs to adapt to the actual form shapes, and those are designed during Phase 4. Building UI first lets us see what the editor JSON actually looks like before writing the transformer.
- **Single mega-task for all field-type YAMLs**: Rejected — 28 files with varying complexity is too much for one task. Split by category lets us establish the pattern early and parallelize review.

## Implementation Phases

### Phase 1: Field-Type YAML Authoring

**Goal**: Create ~28 field-type YAML definition files in `site/web/app/plugins/wp-component-editor/configs/field-types/`, one per selectable field type. Each file follows the SectionConfig shape and defines the configuration form for that field type.

**Complexity**: 7hr total
**Dependencies**: None

Every field-type YAML needs a common fields block that covers the base properties shared across all field types. This block is designed in cev2-1-1 and replicated (with minor variations) in subsequent tasks. The common fields are: label (text, required), handle (text, required), description (textarea), showWhen field/value (two text fields), validation (repeater with rule type select, message text, conditional minLength/maxLength value fields), adornment (tabs with pre/post icon/text), and triggersPreviewRefresh (switch).

**Tasks**:

1. **cev2-1-1**: Create common fields template and Text category field-type YAMLs (text, email, url, password, number, textarea) — 2hr
   - Files: Create `site/web/app/plugins/wp-component-editor/configs/field-types/{text,email,url,password,number,textarea}.yaml`
   - Pattern: Each YAML follows SectionConfig shape with handle, label, icon, description, category, fields array. The common fields block is modelled on the base properties at `configs/meta/section.yaml:50-225` but without the type dropdown (since the type is implicit in the file). Type-specific options follow the patterns at `configs/meta/section.yaml:231-251` (number example).
   - Notes: The text field type YAML is the simplest (common fields only, no type-specific options). Number and textarea have type-specific options (min/max/step for number, minLength/maxLength for textarea). Email, url, password have no type-specific options beyond the common block. Icon names should use Lucide icon handles (e.g., `type` for text, `at-sign` for email, `link` for url, `key-round` for password, `hash` for number, `align-left` for textarea).
   - Validation: `npm run lint:config -- site/web/app/plugins/wp-component-editor/configs/field-types` (may need schema adjustment — note in task if schema doesn't cover this directory)
   - Generator template: `generator/general.md` — YAML file authoring, no React or PHP code
   - Evaluator template: `evaluator/prompt.md` — lightweight evaluation for non-runtime changes
   - Context files:
     - `site/web/app/plugins/wp-component-editor/configs/meta/section.yaml` — current meta-config showing common fields structure (lines 50-225) and type-specific options patterns
     - `src/dev/configs/showcase.yaml` — reference for field type options and categories
     - `src/types/index.ts` — TypeScript field type definitions and per-type option interfaces (lines 39-60 for FieldType union, lines 96+ for option interfaces)

2. **cev2-1-2**: Create Selection + Input category field-type YAMLs (select, radio, checkbox, switch, button-group, range) — 2hr
   - Files: Create `site/web/app/plugins/wp-component-editor/configs/field-types/{select,radio,checkbox,switch,button-group,range}.yaml`
   - Pattern: Follow the common fields pattern established in cev2-1-1. Type-specific options from `configs/meta/section.yaml:273-366` (select), `configs/meta/section.yaml:368-405` (radio/checkbox), `configs/meta/section.yaml:407-445` (button-group), `configs/meta/section.yaml:253-271` (range — shares numeric pattern with number but adds dual, defaultValue, defaultMin, defaultMax).
   - Notes: Select is the most complex — has multiple (switch), display (select: dropdown/transfer/combobox), searchable (switch), and options (repeater with label/value/icon). Button-group has display (select: text/icon/icon-text), multiple (switch), svgPath (text), and options repeater. Range extends number options with dual (switch) and default value fields. Switch has no type-specific options. Icon suggestions: `chevron-down` for select, `circle-dot` for radio, `check-square` for checkbox, `toggle-left` for switch, `panel-top` for button-group, `sliders-horizontal` for range.
   - Validation: Schema validation on the field-type YAML directory
   - Generator template: `generator/general.md` — YAML file authoring
   - Evaluator template: `evaluator/prompt.md` — lightweight evaluation
   - Context files:
     - `site/web/app/plugins/wp-component-editor/configs/field-types/text.yaml` — pattern established in cev2-1-1 (common fields block)
     - `site/web/app/plugins/wp-component-editor/configs/meta/section.yaml` — type-specific options for select (lines 273-366), radio/checkbox (lines 368-405), button-group (lines 407-445)
     - `src/types/index.ts` — SelectFieldOptions, RadioFieldOptions, CheckboxFieldOptions, ButtonGroupFieldOptions, RangeFieldOptions interfaces

3. **cev2-1-3**: Create Date/Time + Color + Icon category field-type YAMLs (calendar, date-range, time, datetime, color, icon) — 1hr
   - Files: Create `site/web/app/plugins/wp-component-editor/configs/field-types/{calendar,date-range,time,datetime,color,icon}.yaml`
   - Pattern: Follow common fields pattern from cev2-1-1. Type-specific options from `configs/meta/section.yaml:447-470` (date/time — format field), `configs/meta/section.yaml:472-530` (color — swatchesOnly, freeform, svgPath, swatches repeater), `configs/meta/section.yaml:532-540` (icon — svgPath, searchable, icons repeater).
   - Notes: Date/time fields all share a single format text field. Color has three modes (freeform only, swatches only, both) controlled by swatchesOnly and freeform switches plus a swatches repeater. Icon needs svgPath (text, required), searchable (switch), and icons repeater (label/value). Icon suggestions: `calendar` for calendar, `calendar-range` for date-range, `clock` for time, `calendar-clock` for datetime, `palette` for color, `image` for icon.
   - Validation: Schema validation on the field-type YAML directory
   - Generator template: `generator/general.md` — YAML file authoring
   - Evaluator template: `evaluator/prompt.md` — lightweight evaluation
   - Context files:
     - `site/web/app/plugins/wp-component-editor/configs/field-types/text.yaml` — common fields pattern
     - `site/web/app/plugins/wp-component-editor/configs/meta/section.yaml` — type-specific options for date/time (lines 447-470), color (lines 472-530), icon (lines 532-540)
     - `src/types/index.ts` — CalendarFieldOptions, ColorFieldOptions, IconFieldOptions interfaces

4. **cev2-1-4**: Create Layout + Compound + WordPress category field-type YAMLs (tabs, repeater, block-padding, link, address, map, location, image, file, gallery, post-object, taxonomy, user, menu, wysiwyg, oembed) — 2hr
   - Files: Create `site/web/app/plugins/wp-component-editor/configs/field-types/{tabs,repeater,block-padding,link,address,map,location,image,file,gallery,post-object,taxonomy,user,menu,wysiwyg,oembed}.yaml`
   - Pattern: Follow common fields pattern from cev2-1-1. Key references: tabs (`configs/meta/section.yaml:542-555`), repeater (`configs/meta/section.yaml:557-580`), block-padding (`configs/meta/section.yaml:800-844`), link (`configs/meta/section.yaml:846-890`), map/location/address compound fields, WordPress fields (mostly just placeholder text fields).
   - Notes: Tabs and repeater are special — their forms need a nested fields definition area where users will later (Phase 4) use the field-type picker to add subfields. For now in the YAML, define a placeholder repeater field for subfield definition (handle: `fields`, type: `repeater`) with at minimum label/handle/type subfields. The recursive nesting wiring happens in Phase 4. Block-padding has breakpoints, presets, and defaults repeaters. WordPress media fields (image, file, gallery) have minimal options (gallery has max). WordPress relational fields mostly have placeholder and type-specific options (post_type for post-object, taxonomy for taxonomy, multiple for taxonomy). Icon suggestions by category — Layout: `columns` for tabs, `repeat` for repeater. Compound: `move` for block-padding, `external-link` for link, `map-pin` for address, `map` for map, `locate` for location. WP Media: `image` for image, `file` for file, `images` for gallery. WP Relational: `file-text` for post-object, `tags` for taxonomy, `user` for user, `menu` for menu. WP Content: `text` for wysiwyg, `play-circle` for oembed.
   - Validation: Schema validation on the field-type YAML directory
   - Generator template: `generator/general.md` — YAML file authoring
   - Evaluator template: `evaluator/prompt.md` — lightweight evaluation
   - Context files:
     - `site/web/app/plugins/wp-component-editor/configs/field-types/text.yaml` — common fields pattern
     - `site/web/app/plugins/wp-component-editor/configs/meta/section.yaml` — type-specific options for tabs (lines 542-555), repeater (lines 557-580), block-padding (lines 800-844), link (lines 846-890)
     - `src/types/index.ts` — TabsFieldOptions, RepeaterFieldOptions, BlockPaddingFieldOptions, LinkFieldOptions, MapFieldOptions, etc.
     - `src/dev/configs/showcase.yaml` — reference for compound field and WordPress field option structures

**Gotchas**:
- The field-type YAMLs use the existing editor's field types to define their forms (text fields for labels, repeaters for option lists, etc.). This is meta — the config editor uses the editor to edit configs for the editor.
- The `type` field is NOT included in the common fields block because the type is implicit in which YAML file was selected via the modal. The transformer will need to inject the type during save (Phase 5).
- Tabs and repeater field types have a `fields` repeater for subfield definition. In Phase 1 this is a basic repeater with label/handle/type. The recursive field-type picker integration happens in Phase 4.

### Phase 2: PHP Field-Type Discovery and Loading

**Goal**: Add PHP infrastructure to discover and load field-type YAML files from the plugin's bundled `configs/field-types/` directory. Update AdminPages to pass these configs to the React editor.

**Complexity**: 2hr
**Dependencies**: Phase 1

**Tasks**:

1. **cev2-2-1**: Add field-type loading and update AdminPages to pass field-type configs — 2hr
   - Files: Modify `site/web/app/plugins/wp-component-editor/includes/AdminPages.php` (renderEditorPage method, lines 194-250). Potentially add a loading method to `ConfigFileManager.php` or create a lightweight loader function.
   - Pattern: Follow ConfigFileManager's `listSections()` pattern (lines 82-126) for recursive YAML discovery. The field-type loader reads all `.yaml` files from the plugin's `configs/field-types/` directory and returns them as an array of parsed configs. AdminPages passes this array as JSON in the `data-config` script tag alongside (or replacing) the current meta-config.
   - Notes: The key architectural decision is how field-type configs are passed to React. Currently AdminPages loads a single meta-config YAML and serialises it as JSON in a `<script data-config>` tag (line 239). The new approach loads all field-type YAMLs and passes them as the `availableSections` equivalent in the page config. The React editor then uses these as the section configs for its ComponentList. AdminPages needs to distinguish between section editing mode (pass field-type configs) and content-type editing mode (pass section configs for multi-select). The `renderEditorPage()` method already branches on `$type` (line 197 vs 200) — extend this branching.
   - Integration points: `AdminPages::renderEditorPage()` at line 197 (section branch) and line 239 (JSON output). Plugin bootstrap at `wp-component-editor.php:31` where AdminPages is instantiated.
   - Validation: `make test` (PHP unit tests)
   - Generator template: `generator/general.md` — PHP code, not React
   - Evaluator template: `evaluator/prompt.md` — runs php-test validation
   - Context files:
     - `site/web/app/plugins/wp-component-editor/includes/AdminPages.php` — current rendering logic, especially renderEditorPage (lines 194-250) and renderEmptyState (lines 328-341)
     - `site/web/app/plugins/wp-component-editor/includes/ConfigFileManager.php` — listSections pattern (lines 82-126) for YAML discovery
     - `site/web/app/plugins/wp-component-editor/includes/ConfigLoader.php` — existing loader pattern for comparison
     - `site/web/app/plugins/wp-component-editor/tests/AdminPagesTest.php` — existing test patterns
     - `site/web/app/plugins/wp-component-editor/wp-component-editor.php` — plugin bootstrap (lines 24-44)

**Gotchas**:
- Field-type YAMLs are in the plugin directory, NOT the theme directory. The loader should use `plugin_dir_path()` or equivalent, not `get_template_directory()`. This is different from ConfigFileManager which is theme-scoped.
- The field-type configs need to be serialised as the PageTypeConfig format that the React editor expects. This likely means wrapping them in a structure with a `fields` array containing a single `sections`-type field whose `sections` array holds the field-type configs.

### Phase 3: Multi-Select Modal Variant

**Goal**: Extend ComponentSelectorModal with a multi-select toggle mode for content-type section picking.

**Complexity**: 4hr
**Dependencies**: None (can be built in parallel with Phase 1 and 2)

**Tasks**:

1. **cev2-3-1**: Add multi-select toggle mode to ComponentSelectorModal — 4hr
   - Files: Modify `src/components/ComponentSelectorModal.tsx` (lines 17-29 props, lines 41-54 state, lines 79-85 handleSelect, lines 161-185 render). Modify `src/components/ComponentGridItem.tsx` (lines 6-18 props, lines 29-61 render). Modify `src/components/ComponentListItem.tsx` (lines 6-18 props, lines 26-65 render). Create/modify test files.
   - Pattern: Add a `mode` prop to ComponentSelectorModalProps: `mode?: 'single-select' | 'multi-select'` (default `'single-select'`). In multi-select mode: track `selectedHandles: Set<string>` state. Cards toggle membership on click instead of calling onSelect immediately. Add `isSelected` prop to ComponentGridItem and ComponentListItem — when true, apply blue highlight styling (e.g., `ring-2 ring-primary bg-primary/5`). Add a "Done" button in the modal footer that calls a new `onDone?: (handles: string[]) => void` callback. Add `initialSelection?: string[]` prop for pre-selecting when reopening.
   - Notes: The single-select behaviour (current) must remain unchanged — this is used by the content editor and will also be used for field-type picking in Phase 4. Only add multi-select behaviour when `mode === 'multi-select'`. The Done button should show the count of selected items (e.g., "Done (3 selected)"). Search and category filters work identically in both modes. View mode toggle works identically.
   - Validation: `npm run test -- src/components/ComponentSelectorModal.test.tsx` and `npm run type-check`
   - Generator template: `generator/react-component.md` — modifying React components with JSX
   - Evaluator template: `evaluator/prompt.md` — full suite for .tsx changes
   - Context files:
     - `src/components/ComponentSelectorModal.tsx` — component being modified
     - `src/components/ComponentSelectorModal.test.tsx` — existing test patterns (482 lines)
     - `src/components/ComponentGridItem.tsx` — grid item being extended with isSelected
     - `src/components/ComponentListItem.tsx` — list item being extended with isSelected
     - `src/components/ComponentCard.tsx` — delete confirmation pattern (lines 56, 160-185) for reference on inline state toggle UI patterns

**Gotchas**:
- The modal currently resets search and category on selection (lines 83-84). In multi-select mode, these should NOT reset on toggle — only on Done or close.
- The popover image preview should work identically in both modes. Don't break it when adding toggle state.
- Test the interaction between view mode persistence (localStorage) and multi-select state. They should be independent.

### Phase 4: Section Config Edit Experience

**Goal**: Replace the showWhen-driven section editor with a field-type section list approach using ComponentList and field-type configs.

**Complexity**: 8hr
**Dependencies**: Phase 1, 2, 3

**IMPORTANT NOTE**: Phase 4 cannot do full end-to-end save/load round-trip testing because the ConfigTransformer (Phase 5) has not yet been updated to handle the new form shapes. The section config editing UI will work for adding/removing/editing field types within the editor, but saving to YAML and reloading will not produce correct results until Phase 5 completes. This is expected and deliberate — we build the UI first to discover the actual editor JSON shapes, then adapt the transformer. **Review should not flag the missing round-trip as a finding.** The Phase 4 review trigger in the spec exists to validate the architectural approach, not full functionality.

**Tasks**:

1. **cev2-4-1**: Wire up section config editing with field-type section list — 4hr
   - Files: Modify `site/web/app/plugins/wp-component-editor/includes/AdminPages.php` (renderEditorPage, lines 194-250 — change how config is structured for the React editor). Potentially modify `src/main.tsx` or `src/App.tsx` if the mount/init flow needs adjustment. The React editor should receive field-type configs as `availableSections` for its ComponentList.
   - Pattern: The existing content editor flow is: ConfigProvider receives PageTypeConfig → EditorStateProvider manages values → ComponentList renders sections with accordion cards → FieldRenderer renders fields. The config editor should follow the same flow but with field-type configs as the available sections. When a user adds a "text" field type, the editor creates a new section entry using the text field-type config, and the accordion card renders the text type's form (label, handle, description, placeholder, validation, etc.).
   - Notes: The key challenge is structuring the data so the existing React editor components work without modification. The field-type configs ARE section configs (same SectionConfig shape), so ComponentList, ComponentCard, FieldRenderer, and all field components should work out of the box. The AdminPages PHP needs to construct a PageTypeConfig where the top-level field is a `sections`-type field with `sections: [all field-type configs]`. The initial values (for editing an existing section config) come from ConfigTransformer::configToEditor() — but since the transformer hasn't been updated yet (Phase 5), initial value loading for existing configs will be incomplete in this phase.
   - Integration points: AdminPages::renderEditorPage() line 197 (section branch), line 212 (configToEditor call), line 239 (data-config output). React side: ConfigContext reads the data-config script tag.
   - Validation: `npm run type-check` and `npm run test` and `npm run build`. Browser test: navigate to config editor, open section edit page, verify field-type modal opens with categories and search, add a text field type, verify accordion renders with config form.
   - Generator template: `generator/react-component.md` — modifying React rendering flow
   - Evaluator template: `evaluator/prompt.md` — full suite + browser testing
   - Context files:
     - `site/web/app/plugins/wp-component-editor/includes/AdminPages.php` — renderEditorPage (lines 194-250), DOM contract
     - `src/contexts/ConfigContext.tsx` — how config is consumed by React, getSectionConfig, extractSectionConfigs
     - `src/components/ComponentList.tsx` — how sections render as accordion list (lines 178-226)
     - `src/components/fields/SectionsField.tsx` — how SectionsField wraps ComponentList (lines 28-37)
     - `src/components/AddComponentButton.tsx` — how modal is triggered for adding sections
     - `src/main.tsx` — production entry point, DOM mounting

2. **cev2-4-2**: Recursive nesting for tabs and repeater field types — 4hr
   - Files: The tabs and repeater field-type YAMLs (from cev2-1-4) define a `fields` repeater for subfield definition. This task replaces that basic repeater with a proper recursive section list — within the tabs/repeater accordion, users should see an "Add Field" button that opens the field-type picker modal, adding nested field-type accordions.
   - Pattern: Follow the recursive nesting pattern in `src/components/fields/ChildrenField.tsx` — ChildrenField renders a ComponentList, which renders ComponentCards, which render FieldRenderer, which can render another ChildrenField. The same pattern applies here: the tabs field-type's form includes a section-list area for subfields, and the repeater field-type does the same.
   - Notes: This may require changes to the tabs and repeater field-type YAMLs to use `type: children` or `type: sections` for the subfields area instead of a plain repeater. The exact approach depends on how cev2-4-1 structures the data. Tab definition needs: tab label, tab handle, and then a nested field list for the tab's content fields. Repeater definition needs: repeater options (maxEntries, minEntries, collapsible) and then a nested field list for the repeater's content fields.
   - Integration points: `src/components/fields/ChildrenField.tsx` for the recursive pattern. The tabs/repeater field-type YAML files from Phase 1.
   - Validation: `npm run type-check` and `npm run test` and `npm run build`. Browser test: add a tabs field type, define tabs within it, add fields within each tab via the modal.
   - Generator template: `generator/react-component.md` — React component nesting and rendering logic
   - Evaluator template: `evaluator/prompt.md` — full suite + browser testing
   - Context files:
     - `src/components/fields/ChildrenField.tsx` — recursive nesting pattern (ChildrenField → ComponentList → ComponentCard → FieldRenderer → ChildrenField)
     - `src/components/ComponentList.tsx` — how nested lists create independent DndContexts
     - `src/components/fields/RepeaterField.tsx` — existing repeater rendering pattern
     - `src/components/fields/SectionsField.tsx` — how sections field wraps ComponentList
     - `site/web/app/plugins/wp-component-editor/configs/field-types/tabs.yaml` — tabs field-type definition from Phase 1
     - `site/web/app/plugins/wp-component-editor/configs/field-types/repeater.yaml` — repeater field-type definition from Phase 1

**Gotchas**:
- The "type" field is implicit (determined by which field-type YAML was selected in the modal), not a dropdown in the form. The transformer (Phase 5) must inject the type when converting editor JSON to YAML config.
- Drag-and-drop should work at each nesting level independently (already handled by ComponentList's per-level DndContext pattern).
- Phase 4 review should focus on: does the UI render correctly? Can you add/remove/reorder field types? Does recursive nesting work? NOT: does save/load round-trip work (that's Phase 5).

### Phase 5: ConfigTransformer Update

**Goal**: Update the ConfigTransformer to handle the new field-type form shapes while maintaining YAML output fidelity.

**Complexity**: 6hr
**Dependencies**: Phase 4

**Tasks**:

1. **cev2-5-1**: Update ConfigTransformer for new field-type form shapes — 4hr
   - Files: Modify `site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php`. The current transformer has two directions: `editorToConfig()` (lines 31-52) converts editor JSON to YAML config, and `configToEditor()` (lines 65-86) converts YAML config back to editor JSON. Both have type-specific switch statements: `buildTypeOptionsForConfig()` (lines 247-471) and `unflattenTypeOptionsToEditor()` (lines 635-849).
   - Pattern: With purpose-built forms per field type, the editor JSON shape changes. Previously, all field types shared a single form with namespace-prefixed handles (numberMin, selectMultiple, etc.). Now each field type has its own form with direct handles (min, max, step for number; multiple, display, searchable for select). The transformer needs to: (a) in `editorToConfig()`, detect which field type each section represents (from the section handle or a type marker) and map its form values to the YAML structure; (b) in `configToEditor()`, detect the field type from the YAML's `type` property and map YAML values back to the appropriate field-type form handles; (c) inject the `type` property during editorToConfig since it's not a form field (it's implicit in the field-type selection).
   - Notes: The transformer may simplify significantly if field-type forms use handles that match the YAML structure directly (e.g., `min` instead of `numberMin`). In that case, type-specific options might be near-passthrough. However, some structural transformations will still be needed: validation repeater entries, adornment nesting, nested fields for tabs/repeater/children. The common fields (label, handle, description, showWhen, validation, adornment, triggersPreviewRefresh) transform identically regardless of field type — this logic can be shared.
   - Integration points: `ConfigFormHandler::handleSubmission()` line 59 calls `editorToConfig()`. `AdminPages::renderEditorPage()` line 212 calls `configToEditor()`.
   - Validation: `make test` (PHP unit tests — ConfigTransformerTest)
   - Generator template: `generator/general.md` — PHP code, no React
   - Evaluator template: `evaluator/prompt.md` — runs php-test validation
   - Context files:
     - `site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php` — full file, especially editorToConfig (lines 31-52), configToEditor (lines 65-86), buildTypeOptionsForConfig (lines 247-471), unflattenTypeOptionsToEditor (lines 635-849)
     - `site/web/app/plugins/wp-component-editor/tests/ConfigTransformerTest.php` — existing round-trip test patterns
     - `site/web/app/plugins/wp-component-editor/configs/field-types/text.yaml` — simple field-type form shape
     - `site/web/app/plugins/wp-component-editor/configs/field-types/select.yaml` — complex field-type form shape
     - `src/dev/configs/showcase.yaml` — reference for expected YAML output format
     - `site/web/app/themes/sage/resources/views/blocks/showcase.yaml` — if exists, actual theme section YAML for output verification

2. **cev2-5-2**: Update ConfigTransformer round-trip tests — 2hr
   - Files: Modify `site/web/app/plugins/wp-component-editor/tests/ConfigTransformerTest.php`. The existing tests verify round-trip fidelity: config → editor JSON → config → assert identical. These need updating to use the new form shapes.
   - Pattern: Follow the existing test pattern but with new data shapes. Each test should: (a) start with a valid section YAML config (the expected output), (b) transform to editor JSON via configToEditor, (c) transform back via editorToConfig, (d) assert the result matches the original. Cover all ~28 field types.
   - Notes: The round-trip tests are the primary validation that the transformer works correctly. They should cover: simple fields (text — common fields only), option-heavy fields (select — multiple, display, options array), nested fields (tabs — with subfield definitions), compound fields (block-padding — breakpoints, presets, defaults), WordPress fields (taxonomy — taxonomy, multiple, placeholder). Edge cases: empty optional fields, validation with all rule types, adornment with partial values (only pre icon, no post).
   - Validation: `make test` (specifically ConfigTransformerTest)
   - Generator template: `generator/general.md` — PHP test code
   - Evaluator template: `evaluator/prompt.md` — runs php-test validation
   - Context files:
     - `site/web/app/plugins/wp-component-editor/tests/ConfigTransformerTest.php` — existing test file to update
     - `site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php` — transformer being tested
     - `site/web/app/plugins/wp-component-editor/configs/field-types/select.yaml` — example form shape for test data construction

**Gotchas**:
- The `type` property injection is critical. The field-type YAML defines the form, but the type value comes from which field-type was selected in the modal (i.e., the section handle maps to the field type). The transformer must reliably extract this during editorToConfig.
- Validation rule values (minLength/maxLength numeric values) currently use namespace-prefixed handles (minLengthValue, maxLengthValue) with showWhen inside the validation repeater. This pattern may stay the same since it's within the validation repeater, not at the field level.
- The adornment tabs structure (pre/post with icon/text) is a common concern across all field types. Make sure the shared transform handles this correctly before testing individual types.

### Phase 6: Content-Type Edit Experience

**Goal**: Replace the content-type editor with a multi-select section picker using the modal variant from Phase 3.

**Complexity**: 6hr
**Dependencies**: Phase 3, Phase 5

**Tasks**:

1. **cev2-6-1**: Content-type section picker with multi-select modal — 4hr
   - Files: Modify `site/web/app/plugins/wp-component-editor/includes/AdminPages.php` (renderEditorPage content-type branch, line 200). Create or modify React components for the content-type editing experience. The content-type editor needs: top-level settings (preview switch, debounce number), and a section picker area that opens the multi-select modal.
   - Pattern: The content-type editor's React rendering differs from section editing. Instead of a ComponentList with editable accordion cards, it needs: (a) top-level config fields (preview, debounce — these already exist in the current meta-config at `configs/meta/content-type.yaml:41-51`), (b) a section picker that uses ComponentSelectorModal in multi-select mode, (c) a list display of selected sections as cards. The available sections for the modal come from ConfigFileManager::listSections() — PHP already does this via injectSectionOptions (AdminPages:274-295).
   - Notes: The multi-select modal (from Phase 3) handles the selection UX. This task handles: wiring the modal to the content-type editor, passing discovered sections as availableSections, managing the selected handles state, and the save flow that produces a handle list in the YAML output. The ConfigTransformer content-type path (`configType = 'content-type'`) needs to handle the new data shape — selected section handles rather than the current nested form structure.
   - Integration points: AdminPages::renderEditorPage() line 200 (content-type branch). AdminPages::injectSectionOptions() lines 274-295 for section discovery. ConfigFormHandler::handleSubmission() line 56 for type mapping.
   - Validation: `npm run type-check` and `npm run test` and `npm run build` and `make test`. Browser test: open content-type editor, click Add Sections, toggle sections in modal, click Done, verify selected sections appear as cards.
   - Generator template: `generator/react-component.md` — React component work for the content-type editor
   - Evaluator template: `evaluator/prompt.md` — full suite + browser testing
   - Context files:
     - `src/components/ComponentSelectorModal.tsx` — multi-select mode from Phase 3
     - `site/web/app/plugins/wp-component-editor/includes/AdminPages.php` — content-type rendering (line 200), injectSectionOptions (lines 274-295)
     - `site/web/app/plugins/wp-component-editor/configs/meta/content-type.yaml` — current content-type meta-config structure (lines 41-51 for settings, lines 105-113 for sectionsOptions)
     - `site/web/app/themes/sage/config/post-types/main.yaml` — expected output format (sections as handle list, lines 12-24)
     - `site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php` — content-type transformer path

2. **cev2-6-2**: Removable section card list with confirmation — 2hr
   - Files: Create a new component (or modify existing) for displaying selected sections as cards outside the modal. Each card shows the section's icon, label, and a remove button. Remove triggers a confirmation dialog following the existing delete confirmation pattern.
   - Pattern: Follow ComponentCard's inline confirmation pattern (src/components/ComponentCard.tsx:56, 160-185) — not a dialog, but inline state toggle where the trash icon is replaced by check/x buttons. The card display is simpler than ComponentCard (no accordion, no drag handle, no field rendering) — just icon, label, category badge, and remove action.
   - Notes: The card list should support reordering (drag-and-drop) since section order matters in the YAML output. Use the same dnd-kit pattern as ComponentList (lines 178-216). The list receives the current selection as an array of section handles, resolves each handle to its SectionConfig for display, and emits changes back to the parent.
   - Validation: `npm run test -- [new test file]` and `npm run type-check`
   - Generator template: `generator/react-component.md` — new React component
   - Evaluator template: `evaluator/prompt.md` — full suite for .tsx changes
   - Context files:
     - `src/components/ComponentCard.tsx` — inline delete confirmation pattern (lines 56, 160-185)
     - `src/components/ComponentList.tsx` — dnd-kit sortable pattern (lines 178-216)
     - `src/components/ComponentGridItem.tsx` — card rendering pattern (icon, label, category badge)

**Gotchas**:
- Section order matters — the handle list in the YAML is ordered. The card list and drag-and-drop must preserve and communicate order.
- The multi-select modal and the card list must stay in sync. Toggling a section off in the modal should remove it from the card list. Removing from the card list should untoggle it in the modal on next open.
- The content-type editor also has non-section fields (preview, debounce). These need to coexist with the section picker in the same form. The current meta-config structure handles this — the new approach needs equivalent handling.

### Phase 7: .wce.yml Onboarding Flow

**Goal**: Replace the static empty-state message with an interactive .wce.yml creation form.

**Complexity**: 2hr
**Dependencies**: None (independent, can be built alongside other phases)

**Tasks**:

1. **cev2-7-1**: Interactive .wce.yml creation form — 2hr
   - Files: Modify `site/web/app/plugins/wp-component-editor/includes/AdminPages.php` (renderEmptyState method, lines 328-341). Add a new form handler method or extend ConfigFormHandler. The form needs PHP server-side rendering (no React needed — this is a simple HTML form in the WordPress admin).
   - Pattern: Follow the existing AdminPages form pattern (renderEditorPage lines 229-233 for form action/nonce). The new form replaces the static message at lines 328-341 with: two text inputs (sections directory path, post-types directory path) with defaults, a submit button, nonce field, and capability check.
   - Notes: The PHP handler needs to: validate paths (no traversal, reasonable names), write `.wce.yml` to `get_template_directory() . '/.wce.yml'`, create the directories if they don't exist (`mkdir($dir, 0755, true)`), and redirect back to the same page (which will now show the configured state since isConfigured() will return true). Security: nonce verification, manage_options capability check, path validation matching ConfigFileManager::validatePath() pattern (lines 302-339). Default values: `resources/views/blocks` for sections, `config/post-types` for post-types.
   - Integration points: AdminPages::renderEmptyState() lines 328-341 (replace). ConfigFormHandler or new handler hooked to `admin_post_wce_create_config`. Plugin bootstrap wp-component-editor.php for hook registration.
   - Validation: `make test` (PHP tests). Browser test: deactivate .wce.yml (rename it), navigate to config editor, verify form appears with defaults, submit, verify file created and page shows configured state.
   - Generator template: `generator/general.md` — PHP form rendering and handler, no React
   - Evaluator template: `evaluator/prompt.md` — php-test + browser testing
   - Context files:
     - `site/web/app/plugins/wp-component-editor/includes/AdminPages.php` — renderEmptyState (lines 328-341), form pattern in renderEditorPage (lines 229-233)
     - `site/web/app/plugins/wp-component-editor/includes/ConfigFileManager.php` — validatePath pattern (lines 302-339), isConfigured check (lines 69-72)
     - `site/web/app/plugins/wp-component-editor/includes/ConfigFormHandler.php` — existing form handler pattern (nonce, capability, redirect)
     - `site/web/app/themes/sage/.wce.yml` — target file format
     - `site/web/app/plugins/wp-component-editor/wp-component-editor.php` — hook registration (lines 42-44)

**Gotchas**:
- Writing to the theme directory requires appropriate file permissions. The Docker environment should have this, but production environments may not. Add a clear error message if file writing fails due to permissions.
- The .wce.yml file uses Symfony YAML for writing (consistent with ConfigFileManager). Use `Yaml::dump()` not manual string concatenation.
- After creating .wce.yml, the directories may be empty. The config editor should handle empty directories gracefully (showing "No sections found" / "No content types found" rather than errors).

### Phase 8: Cleanup and Removal

**Goal**: Remove old meta-config YAMLs, namespace-prefix transformer logic, and any dead code from the previous config editor approach.

**Complexity**: 2hr
**Dependencies**: Phase 4, 5, 6

**Tasks**:

1. **cev2-8-1**: Remove old meta-configs and dead transformer logic — 2hr
   - Files: Delete `site/web/app/plugins/wp-component-editor/configs/meta/section.yaml` (1063 lines). Delete `site/web/app/plugins/wp-component-editor/configs/meta/content-type.yaml` (501 lines). Clean up ConfigTransformer.php — remove the namespace-prefix mapping code that handled the old showWhen-driven form handles (buildTypeOptionsForConfig lines 247-471 if fully replaced, unflattenTypeOptionsToEditor lines 635-849 if fully replaced). Remove any dead references to the old meta-config files in AdminPages or elsewhere.
   - Pattern: Follow the `refactors-replace` lesson — when replacing, remove the old approach entirely. Grep for references to `section.yaml` and `content-type.yaml` meta-config paths, `configs/meta/` directory references, and any namespace-prefixed handle names (numberMin, selectMultiple, etc.) to find dead code.
   - Notes: The showWhen mechanism itself (useFieldVisibility hook, showWhen property on fields) stays — it's used by the content editor and by fields within the config editor forms. Only the config-editor-specific showWhen cascading (the "pick a type from dropdown and fields appear" pattern) is being removed. Verify that no other code depends on the meta-config files before deletion.
   - Validation: `npm run type-check` and `npm run test` and `npm run build` and `make test`. Full validation suite to ensure nothing breaks.
   - Generator template: `generator/refactor.md` — refactoring with explicit removal of old approach
   - Evaluator template: `evaluator/prompt.md` — full suite evaluation
   - Context files:
     - `site/web/app/plugins/wp-component-editor/configs/meta/section.yaml` — file being removed
     - `site/web/app/plugins/wp-component-editor/configs/meta/content-type.yaml` — file being removed
     - `site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php` — code being cleaned up
     - `site/web/app/plugins/wp-component-editor/includes/AdminPages.php` — verify no remaining references to old meta-configs

**Gotchas**:
- Grep thoroughly for any references to the deleted files or the old handle names. The `configs/meta/` directory path may appear in test fixtures, documentation, or comments.
- The ConfigTransformer tests (updated in Phase 5) should already reference the new form shapes. Verify the old test cases are gone and don't reference deleted structures.

## Diagram Impact

- `architecture/overall-architecture.md`: affected by cev2-2-1, cev2-4-1 — the config editor mount path through AdminPages changes (field-type configs replace meta-config YAML). The AdminPages node needs updating to reflect the new data flow.
- `architecture/crud-operations.md` (status: outdated): potentially affected by cev2-4-1, cev2-6-1 — if this diagram covers config editor CRUD, it needs updating for the new field-type-based add flow and the section picker.
- `architecture/recursive-nesting.md`: affected by cev2-4-2 — the recursive nesting now applies at the config editing level too (tabs/repeater field types contain nested field pickers).

## Lesson Suggestions

- **Phase 1**: None — YAML authoring has low risk of known anti-patterns.
- **Phase 3**: `mock-referential-stability` — the multi-select modal adds new state (selectedHandles Set). Tests must use stable mock references for hooks that return objects to avoid infinite re-render loops in test environments.
- **Phase 4**: `acceptance-criteria` — Phase 4 has a known incomplete acceptance criterion (no round-trip testing). The review must be explicitly told this is expected. This lesson reinforces that acceptance criteria must verify what they claim to verify.
- **Phase 5**: `acceptance-criteria` — the round-trip tests are the critical validation. They must actually verify the stated goals (correct YAML output for all field types), not just pass superficially.
- **Phase 8**: `refactors-replace` — the cleanup phase must remove the old approach entirely. This lesson directly applies: don't keep both paths, don't leave dead code "just in case."

## NO_PRIOR_KNOWLEDGE_TEST Checklist

- [x] All patterns have file:line references from actual codebase
  - AdminPages::renderEditorPage (lines 194-250), ConfigTransformer::buildTypeOptionsForConfig (lines 247-471), ComponentSelectorModal props (lines 17-29), ComponentCard delete confirmation (lines 56, 160-185), etc.

- [x] No placeholders or TODOs in implementation steps
  - Every task has specific files, patterns, and integration points

- [x] Every task has executable validation command
  - `npm run type-check`, `npm run test -- [specific file]`, `npm run build`, `make test`, browser test scenarios described

- [x] Integration points mapped to specific files
  - AdminPages line 239 (data-config output), ConfigFormHandler line 59 (editorToConfig call), wp-component-editor.php lines 24-44 (bootstrap), ComponentSelectorModal lines 79-85 (handleSelect)

- [x] Gotchas documented with mitigation strategies
  - Phase 4 round-trip limitation, type injection in transformer, file permissions for .wce.yml, namespace-prefix removal scope

- [x] External dependencies have versions specified
  - No new external dependencies — all work uses existing libraries

- [x] Edge cases listed with test approaches
  - Empty optional fields in transformer, partial adornment values, empty directories after .wce.yml creation, section order preservation in content-type picker

- [x] Template selections have rationale
  - Each task includes generator and evaluator template with explanation

- [x] Context files reference actual codebase paths
  - All paths verified via codebase exploration (ConfigTransformer.php, AdminPages.php, ComponentSelectorModal.tsx, etc.)

## Codebase Patterns Identified

- **Config editor mount pattern**: AdminPages::renderEditorPage() loads config YAML, serialises as JSON in `<script data-config>` tag, mounts React on `.cf-section-editor__root`. Same DOM contract as MetaBox for content editing.
- **Field discovery pattern**: ConfigFileManager::listSections() does recursive directory iteration for `.yaml/.yml` files, extracting handle/label/category. Same pattern reusable for field-type discovery.
- **Transformer bidirectional pattern**: ConfigTransformer has paired methods for each direction (buildTypeOptionsForConfig ↔ unflattenTypeOptionsToEditor, transformValidationToConfig ↔ transformValidationToEditor). Round-trip tests verify fidelity.
- **Modal selection pattern**: ComponentSelectorModal receives `availableSections: SectionConfig[]`, renders grid/list with search/filter, calls `onSelect(config)` on selection. The SectionConfig shape (handle, label, icon, description, category, fields) is the universal item interface.
- **Delete confirmation pattern**: ComponentCard uses inline state toggle (isConfirmingDelete boolean) replacing action buttons with confirm/cancel icons. No dialog component involved.
- **Recursive nesting pattern**: ComponentList → ComponentCard → ComponentBody → FieldRenderer → ChildrenField/SectionsField → ComponentList. Each level gets independent DndContext.

## Deviation Budget

**Expected deviations**: 3-4 per 15 tasks (20-25%)
**Reasoning**: This is a refactor of an existing feature with well-understood infrastructure. The main unknowns are around the transformer simplification (Phase 5) and how exactly the React editor consumes field-type configs as section configs (Phase 4). Phases 1-3 and 7-8 have low deviation risk. Phases 4-6 have higher risk because they involve novel wiring between existing components.

## Dependencies & Integration Points

**External dependencies**: None new. All work uses existing libraries (React, dnd-kit, Radix UI, Symfony YAML).

**Integration points**:
- `AdminPages::renderEditorPage()` lines 194-250: where the React editor is mounted with config data
- `ConfigFormHandler::handleSubmission()` line 59: where editor JSON is transformed to YAML
- `ConfigTransformer::editorToConfig()` lines 31-52: the editor→YAML transformation entry point
- `ConfigTransformer::configToEditor()` lines 65-86: the YAML→editor transformation entry point
- `ComponentSelectorModal` lines 17-29: the modal props interface being extended
- `wp-component-editor.php` lines 24-44: plugin bootstrap where classes are instantiated and hooked

## Risk Assessment

**High risk areas**:
- ConfigTransformer update (Phase 5) — the transformer is 1000+ lines of bidirectional mapping logic. Restructuring it without breaking round-trip fidelity requires careful testing. Mitigation: comprehensive round-trip tests in cev2-5-2.
- Phase 4 section config wiring — making the existing React editor components work with field-type configs as section configs requires the data to be structured exactly right. Mitigation: build incrementally, validate in browser after each change.

**Unknown complexity**:
- How much the transformer actually simplifies. It could be a 50% reduction if forms map closely to YAML, or minimal reduction if structural transformations are still needed. We'll learn in Phase 5.
- Whether tabs/repeater recursive nesting (cev2-4-2) requires changes to existing React components or just YAML config structure. We'll learn when we wire it up.

## Success Criteria

- [ ] Section configs can be created and edited using the field-type section list modal
- [ ] Content-type configs can be edited using the multi-select section toggle modal
- [ ] Tabs and repeater field types support recursive nesting
- [ ] .wce.yml onboarding flow creates a working config file from the admin UI
- [ ] Old meta-config YAMLs and namespace-prefix transformer logic are removed
- [ ] All ConfigTransformer round-trip scenarios produce correct output
- [ ] All validations passing (type-check, lint, test, build, php-test)
- [ ] No regression in existing content editing functionality

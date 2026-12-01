# Feature: WordPress Component Editor (v1)

## Problem Statement

WordPress content traditionally lives as HTML in the database, tightly coupled to presentation layers. This creates significant challenges when migrating away from WordPress or maintaining content across different rendering systems. The goal is to build a component-based page editor that stores structured JSON data while keeping component definitions in git-versioned YAML files.

This approach decouples content from presentation, aligns with modern headless CMS patterns (similar to Contentful, Strapi), and makes content truly portable. Unlike Gutenberg blocks which embed HTML and are WordPress-specific, this system stores pure structured data that can be rendered by any templating system.

The editor will be built as a standalone React application first, allowing for rapid development and testing without WordPress overhead. In a future phase, it will be wrapped as a WordPress plugin.

## Epistemic Humility

### What We Know (HIGH confidence)

- The data layer architecture is proven through existing `sectionsDataLayer.ts` implementation with comprehensive tests covering reconciliation, CRUD operations, and lost values tracking
- TypeScript types need formal definition but the structure is clear from existing code (Section, Field, SectionConfig patterns)
- Three field types for v1 scope: text (string input), email (string with validation), children (recursive section nesting)
- Validation must be non-blocking because WordPress autosave is automatic and cannot be gated by validation state
- shadcn/ui provides accessible component primitives, Tailwind handles styling, both are well-documented
- dnd-kit supports nested drag-and-drop with same-layer reordering constraint
- YAML configs convert to JSON at runtime, passed as JavaScript globals in WordPress or direct imports in standalone mode
- Children fields use `sections?: SectionConfig[]` to reference available nested section types, creating recursive accordion UI

### What We're Assuming (MEDIUM confidence)

- WordPress autosave detects hidden input value changes automatically without custom integration code—needs validation during plugin integration phase
- Single hidden input field will accommodate JSON for pages with 30-50 components—may need multi-field optimization if WordPress meta field size limits are reached
- Accordion UI with inline field editing scales well to realistic page sizes (20-30 components, 3-4 nesting levels)—needs testing with actual content
- dnd-kit handles nested sortable within same-layer constraint smoothly—implementation complexity and performance characteristics unknown until built
- Component selector modal with grid layout, search, and category filtering provides adequate discoverability—may need UX refinement based on user feedback
- Children fields with `multiple: false` visually differentiate single nested sections from arrays effectively—design treatment needs validation
- React Context or Zustand provides sufficient state management without performance issues in deeply nested structures

### What We Don't Know (Questions to resolve)

- What are WordPress's actual meta field size limits? At what JSON size do we trigger storage issues requiring multi-field approach?
- How does drag-and-drop performance degrade with very large sections arrays (50+ components) or deep nesting (5+ levels) in real browser environments?
- Will users intuitively understand same-layer drag-and-drop constraint, or will they attempt cross-layer dragging and encounter confusion?
- Should component selector use grid modal, command palette (cmdk), or both? What's the right balance for new users vs power users?
- How should validation warnings surface for deeply nested fields—inline only, summary banner, both, or drill-down approach?
- Should source view be read-only JSON display or allow manual editing? Editable adds complexity but may help developers debug config issues
- How does WordPress autosave handle rapid state changes if user is actively editing multiple fields? Are there debouncing concerns?
- What's the optimal reconciliation strategy—always on load, cached with invalidation, or lazy on first interaction?

### How We'll Learn

- Build standalone app with mock data representing realistic complexity (30+ components, 3-4 nesting levels, various field types)
- Performance benchmark drag-and-drop with large sections arrays (50+ items) and measure frame rates during drag operations
- Conduct user testing with content editors to validate accordion UI patterns, component selector UX, and field editing workflows
- WordPress integration testing to measure autosave behavior, hidden input size limits, and meta field storage characteristics
- Monitor reconciliation performance on initial load with various config change scenarios (added fields, removed fields, template path changes, lost values)
- Collect feedback on lost values visibility in source view—is it helpful for developers or confusing noise?
- Test accessibility with keyboard-only navigation and screen reader users to validate ARIA patterns in shadcn/ui components
- Review during implementation at checkpoints: after Phase 8 (children field complete), after Phase 12 (validation complete), after Phase 15 (all testing done)

### Assumption Validation Log

| ID | Assumption | Initial Status | Current Status | Validated When | Validation Method | Outcome |
|---|---|---|---|---|---|---|
| A1 | WordPress autosave automatically detects hidden input changes | Assumed (medium confidence) | Pending | During WordPress plugin integration | Integration testing with WP autosave | - |
| A2 | Single hidden input field sufficient for 30-50 components | Assumed (medium confidence) | Pending | During standalone app testing with realistic data | Test with large JSON payloads, measure field size | - |
| A3 | Accordion UI scales to 20-30 components without UX issues | Assumed (medium confidence) | Pending | After Phase 6 complete | User testing with content editors | - |
| A4 | dnd-kit handles nested same-layer reordering smoothly | Assumed (medium confidence) | Pending | After Phase 9 complete | Performance testing with 50+ components | - |
| A5 | Component selector modal with grid provides adequate UX | Assumed (medium confidence) | Pending | After Phase 7 complete | User testing with component discovery tasks | - |
| A6 | Children field `multiple: false` visually differentiates single vs array | Assumed (medium confidence) | Pending | After Phase 8 complete | Visual design review and user testing | - |
| A7 | React Context sufficient for state management | Assumed (high confidence) | Pending | After Phase 3 complete | Performance profiling with nested state updates | - |

## Implementation Phases

| # | Phase | Description | Status | Depends | Plan |
|---|-------|-------------|--------|---------|------|
| 1 | Type Definitions | Formalize TypeScript types for Section, Field, SectionConfig, PageTypeConfig, ValidationError with updated children field architecture | pending | - | complete |
| 2 | Project Setup | Initialize Vite + React 19.2 + TypeScript project with shadcn/ui, Tailwind, dnd-kit, Vitest | pending | 1 | complete |
| 3 | State Management | Implement Context providers for config, editor state, validation using React 19 patterns | pending | 1, 2 | complete |
| 4 | Field Components | Build TextField and EmailField with inline validation display using shadcn/ui Input | pending | 3 | complete |
| 5 | Component Card | Build accordion ComponentCard with expand/collapse, header (icon, label, drag handle), actions (duplicate, remove) using shadcn/ui Accordion | pending | 3, 4 | complete |
| 6 | Component List | Build ComponentList rendering multiple ComponentCards with same-layer context | pending | 5 | complete |
| 7 | Component Selector | Build modal with grid layout, search bar, category filter, add component action using shadcn/ui Dialog | pending | 3 | complete |
| 8 | Children Field | Build ChildrenField supporting both single (multiple: false) and array (multiple: true) modes with recursive ComponentList rendering and per-field component selector | pending | 6, 7 | complete |
| 9 | Drag-and-Drop | Integrate dnd-kit SortableContext for same-layer reordering at all nesting levels | pending | 6 | complete |
| 10 | Hidden Input Sync | Implement hidden input component that serializes state to JSON on every change | pending | 3 | complete |
| 11 | Source View | Build source view toggle and readonly JSON textarea display with syntax highlighting | pending | 3, 10 | complete |
| 12 | Validation Logic | Implement validation provider with required and email rules, run on field blur and initial load | pending | 3, 4 | complete |
| 13 | Reconciliation Integration | Wire up reconciliation on app initialization using existing sectionsDataLayer functions | pending | 3 | complete |
| 14 | Dev Harness | Create standalone dev environment with mock YAML configs loaded via imports, example section configs | pending | 2 | complete |
| 15 | Testing | Write component tests for all UI components and integration tests for full workflows using Vitest and React Testing Library | pending | 4-13 | complete |
| 16 | Documentation | Write README with setup instructions, architecture overview, type system documentation, development guide | pending | 1-15 | complete |

## Requirements

### Core Workflow

Users add components to a page by clicking an "Add Component" button which opens a modal displaying available components in a grid layout. The grid is searchable by component title and filterable by category string. When a component is selected from the modal, it's added to the page and appears as an accordion item in the component list.

Each accordion item shows the component's icon and label when collapsed. Users click to expand and see field inputs inline within the accordion body. All field edits happen in place without switching views or opening sidebars.

Components can be reordered via drag-and-drop, but only within their current nesting layer. A root-level component can be dragged among other root components. A nested component within a children field can be dragged among its siblings but not moved to a different parent or layer.

Each component has action buttons for duplicate and remove operations. Duplicate creates a copy of the component with all current field values. Remove deletes the component after confirmation (or without confirmation based on UX decision during implementation).

All state changes (add, remove, move, duplicate, field update) immediately serialize the current sections array to JSON and update a hidden input field. WordPress autosave detects this change and saves automatically without custom integration.

### Field Types

The system supports three field types in v1.

**Text fields** accept any string input with optional required validation. They render as single-line text inputs using shadcn/ui Input component. When validation fails, an inline error message appears below the input.

**Email fields** accept string input with required validation and email format validation. They render identically to text fields but apply email regex validation. Invalid emails show inline error messages but do not block input or saving.

**Children fields** nest additional sections using a recursive pattern. The field configuration includes `sections?: SectionConfig[]` which defines available section types that can be added within this field. Children fields also have a `multiple: boolean` flag.

When `multiple: false`, the field contains a single nested section. The UI shows the nested section's accordion card directly without "Add", "Duplicate", or "Remove" buttons, and without drag handles. This creates visual encapsulation for one-to-one relationships.

When `multiple: true`, the field contains an array of nested sections. The UI shows a full component list with "Add Component" button, drag handles, and all CRUD actions. This is identical to the root-level UI but scoped to that field's context.

When the "Add Component" button is clicked within a children field, if the `sections` array contains only one section config, that section is added directly without showing the modal. If multiple section configs are available, the component selector modal opens filtered to show only those section types.

### Validation

Validation is non-blocking throughout the system. When a required field is empty, or when an email field contains invalid format, an inline warning appears next to the field using red text and an icon. However, the user can continue editing other fields, and WordPress autosave will still persist the current state regardless of validation errors.

Validation runs on field blur events (when user tabs away or clicks elsewhere) and on initial page load during reconciliation. Validation does not run on every keystroke to avoid visual noise during typing.

Each field can have multiple validation rules defined in its config. For v1, supported rules are `required` (field must have non-empty value) and `email` (field must match email regex pattern). Each rule can optionally define a custom error message, otherwise a default message is shown.

Validation errors are tracked in a ValidationProvider context with the structure `ValidationError[]` containing field path, message, and rule type. The UI queries this array to display inline errors next to each field.

### Config Management

On page load, the React app receives a compiled PageTypeConfig containing all available section configs for that page type. The config also includes the current page data (sections array) from the hidden input's initial value.

During initialization, the app runs reconciliation using the `reconcileSections` function from `sectionsDataLayer`. Reconciliation performs several operations:

- Preserves existing field values that match the current config schema
- Moves values that no longer match the config to `lostValues` property
- Attempts to reapply lost values to empty fields (if a field was removed and then re-added)
- Updates template paths when a section config's templatePath changes for a given handle
- Preserves entire sections that no longer exist in config as "lost sections" with all values in lostValues

Categories are simple string properties on SectionConfig used purely for UI filtering in the component selector. They have no semantic meaning in the data model.

Template paths are optional on SectionConfig because nested sections may not have their own templates (they're rendered within parent templates). Root-level sections typically have templatePath values for Blade rendering.

### Source View

Users can toggle between visual editing mode and source view using a button in the editor toolbar. When source view is active, the component list and all field inputs are replaced by a textarea displaying the raw JSON structure of the sections array.

For v1, source view is read-only. Users can inspect the JSON structure, see lost values explicitly, and copy the JSON for debugging, but cannot edit the JSON directly. Manual editing adds complexity around parsing errors, validation, and reconciliation that can be deferred.

The source view textarea should have syntax highlighting for JSON to improve readability. The lost values are visible in their preserved structure, helping developers understand what data was orphaned by config changes.

### State Persistence

The React app maintains a single source of truth: the sections array managed by EditorStateProvider. Every state mutation (add, remove, move, duplicate, updateField) uses the immutable update functions from `sectionsDataLayer` which leverage Immer's `produce`.

After each state change, a useEffect hook in the HiddenInput component serializes the current sections array to JSON string and updates the hidden input's value. This triggers WordPress's autosave mechanism automatically.

The hidden input field is a standard HTML input with `type="hidden"`. Its name attribute should be something like `wp_component_editor_data` (exact name determined during plugin integration). The value is a JSON string, not a JavaScript object.

For the standalone development version, the hidden input still exists and updates, but there's no WordPress autosave. The dev harness can log value changes or provide manual save/load buttons for testing.

## Architecture Overview

### Component Hierarchy

```
App
├── ConfigProvider (loads PageTypeConfig, provides read-only config context)
├── EditorStateProvider (manages sections: Section[], provides CRUD operations)
│   └── ValidationProvider (tracks ValidationError[], runs validation on state changes)
│       ├── EditorToolbar
│       │   ├── AddComponentButton (opens ComponentSelectorModal for root level)
│       │   └── SourceViewToggle (switches between visual and JSON view)
│       │
│       ├── ComponentList (when not in source view)
│       │   └── ComponentCard (accordion item, recursive)
│       │       ├── ComponentHeader (collapsed state)
│       │       │   ├── DragHandle (dnd-kit useSortable)
│       │       │   ├── Icon + Label
│       │       │   └── ComponentActions (duplicate, remove buttons)
│       │       │
│       │       └── ComponentBody (expanded state via Accordion)
│       │           └── FieldRenderer (switch on field.type)
│       │               ├── TextField (Input + ValidationError display)
│       │               ├── EmailField (Input + ValidationError display)
│       │               └── ChildrenField (recursive)
│       │                   ├── if multiple: false
│       │                   │   └── ComponentCard (single, no CRUD UI)
│       │                   └── if multiple: true
│       │                       ├── AddComponentButton (scoped to field's sections)
│       │                       └── ComponentList (nested, new sortable context)
│       │
│       ├── SourceView (when source view active)
│       │   └── Textarea (readonly, JSON.stringify with indent)
│       │
│       ├── ComponentSelectorModal
│       │   ├── SearchBar (filter by label)
│       │   ├── CategoryFilter (filter by category string)
│       │   └── ComponentGrid
│       │       └── ComponentGridItem (clickable card per section config)
│       │
│       └── HiddenInput (syncs sections to hidden input.value on change)
```

### State Management Strategy

Use React 19 Context API with three providers forming a nested hierarchy:

**ConfigProvider** holds the `PageTypeConfig` loaded on initialization. This is read-only after initial load. It provides `useSectionConfigs()` hook to access available section definitions at any nesting level.

**EditorStateProvider** manages the mutable `sections: Section[]` state. It provides:
- `sections` - current state
- `addSection(path, sectionHandle, afterIndex?)` - adds section at path
- `removeSection(path, index)` - removes section at path
- `duplicateSection(path, index)` - duplicates section at path
- `moveSection(path, fromIndex, toIndex)` - reorders within layer
- `updateField(path, value)` - updates field value
- `reconcile(initialSections)` - runs reconciliation on load

These functions wrap the `sectionsDataLayer` exports and trigger state updates.

**ValidationProvider** runs validation whenever `sections` state changes. It maintains `errors: ValidationError[]` and provides `getFieldErrors(path)` to query errors for a specific field path. Validation rules are read from the config and applied to current field values.

Alternative consideration: Zustand could simplify this by eliminating Context boilerplate, but React 19's Context performance improvements make it viable. Choose based on developer preference during implementation.

### Key Libraries

- **React 19.2**: UI framework with latest Context performance improvements
- **TypeScript 5.x**: Type safety and developer experience
- **Immer**: Immutable state updates (already used in sectionsDataLayer)
- **dnd-kit**: Drag-and-drop with nested sortable support
- **shadcn/ui**: Accessible component primitives (Button, Dialog, Accordion, Input, Label)
- **Tailwind CSS**: Utility-first styling
- **Vite**: Build tool and dev server with fast HMR
- **Vitest**: Testing framework matching existing test setup
- **React Testing Library**: Component testing utilities
- **js-yaml** (dev only): Parse YAML configs in standalone mode

Optional future additions:
- **cmdk**: Command palette for power users
- **react-json-view**: Enhanced JSON display in source view
- **lucide-react**: Icon library for component icons

### Data Flow

**Initialization Flow:**
1. App loads, reads config (from globals in WP, from imports in standalone)
2. ConfigProvider initializes with PageTypeConfig
3. HiddenInput reads initial value from DOM
4. EditorStateProvider calls reconcile(initialValue) with config
5. Reconciliation returns updated sections array (lost values preserved, template paths updated)
6. State initialized, ValidationProvider runs initial validation
7. UI renders component list from state

**User Interaction Flow:**
1. User performs action (add, edit field, drag, duplicate, remove)
2. EditorStateProvider function called (e.g., updateField(path, value))
3. Function uses sectionsDataLayer (Immer produce) to create new state
4. State update triggers React re-render
5. ValidationProvider effect runs, recalculates errors
6. HiddenInput effect runs, serializes new state to JSON
7. Hidden input value changes
8. WordPress autosave detects change (WP mode) or dev harness logs it (standalone mode)

**Component Selector Flow:**
1. User clicks "Add Component" (root level or within children field)
2. ComponentSelectorModal opens with filtered section configs
3. If only one section available, skip modal and add directly
4. User searches/filters and clicks a section
5. Modal calls `addSection(currentPath, selectedHandle, afterIndex)`
6. New section created with empty values from config
7. State updates, UI re-renders with new accordion item

**Drag and Drop Flow:**
1. User starts dragging a ComponentCard via drag handle
2. dnd-kit tracks drag over sortable context (same layer only)
3. User drops at new position
4. onDragEnd calls `moveSection(currentPath, fromIndex, toIndex)`
5. sectionsDataLayer updates order properties
6. State updates, UI re-renders in new order

### Path-Based Navigation

Paths are arrays of `(string | number)[]` that navigate the nested structure:
- `[]` - root level
- `[0]` - first section at root
- `[0, 'hero_content']` - field 'hero_content' in first section
- `[0, 'hero_content', 1]` - second item in array at that field
- `[0, 'hero_content', 1, 'nested_field']` - field in nested section

Numbers represent array indices. Strings represent field handles. The sectionsDataLayer functions handle path navigation internally.

## Data Models

### TypeScript Type Definitions

```typescript
// Field type discriminators
type FieldType = 'text' | 'email' | 'children'

// Validation rules
interface ValidationRule {
  type: 'required' | 'email'
  message?: string // Optional custom error message
}

// Section configuration from YAML
interface SectionConfig {
  label: string // Display name
  handle: string // Unique identifier for this section type
  templatePath?: string // Optional Blade template path (required for root sections, optional for nested)
  category: string // For component selector filtering
  icon?: string // Optional icon identifier for UI
  fields: SectionConfigField[]
}

// Field configuration within a section
interface SectionConfigField {
  label: string // Display name
  handle: string // Unique identifier within this section
  type: FieldType
  description?: string // Help text shown near field
  validation?: ValidationRule[]

  // Only for children type
  sections?: SectionConfig[] // Available section types for this children field
  multiple?: boolean // true = array of sections, false = single nested section
}

// Page type config passed to React app
interface PageTypeConfig {
  sections: SectionConfig[] // All available section types for this page type
}

// Runtime field value (union type)
type Field = string | Section | Section[]

// Runtime section instance (stored in JSON)
interface Section {
  handle: string
  templatePath?: string // Updated via reconciliation when config changes
  order?: number // For sorting, updated by moveSection
  values?: Record<string, Field> // Current field values
  lostValues?: Record<string, Field> // Orphaned data from config changes
}

// Validation error
interface ValidationError {
  fieldPath: (string | number)[] // Path to field in nested structure
  message: string // Error message to display
  rule: ValidationRule['type'] // Which rule failed
}
```

### Example Config Structure (YAML)

```yaml
# Root-level section with template path
label: Hero Section
handle: hero
templatePath: sections.hero
category: heroes
icon: layout-hero
fields:
  - label: Heading
    handle: heading
    type: text
    validation:
      - type: required
        message: Heading is required

  - label: Subheading
    handle: subheading
    type: text

  - label: Contact Email
    handle: email
    type: email
    validation:
      - type: required
      - type: email

---

# Section with children field (multiple sections)
label: Tabs Container
handle: tabs_container
templatePath: sections.tabs
category: layout
fields:
  - label: Container Title
    handle: title
    type: text

  - label: Tabs
    handle: tabs
    type: children
    multiple: true
    sections:
      - label: Tab
        handle: tab
        # No templatePath - rendered within parent
        category: layout
        fields:
          - label: Tab Title
            handle: tab_title
            type: text
            validation:
              - type: required
          - label: Tab Content
            handle: tab_content
            type: text

---

# Section with single nested section (multiple: false)
label: Call to Action
handle: cta
templatePath: sections.cta
category: content
fields:
  - label: CTA Text
    handle: text
    type: text

  - label: Button Settings
    handle: button
    type: children
    multiple: false
    sections:
      - label: Button
        handle: button_config
        category: content
        fields:
          - label: Button Text
            handle: text
            type: text
          - label: Button URL
            handle: url
            type: text
```

### Example Runtime Data (JSON)

```json
{
  "sections": [
    {
      "handle": "hero",
      "templatePath": "sections.hero",
      "order": 0,
      "values": {
        "heading": "Welcome to Our Site",
        "subheading": "We build amazing things",
        "email": "contact@example.com"
      }
    },
    {
      "handle": "tabs_container",
      "templatePath": "sections.tabs",
      "order": 1,
      "values": {
        "title": "Features",
        "tabs": [
          {
            "handle": "tab",
            "order": 0,
            "values": {
              "tab_title": "Feature One",
              "tab_content": "Description of feature one"
            }
          },
          {
            "handle": "tab",
            "order": 1,
            "values": {
              "tab_title": "Feature Two",
              "tab_content": "Description of feature two"
            }
          }
        ]
      }
    },
    {
      "handle": "cta",
      "templatePath": "sections.cta",
      "order": 2,
      "values": {
        "text": "Get started today",
        "button": {
          "handle": "button_config",
          "values": {
            "text": "Sign Up",
            "url": "/signup"
          }
        }
      }
    }
  ]
}
```

## Testing Strategy

### Unit Tests (Vitest)

Expand existing `sectionsDataLayer.test.ts` to cover additional edge cases:
- Test reconciliation with template path changes
- Test path navigation with 5+ nesting levels
- Test section addition when sections array has only one config (auto-add without modal)
- Test lost values reapplication with children fields

Create new unit test files:
- `validation.test.ts` - Test required and email validation rules, custom error messages
- `paths.test.ts` - Test path construction and navigation for deeply nested structures

### Component Tests (Vitest + React Testing Library)

Test each component in isolation with mocked dependencies:

**Field Components:**
- `TextField.test.tsx` - Render, input change, blur event, validation display
- `EmailField.test.tsx` - Same as TextField plus email validation
- `ChildrenField.test.tsx` - Test both multiple modes, nested rendering

**UI Components:**
- `ComponentCard.test.tsx` - Expand/collapse, drag handle present, action buttons
- `ComponentList.test.tsx` - Render multiple cards, pass correct paths
- `ComponentSelectorModal.test.tsx` - Search filtering, category filtering, selection
- `SourceView.test.tsx` - JSON display with proper formatting

**State Components:**
- `EditorStateProvider.test.tsx` - Test all CRUD operations update state correctly
- `ValidationProvider.test.tsx` - Test validation runs on state change, errors tracked
- `HiddenInput.test.tsx` - Test serialization to JSON on state change

### Integration Tests (Vitest + React Testing Library)

Test complete user workflows with full app rendering:

**Add Component Workflow:**
1. Render app with empty initial state
2. Click "Add Component" button
3. Modal opens with grid of available sections
4. Type in search bar, verify filtering works
5. Select category, verify filtering works
6. Click a component card
7. Modal closes, new accordion item appears
8. Verify hidden input value updated with new section

**Edit Field Workflow:**
1. Render app with existing section
2. Expand accordion to see fields
3. Type into TextField
4. Blur field
5. Verify validation runs if applicable
6. Verify hidden input updated with new value

**Nested Children Workflow:**
1. Render app with section containing children field (multiple: true)
2. Expand section accordion
3. Within children field, click "Add Component"
4. Modal opens filtered to field's sections
5. Add nested section
6. Expand nested section, edit field
7. Verify path-based updates work correctly
8. Verify hidden input contains nested structure

**Drag and Drop Workflow:**
1. Render app with multiple sections at root
2. Drag second section to first position
3. Verify visual reorder happens
4. Verify state updated with new order
5. Verify hidden input reflects new order
6. Test dragging nested section within children field
7. Verify cross-layer dragging is prevented

**Source View Workflow:**
1. Render app with existing sections
2. Click source view toggle
3. Verify textarea appears with JSON
4. Verify JSON is formatted (indented)
5. Verify lost values visible if present
6. Toggle back to visual view
7. Verify component list renders again

**Validation Workflow:**
1. Render app with section containing required field
2. Expand section, leave required field empty
3. Blur field
4. Verify inline error appears
5. Fill field with value
6. Blur field
7. Verify error clears
8. Verify hidden input still updates despite validation errors

### Manual Testing Checklist

During development, manually test these scenarios:

**Performance:**
- Load page with 50+ components, verify scroll performance
- Drag and drop in large list, verify no lag
- Deeply nested structure (5 levels), verify no sluggishness

**Accessibility:**
- Tab through entire UI, verify focus order makes sense
- Expand/collapse accordion with keyboard (Enter/Space)
- Navigate component selector with keyboard
- Test with screen reader (NVDA/JAWS), verify ARIA labels

**Edge Cases:**
- Load with malformed JSON in hidden input (error handling)
- Load with config mismatch (handle in data doesn't exist in config)
- Rapidly add/remove components (state consistency)
- Add section when sections array is empty (auto-add logic)

**Responsive:**
- Test on mobile viewport (accordion should stack)
- Test on tablet viewport
- Component selector modal usable on small screens

**WordPress Integration (Future):**
- Create new page, verify hidden input exists
- Edit page, verify data loads correctly
- Autosave triggers after edits
- Manual save works
- Preview shows correct data
- Publish and view front-end rendering

## Acceptance Criteria

The v1 implementation is considered complete and ready for user testing when all of the following criteria are met:

**Component Addition:**
1. Users can click "Add Component" button at root level and within children fields
2. Component selector modal opens showing grid of available sections
3. Search bar filters sections by label in real-time
4. Category filter shows only sections matching selected category
5. Clicking a section card adds it to the page and closes modal
6. When children field has only one available section, clicking "Add" directly creates that section without modal
7. Newly added sections appear in accordion list with correct icon and label

**Field Editing:**
8. Users can expand accordion to see fields inline
9. Text fields render as shadcn/ui Input components
10. Email fields render as shadcn/ui Input components
11. Typing in fields updates internal state
12. Required validation shows inline error when field is empty and blurred
13. Email validation shows inline error when format is invalid and blurred
14. Validation errors do not prevent continued editing or autosave

**Children Fields:**
15. Children fields with `multiple: false` render single nested section without CRUD buttons or drag handles
16. Children fields with `multiple: true` render array of sections with full UI (add, duplicate, remove, drag)
17. Nested sections render in accordion pattern identical to root level
18. Adding sections within children field correctly scopes to that field's available sections
19. Paths are correctly calculated for nested field updates

**Drag and Drop:**
20. Users can drag components by drag handle
21. Visual feedback shows valid drop zones (same layer only)
22. Dropping reorders components within their layer
23. Order property updates correctly
24. Cannot drag component to different nesting layer (prevented or no-op)
25. Drag and drop works at root level and within nested children fields

**Component Actions:**
26. Duplicate button creates exact copy of section with all field values
27. Remove button deletes section (with or without confirmation based on implementation choice)
28. All actions update hidden input immediately

**State Persistence:**
29. Hidden input exists in DOM with correct name attribute
30. Hidden input value is valid JSON string
31. Every state change updates hidden input value
32. JSON structure matches Section[] type definition
33. Lost values are preserved in JSON structure

**Source View:**
34. Source view toggle button exists in toolbar
35. Clicking toggle replaces component list with textarea
36. Textarea displays formatted JSON (indented, readable)
37. Lost values are visible in JSON structure
38. Textarea is read-only (no manual editing in v1)
39. Toggling back to visual view re-renders component list

**Reconciliation:**
40. On app initialization, reconciliation runs automatically
41. Existing values matching config are preserved
42. Values not in config are moved to lostValues
43. Lost values are reapplied to empty fields when possible
44. Template paths update when config changes for a handle
45. Lost sections are preserved as objects with only lostValues property

**Development Setup:**
46. Standalone app runs in Vite dev server
47. Mock YAML configs load via imports
48. Example section configs demonstrate all three field types
49. Hot module replacement works during development
50. Dev harness logs hidden input changes for debugging

**Testing:**
51. All existing sectionsDataLayer tests pass
52. New unit tests for validation pass
53. Component tests for all UI components pass
54. Integration tests for workflows pass
55. Test coverage above 80% for new code

**Code Quality:**
56. TypeScript types are fully defined with no `any` types
57. All components use shadcn/ui primitives appropriately
58. Tailwind classes follow consistent patterns
59. Components are properly documented with JSDoc comments
60. README includes setup instructions and architecture overview

## Review Triggers

Revisit this specification and update assumptions when:

- WordPress integration reveals autosave behavior different from assumptions (validates A1)
- Hidden input size exceeds manageable limits with realistic data (validates A2, triggers multi-field optimization)
- User testing reveals UX issues with accordion pattern, component selector, or drag-and-drop (validates A3, A5, A6)
- Performance testing shows degradation with large sections arrays or deep nesting (validates A4)
- Implementation of dnd-kit reveals significant complexity or limitations (validates A4)
- Source view feedback from developers indicates need for manual editing capability
- Additional field types are designed (triggers v2 spec creation)
- First 5 implementation phases complete (checkpoint review)
- All phases complete before final testing (pre-release review)
- User feedback after soft launch (post-launch review)

---

## Notes

This specification establishes the foundation for a portable, git-first content system for WordPress. The recursive children field architecture with `sections?: SectionConfig[]` creates a powerful pattern where any level of nesting uses identical UI and interactions.

Key architectural decisions:
- Children fields reference section configs rather than defining inline fields, enabling reusable nested components
- Same-layer drag-and-drop constraint simplifies implementation while maintaining most reordering use cases
- Non-blocking validation acknowledges WordPress autosave reality
- Source view read-only in v1 keeps scope manageable

Future enhancements deferred to v2+:
- Additional field types (WYSIWYG, image, select, number, color, etc.)
- Manual JSON editing in source view
- Command palette component selector
- Undo/redo functionality
- Pre-populated initial states for new pages
- Conditional field logic
- Internationalization
- WordPress plugin packaging

# Implementation Plan: WordPress Component Editor v1

**Spec**: `.claude/specs/wp-component-editor/spec.md`
**Created**: 2026-01-27
**Total Complexity**: ~40 hours (greenfield React application with complex nested interactions)

## Approach

We're building this as a standalone React application in Vite first, then packaging for WordPress later. This approach allows rapid iteration without WordPress complexity and provides a clear testing environment.

The implementation follows a bottom-up strategy: establish type system and project foundation first, then build atomic components (fields, cards), compose them into larger structures (lists, modals), add interactions (drag-and-drop, validation), and finally integrate everything with the existing sectionsDataLayer.

We're using React 19 Context API for state management because:
- React 19's Context performance improvements eliminate the need for additional state libraries
- The existing sectionsDataLayer already provides immutable update logic via Immer
- Three-provider hierarchy (Config → EditorState → Validation) creates clear separation of concerns
- No additional dependencies needed (Zustand would be 4KB+ and add complexity)

The recursive component pattern is the core architectural insight: ChildrenField renders ComponentList, which renders ComponentCard, which can contain ChildrenField again. This creates unlimited nesting with identical UI at every level. The path-based navigation from sectionsDataLayer (arrays of `(string | number)[]`) makes this recursion possible.

### Alternatives Considered

- **Zustand for state management**: Rejected - Adds dependency when React 19 Context is sufficient. Would simplify boilerplate slightly but Context API is more idiomatic for this use case.
- **Redux Toolkit**: Rejected - Massive overkill for this application. The sectionsDataLayer already provides all the state logic we need.
- **TanStack Query**: Rejected - No API calls in standalone mode, premature for WordPress integration phase.
- **Formik/React Hook Form**: Rejected - Form libraries add unnecessary abstraction. We need custom field handling for path-based updates and non-blocking validation.
- **react-beautiful-dnd**: Rejected - dnd-kit is more modern, better TypeScript support, actively maintained, and handles nested contexts better.

## Implementation Phases

### Phase 1: Project Foundation & Type System

**Goal**: Establish Vite project, install dependencies, define TypeScript types that match existing sectionsDataLayer expectations, create basic project structure.

**Complexity**: 2hr

**Dependencies**: None

**Tasks**:

1. **foundation-setup-vite**: Initialize Vite project with React and TypeScript
   - Run `npm create vite@latest . -- --template react-ts` (in empty directory after moving .claude)
   - Verify creates: `index.html`, `src/main.tsx`, `src/App.tsx`, `vite.config.ts`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`
   - Update `vite.config.ts` to include path alias: `resolve: { alias: { '@': path.resolve(__dirname, './src') } }`
   - Install @types/node: `npm install -D @types/node`
   - Validation: `npm run dev` starts dev server on port 5173

2. **foundation-install-deps**: Install all required dependencies
   - Core: `npm install react@19.2.0 react-dom@19.2.0 immer@10.0.0`
   - UI: `npm install @radix-ui/react-accordion @radix-ui/react-dialog @radix-ui/react-label class-variance-authority clsx tailwind-merge lucide-react`
   - DnD: `npm install @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities`
   - Dev: `npm install -D @types/react @types/react-dom tailwindcss postcss autoprefixer`
   - Testing: `npm install -D vitest @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom`
   - Validation: `npm list` shows all installed, no peer dependency warnings

3. **foundation-setup-tailwind**: Configure Tailwind CSS
   - Run `npx tailwindcss init -p` to create `tailwind.config.js` and `postcss.config.js`
   - Update `tailwind.config.js` content paths: `content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"]`
   - Create `src/index.css` with Tailwind directives: `@tailwind base; @tailwind components; @tailwind utilities;`
   - Import in `src/main.tsx`: `import './index.css'`
   - Add CSS variable definitions for shadcn theming in `src/index.css` (HSL color system)
   - Validation: Dev server shows styled output, no CSS errors in console

4. **foundation-setup-shadcn**: Initialize shadcn/ui configuration
   - Create `components.json` with config: `{ "$schema": "https://ui.shadcn.com/schema.json", "style": "default", "rsc": false, "tsx": true, "tailwind": { "config": "tailwind.config.js", "css": "src/index.css", "baseColor": "slate", "cssVariables": true }, "aliases": { "components": "@/components", "utils": "@/lib/utils" } }`
   - Create `src/lib/utils.ts` with `cn` helper: `import { clsx } from "clsx"; import { twMerge } from "tailwind-merge"; export function cn(...inputs: ClassValue[]) { return twMerge(clsx(inputs)) }`
   - Install initial shadcn components: `npx shadcn@latest add button input label accordion dialog`
   - Validation: `src/components/ui/` directory exists with component files

5. **foundation-define-types**: Create comprehensive TypeScript type definitions
   - Create `src/types/index.ts` with all types from spec (FieldType, ValidationRule, SectionConfig, SectionConfigField, PageTypeConfig, Field, Section, ValidationError)
   - Ensure types match existing sectionsDataLayer expectations (note: spec shows `fields` on SectionConfig but sectionsDataLayer expects `fields` - **verify this matches**)
   - Add JSDoc comments for each interface explaining purpose
   - Export all types for use throughout application
   - Validation: `npm run type-check` passes with no errors

6. **foundation-copy-datalayer**: Integrate existing sectionsDataLayer into project
   - Copy `.claude/context/code/sectionsDataLayer.ts` to `src/lib/sectionsDataLayer.ts`
   - Update import paths from `@/types/index` to `@/types` (ensure path alias works)
   - Copy `.claude/context/code/sectionsDataLayer.test.ts` to `src/lib/sectionsDataLayer.test.ts`
   - Update test imports
   - Validation: `npm run test src/lib/sectionsDataLayer.test.ts` passes all existing tests

7. **foundation-vitest-config**: Configure Vitest for testing
   - Update `vite.config.ts` to include Vitest config: `test: { globals: true, environment: 'jsdom', setupFiles: './src/test/setup.ts' }`
   - Create `src/test/setup.ts` with RTL setup: `import '@testing-library/jest-dom'`
   - Add test scripts to `package.json`: `"test": "vitest", "test:ui": "vitest --ui", "type-check": "tsc --noEmit"`
   - Validation: `npm test` runs tests, `npm run type-check` runs successfully

**Gotchas**:
- React 19.2 may have peer dependency warnings with @testing-library/react - use `--legacy-peer-deps` if needed
- Path alias `@/` must be configured in both `vite.config.ts` AND `tsconfig.json` (`paths: { "@/*": ["./src/*"] }`)
- shadcn components import `@/lib/utils` so this must exist before installing components
- The spec shows `sections?: SectionConfig[]` on children fields but sectionsDataLayer has `fields?: SectionConfigField[]` - need to reconcile this discrepancy

### Phase 2: State Management Foundation

**Goal**: Implement three-tier Context provider system (Config, EditorState, Validation) with all CRUD operations wired to sectionsDataLayer.

**Complexity**: 4hr

**Dependencies**: Phase 1

**Tasks**:

1. **state-config-provider**: Create ConfigProvider for read-only section configs
   - Create `src/contexts/ConfigContext.tsx`
   - Define context interface: `{ pageTypeConfig: PageTypeConfig | null, getSectionConfig: (handle: string, path?: (string | number)[]) => SectionConfig | SectionConfigField | undefined }`
   - Implement provider component accepting `pageTypeConfig` prop
   - Implement `getSectionConfig` helper that searches top-level or navigates path for nested configs (similar to sectionsDataLayer's `findSectionConfigByPath`)
   - Export `useConfig()` hook
   - Validation: Create `ConfigContext.test.tsx`, test that hook returns config and getSectionConfig works

2. **state-editor-provider**: Create EditorStateProvider for mutable sections state
   - Create `src/contexts/EditorStateContext.tsx`
   - Define context interface with state and operations: `{ sections: Section[], addSection, removeSection, duplicateSection, moveSection, updateField, reconcile }`
   - Implement provider wrapping sectionsDataLayer functions (import from `@/lib/sectionsDataLayer`)
   - Each operation calls sectionsDataLayer function and updates state via `setSections`
   - `reconcile` function calls `reconcileSections` from dataLayer with `preserveLostValues: true`
   - Export `useEditorState()` hook
   - Validation: Create `EditorStateContext.test.tsx`, test all CRUD operations update state correctly

3. **state-validation-provider**: Create ValidationProvider for validation errors
   - Create `src/contexts/ValidationContext.tsx`
   - Define context interface: `{ errors: ValidationError[], getFieldErrors: (path: (string | number)[]) => ValidationError[], validateField: (path, value, rules) => ValidationError | null }`
   - Implement provider that accepts `sections` and `config` props
   - Use `useEffect` to run validation when `sections` changes (debounced 100ms to avoid excessive computation)
   - Implement validation logic for `required` and `email` rules
   - Email validation regex: `/^[^\s@]+@[^\s@]+\.[^\s@]+$/` (basic but sufficient for v1)
   - `getFieldErrors` filters errors array by matching fieldPath
   - Export `useValidation()` hook
   - Validation: Create `ValidationContext.test.tsx`, test required and email validation, test error filtering by path

4. **state-integration**: Wire providers together in proper hierarchy
   - Update `src/App.tsx` to compose providers: `<ConfigProvider><EditorStateProvider><ValidationProvider><AppContent /></ValidationProvider></EditorStateProvider></ConfigProvider>`
   - Create placeholder `AppContent` component that displays JSON of current state (temporary for testing)
   - Add mock `pageTypeConfig` in App.tsx with 2-3 simple section configs for development
   - Validation: `npm run dev`, verify no console errors, verify AppContent renders state JSON

5. **state-hidden-input**: Create HiddenInput component for JSON serialization
   - Create `src/components/HiddenInput.tsx`
   - Component uses `useEditorState()` to access current sections
   - Render hidden input: `<input type="hidden" name="wp_component_editor_data" value={JSON.stringify(sections)} />`
   - Use `useEffect` to log value changes during dev (console.log with timestamp)
   - Validation: Add to AppContent, verify hidden input in DOM, verify logs show state changes when mutations occur

**Gotchas**:
- ValidationProvider must be inside EditorStateProvider to access sections, but must provide validation to field components - context dependency order matters
- Validation debouncing is critical - validating on every keystroke will cause performance issues with nested structures
- Don't validate inside updateField - validation should be a separate concern triggered by state changes
- JSON.stringify can fail with circular references - our Section types are safe but test with nested structures
- Path comparison for error filtering needs deep equality check, not referential equality: `JSON.stringify(path1) === JSON.stringify(path2)` is simplest approach

### Phase 3: Atomic Field Components

**Goal**: Build TextField, EmailField, and the foundation for ChildrenField (without recursion yet).

**Complexity**: 3hr

**Dependencies**: Phase 2

**Tasks**:

1. **field-base-types**: Create shared field component types and utilities
   - Create `src/components/fields/types.ts`
   - Define `BaseFieldProps` interface: `{ label: string, handle: string, path: (string | number)[], description?: string, validation?: ValidationRule[] }`
   - Create path utility `src/lib/paths.ts` with helper: `buildFieldPath(basePath: (string|number)[], fieldHandle: string): (string|number)[]` - returns `[...basePath, fieldHandle]`
   - Validation: Create `paths.test.ts`, test path building and manipulation

2. **field-text**: Create TextField component
   - Create `src/components/fields/TextField.tsx`
   - Props extend BaseFieldProps
   - Use `useEditorState()` to get current value via path navigation and `updateField` function
   - Use `useValidation()` to get errors for this field path
   - Render shadcn/ui Label and Input components
   - Bind onChange to updateField with full path
   - Bind onBlur to trigger validation (validation happens automatically via provider, but blur ensures it's checked)
   - Render error messages below input if errors exist: `{errors.map(e => <p key={e.rule} className="text-sm text-red-600">{e.message}</p>)}`
   - Validation: Create `TextField.test.tsx`, test render, input change, blur, error display

3. **field-email**: Create EmailField component
   - Create `src/components/fields/EmailField.tsx`
   - Props extend BaseFieldProps
   - Implementation identical to TextField (could extract shared logic to hook like `useFieldValue`)
   - Type attribute on Input should be "email" for browser hints
   - Validation: Create `EmailField.test.tsx`, test email-specific validation display

4. **field-children-stub**: Create ChildrenField stub (no recursion yet)
   - Create `src/components/fields/ChildrenField.tsx`
   - Props extend BaseFieldProps with additional: `sections?: SectionConfig[], multiple: boolean`
   - Render label and description
   - Render placeholder: `<div className="border-2 border-dashed border-gray-300 rounded p-4">Children field (recursive implementation in Phase 8)</div>`
   - Validation: Create `ChildrenField.test.tsx`, test basic rendering with both multiple modes

5. **field-renderer**: Create FieldRenderer component for type-based field switching
   - Create `src/components/fields/FieldRenderer.tsx`
   - Props: `{ field: SectionConfigField, basePath: (string | number)[] }`
   - Switch on `field.type`: render TextField for 'text', EmailField for 'email', ChildrenField for 'children'
   - Pass through all props from field config (label, handle, validation, etc)
   - Validation: Create `FieldRenderer.test.tsx`, test all three field types render correctly

**Gotchas**:
- Path navigation for getting current value: need to navigate through sections array using path, accounting for both array indices and field handles. Consider extracting this to a hook like `useFieldValue(path)` in EditorStateContext.
- Validation errors might have custom messages OR default messages - handle both cases
- ChildrenField will be completed in Phase 8 after ComponentCard and ComponentList exist (circular dependency)
- Ensure field components don't trigger re-renders of sibling fields - memoization may be needed

### Phase 4: Component Card (Accordion Item)

**Goal**: Build ComponentCard that displays a section as an accordion item with expand/collapse, header (icon, label, drag handle), and action buttons.

**Complexity**: 3hr

**Dependencies**: Phase 3

**Tasks**:

1. **card-header**: Create ComponentHeader component
   - Create `src/components/ComponentHeader.tsx`
   - Props: `{ sectionConfig: SectionConfig | SectionConfigField, onDuplicate: () => void, onRemove: () => void, dragHandleProps?: any }`
   - Render flex row with drag handle (icon), section icon (from lucide-react based on config.icon string), label, and action buttons
   - Action buttons use shadcn/ui Button with icon-only variants
   - Drag handle renders only if dragHandleProps provided (not rendered for single children)
   - Validation: Create `ComponentHeader.test.tsx`, test button clicks, conditional drag handle

2. **card-body**: Create ComponentBody component
   - Create `src/components/ComponentBody.tsx`
   - Props: `{ section: Section, sectionConfig: SectionConfig | SectionConfigField, basePath: (string | number)[] }`
   - Map through `sectionConfig.fields` and render FieldRenderer for each
   - Calculate field path for each: `buildFieldPath(basePath, field.handle)`
   - Render in vertical stack with spacing
   - Validation: Create `ComponentBody.test.tsx`, test renders all fields from config

3. **card-component**: Create ComponentCard using shadcn Accordion
   - Create `src/components/ComponentCard.tsx`
   - Props: `{ section: Section, sectionConfig: SectionConfig | SectionConfigField, path: (string | number)[], index: number, showActions?: boolean, showDragHandle?: boolean }`
   - Use shadcn/ui AccordionItem, AccordionTrigger, AccordionContent
   - AccordionTrigger contains ComponentHeader
   - AccordionContent contains ComponentBody
   - Wire onDuplicate to call `duplicateSection(path, index)` from useEditorState
   - Wire onRemove to call `removeSection(path, index)` from useEditorState
   - `showActions` and `showDragHandle` default to true but can be disabled (for single children fields)
   - Calculate basePath for ComponentBody: `[...path, index]`
   - Validation: Create `ComponentCard.test.tsx`, test expand/collapse, action buttons, props control UI elements

**Gotchas**:
- Accordion component requires AccordionItem to be wrapped in Accordion (single or multiple value mode) - ComponentCard renders AccordionItem, parent must provide Accordion wrapper
- Path calculation is critical: the path to the section itself is just `path`, but the path to fields within it is `[...path, index]`
- Icon mapping: config.icon is optional string, need fallback icon (Box from lucide-react)
- Consider confirmation dialog for remove action - could add AlertDialog from shadcn but spec doesn't mandate, defer to "with or without confirmation based on implementation choice"

### Phase 5: Component List

**Goal**: Build ComponentList that renders multiple ComponentCards with proper Accordion wrapper and handles the "Add Component" action.

**Complexity**: 2hr

**Dependencies**: Phase 4

**Tasks**:

1. **list-add-button**: Create AddComponentButton component
   - Create `src/components/AddComponentButton.tsx`
   - Props: `{ path: (string | number)[], availableSections: SectionConfig[], onAddSection: (sectionHandle: string, afterIndex?: number) => void }`
   - Button uses shadcn/ui Button component, displays "+ Add Component" with icon
   - onClick handler: if availableSections.length === 1, call onAddSection directly with that handle; otherwise, open modal (Phase 7)
   - For now, render button that console.logs (modal integration in Phase 7)
   - Validation: Create `AddComponentButton.test.tsx`, test single section auto-add, test button click

2. **list-component**: Create ComponentList component
   - Create `src/components/ComponentList.tsx`
   - Props: `{ sections: Section[], path: (string | number)[], availableSections: SectionConfig[], showAddButton?: boolean }`
   - Use shadcn/ui Accordion component with `type="multiple"` to allow multiple expanded items
   - Map sections to ComponentCard components, pass path, index, and section config (lookup via handle)
   - Render AddComponentButton at bottom if showAddButton is true (default true)
   - Wire onAddSection to call `addSection(path, sectionHandle)` from useEditorState
   - Handle case where section config not found (shouldn't happen after reconciliation, but show error boundary)
   - Validation: Create `ComponentList.test.tsx`, test renders multiple cards, test add button

3. **list-root-integration**: Integrate ComponentList at root level
   - Update `src/App.tsx` AppContent component to render ComponentList
   - Pass root sections from useEditorState: `sections={sections}`
   - Pass empty path for root: `path={[]}`
   - Pass available sections from useConfig: `availableSections={pageTypeConfig.sections}`
   - Remove previous JSON display placeholder
   - Validation: `npm run dev`, verify can see component list, add components (via auto-add or console log)

**Gotchas**:
- Section config lookup by handle: use the getSectionConfig helper from ConfigContext, passing current path
- Need to handle when availableSections might be filtered (for children fields) vs full list (for root)
- Accordion value management: shadcn Accordion needs controlled or uncontrolled value - use uncontrolled with defaultValue for simplicity
- showAddButton allows hiding add button for `multiple: false` children fields (implemented in Phase 8)

### Phase 6: Component Selector Modal

**Goal**: Build modal with grid layout, search, and category filtering for selecting which component to add.

**Complexity**: 3hr

**Dependencies**: Phase 5

**Tasks**:

1. **modal-search**: Create ComponentSearch component
   - Create `src/components/ComponentSelectorModal/ComponentSearch.tsx`
   - Props: `{ value: string, onChange: (value: string) => void }`
   - Render shadcn/ui Input with search icon from lucide-react
   - Placeholder: "Search components..."
   - Controlled input bound to value/onChange props
   - Validation: Create `ComponentSearch.test.tsx`, test input change

2. **modal-category-filter**: Create CategoryFilter component
   - Create `src/components/ComponentSelectorModal/CategoryFilter.tsx`
   - Props: `{ categories: string[], selectedCategory: string | null, onSelectCategory: (category: string | null) => void }`
   - Render horizontal list of category buttons/badges
   - Include "All" option that sets selectedCategory to null
   - Highlight selected category with different styling
   - Use shadcn/ui Badge or Button component with variant
   - Validation: Create `CategoryFilter.test.tsx`, test category selection

3. **modal-grid-item**: Create ComponentGridItem component
   - Create `src/components/ComponentSelectorModal/ComponentGridItem.tsx`
   - Props: `{ sectionConfig: SectionConfig, onClick: () => void }`
   - Render card with icon (top), label (middle), optional category badge (bottom)
   - Use Tailwind grid card styling: border, rounded, padding, hover effect
   - Validation: Create `ComponentGridItem.test.tsx`, test click handler

4. **modal-component**: Create ComponentSelectorModal component
   - Create `src/components/ComponentSelectorModal/index.tsx`
   - Props: `{ isOpen: boolean, onClose: () => void, availableSections: SectionConfig[], onSelect: (handle: string) => void }`
   - Use shadcn/ui Dialog component (Dialog, DialogContent, DialogHeader, DialogTitle)
   - Manage local state for searchQuery and selectedCategory
   - Filter availableSections by search (label includes query, case-insensitive) and category
   - Render ComponentSearch, CategoryFilter, and grid of ComponentGridItem components
   - Extract unique categories from availableSections: `Array.from(new Set(availableSections.map(s => s.category)))`
   - Grid layout: `grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4`
   - onSelect calls prop onSelect and then onClose
   - Validation: Create `ComponentSelectorModal.test.tsx`, test filtering, selection, close

5. **modal-integration**: Wire modal into AddComponentButton
   - Update `src/components/AddComponentButton.tsx`
   - Add local state: `const [isModalOpen, setIsModalOpen] = useState(false)`
   - onClick: if single section, auto-add; else `setIsModalOpen(true)`
   - Render ComponentSelectorModal with isOpen, onClose, availableSections, and onSelect props
   - onSelect handler calls `onAddSection(sectionHandle)`
   - Validation: Test full flow - click Add Component, modal opens, search/filter works, selecting adds component

**Gotchas**:
- Case-insensitive search: use `.toLowerCase()` on both query and label
- Empty category handling: some sections might not have category - treat as "Uncategorized" or filter out
- Modal accessibility: Dialog component handles focus trap and ESC to close automatically via Radix
- Grid responsiveness: test on different viewport sizes, ensure 2 cols on mobile

### Phase 7: Drag and Drop Integration

**Goal**: Add dnd-kit to ComponentCard and ComponentList for same-layer reordering.

**Complexity**: 4hr

**Dependencies**: Phase 5 (don't need modal for DnD)

**Tasks**:

1. **dnd-sortable-card**: Make ComponentCard draggable
   - Update `src/components/ComponentCard.tsx`
   - Import `{ useSortable }` from `@dnd-kit/sortable`
   - Import `{ CSS }` from `@dnd-kit/utilities`
   - Add id prop to ComponentCard: `id: string` (use section.handle + index, or unique generated ID)
   - Call `useSortable({ id })` hook
   - Extract `{ attributes, listeners, setNodeRef, transform, transition, isDragging }` from hook
   - Apply ref to AccordionItem root: `ref={setNodeRef}`
   - Apply transform and transition via style: `style={{ transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 }}`
   - Pass listeners and attributes to drag handle in ComponentHeader via dragHandleProps: `{...listeners, ...attributes}`
   - Only initialize sortable if showDragHandle is true
   - Validation: Update test to mock useSortable hook

2. **dnd-sortable-list**: Make ComponentList a sortable context
   - Update `src/components/ComponentList.tsx`
   - Import `{ DndContext, closestCenter, DragEndEvent }` from `@dnd-kit/core`
   - Import `{ SortableContext, verticalListSortingStrategy }` from `@dnd-kit/sortable`
   - Wrap Accordion in DndContext and SortableContext
   - Generate items array for SortableContext: `sections.map((s, i) => `${s.handle}-${i}`)`
   - Implement handleDragEnd function: extract fromIndex and toIndex from event.active.id and event.over.id
   - Call `moveSection(path, fromIndex, toIndex)` from useEditorState
   - DndContext props: `collisionDetection={closestCenter}, onDragEnd={handleDragEnd}`
   - Validation: Update test, verify moveSection called with correct indices

3. **dnd-testing**: Test drag and drop functionality manually
   - Create dev mock with 5+ root-level sections
   - Verify can drag sections to reorder
   - Verify visual feedback during drag (opacity, transform)
   - Verify order updates correctly in hidden input JSON
   - Test keyboard accessibility: focus card, press Space, arrow keys to reorder, Space to drop
   - Validation: Manual testing checklist

4. **dnd-nested-contexts**: Prepare for nested DnD (Phase 8)
   - Document how nested SortableContexts work: each ComponentList creates its own context
   - Each context is independent, preventing cross-layer dragging automatically
   - Verify with mock data that has nested children (stub implementation from Phase 3)
   - Validation: Code review of nesting approach, no implementation yet

**Gotchas**:
- Unique IDs are critical: two sections with same handle at same level need distinguishing IDs. Use `${section.handle}-${index}` or generate with crypto.randomUUID() and store in section
- Parse IDs back to indices in handleDragEnd: if using handle-index pattern, extract index with regex or split
- Keyboard DnD: dnd-kit supports this automatically via `useSortable`, but test that Space/Enter/Arrow keys work
- Don't allow dragging during accordion animation - might cause visual glitches (test and add preventDrag flag if needed)
- DndContext should be as high as possible but separate for each independent list - root list has one context, each nested children field has its own

### Phase 8: Children Field Recursion

**Goal**: Complete ChildrenField to support both single and multiple modes with full recursion.

**Complexity**: 4hr

**Dependencies**: Phase 5, Phase 7

**Tasks**:

1. **children-value-hook**: Create hook to get children field value
   - Create `src/hooks/useChildrenFieldValue.ts`
   - Hook signature: `useChildrenFieldValue(path: (string|number)[]): Section | Section[] | undefined`
   - Navigate through sections state using path (similar to updateField navigation logic)
   - Handle both single section (object) and array of sections
   - Return undefined if path doesn't resolve
   - Validation: Create `useChildrenFieldValue.test.ts`, test navigation for various paths

2. **children-single-mode**: Implement ChildrenField for multiple: false
   - Update `src/components/fields/ChildrenField.tsx`
   - Use useChildrenFieldValue to get current nested section (should be Section or undefined)
   - If multiple is false:
     - If no section exists, render "Empty" placeholder or auto-create one (decision: auto-create for better UX)
     - If section exists, render single ComponentCard with showActions={false} and showDragHandle={false}
     - Calculate sectionConfig: find from `sections` array (should have only 1 item if properly configured)
     - Pass path={[...path, fieldHandle]} to ComponentCard
   - Validation: Create test with mock single nested section

3. **children-multiple-mode**: Implement ChildrenField for multiple: true
   - Update `src/components/fields/ChildrenField.tsx`
   - Use useChildrenFieldValue to get current nested sections (should be Section[] or undefined)
   - If multiple is true:
     - Render full ComponentList with the nested sections
     - Pass path={[...path, fieldHandle]} to ComponentList
     - Pass availableSections={field.sections} (from field config)
     - ComponentList will handle its own AddComponentButton and DnD context
   - Handle empty array case: ComponentList already handles this with empty state + add button
   - Validation: Create test with mock array of nested sections

4. **children-integration-test**: Test full recursion flow
   - Create mock config with 3 levels of nesting: Hero -> Tabs (multiple) -> Tab -> Button (single)
   - Create integration test that renders full tree and tests:
     - Expanding nested accordions at each level
     - Editing fields at each level
     - Adding/removing sections at nested levels
     - Drag and drop at nested level
   - Validation: Create `ChildrenField.integration.test.tsx` with full workflow

**Gotchas**:
- Auto-create vs placeholder for single mode: auto-create is better UX (user doesn't need to "add" a required single child), but need to handle initial reconciliation to create empty nested section
- Path calculation is critical: when ChildrenField at path `[0, 'tabs']` renders ComponentList, the ComponentList's path should be `[0, 'tabs']`, and each card inside gets `[0, 'tabs', index]`
- children field config has `sections?: SectionConfig[]` but must pass these to nested ComponentList as availableSections
- Circular imports: ChildrenField imports ComponentList, ComponentCard imports FieldRenderer, FieldRenderer imports ChildrenField. Ensure proper module structure to avoid runtime errors.
- Deeply nested DnD contexts: each level creates its own DndContext, they don't interfere with each other (dnd-kit handles this correctly)

### Phase 9: Source View

**Goal**: Build source view toggle and read-only JSON display.

**Complexity**: 2hr

**Dependencies**: Phase 2

**Tasks**:

1. **source-view-toggle**: Create EditorToolbar with source view toggle
   - Create `src/components/EditorToolbar.tsx`
   - Render horizontal flex bar with toggle button (shadcn/ui Button with variant)
   - Manage local state: `const [isSourceView, setIsSourceView] = useState(false)`
   - Button text: "Source View" when false, "Visual View" when true
   - Pass isSourceView state to parent via callback or context
   - Alternative: Lift state to App.tsx and pass down as prop
   - Validation: Create `EditorToolbar.test.tsx`, test toggle state

2. **source-view-component**: Create SourceView component
   - Create `src/components/SourceView.tsx`
   - Props: `{ sections: Section[] }`
   - Render textarea with JSON.stringify(sections, null, 2) as value
   - Textarea should be readonly: `readOnly={true}`
   - Style with monospace font: `font-mono text-sm`
   - Full height to match visual editor height
   - Add border and padding for readability
   - Consider syntax highlighting library (optional): react-json-view or highlight.js, but plain textarea is fine for v1
   - Validation: Create `SourceView.test.tsx`, test renders formatted JSON

3. **source-view-integration**: Wire source view into App
   - Update `src/App.tsx` AppContent
   - Add EditorToolbar at top
   - Conditionally render: `{isSourceView ? <SourceView sections={sections} /> : <ComponentList ... />}`
   - Ensure HiddenInput is always rendered (outside conditional) since it needs to update regardless of view mode
   - Validation: Manual test - toggle between views, verify JSON updates in source view when edits made in visual view

**Gotchas**:
- JSON formatting: `JSON.stringify` with indent of 2 spaces for readability
- Lost values are part of Section objects, so they'll appear in source view automatically
- Textarea sizing: use `className="w-full h-full resize-none"` to fill available space
- Source view is read-only in v1, but consider adding copy button for developer convenience (nice-to-have)

### Phase 10: Validation Integration

**Goal**: Wire validation to run on field blur and display inline errors.

**Complexity**: 2hr

**Dependencies**: Phase 3, Phase 2

**Tasks**:

1. **validation-blur-trigger**: Add blur event to field components
   - Update `src/components/fields/TextField.tsx` and `EmailField.tsx`
   - Add onBlur handler to Input component
   - onBlur should call validateField from ValidationContext (or rely on automatic validation via state change - verify which approach)
   - Decision: ValidationProvider already validates on state change, so blur doesn't need explicit trigger UNLESS we want instant feedback. For now, rely on state change validation.
   - Actually, validation should run on blur specifically (per spec) - update ValidationProvider to only validate on demand
   - Create `validateSingleField` function in ValidationContext that validates one field's current value
   - Call this on blur in field components
   - Validation: Test that errors appear after blur, not during typing

2. **validation-display-refinement**: Improve error display styling
   - Update error message rendering in TextField and EmailField
   - Use lucide-react AlertCircle icon next to error message
   - Error text: `text-sm text-red-600 mt-1 flex items-center gap-1`
   - Consider showing multiple errors if multiple rules fail (e.g., required AND email format)
   - Validation: Create visual test or screenshot test for error states

3. **validation-on-load**: Ensure validation runs after reconciliation
   - Update EditorStateProvider reconcile function
   - After reconciliation completes, trigger validation of all fields
   - ValidationProvider should expose `validateAll()` function
   - Call validateAll from EditorStateProvider after reconcile
   - Validation: Test that initial load with invalid data shows errors immediately

**Gotchas**:
- Validation timing: we want errors on blur, not on every keystroke, to avoid annoying users mid-typing
- Multiple validation rules on same field: display all errors or just first? (Display all for developer clarity)
- Nested field validation: errors at deep paths must be displayed at the correct field location
- Email regex: keep it simple for v1, don't try to match full RFC spec (too complex and users don't care)

### Phase 11: Reconciliation on Initialization

**Goal**: Wire up reconciliation to run automatically when app loads.

**Complexity**: 1hr

**Dependencies**: Phase 2

**Tasks**:

1. **recon-initialization**: Call reconcile on app mount
   - Update `src/App.tsx`
   - Read initial value from HiddenInput DOM element on mount (useEffect with empty deps)
   - Parse JSON: `const initialSections = JSON.parse(hiddenInput.value || '[]')`
   - Call `reconcile(initialSections)` from useEditorState
   - Handle parse errors with try-catch (fall back to empty array)
   - Validation: Test with mock hidden input value, verify reconciliation runs

2. **recon-testing**: Test reconciliation with various scenarios
   - Create test with mismatched config (section handle in data not in config) - should create lost section
   - Create test with missing fields (field in config not in data) - should create empty field
   - Create test with lost values preserved - should maintain lostValues property
   - Create test with template path change - should update templatePath
   - Validation: Create `reconciliation.integration.test.tsx` with these scenarios

**Gotchas**:
- Initial value might be empty string or missing - handle gracefully with fallback to empty array
- JSON parse errors should not crash app - show user-friendly error message or notification
- Reconciliation is async conceptually but sectionsDataLayer functions are sync - no need for loading states
- This is one-time on mount, not continuous - config changes during session not handled (out of scope for v1)

### Phase 12: Development Harness

**Goal**: Create standalone dev environment with mock YAML configs and testing utilities.

**Complexity**: 3hr

**Dependencies**: All previous phases

**Tasks**:

1. **harness-yaml-configs**: Create mock YAML section configs
   - Create `src/dev/configs/hero.yaml` (text, email fields)
   - Create `src/dev/configs/tabs.yaml` (text field + children array)
   - Create `src/dev/configs/cta.yaml` (text field + single button child)
   - Create `src/dev/configs/tab.yaml` (nested section for tabs)
   - Create `src/dev/configs/button.yaml` (nested section for cta)
   - Total: 5 configs demonstrating all field types and nesting patterns
   - Validation: Verify YAML syntax with online parser

2. **harness-yaml-loader**: Create utility to load YAML configs in dev mode
   - Install js-yaml: `npm install -D js-yaml @types/js-yaml`
   - Create `src/dev/loadConfigs.ts`
   - Import YAML files as strings: `import heroYaml from './configs/hero.yaml?raw'` (Vite raw import)
   - Parse with js-yaml: `yaml.load(heroYaml) as SectionConfig`
   - Export `loadDevConfigs(): PageTypeConfig` function that loads all configs and returns PageTypeConfig
   - Validation: Test that configs load and parse correctly

3. **harness-dev-app**: Create development version of App with harness features
   - Create `src/dev/DevApp.tsx`
   - Load configs via loadDevConfigs()
   - Render App with loaded configs
   - Add dev toolbar with utilities:
     - Button to log current state to console
     - Button to reset state to empty
     - Button to load sample data (pre-populated sections)
     - Display word count or section count
   - Validation: `npm run dev` shows dev app with toolbar

4. **harness-sample-data**: Create sample section data for testing
   - Create `src/dev/sampleData.ts`
   - Export sample Section[] with 2-3 root sections, nested children, variety of field values
   - Include example with lost values to test reconciliation UI
   - Export function `getSampleData(): Section[]`
   - Add "Load Sample Data" button in DevApp that calls this
   - Validation: Click button, verify sample data loads and renders correctly

5. **harness-console-logger**: Enhanced hidden input logger for development
   - Update HiddenInput component to detect dev mode (check `import.meta.env.DEV`)
   - In dev mode, add detailed logging:
     - Log state changes with diff (before/after)
     - Log validation errors count
     - Log reconciliation results
   - Use console.group for organized output
   - Validation: Make edits, observe detailed console logs

**Gotchas**:
- Vite YAML import: need `?raw` suffix to import as string, not parsed object
- js-yaml types: ensure @types/js-yaml is installed for TypeScript support
- Sample data must match config structure exactly or reconciliation will move everything to lostValues
- Dev-only code should be tree-shaken in production build - use `import.meta.env.DEV` checks
- Don't commit large YAML files or excessive sample data - keep configs minimal

### Phase 13: Component Testing

**Goal**: Comprehensive test coverage for all UI components using Vitest and React Testing Library.

**Complexity**: 6hr

**Dependencies**: Phases 3-9

**Tasks**:

1. **test-fields**: Complete test suites for field components
   - Finish `TextField.test.tsx`: test render, onChange, onBlur, error display, validation rules
   - Finish `EmailField.test.tsx`: same as TextField plus email-specific validation
   - Finish `ChildrenField.test.tsx`: test both single and multiple modes, test recursion with nested sections
   - Finish `FieldRenderer.test.tsx`: test all field types render correctly
   - Target: 90%+ coverage for field components
   - Validation: `npm test src/components/fields` - all tests pass

2. **test-component-card**: Complete ComponentCard and related tests
   - Finish `ComponentHeader.test.tsx`: test action buttons, conditional drag handle
   - Finish `ComponentBody.test.tsx`: test renders all fields from config
   - Finish `ComponentCard.test.tsx`: test accordion expand/collapse, action buttons work, path calculations
   - Mock useEditorState and useConfig contexts for isolation
   - Validation: `npm test src/components/ComponentCard` - all tests pass

3. **test-component-list**: Complete ComponentList test
   - Finish `ComponentList.test.tsx`: test renders multiple cards, test AddComponentButton integration
   - Mock DndContext for drag-and-drop tests (mock useSortable hook)
   - Test empty state (no sections)
   - Test section config lookup failures
   - Validation: `npm test src/components/ComponentList` - all tests pass

4. **test-modal**: Complete ComponentSelectorModal tests
   - Finish `ComponentSearch.test.tsx`: test input changes
   - Finish `CategoryFilter.test.tsx`: test category selection
   - Finish `ComponentGridItem.test.tsx`: test click handler
   - Finish `ComponentSelectorModal/index.test.tsx`: test filtering (search and category), selection, close
   - Test keyboard navigation in modal (Tab through items, Enter to select)
   - Validation: `npm test src/components/ComponentSelectorModal` - all tests pass

5. **test-contexts**: Complete state management tests
   - Finish `ConfigContext.test.tsx`: test getSectionConfig helper with various paths
   - Finish `EditorStateContext.test.tsx`: test all CRUD operations, test reconcile
   - Finish `ValidationContext.test.tsx`: test validation rules, test error filtering, test validateAll
   - Test context provider composition (nested providers work correctly)
   - Validation: `npm test src/contexts` - all tests pass

6. **test-integration**: Create integration tests for complete workflows
   - Create `AddComponent.integration.test.tsx`: full flow from button click to component added
   - Create `EditField.integration.test.tsx`: edit field, blur, validate, verify hidden input
   - Create `NestedChildren.integration.test.tsx`: expand nested sections, edit at 3 levels deep
   - Create `DragDrop.integration.test.tsx`: drag and drop at root and nested levels
   - Create `SourceView.integration.test.tsx`: toggle views, verify JSON updates
   - Create `Validation.integration.test.tsx`: required and email validation at nested levels
   - Validation: `npm test src/**/*.integration.test.tsx` - all pass

**Gotchas**:
- Mocking contexts: use wrapper components with mock providers for isolated testing
- Async interactions: use waitFor from RTL when state changes need to propagate
- DnD testing: dnd-kit is hard to test with RTL - mock useSortable and test logic separately, or use manual E2E tests
- Integration tests are slow - keep them focused on critical paths, don't duplicate unit test coverage
- Coverage threshold: aim for 80% overall, 90% for critical paths (field updates, state management)

### Phase 14: Documentation

**Goal**: Write comprehensive README and architecture documentation.

**Complexity**: 2hr

**Dependencies**: All implementation complete

**Tasks**:

1. **docs-readme**: Create README.md
   - Project overview: What is this, why it exists
   - Tech stack: List all major dependencies with brief descriptions
   - Getting started: `npm install`, `npm run dev`, `npm run test`, `npm run build`
   - Project structure: Explain directory layout (src/components, src/contexts, src/lib, src/dev)
   - Development workflow: How to add new field types, section configs, etc.
   - Testing: How to run tests, where to find examples
   - Validation: README is clear and accurate

2. **docs-architecture**: Create ARCHITECTURE.md
   - Document three-tier provider system (Config, EditorState, Validation)
   - Document recursive component pattern (ComponentList -> ComponentCard -> ChildrenField -> ComponentList)
   - Document path-based navigation system
   - Document sectionsDataLayer integration
   - Include diagrams (text-based or mermaid) of component hierarchy and data flow
   - Validation: Document is comprehensive and useful for new developers

3. **docs-types**: Document TypeScript type system
   - Add detailed JSDoc comments to all types in `src/types/index.ts`
   - Explain Section vs SectionConfig distinction
   - Explain Field union type and how it enables recursion
   - Explain ValidationError structure and path matching
   - Validation: Types are self-documenting via JSDoc

4. **docs-inline**: Audit code for inline documentation
   - Ensure all exported functions have JSDoc comments
   - Ensure complex logic has explanatory comments (especially path navigation)
   - Ensure props interfaces have description comments
   - Run through each file and add missing documentation
   - Validation: Code review for documentation completeness

**Gotchas**:
- Don't over-document obvious code - focus on WHY not WHAT
- Architecture doc should be high-level, not exhaustive API documentation
- Keep README concise and action-oriented (developers want to start quickly)
- Use examples in docs - show sample configs, sample section data, etc.

### Phase 15: Final Integration & Polish

**Goal**: End-to-end testing, bug fixes, performance optimization, and final polish.

**Complexity**: 4hr

**Dependencies**: All previous phases

**Tasks**:

1. **polish-manual-testing**: Comprehensive manual testing checklist
   - Test on Chrome, Firefox, Safari (major browsers)
   - Test on mobile viewport (responsive design)
   - Test with large dataset (50+ components, 4+ nesting levels)
   - Test all keyboard interactions (Tab, Enter, Space, Arrows for DnD)
   - Test with screen reader (basic ARIA validation)
   - Test rapid state changes (add/remove many components quickly)
   - Create checklist document and verify all items pass
   - Validation: Checklist 100% complete, no critical bugs

2. **polish-performance**: Performance optimization
   - Profile app with React DevTools Profiler with large dataset
   - Identify unnecessary re-renders (add React.memo where needed)
   - Measure drag-and-drop performance with 50+ items (should maintain 60fps)
   - Check bundle size: `npm run build` and inspect dist/ sizes
   - Optimize imports: ensure tree-shaking works for shadcn components
   - Validation: No performance red flags, bundle size reasonable (<200KB gzipped for main chunk)

3. **polish-accessibility**: Accessibility improvements
   - Audit with axe DevTools or Lighthouse accessibility scanner
   - Fix any critical a11y issues (missing labels, poor color contrast, etc.)
   - Test keyboard-only navigation through entire app
   - Verify ARIA attributes on Accordion, Dialog, and custom components
   - Ensure error messages are associated with inputs (aria-describedby)
   - Validation: Lighthouse accessibility score 90+

4. **polish-error-handling**: Robust error handling
   - Add error boundaries around major component trees (ComponentList, Modal)
   - Handle JSON parse errors gracefully in HiddenInput initialization
   - Handle missing section configs gracefully (show error message instead of crash)
   - Add user-friendly error messages (not just console.error)
   - Test with intentionally malformed data
   - Validation: App never crashes, errors are user-friendly

5. **polish-refinements**: UI/UX refinements
   - Review all spacing and alignment (consistent padding/margins)
   - Ensure loading states if any async operations (none currently, but future-proofing)
   - Add empty states with helpful messages ("No components yet. Click Add Component to get started.")
   - Add confirmation dialog for remove action (or don't, based on UX preference - decide now)
   - Polish animations (accordion expand/collapse smooth, DnD feels natural)
   - Validation: Visual review, UX feels polished

6. **polish-final-test**: Final smoke test
   - Start fresh: `rm -rf node_modules dist`, `npm install`, `npm run dev`
   - Run full test suite: `npm test`
   - Build production: `npm run build`
   - Preview production build: `npm run preview`
   - Test production build for any differences from dev
   - Verify no console errors or warnings
   - Validation: All commands work, no issues

**Gotchas**:
- Performance bottlenecks often in validation or large list rendering - consider virtualization if needed (not expected for v1)
- React.memo should be applied carefully - only memoize components that are truly expensive
- Error boundaries don't catch errors in event handlers - need try-catch for those
- Accessibility is often forgotten - make it a first-class concern, not an afterthought
- Production builds can behave differently from dev (CSS purging, tree-shaking) - always test production build

## NO_PRIOR_KNOWLEDGE_TEST Checklist

This plan is designed for a greenfield project, so patterns will be established during implementation rather than referenced from existing code. However, the plan provides:

- [x] TypeScript type definitions that match existing sectionsDataLayer expectations (see Phase 1 task 5)
- [x] sectionsDataLayer integration preserved from `.claude/context/code/sectionsDataLayer.ts` (see Phase 1 task 6)
- [x] All external dependencies specified with context (React 19.2, dnd-kit, shadcn/ui, etc.)
- [x] Validation commands for every phase (npm commands specified)
- [x] Integration points documented (Context hierarchy, component recursion pattern)
- [x] Edge cases documented in Gotchas sections
- [x] No placeholders or TODOs - all tasks have concrete steps
- [x] Architectural decisions justified in Approach section

**Notes for implementation agent**:
- This is a greenfield project - no existing React code to reference. The sectionsDataLayer is the only existing code.
- Follow shadcn/ui installation patterns from documentation (install via CLI, components go in src/components/ui/)
- Use Vite's conventions: path aliases in vite.config.ts, index.html as entry point
- TypeScript strict mode is assumed - no `any` types allowed
- Test files colocated with source files (ComponentCard.tsx and ComponentCard.test.tsx in same directory)

## Codebase Patterns Identified

**Existing Data Layer** (sectionsDataLayer.ts):
- Uses Immer's `produce` for all immutable updates (see lines 1, 486, 530, 557, 594, 639)
- Path-based navigation with `(string | number)[]` arrays (string = field handle, number = array index)
- Automatically navigates through `values` property when encountering field handles (see line 650)
- Reconciliation preserves lost values and reapplies them to empty fields (see lines 7-39, 157-180)
- All CRUD operations return new sections array, never mutate (Immer pattern)

**Testing Patterns** (sectionsDataLayer.test.ts):
- Vitest with describe/it blocks
- Comprehensive edge case coverage (nested sections, lost values, path navigation)
- Use of helper functions to create mock data
- Tests verify both return value AND immutability

**Type System** (from sectionsDataLayer.ts imports):
- `Section` type with `handle`, `templatePath`, `order`, `values`, `lostValues`
- `SectionConfig` type with `handle`, `templatePath`, `fields`
- `Field` union type: `string | Section | Section[]`
- Note: Spec shows `sections?: SectionConfig[]` on children fields but sectionsDataLayer expects `fields?: SectionConfigField[]` - **this discrepancy must be resolved in Phase 1 task 5**

**React/Vite/shadcn Patterns** (from research docs and conventions):
- shadcn components install to `src/components/ui/` via CLI
- Path alias `@/` maps to `src/` directory
- Vite uses `index.html` as entry point, not src/index.html
- React 19 Context API uses `createContext` + `Provider` + custom hook pattern
- Tailwind uses utility classes, no custom CSS files (except index.css for base styles)

## Deviation Budget

**Expected deviations**: 6-8 per 16 phases (roughly 0.5 per phase)

**Reasoning**: This is a greenfield project with well-defined spec and existing data layer, so deviations should be low. However:
- dnd-kit nested contexts might require experimentation (Phase 7-8)
- Children field recursion might need architectural adjustment (Phase 8)
- Validation timing (blur vs state change) might need refinement (Phase 10)
- Performance optimizations might discover unexpected bottlenecks (Phase 15)

Most deviations expected in Phases 7-8 (drag-and-drop and recursion) and Phase 15 (polish and optimization).

## Dependencies & Integration Points

**External dependencies**:
- **react@19.2.0**: Core UI framework, latest with Context performance improvements
- **immer@10.0.0**: Already used in sectionsDataLayer for immutable updates
- **@dnd-kit/core, @dnd-kit/sortable**: Drag-and-drop with nested context support
- **shadcn/ui + Radix primitives**: Accessible component library (Accordion, Dialog, Input, Label, Button)
- **tailwindcss**: Utility-first styling
- **lucide-react**: Icon library for component icons and UI elements
- **vitest + @testing-library/react**: Testing framework matching sectionsDataLayer tests
- **js-yaml** (dev only): Parse YAML configs in development harness

**Integration points**:
- `src/lib/sectionsDataLayer.ts`: All state mutations go through this (EditorStateProvider wraps these functions)
- `src/types/index.ts`: Central type definitions imported by all components and contexts
- `src/contexts/`: Three providers must be composed in correct order (Config → EditorState → Validation)
- `src/components/fields/FieldRenderer.tsx`: Central switch for field type rendering, imported by ComponentBody
- Circular dependency: ChildrenField → ComponentList → ComponentCard → FieldRenderer → ChildrenField (handle carefully)

## Risk Assessment

**High risk areas**:
- **Children field recursion circular imports**: FieldRenderer imports ChildrenField, which imports ComponentList, which imports ComponentCard, which imports FieldRenderer. **Mitigation**: Use dynamic imports or carefully structure modules to break cycle. Test with TSC's circular dependency detection.
- **dnd-kit nested contexts**: Multiple independent SortableContexts (one per ComponentList) must not interfere. **Mitigation**: Study dnd-kit docs on nested contexts, test extensively with 3+ nesting levels.
- **Type discrepancy in children fields**: Spec says `sections?: SectionConfig[]` but sectionsDataLayer expects `fields?: SectionConfigField[]`. **Mitigation**: Resolve in Phase 1 task 5 by reviewing sectionsDataLayer implementation and updating types to match.
- **Performance with deep nesting**: Deeply nested structures (5+ levels) might cause re-render cascades. **Mitigation**: Profile with React DevTools, add React.memo strategically, test with realistic data in Phase 15.

**Unknown complexity**:
- How well does dnd-kit keyboard navigation work with nested accordions? (Learn during Phase 7)
- Does shadcn Accordion handle deeply nested accordions well, or do we hit CSS specificity issues? (Learn during Phase 8)
- What is the actual performance characteristic of React 19 Context with 50+ components? (Learn during Phase 15)
- Will users understand same-layer drag constraint intuitively or need visual feedback? (Learn during manual testing Phase 15)

## Success Criteria

All acceptance criteria from spec (60 items) must pass. Key highlights:

- [ ] Users can add components via modal with search and category filtering
- [ ] TextField and EmailField render and validate correctly
- [ ] Children fields support both single and multiple modes with recursion
- [ ] Drag and drop works at all nesting levels (same-layer constraint)
- [ ] Duplicate and remove actions work correctly
- [ ] Hidden input updates on every state change with valid JSON
- [ ] Source view displays formatted JSON with lost values visible
- [ ] Reconciliation runs on load and preserves lost values
- [ ] Validation shows inline errors after blur, does not block editing
- [ ] Dev harness loads mock configs and provides testing utilities
- [ ] All tests pass (80%+ coverage)
- [ ] TypeScript compiles with no errors
- [ ] README and architecture documentation complete

**Definition of Done**: All 60 acceptance criteria pass, all tests green, documentation complete, manual testing checklist 100%, no critical bugs or performance issues.

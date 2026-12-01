# Implementation Plan: Section Selector Enhancement

**Spec**: `.claude/specs/section-selector-enhancement/spec.md`
**Created**: 2026-03-18
**Complexity**: 4hr

## Approach

We're adding two optional properties (`description` and `image`) to the existing `SectionConfig` interface and enhancing the modal UI with a list view toggle and image hover popover. The approach follows established patterns in the codebase: extending the TypeScript type, regenerating the JSON schema via `scripts/generate-schema.js`, and building new components alongside the existing modal subsystem.

The image hover uses the native HTML `popover="hint"` attribute rather than Radix's popover component. This is deliberate: popover hint renders in the browser's top layer (escaping the modal's `overflow-y: auto` clipping) without dismissing the parent Radix Dialog, and it supports programmatic `showPopover()`/`hidePopover()` on hover events. A single popover element in the modal serves all items to keep the DOM lightweight.

The view toggle persists to `localStorage` — the first localStorage usage in the app. This is a simple key/value read at component mount with no reactivity needed since the modal unmounts between uses.

### Alternatives Considered

- **Radix Popover for image expansion**: Rejected — would require a popover per item (N elements vs 1), and Radix popovers inside a Radix Dialog add stacking complexity. The native popover attribute is simpler and purpose-built for this.
- **CSS-only hover scaling**: Rejected — cannot escape `overflow: hidden` on the scroll container without the top layer.
- **React portal for expanded image**: Would work but adds React-specific complexity when the native popover does the same thing with less code.

## Implementation Phases

### Phase 1: Data Layer

**Goal**: Add `description` and `image` to `SectionConfig`, regenerate schema, update YAML configs with test data.
**Complexity**: 30min
**Dependencies**: None

**Tasks**:

1. **sse-1-1**: Add `image` and `description` optional properties to `SectionConfig` and regenerate schema

   Add `image?: string` and `description?: string` to the `SectionConfig` interface at `src/types/index.ts:1154-1156` (after `icon` and before `fields`). Include JSDoc comments following the style of existing properties (see `icon` at line 1154 for the pattern). Then run `npm run generate:schema` to regenerate `site/web/app/plugins/wp-component-editor/schemas/component.schema.json`. Verify the new properties appear in the schema's `SectionConfig` definition (currently at line 491 in the schema). Run `npm run check:schema` to confirm schemas are fresh.

   - Files: `src/types/index.ts:1141-1157`, `site/web/app/plugins/wp-component-editor/schemas/component.schema.json`
   - Pattern: Follow existing optional properties on `SectionConfig` — see `icon?: string` at `src/types/index.ts:1154` with JSDoc on line 1153
   - Validation: `npm run type-check`, `npm run generate:schema`, `npm run check:schema`, `npm run lint:config:dev`
   - Coding template: `coding/general.md` — modifies TypeScript type definitions and runs a build script, no JSX
   - Validation template: `validation/full-suite.md` — modifies runtime `.ts` files
   - Context files:
     - `src/types/index.ts` — the file being modified, shows SectionConfig interface at lines 1141-1157
     - `scripts/generate-schema.js` — schema generation script to run after type changes
     - `scripts/check-schema-freshness.js` — freshness check script
     - `site/web/app/plugins/wp-component-editor/schemas/component.schema.json` — output schema file to verify
   - Scout config:
     - Lessons: none
     - Progress: none
     - Predecessor handoffs: none
     - Recommendation: skip scout (3 context files, all obviously relevant, 30min complexity)

2. **sse-1-2**: Add image URLs and descriptions to dev YAML configs

   Update the 4 root-level dev configs loaded by the harness (`src/dev/configs/hero.yaml`, `cta.yaml`, `tabs.yaml`, `showcase.yaml`) with `image` and `description` properties. Use `https://picsum.photos/seed/{handle}/{width}/{height}` with varied aspect ratios to test object-fit contain behaviour. Leave some configs without images to test icon fallback. Also add `description` and optionally `image` to one nested section config (the `button_config` in `cta.yaml` at line 23) to test child selector support.

   Suggested image URLs (varied aspect ratios):
   - `hero.yaml`: `image: https://picsum.photos/seed/hero/300/200` (landscape)
   - `cta.yaml`: `image: https://picsum.photos/seed/cta/200/300` (portrait)
   - `tabs.yaml`: `image: https://picsum.photos/seed/tabs/250/250` (square)
   - `showcase.yaml`: no image (icon fallback test)
   - `cta.yaml` nested `button_config`: no image (icon fallback in child selector)

   Descriptions: 1-2 sentences describing each section's purpose.

   - Files: `src/dev/configs/hero.yaml`, `src/dev/configs/cta.yaml`, `src/dev/configs/tabs.yaml`, `src/dev/configs/showcase.yaml`
   - Pattern: Follow existing YAML property ordering — `label`, `handle`, `templatePath`, `category`, `icon`, then new `image` and `description` before `fields`
   - Validation: `npm run lint:config:dev`, `npm run type-check`
   - Coding template: `coding/general.md` — modifies YAML configuration files, no JSX
   - Validation template: `validation/lightweight.md` — only YAML files changed
   - Context files:
     - `src/dev/configs/hero.yaml` — existing config to modify
     - `src/dev/configs/cta.yaml` — existing config with nested section
     - `src/dev/loadConfigs.ts` — confirms which configs are loaded (lines 5-10)
   - Scout config:
     - Lessons: none
     - Progress: none
     - Predecessor handoffs: from sse-1-1 (confirms type changes are in place)
     - Recommendation: skip scout (3 context files, trivial task)

**Gotchas**:
- The schema generator reads from `src/types/index.ts` with `--type SectionConfig` (see `scripts/generate-schema.js:9`). The new optional properties will be automatically included because `ts-json-schema-generator` reflects all interface properties.
- `npm run lint:config:dev` validates dev configs against the generated schema. Run sse-1-1 first so the schema includes the new fields before sse-1-2 adds them to YAML.

### Phase 2: Grid View Enhancement

**Goal**: Render images in grid cards and add shared hover-to-expand popover.
**Complexity**: 1hr
**Dependencies**: Phase 1

**Tasks**:

1. **sse-2-1**: Add image rendering to ComponentGridItem with icon fallback

   Modify `ComponentGridItem` at `src/components/ComponentGridItem.tsx` to conditionally render an `<img>` element when `config.image` is present, or the Lucide icon when absent. The image should be rendered at the same size as the current icon (`h-8 w-8`, which is 32x32px). Use `object-fit: contain` on the image. The `getIcon()` call at line 19 should only execute when no image is present. Add appropriate `alt` text to the image (section label). The image should also set up hover event handlers for the popover (implemented in sse-2-2).

   - Files: `src/components/ComponentGridItem.tsx:18-42`
   - Pattern: Follow existing conditional rendering in the codebase — the `getIcon` fallback pattern at `src/lib/iconRegistry.ts:105-108` shows the null-check style
   - Validation: `npm run type-check`, `npm run test -- src/components/ComponentGridItem.test.tsx`, `npm run lint`
   - Coding template: `coding/react-component.md` — modifies React component with JSX
   - Validation template: `validation/full-suite.md` — modifies `.tsx` runtime files
   - Context files:
     - `src/components/ComponentGridItem.tsx` — the file being modified
     - `src/components/ComponentGridItem.test.tsx` — existing tests to extend with image cases
     - `src/lib/iconRegistry.ts` — getIcon function at lines 105-108 for understanding fallback
     - `src/types/index.ts` — SectionConfig interface with new image/description fields
   - Scout config:
     - Lessons: none
     - Progress: none
     - Predecessor handoffs: from sse-1-1 (type changes)
     - Recommendation: skip scout (4 context files, all directly relevant)

2. **sse-2-2**: Add shared image hover popover to ComponentSelectorModal

   Add a single `<div popover="hint">` element to `ComponentSelectorModal` at `src/components/ComponentSelectorModal.tsx`. This element contains an `<img>` whose `src` is updated dynamically on hover. The popover is sized to max ~70% of the modal width (`max-w-[70%]` of the dialog content). When the user hovers over an image thumbnail (in either grid or list view), JavaScript calls `showPopover()` and updates the img src. On mouseleave, `hidePopover()` is called. Sections without images do not trigger the popover.

   Implementation approach: create a ref for the popover element and an `onImageHover`/`onImageLeave` callback pair. Pass these down to `ComponentGridItem` (and later `ComponentListItem` in Phase 3). The popover element should be positioned via CSS to appear centered within the modal area. Use `popover="hint"` so it renders in the top layer without dismissing the dialog.

   The popover should contain the image with `object-fit: contain` inside a container sized relative to the modal. Add a subtle border/shadow for visual separation.

   - Files: `src/components/ComponentSelectorModal.tsx:72-119`, `src/components/ComponentGridItem.tsx`
   - Pattern: The popover API uses `element.showPopover()`/`hidePopover()` — see MDN docs. In React, use a `useRef<HTMLDivElement>` for the popover element and `useRef<HTMLImageElement>` for the inner img to update src dynamically
   - Validation: `npm run type-check`, `npm run test -- src/components/ComponentSelectorModal.test.tsx`, `npm run test -- src/components/ComponentGridItem.test.tsx`, `npm run lint`
   - Coding template: `coding/react-component.md` — modifies React components with JSX and event handling
   - Validation template: `validation/full-suite.md` + `validation/browser.md` — modifies UI components; browser testing validates popover behaviour visually
   - Context files:
     - `src/components/ComponentSelectorModal.tsx` — the modal being enhanced
     - `src/components/ComponentSelectorModal.test.tsx` — existing modal tests (321 lines, comprehensive)
     - `src/components/ComponentGridItem.tsx` — receives hover callbacks
     - `src/components/ComponentGridItem.test.tsx` — grid item tests to extend
   - Scout config:
     - Lessons: none
     - Progress: none
     - Predecessor handoffs: from sse-2-1 (image rendering in grid items)
     - Recommendation: skip scout (4 context files, all directly involved)

**Gotchas**:
- The `popover="hint"` attribute is Baseline 2024 (April 2024). All modern browsers support it. The `hint` variant specifically doesn't dismiss `auto` popovers, which matters since the Radix Dialog may use auto-popover behaviour internally.
- Testing the popover in jsdom may be limited since `showPopover()`/`hidePopover()` are browser APIs. Unit tests can verify the popover element exists and has the correct attribute; browser testing validates the actual visual behaviour.
- The popover element must have an `id` attribute for accessibility. Use something like `id="image-preview-popover"`.

### Phase 3: List View and Toggle

**Goal**: Build list view component, add view toggle with localStorage persistence.
**Complexity**: 1hr 30min
**Dependencies**: Phase 1

**Tasks**:

1. **sse-3-1**: Create ComponentListItem component

   Create `src/components/ComponentListItem.tsx` as a new component for the list view. Layout: horizontal flex with a fixed 180x180 square container on the left. When `config.image` is present, render an `<img>` with `object-fit: contain` inside the container. When absent, render the Lucide icon at 64x64 centered in the 180x180 space. To the right of the image area: section label (as heading text), category badge (same style as grid — `text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full`), and description text below.

   The component should accept the same `onSelect` callback as `ComponentGridItem`. It should also accept `onImageHover`/`onImageLeave` callbacks for the popover (same pattern as sse-2-2 passes to grid items). The whole item is clickable (button element with `aria-label`).

   Create test file `src/components/ComponentListItem.test.tsx` covering: image rendering, icon fallback at 64x64, description display, label and category badge, click handler, hover callbacks, accessibility.

   - Files: new `src/components/ComponentListItem.tsx`, new `src/components/ComponentListItem.test.tsx`
   - Pattern: Follow `src/components/ComponentGridItem.tsx:18-42` for the component structure (button element, cn() for classnames, getIcon for fallback). Follow `src/components/ComponentGridItem.test.tsx` for test patterns (mock config objects, render, screen queries)
   - Validation: `npm run type-check`, `npm run test -- src/components/ComponentListItem.test.tsx`, `npm run lint`
   - Coding template: `coding/react-component.md` — creates new React component with JSX
   - Validation template: `validation/full-suite.md` — creates new `.tsx` files
   - Context files:
     - `src/components/ComponentGridItem.tsx` — pattern example for component structure and prop interface
     - `src/components/ComponentGridItem.test.tsx` — testing pattern to follow
     - `src/lib/iconRegistry.ts` — getIcon function for icon fallback
     - `src/types/index.ts` — SectionConfig with image/description fields
   - Scout config:
     - Lessons: none
     - Progress: none
     - Predecessor handoffs: from sse-2-1 (image rendering pattern established)
     - Recommendation: skip scout (4 context files, all directly relevant)

2. **sse-3-2**: Add view toggle and list layout to ComponentSelectorModal

   Modify `ComponentSelectorModal` at `src/components/ComponentSelectorModal.tsx` to add a view toggle and conditionally render grid or list layout.

   Changes:
   - Add view state: `const [viewMode, setViewMode] = useState<'grid' | 'list'>(() => (localStorage.getItem('wce-selector-view') as 'grid' | 'list') ?? 'grid')`
   - Persist on change: `useEffect` or inline handler that calls `localStorage.setItem('wce-selector-view', viewMode)` when viewMode changes
   - Add toggle UI: two icon buttons (LayoutGrid and List from lucide-react) placed inline with the search bar. The `ComponentSearch` currently renders a single `<div className="relative">` at `src/components/ComponentSearch.tsx:24`. Wrap the search + toggle in a flex row inside the modal, or add the toggle buttons alongside the search in the `space-y-3` container at line 83
   - Conditionally render: when `viewMode === 'grid'`, render the existing grid (`grid-cols-2 sm:grid-cols-3`). When `viewMode === 'list'`, render a vertical stack of `ComponentListItem` components
   - Import `ComponentListItem` from `./ComponentListItem`
   - Add the `LayoutGrid` and `List` icons to the icon registry if not already present, or import them directly since these are UI chrome, not config-driven icons

   Register the icons: check if `LayoutGrid` and `List` exist in `src/lib/iconRegistry.ts`. If not, either import them directly in the modal component (they're UI icons, not section config icons — direct import is appropriate here) or add them to the registry.

   Update existing tests in `ComponentSelectorModal.test.tsx` to handle the toggle. Add tests for: toggle switches layout, localStorage persistence, default to grid.

   - Files: `src/components/ComponentSelectorModal.tsx:38-114`, `src/components/ComponentSelectorModal.test.tsx`
   - Pattern: Follow existing state management in the modal at lines 38-39 (useState for search/category). The localStorage lazy initializer pattern: `useState(() => localStorage.getItem('key') ?? 'default')`
   - Validation: `npm run type-check`, `npm run test -- src/components/ComponentSelectorModal.test.tsx`, `npm run lint`
   - Coding template: `coding/react-component.md` — modifies React modal component with new state and layout logic
   - Validation template: `validation/full-suite.md` + `validation/browser.md` — modifies UI component; browser testing validates toggle visually and list layout
   - Context files:
     - `src/components/ComponentSelectorModal.tsx` — the file being modified
     - `src/components/ComponentSelectorModal.test.tsx` — existing tests to extend (321 lines)
     - `src/components/ComponentListItem.tsx` — new component to import (created in sse-3-1)
     - `src/components/ComponentSearch.tsx` — search bar layout to integrate toggle alongside
     - `src/lib/iconRegistry.ts` — check for LayoutGrid/List icons at lines 12-54
   - Scout config:
     - Lessons: none
     - Progress: none
     - Predecessor handoffs: from sse-3-1 (ComponentListItem component), from sse-2-2 (popover callbacks)
     - Recommendation: skip scout (5 context files but all directly involved, 1hr complexity)

**Gotchas**:
- `localStorage` is synchronous and available in jsdom for testing, but tests should mock it to avoid cross-test contamination. Use `vi.spyOn(Storage.prototype, 'getItem')` and `vi.spyOn(Storage.prototype, 'setItem')` pattern, or `beforeEach(() => localStorage.clear())`.
- The view toggle resets on modal close/reopen but viewMode persists via localStorage. However, the `handleSelect` function at line 64 resets search and category but should NOT reset viewMode. Verify this.
- The `ComponentSearch` wrapping div at line 24 in `ComponentSearch.tsx` is `relative` positioned. The toggle buttons should sit outside this div, as siblings in a flex row, not inside it.

### Phase 4: Integration Testing and Polish

**Goal**: Browser testing in dev harness, fix visual issues, ensure all unit tests pass.
**Complexity**: 1hr
**Dependencies**: Phase 2 and Phase 3

**Tasks**:

1. **sse-4-1**: Browser testing of grid view, list view, toggle, and popover

   Run browser tests in the dev harness (`http://localhost:5173/dev.html`) covering:
   - Open the Add Component modal (click the "Add Component" button)
   - Verify grid view shows images for sections that have them (hero, cta, tabs_container) and icons for showcase
   - Hover over an image in grid view — verify popover appears with expanded image
   - Move mouse away — verify popover hides
   - Click the list view toggle — verify layout switches to list view with 180x180 image containers
   - Verify list items show descriptions
   - Verify sections without images show the icon at 64x64 in the 180x180 container
   - Close modal, reopen — verify list view preference persisted
   - Toggle back to grid — verify grid layout returns
   - Close and reopen — verify grid preference persisted
   - Select a section from list view — verify it adds to the page and modal closes

   Fix any visual issues discovered during testing (sizing, spacing, popover positioning).

   - Files: potentially `src/components/ComponentSelectorModal.tsx`, `src/components/ComponentGridItem.tsx`, `src/components/ComponentListItem.tsx` for fixes
   - Pattern: Dev harness URL at `http://localhost:5173/dev.html`. Click "Load Sample" to populate data. Section selector is inside the Content tab's accordion sections area
   - Validation: `npm run type-check`, `npm run test`, `npm run lint`, browser testing
   - Coding template: `coding/react-component.md` — fixes are likely in React components
   - Validation template: `validation/full-suite.md` + `validation/browser.md` — visual validation is the primary purpose of this task
   - Context files:
     - `src/components/ComponentSelectorModal.tsx` — modal being tested
     - `src/components/ComponentGridItem.tsx` — grid item being tested
     - `src/components/ComponentListItem.tsx` — list item being tested
     - `.claude/config/commands.json` — dev harness URL and browser testing configuration
   - Scout config:
     - Lessons: `config-enablement` — ensure dev harness has the right config loaded before testing
     - Progress: none
     - Predecessor handoffs: from sse-2-2 (popover implementation), from sse-3-2 (toggle implementation)
     - Recommendation: skip scout (4 context files, all directly involved)

**Gotchas**:
- Must run `npm run dev:harness` before browser testing. The dev harness loads from `src/dev/loadConfigs.ts` which only imports 4 configs (hero, tabs, cta, showcase). The `button.yaml` and `tab.yaml` are nested section configs loaded inline from their parent configs.
- After opening dev harness, click "Load Sample" in the dark toolbar to populate with data. The sections selector is inside the Content tab within the Page Settings tabs.
- Picsum.photos images require internet access. If testing in an offline environment, the images won't load — but the fallback icon should still display.

## Diagram Impact

No existing diagrams are affected by this change. The modification is entirely within the selector modal subsystem, which is not covered by any of the current architecture diagrams (reconciliation-flow, crud-operations, recursive-nesting, overall-architecture, validation-flow, preview diagrams).

## Lesson Suggestions

- **Phase 1**: None — straightforward type extension and config updates, no pattern risks.
- **Phase 2**: None — new rendering logic follows existing patterns.
- **Phase 3**: None — new component follows established patterns.
- **Phase 4**: `config-enablement` — browser testing requires the dev harness to be running with correct config. This lesson reminds agents to verify config state before testing.

## NO_PRIOR_KNOWLEDGE_TEST Checklist

- [x] All patterns have file:line references from actual codebase
  - SectionConfig at `src/types/index.ts:1141-1157`, icon rendering at `ComponentGridItem.tsx:19,35`, modal grid at `ComponentSelectorModal.tsx:104`, getIcon at `iconRegistry.ts:105-108`
- [x] No placeholders or TODOs in implementation steps
  - Every task specifies exact files, properties, and approach
- [x] Every task has executable validation command
  - `npm run type-check`, `npm run test -- src/components/ComponentGridItem.test.tsx`, `npm run generate:schema`, `npm run lint:config:dev`, browser testing with specific checkpoints
- [x] Integration points mapped to specific files
  - Type: `src/types/index.ts:1154`, Schema: `scripts/generate-schema.js:9`, Modal: `ComponentSelectorModal.tsx:104-111`, Grid item: `ComponentGridItem.tsx:19,35`
- [x] Gotchas documented with mitigation strategies
  - jsdom popover limitations, localStorage cross-test contamination, picsum offline fallback, dev harness config loading
- [x] External dependencies have versions specified
  - No new external dependencies. Uses existing lucide-react, Radix dialog, and native popover API
- [x] Edge cases listed with test approaches
  - No image (icon fallback), varied aspect ratios (object-fit contain), localStorage absent (default to grid), nested section selectors (inherit same modal)
- [x] Template selections have rationale
  - All template choices documented with reasoning per task
- [x] Context files reference actual codebase paths
  - All paths verified against codebase exploration

## Codebase Patterns Identified

- **Component structure**: All selector components follow the pattern of a props interface, a functional component, and cn() for classnames (see `ComponentGridItem.tsx:5-11,18-42`)
- **Icon system**: `getIcon(name)` at `iconRegistry.ts:105-108` returns a Lucide component or Box fallback. Config-driven icons go through the registry; UI chrome icons can be imported directly
- **Modal state**: The modal uses local `useState` for search/category (lines 38-39 in `ComponentSelectorModal.tsx`). No context providers involved — state resets on close via the `handleSelect` function at line 64
- **Testing pattern**: Tests use vitest + testing-library with `vi.fn()` for callbacks, `screen.getByRole/getByText` for queries, `userEvent.setup()` for interactions. Test utilities at `src/test/testUtils.ts` provide `createMockSection()` and `configOf()` helpers
- **YAML config structure**: Properties ordered as `label`, `handle`, `templatePath`, `category`, `icon`, then `fields`. New properties (`image`, `description`) slot after `icon` before `fields`
- **Schema generation**: `scripts/generate-schema.js` uses `ts-json-schema-generator` CLI reading from `src/types/index.ts` with `--type SectionConfig`. Output goes to `site/web/app/plugins/wp-component-editor/schemas/component.schema.json`

## Deviation Budget

**Expected deviations**: 1-2 across 6 tasks
**Reasoning**: This feature is well-scoped with clear requirements. The main risk area is the popover behaviour (assumption A1 in the spec) — if `popover="hint"` has unexpected interactions with Radix Dialog, the implementation may need to fall back to a React portal or absolute positioning. This would affect sse-2-2 only.

## Dependencies & Integration Points

**External dependencies**: None new. Uses existing `lucide-react` for LayoutGrid/List icons.

**Integration points**:
- `src/types/index.ts:1154`: New `image` and `description` properties on SectionConfig
- `src/components/ComponentSelectorModal.tsx:104`: Grid rendering switches between grid and list based on viewMode
- `src/components/ComponentGridItem.tsx:19,35`: Icon rendering becomes conditional on image presence
- `scripts/generate-schema.js:9`: Schema generation picks up new SectionConfig properties automatically
- `src/dev/loadConfigs.ts:24-25`: YAML parsing — no changes needed, new properties flow through `yaml.load()`
- `site/web/app/plugins/wp-component-editor/includes/ConfigLoader.php`: No changes — PHP forwards all YAML keys as associative arrays

## Risk Assessment

**High risk areas**:
- The `popover="hint"` + Radix Dialog interaction is the only significant unknown. Mitigation: browser test early in Phase 2. If it doesn't work, fall back to a fixed-position div with high z-index inside the dialog content.

**Unknown complexity**:
- Popover positioning relative to the hovered thumbnail. The default top-layer positioning may centre the popover on screen rather than near the thumbnail. If so, CSS anchor positioning or manual coordinate calculation in JS may be needed. Browser testing will reveal this.

## Success Criteria

- [ ] `SectionConfig` type includes optional `description` and `image` properties
- [ ] JSON schema validates YAML configs with the new fields
- [ ] Grid view shows images at 32px instead of icons when available
- [ ] List view shows 180x180 image containers with description text
- [ ] Icon fallback works in both views (32px grid, 64px centered in 180x180 list)
- [ ] Image hover popover appears at ~70% modal width and hides on mouseleave
- [ ] No popover for icon-only sections
- [ ] View toggle persists preference to localStorage
- [ ] Dev harness demonstrates both views with varied aspect ratio picsum images
- [ ] All unit tests pass including new tests
- [ ] No regressions in existing functionality

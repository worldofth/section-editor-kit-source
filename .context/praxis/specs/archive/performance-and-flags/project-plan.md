# Implementation Plan: Performance & Feature Flags

**Spec**: `.claude/specs/performance-and-flags/spec.md`
**Created**: 2026-03-02
**Complexity**: 8hr

## Approach

We're transforming the field registry and build pipeline in three sequential layers: ESM output, lazy loading, and feature flags. Each layer builds directly on the previous one and can be validated independently before proceeding.

The core insertion point for all changes is the `FIELD_COMPONENTS` registry in `src/components/fields/FieldRenderer.tsx:52-86`. This single registry map is where static imports become lazy factories, and where feature flag guards get applied. The WordPress PHP changes are confined to `site/web/app/plugins/wp-component-editor/includes/AssetLoader.php` (manifest reading and script enqueue) and the main plugin file `site/web/app/plugins/wp-component-editor/wp-component-editor.php` (hook registration).

We're using compile-time feature flags (Vite `define` option) rather than runtime checks because the goal is bundle size reduction for distribution tiers, not runtime feature toggling. Dead code elimination via Rollup tree-shaking strips both the conditional branches and their dynamic import targets, so excluded fields never appear in the output at all.

### Alternatives Considered

Runtime feature flags (checking a config object at render time) were rejected because they don't reduce bundle size — all field code still ships, it just doesn't execute. For the free/premium distribution use case, compile-time elimination is strictly better.

Separate Vite config files per build profile were rejected in favor of a single `vite.config.ts` that reads a YAML flag file path from an environment variable. This keeps the build configuration DRY and makes adding new profiles trivial (just add a YAML file).

Using React `lazy()` with a manual chunk-naming strategy (e.g., `import(/* webpackChunkName: "compound" */ './LinkField')`) was considered but Vite handles chunk naming automatically via Rollup's code splitting, so explicit chunk names add complexity without benefit.

## Codebase Patterns Identified

**Field Registry Pattern**: `src/components/fields/FieldRenderer.tsx:52-86` maps string type names to component references. All 32 registered fields use `TextFieldProps` (string value, string onChange). Special cases (`tabs`, `children`, `tab`) are handled before the registry lookup at lines 131-166.

**WordPress Asset Enqueuing**: `AssetLoader.php:9-16` reads the Vite manifest from `dist/.vite/manifest.json` in its constructor. Lines 30-38 enqueue the script with handle `'wce-editor-script'`, dependency on `['wp-api-fetch']`, and `['strategy' => 'defer']`. The main plugin file hooks this via `admin_enqueue_scripts` at `wp-component-editor.php:45-62`.

**Vite Build Config**: `vite.config.ts:18-27` currently outputs IIFE format to `site/web/app/plugins/wp-component-editor/dist` with `manifest: true`. The `resolve.alias` at line 14 maps `@` to `./src`.

**Dev Harness Entry**: `dev.html` already uses `<script type="module">` (line 12), so the dev server already serves ESM. The production build is the only path currently using IIFE.

**Error Boundary Pattern**: `FieldErrorBoundary` at `src/components/fields/FieldErrorBoundary.tsx:15-43` wraps every field render. The Suspense boundary for lazy fields will sit outside this, so loading errors surface through React's error boundary chain naturally.

**Test Pattern**: `FieldRenderer.test.tsx` renders individual field types via `<FieldRenderer config={...} />` with inline mocks for heavy dependencies (popover, calendar, date-fns, react-colorful, time-picker). This pattern carries forward — lazy fields in tests will resolve synchronously because vitest doesn't do real code splitting.

**PHP Test Pattern**: `CmsInfrastructureTest.php:113-143` creates a temporary manifest, instantiates `AssetLoader`, calls `enqueue()`, then asserts against `wp_scripts()->registered`. The `script_loader_tag` filter test will follow this same setup pattern.

## Implementation Phases

### Phase 1: ESM Migration

**Goal**: Switch the production build from IIFE to ESM and update the WordPress PHP layer to load the script as a module. This is the prerequisite for all code splitting.

**Complexity**: 2hr
**Dependencies**: None

**Tasks**:

1. **pf-1-1**: Switch Vite output format from IIFE to ESM

   Change the Rollup output format in `vite.config.ts:24` from `format: 'iife'` to `format: 'es'`. Remove the `output` block's explicit format if Vite defaults to ESM chunks correctly, or set `format: 'es'` explicitly. Verify the build produces an ESM entry point file with `export` statements rather than an IIFE wrapper. Also remove the `['strategy' => 'defer']` from `AssetLoader.php:37` since ESM scripts are deferred by default.

   Files: `vite.config.ts:24`, `site/web/app/plugins/wp-component-editor/includes/AssetLoader.php:37`
   Validation: `npm run build` succeeds, output file in `site/web/app/plugins/wp-component-editor/dist/assets/` contains `export` or `import` statements (not IIFE wrapper)

2. **pf-1-2**: Add `script_loader_tag` filter for `type="module"`

   Add a `script_loader_tag` filter in `wp-component-editor.php` that checks for the `wce-editor-script` handle and replaces `type='text/javascript'` (or adds `type="module"`) to the script tag. WordPress does not natively support `type="module"` on enqueued scripts, so this filter is the standard approach. Register the filter in the `admin_enqueue_scripts` callback alongside `$assetLoader->enqueue()` (around `wp-component-editor.php:61`), or add it as a standalone hook. The filter should only modify the tag for `wce-editor-script`, not other scripts.

   Files: `site/web/app/plugins/wp-component-editor/wp-component-editor.php:45-62`
   Pattern: WordPress `script_loader_tag` filter — callback receives `$tag`, `$handle`, `$src`; check `$handle === 'wce-editor-script'` then modify the tag
   Validation: `npm run type-check`, PHP syntax check

3. **pf-1-3**: Configure Vite base path for chunk URL resolution

   When Vite builds ESM with code splitting, dynamic `import()` calls resolve chunk URLs relative to the entry script's location. The entry script is loaded from a WordPress plugin URL like `https://domain/app/plugins/wp-component-editor/dist/assets/main-xxx.js`. Vite needs the `base` config to know the URL prefix for chunks. Since the plugin URL varies per WordPress installation, inject it from PHP: use `wp_localize_script` or an inline script to set a global like `window.__WCE_BASE__` to `WCE_PLUGIN_URL . 'dist/'`, then configure Vite to use a relative base path (e.g., `base: './'` or leave as default) so chunks resolve relative to the entry script. Test that after build, the manifest still maps `src/main.tsx` correctly and chunks are referenced with relative paths.

   Files: `vite.config.ts:18-27`, `site/web/app/plugins/wp-component-editor/includes/AssetLoader.php:30-38`
   Validation: `npm run build`, inspect manifest.json for relative chunk paths, verify chunk references don't use absolute paths

4. **pf-1-4**: Verify dev harness still works after ESM switch

   The dev harness at `dev.html:12` already loads via `<script type="module" src="/src/dev/main.tsx">`, so Vite's dev server already serves ESM. Verify the dev harness starts with `npm run dev:harness`, loads at `http://localhost:5177/dev.html`, and the "Load Sample" button populates fields correctly. The production build change to ESM should not affect dev mode, but verify anyway since build config changes can have side effects on the dev server.

   Files: `dev.html`, `vite.config.ts`
   Validation: `npm run dev:harness` starts without error. If Docker is running, `npm run build` followed by loading the WordPress admin should render the editor (browser test).

**Gotchas**:

The `script_loader_tag` filter in WordPress may receive tags with or without `type='text/javascript'` depending on WordPress version. Modern WordPress (5.7+) omits the type attribute. The filter should handle both cases — either add `type="module"` if no type attribute exists, or replace the existing one. Use a regex or string replacement approach that handles both formats. The safest approach is to use `str_replace` on the `<script` opening tag to inject `type="module"`.

ESM scripts in browsers have CORS requirements — they must be served from the same origin or with proper CORS headers. In a standard WordPress setup this is fine (same origin), but if assets are served from a CDN, CORS headers would be needed. This is unlikely in the current Docker setup but worth noting.

---

### Phase 2: Lazy Field Registry

**Goal**: Split the field registry into eager (always-bundled) and lazy (code-split) maps, add Suspense with skeleton fallbacks, and verify all fields still render correctly.

**Complexity**: 4hr
**Dependencies**: Phase 1

**Tasks**:

1. **pf-2-1**: Create FieldSkeleton component

   Create `src/components/fields/FieldSkeleton.tsx` using shadcn's Skeleton component. First install shadcn skeleton if not already present (`npx shadcn@latest add skeleton`). The FieldSkeleton renders a label-shaped skeleton (short, ~30% width, `h-4`) and an input-shaped skeleton below it (`h-10` for single-line, `h-24` for multi-line). Accept a `variant` prop: `'single-line'` (default) and `'multi-line'`. Match the spacing and layout rhythm of real fields (the label + input pattern visible in `src/components/fields/TextField.tsx` — label with `mb-2` gap above input).

   Files: new `src/components/fields/FieldSkeleton.tsx`, `src/components/ui/skeleton.tsx` (installed by shadcn)
   Pattern: Follow shadcn component structure seen in `src/components/ui/button.tsx` for the UI primitive. The field component follows the label+input pattern of `TextField.tsx:1-40`
   Validation: `npm run type-check`, `npm run test -- src/components/fields/FieldSkeleton.test.tsx`

2. **pf-2-2**: Split FIELD_COMPONENTS into eager and lazy maps

   Refactor `src/components/fields/FieldRenderer.tsx` to replace the single `FIELD_COMPONENTS` map with two maps. The `EAGER_FIELD_COMPONENTS` map keeps static imports for the 17 lightweight core fields: text, email, number, password, url, textarea, range, select, radio, checkbox, switch, button-group, color, calendar, time, datetime, date-range. The `LAZY_FIELD_COMPONENTS` map uses `React.lazy()` factories for the remaining 15 fields: icon, repeater, block-padding, link, address, map, location, image, file, gallery, post-object, taxonomy, user, menu, wysiwyg, oembed.

   Each lazy entry follows this pattern:
   ```
   const LAZY_FIELD_COMPONENTS: Record<string, LazyExoticComponent<ComponentType<TextFieldProps>>> = {
     icon: lazy(() => import('./IconField').then(m => ({ default: m.IconField }))),
     // ...
   }
   ```

   Remove the static imports for the 15 lazy fields from the top of the file (lines 25-40 in current FieldRenderer.tsx). Keep static imports for the 17 eager fields plus `TabsField` and `ChildrenField` (special cases).

   Files: `src/components/fields/FieldRenderer.tsx:1-86`
   Pattern: React.lazy pattern — `lazy(() => import('./Module').then(m => ({ default: m.NamedExport })))`
   Validation: `npm run type-check`, `npm run build` (verify chunks are created in dist)

3. **pf-2-3**: Add Suspense boundary in FieldRenderer for lazy fields

   Update the FieldRenderer component (currently lines 117-190) to wrap lazy field renders in a `<Suspense>` boundary with `<FieldSkeleton />` as fallback. The lookup order becomes: check eager map first (render directly like today), then check lazy map (wrap in Suspense), then show "unknown field type" error. The Suspense boundary should be inside the `<FieldErrorBoundary>` wrapper so that loading errors are caught.

   For the skeleton variant, infer from field type: `wysiwyg` and `textarea`-like lazy fields use `variant="multi-line"`, others use the default `single-line`. Since textarea is in the eager map, the only lazy field needing multi-line is `wysiwyg`.

   Also update the `TabsField` and `ChildrenField` special cases — `TabsField` remains eagerly imported (it's structural). `ChildrenField` is structural too and should remain eager. Both `TabsField` and `ChildrenField` are already handled before the registry lookup (lines 131-166) so they're unaffected by the lazy map.

   Files: `src/components/fields/FieldRenderer.tsx:117-190`
   Pattern: `<Suspense fallback={<FieldSkeleton variant="single-line" />}><LazyComponent ... /></Suspense>`
   Validation: `npm run type-check`, `npm run test -- src/components/fields/FieldRenderer.test.tsx`

4. **pf-2-4**: Update FieldRenderer tests for lazy field behavior

   The existing `FieldRenderer.test.tsx` tests render individual field types and assert on their output. With lazy fields, `React.lazy` in tests resolves synchronously in vitest's jsdom environment (no real code splitting), so most tests should pass without changes. However, the test file imports from `./FieldRenderer` which will now trigger dynamic imports — in vitest these resolve immediately. Verify all existing tests pass. Add new tests for: eager fields render without Suspense (no skeleton flash), the Suspense fallback appears for lazy fields when the chunk is pending (mock a slow import), and unknown field types still show the error message.

   Files: `src/components/fields/FieldRenderer.test.tsx`
   Validation: `npm run test -- src/components/fields/FieldRenderer.test.tsx`

5. **pf-2-5**: Verify full test suite and build produce correct chunks

   Run the complete test suite to catch any regressions from the lazy import changes. Run the production build and verify that the dist directory now contains multiple chunk files alongside the entry point (previously it was a single IIFE file). Inspect the manifest to confirm chunk file entries exist.

   Files: none (verification task)
   Validation: `npm run test -- --run`, `npm run build`, inspect `site/web/app/plugins/wp-component-editor/dist/assets/` for multiple `.js` files

**Gotchas**:

The `FieldRenderer.test.tsx` file uses `vi.mock()` at the top for several dependencies (hooks, ui components, date-fns, react-colorful). The dynamic imports for lazy fields may or may not be affected by these mocks — vitest resolves dynamic imports through the same module system, so mocks should apply. If a lazy field's test fails due to unmocked dependencies, the mock needs to be applied to the specific module path used by the dynamic import.

Named exports must be handled in the `React.lazy()` `.then()` — the standard pattern is `.then(m => ({ default: m.ExportName }))` because `React.lazy` expects a default export. Every field component is a named export (e.g., `export function IconField`), so this transform is needed for all lazy entries.

---

### Phase 3: Feature Flag System

**Goal**: Build a YAML-driven compile-time feature flag system that controls which field groups are included in the bundle, with free and premium build profiles.

**Complexity**: 2hr
**Dependencies**: Phase 2

**Tasks**:

1. **pf-3-1**: Define feature flag YAML config schema and create build profile files

   Create the directory `build-profiles/` at the project root. Create two YAML config files: `build-profiles/premium.yaml` (all groups enabled) and `build-profiles/free.yaml` (core-fields and layout-fields enabled, others disabled, with per-field overrides as needed). The YAML schema has two top-level keys: `groups` (object mapping group names to booleans) and `fields` (object mapping individual field type names to booleans, overriding group membership).

   Define the field group membership mapping (this will be used by the Vite plugin). The actual mapping from group names to field type arrays:
   - `core-fields`: text, email, number, password, url, textarea, range, select, radio, checkbox, switch, button-group, color, calendar, time, datetime, date-range (always eager, not affected by flags in v1)
   - `compound-fields`: block-padding, link, address, map, location
   - `wordpress-media`: image, file, gallery
   - `wordpress-relational`: post-object, taxonomy, user, menu
   - `wordpress-content`: wysiwyg, oembed
   - `google-maps`: address, map, location (overlay — requires both this group AND compound-fields to be enabled for these three)
   - `layout-fields`: children, repeater, tabs (structural — tabs/children are always eager; repeater is lazy)
   - `advanced-ui`: icon, transfer-list (transfer-list exists as `TransferList.tsx` but is not in FIELD_COMPONENTS; icon is)

   Note: The spec listed some field types (combobox, slider, toggle-group, multi-select, hidden) that don't actually exist in the codebase. The plan uses only the 32 types actually in `FIELD_COMPONENTS` (lines 52-86) plus the 3 special cases (tabs, tab, children). The transfer-list component (`TransferList.tsx`) exists as a file but is not registered in `FIELD_COMPONENTS` — it's used as a variant of the multi-select chip component within SelectField. It should not be in the feature flag system.

   Files: new `build-profiles/premium.yaml`, new `build-profiles/free.yaml`
   Validation: YAML files parse correctly with `node -e "const y = require('js-yaml'); console.log(y.load(require('fs').readFileSync('build-profiles/premium.yaml', 'utf8')))"`

2. **pf-3-2**: Create Vite plugin to read flag config and inject compile-time constants

   Create `vite-plugins/feature-flags.ts` (or `vite-plugins/feature-flags.js` if preferred for simplicity). This Vite plugin:
   - Reads a YAML file path from `process.env.WCE_BUILD_PROFILE` (defaulting to `build-profiles/premium.yaml`)
   - Parses the YAML using `js-yaml` (already a devDependency at `^4.1.1`)
   - Resolves each field type's enabled state: per-field override takes precedence, then group membership, then default true (if no group or flag specified)
   - Returns a Vite plugin object with a `config()` hook that injects `define` entries: `__FEATURE_GROUP_<GROUP_NAME>__: true/false` for each group, and `__FEATURE_FIELD_<FIELD_TYPE>__: true/false` for each lazy field type
   - Also provide a TypeScript declaration file `vite-plugins/feature-flags.d.ts` that declares the global constants so TypeScript doesn't error on them

   The plugin reads the YAML once at build startup (not on every file transform), so it's a simple `config` hook, not a `transform` hook.

   Files: new `vite-plugins/feature-flags.ts`, new `vite-plugins/feature-flags.d.ts`
   Pattern: Vite plugin API — `{ name: 'wce-feature-flags', config() { return { define: { ... } } } }`
   Validation: `npm run type-check`, unit test in `vite-plugins/feature-flags.test.ts`

3. **pf-3-3**: Wire feature flags into the lazy field registry

   Update `src/components/fields/FieldRenderer.tsx` to conditionally populate the `LAZY_FIELD_COMPONENTS` map based on compile-time constants. Each lazy entry gets wrapped in a feature flag check:

   ```
   if (__FEATURE_FIELD_ICON__) {
     LAZY_FIELD_COMPONENTS['icon'] = lazy(() => import('./IconField').then(m => ({ default: m.IconField })))
   }
   ```

   When the constant is `false`, Rollup eliminates the dead branch including the dynamic import, so the chunk never appears in the build output. When it's `true`, the field loads lazily as normal.

   For fields in the `google-maps` overlap group (address, map, location), the effective flag should be the AND of `compound-fields` and `google-maps` groups, but this resolution already happens in the Vite plugin (pf-3-2) — the per-field constant already reflects the resolved state.

   Also handle what happens when a config requests a field type that was excluded by feature flags: the field type won't be in either map, so the existing "Unknown field type" error div (lines 170-176) renders. Consider updating the message to distinguish "unknown" from "not included in this build" — e.g., check a separate list of all known field types and show "Field type X is not available in this build" vs "Unknown field type X".

   Files: `src/components/fields/FieldRenderer.tsx`
   Validation: `npm run type-check`, `npm run build`

4. **pf-3-4**: Register the Vite plugin and add npm build scripts

   Add the feature flags plugin to `vite.config.ts` in the `plugins` array (after `react()` and `tailwindcss()`). Import the plugin from `./vite-plugins/feature-flags`. Add npm scripts to `package.json`:
   - `"build:free": "WCE_BUILD_PROFILE=build-profiles/free.yaml npm run build"`
   - `"build:premium": "WCE_BUILD_PROFILE=build-profiles/premium.yaml npm run build"`

   The default `build` script (no env var) should default to premium (all features enabled) for development builds. Verify that `npm run build:free` and `npm run build:premium` both succeed and produce different output sizes.

   Files: `vite.config.ts:9-12`, `package.json:8-9`
   Validation: `npm run build:free`, `npm run build:premium`, compare output sizes

5. **pf-3-5**: Update commands.json with new build scripts

   Add the new build profile commands to `.claude/config/commands.json` so agents use the correct commands.

   Files: `.claude/config/commands.json`
   Validation: JSON parses correctly

**Gotchas**:

The `define` option in Vite replaces identifiers at the source level before bundling. The constant names must be valid JavaScript identifiers, so hyphens in group/field names (like `core-fields`, `block-padding`, `post-object`) need to be converted to underscores or camelCase in the constant names. Use uppercase with underscores: `__FEATURE_FIELD_BLOCK_PADDING__`, `__FEATURE_GROUP_CORE_FIELDS__`.

For tree-shaking to work on the dead branches, the feature flag checks must be simple `if` statements at the module level or in a static initialization context — not inside functions called conditionally. The lazy map population happens at module scope (outside the component function), so this is satisfied.

The `js-yaml` package is currently in devDependencies (used by the config linter). The Vite plugin runs at build time, so devDependencies is the correct location — no changes needed.

---

### Phase 4: Testing and Validation

**Goal**: Comprehensive testing across unit, PHP, browser, and bundle analysis to verify all three layers work together correctly.

**Complexity**: 1hr
**Dependencies**: Phase 3

**Tasks**:

1. **pf-4-1**: PHP tests for module script tag filter

   Add a test in `site/web/app/plugins/wp-component-editor/tests/CmsInfrastructureTest.php` that verifies the `script_loader_tag` filter adds `type="module"` to the `wce-editor-script` tag. Follow the existing test pattern at lines 113-143: create a temporary manifest, instantiate `AssetLoader`, call `enqueue()`, then simulate the `script_loader_tag` filter by calling `apply_filters('script_loader_tag', ...)` with a mock script tag. Assert the output contains `type="module"`. Also add a test that the filter does NOT modify other script handles.

   Files: `site/web/app/plugins/wp-component-editor/tests/CmsInfrastructureTest.php`
   Pattern: Follow existing test at lines 113-143
   Validation: `make test` (runs PHPUnit in Docker)

2. **pf-4-2**: Bundle size comparison and exclusion verification

   Run `npm run build:premium` and `npm run build:free`, then compare the total JS output size. The free build should be meaningfully smaller. Also verify that excluded field code is genuinely absent: search the free build output for string literals unique to excluded fields (e.g., a component name or error message only found in a WordPress field). If the code is absent, tree-shaking worked. Document the size difference in the task completion notes.

   Files: none (verification task)
   Validation: `npm run build:free`, `npm run build:premium`, `ls -la site/web/app/plugins/wp-component-editor/dist/assets/*.js`

3. **pf-4-3**: Browser test ESM loading in WordPress

   Start Docker (`make up`), run `npm run build`, then use `agent-browser` to navigate to the WordPress admin, log in, and open a page editor. Verify the component editor loads and fields render correctly. Check the browser's Network tab (via `agent-browser` screenshot) that the entry script loads as `type="module"` and that chunk files are fetched on demand when lazy fields are rendered. This validates assumptions A1 (chunk resolution) and A5 (dev harness).

   Files: none (browser testing task)
   Validation: `agent-browser` screenshot showing rendered fields in WordPress admin

**Gotchas**:

Docker containers must be running for the PHP tests and browser tests. Check with `make ps` before running. If not running, `make up` needs to complete (can take a minute for MySQL to be ready).

The browser test may need to navigate to a page that uses lazy fields specifically — a page type config that includes WordPress-dependent fields like image or post-object. Check existing test configs in `site/web/app/plugins/wp-component-editor/configs/`.

## Diagram Impact

The `overall-architecture.md` diagram (`.claude/diagrams/architecture/overall-architecture.md`) may need minor updates to reflect the lazy loading flow — specifically showing that FieldRenderer now has a Suspense boundary path. However, since the diagram focuses on context providers and data flow (not component rendering internals), the impact is minimal. No other diagrams are directly affected.

## NO_PRIOR_KNOWLEDGE_TEST Checklist

- [x] All patterns have file:line references from actual codebase
  - FieldRenderer registry: `src/components/fields/FieldRenderer.tsx:52-86`
  - AssetLoader manifest reading: `AssetLoader.php:9-16`
  - Script enqueue: `AssetLoader.php:30-38`, `wp-component-editor.php:45-62`
  - Vite config: `vite.config.ts:18-27`
  - FieldErrorBoundary: `src/components/fields/FieldErrorBoundary.tsx:15-43`
  - PHP test pattern: `CmsInfrastructureTest.php:113-143`
  - TextField layout pattern: `src/components/fields/TextField.tsx`

- [x] No placeholders or TODOs in implementation steps

- [x] Every task has executable validation command
  - Build: `npm run build`, `npm run build:free`, `npm run build:premium`
  - Type check: `npm run type-check`
  - Tests: `npm run test -- src/components/fields/FieldRenderer.test.tsx`
  - PHP: `make test`
  - Browser: `agent-browser` for WordPress admin flow

- [x] Integration points mapped to specific files
  - Vite plugin registration: `vite.config.ts:9-12` plugins array
  - PHP filter registration: `wp-component-editor.php:45-62` admin_enqueue_scripts callback
  - NPM scripts: `package.json:8-9` scripts section
  - Commands config: `.claude/config/commands.json`

- [x] Gotchas documented with mitigation strategies
  - `script_loader_tag` tag format varies by WP version — handle both cases
  - Named exports need `.then()` transform for `React.lazy()`
  - Hyphenated field names need underscore conversion in constant names
  - Dynamic imports in vitest resolve synchronously — test mock approach noted

- [x] External dependencies have versions specified
  - `js-yaml@^4.1.1` — already in devDependencies, used by Vite plugin
  - shadcn skeleton — installed via `npx shadcn@latest add skeleton` (shadcn@^3.8.4 already in devDeps)
  - No new npm packages needed

- [x] Edge cases listed with test approaches
  - Field type excluded by flags → renders "not available" message
  - Unknown field type → existing error div (unchanged)
  - Lazy field chunk fails to load → React error boundary catches
  - `script_loader_tag` filter on non-plugin scripts → no modification

## Deviation Budget

**Expected deviations**: 2-3 across ~17 tasks

**Reasoning**: The ESM migration is the highest-risk area — chunk URL resolution in WordPress is untested and the `script_loader_tag` approach, while standard, may need adjustments for the specific WordPress version in the Docker setup. The lazy loading and feature flag phases build on well-understood React and Vite patterns, so deviation risk is lower there. The bundle size verification (pf-4-2) might reveal that tree-shaking doesn't eliminate dynamic imports as expected, requiring an alternative approach to flag-based exclusion.

## Dependencies & Integration Points

**External dependencies**:
- `js-yaml@^4.1.1`: Already present. Used by the Vite feature flag plugin to parse YAML configs.
- `shadcn skeleton`: UI primitive for field loading state. Installed via shadcn CLI.

**Integration points**:
- `vite.config.ts:9-12`: Feature flag plugin registration in plugins array
- `vite.config.ts:18-27`: Build output format and base path changes
- `src/components/fields/FieldRenderer.tsx:1-190`: Core refactoring target — imports, registry maps, Suspense boundary
- `site/web/app/plugins/wp-component-editor/includes/AssetLoader.php:30-38`: Script enqueue modifications
- `site/web/app/plugins/wp-component-editor/wp-component-editor.php:45-62`: `script_loader_tag` filter registration
- `package.json:8-9`: New build profile scripts
- `.claude/config/commands.json`: New command entries

## Risk Assessment

**High risk areas**:
- ESM chunk resolution in WordPress: The browser must find and load dynamic import chunks from the correct URL. If `import.meta.url` doesn't resolve correctly within the WordPress admin context, chunks will 404. Mitigation: test with `base: './'` first (relative to entry script), fall back to PHP-injected base URL if needed.

**Medium risk areas**:
- Tree-shaking dynamic imports behind false constants: Rollup should eliminate dead `import()` calls, but this behavior with dynamic imports specifically (vs static imports) is less commonly tested. Mitigation: verify with bundle inspection in pf-4-2, have fallback approach of using a build-time registry generator script if tree-shaking fails.

**Low risk areas**:
- Lazy loading UX: React.lazy + Suspense is a mature API. The skeleton component is straightforward shadcn usage.
- PHP script tag filter: Well-documented WordPress pattern with many existing implementations to reference.

## Success Criteria

- [ ] Production build produces ESM entry point plus dynamically-loaded chunks
- [ ] WordPress loads entry as `type="module"` and chunks resolve correctly
- [ ] Core fields (17 eager types) render immediately without loading state
- [ ] Lazy fields show skeleton briefly then render normally
- [ ] `build:free` produces meaningfully smaller bundle than `build:premium`
- [ ] Excluded fields absent from free build output
- [ ] Dev harness continues to work
- [ ] All existing tests pass
- [ ] Field editing works end-to-end in WordPress Docker

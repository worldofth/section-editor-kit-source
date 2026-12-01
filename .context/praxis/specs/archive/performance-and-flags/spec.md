# Feature: Performance & Feature Flags

**Status**: Pending

## Problem Statement

The wp-component-editor plugin currently builds as a single IIFE bundle containing all 40 field types, regardless of which fields a given configuration actually uses. Every page load pays the cost of every field — including heavy components like TransferList (589 lines + dnd-kit), LocationField (451 lines + Google Maps), and all WordPress-dependent fields — even when the config only uses a handful of simple text inputs. There is also no mechanism to produce tailored builds for different distribution tiers (free vs premium) or CMS targets (WordPress vs a future adapter).

This spec addresses three interrelated concerns. First, the build output switches from IIFE to ESM to unlock browser-native dynamic imports. Second, the field registry splits into eagerly-bundled core fields and lazily-loaded specialized fields, so the browser only fetches what the active config demands. Third, a build-time feature flag system driven by YAML configuration files enables field groups and individual fields to be included or excluded per build profile, producing distinct bundles for free and premium distribution.

## Epistemic Humility

### What We Know (HIGH confidence)

The `FIELD_COMPONENTS` registry in FieldRenderer.tsx is the single point where all field types are imported and mapped. This clean architecture means the lazy loading and feature flag changes are concentrated in one location rather than scattered across the codebase.

Vite natively supports ESM output with automatic code splitting for dynamic `import()` calls. The manifest file Vite already generates maps entry points to chunk files, and the WordPress plugin already reads this manifest for script enqueuing.

WordPress doesn't natively support `type="module"` on enqueued scripts, but the `script_loader_tag` filter is the standard solution used across the ecosystem. This is well-documented and reliable.

The 40 field types split naturally into lightweight core fields (15 types, mostly under 80 lines each with minimal dependencies) and heavier specialized fields (25 types, ranging from 85 to 589 lines, many with external dependencies like dnd-kit, Google Maps, or WordPress APIs).

The existing CMS provider abstraction (`CmsContext`, `WordPressProvider`, `DevCmsProvider`) already separates WordPress-dependent code from the core, meaning the provider boundary aligns well with feature flag groupings.

### What We're Assuming (MEDIUM confidence)

Dynamic `import()` chunk resolution will work correctly when the Vite `base` path is configured to match the WordPress plugin's dist URL. The assumption is that `import.meta.url` or an injected base path will let the browser find chunks relative to the entry script. This needs validation in the actual WordPress environment.

A generic field skeleton (label + input shape) will be sufficient UX for all lazy-loaded fields. Chunk load times should be fast enough that per-field-type skeleton variants aren't needed.

Grouping fields into roughly 8 categories will provide the right level of coarse control for feature flags: `core-fields`, `compound-fields`, `wordpress-media`, `wordpress-relational`, `wordpress-content`, `google-maps`, `layout-fields`, `advanced-ui`.

Vite's tree-shaking will reliably eliminate dead code behind compile-time `false` constants, including the dynamic `import()` expressions that reference excluded fields. This is standard Rollup/Vite behavior but hasn't been tested with this specific codebase.

### What We Don't Know (Questions to resolve)

How `import.meta.url` behaves inside a WordPress-enqueued ESM script — does the browser resolve chunk paths correctly from the plugin directory, or do we need to inject the base URL from PHP?

Whether the existing dev harness needs changes to work with ESM output, or if Vite's dev server already serves ESM natively (it likely does, since Vite uses ESM in dev mode by default, but the WordPress-specific dev harness path may need attention).

The exact field groupings for free vs premium tiers — which compound and advanced fields belong to which tier. The architecture should make regrouping trivial so this decision can be deferred.

Whether dynamic import chunks need cache-busting hashes in filenames, and how WordPress's script versioning interacts with Vite's chunk hashing.

### How We'll Learn

The ESM switch and chunk resolution will be validated through browser testing in the Docker WordPress environment after Phase 1. This is the highest-risk assumption and is deliberately tested first. The dev harness should be tested immediately after the ESM migration to catch any breakage.

Feature flag tree-shaking effectiveness will be validated by comparing bundle sizes between `build:free` and `build:premium` outputs after Phase 3. If excluded fields still appear in the output, the compile-time constant approach may need adjustment.

Feature flag groupings can be refined based on product decisions — the architecture should make regrouping trivial.

### Assumption Validation Log

| ID | Assumption | Initial Status | Current Status | Validated When | Validation Method | Outcome |
|---|---|---|---|---|---|---|
| A1 | Dynamic import chunks resolve correctly from WordPress plugin dist URL | Assumed (medium confidence) | Pending | - | Phase 1: browser test ESM loading in WordPress Docker | - |
| A2 | Generic field skeleton is sufficient UX for all lazy fields | Assumed (medium confidence) | Pending | - | Phase 2: visual inspection of lazy field loading | - |
| A3 | 8 feature groups provide adequate coarse control | Assumed (medium confidence) | Pending | - | Phase 3: define free/premium configs and assess coverage | - |
| A4 | Vite tree-shakes dead code behind false compile-time constants including dynamic imports | Assumed (medium confidence) | Pending | - | Phase 3: compare free vs premium bundle contents | - |
| A5 | Dev harness works without changes after ESM switch | Assumed (high confidence) | Pending | - | Phase 1: run dev harness after ESM migration | - |

## Implementation Phases

| # | Phase | Description | Status | Depends | Plan |
|---|-------|-------------|--------|---------|------|
| 1 | ESM migration | Switch Vite output from IIFE to ESM, update WordPress PHP enqueue to add type="module" via script_loader_tag filter, configure Vite base path for chunk URL resolution, verify manifest reading and dev harness still work | pending | - | [plan](project-plan.md) |
| 2 | Lazy field registry | Split FIELD_COMPONENTS into eager and lazy maps, implement React.lazy factories for ~15 specialized fields, create FieldSkeleton component with shadcn Skeleton, add Suspense boundary in FieldRenderer, verify all fields render correctly | pending | 1 | [plan](project-plan.md) |
| 3 | Feature flag system | Define YAML config schema for feature groups and per-field flags, create Vite plugin to read config and inject compile-time constants, wire conditional registry inclusion with tree-shaking, create free and premium build profile configs, add npm scripts for each profile | pending | 2 | [plan](project-plan.md) |
| 4 | Testing and validation | PHP tests for module script tag, browser testing for chunk loading in WordPress, bundle size comparison between profiles | pending | 3 | [plan](project-plan.md) |

## Requirements

### ESM Migration

The Vite build output format changes from IIFE to ESM. The WordPress plugin's PHP enqueue logic adds `type="module"` to the script tag via the `script_loader_tag` filter. Vite's `base` configuration is set so dynamic import chunks resolve to the correct plugin dist URL at runtime. The existing manifest reading logic continues to work with the new output format. The dev harness continues to function.

### Lazy Field Registry

The `FIELD_COMPONENTS` registry splits into two maps. The eager map (`EAGER_FIELD_COMPONENTS`) contains the 15 core fields imported statically: text, email, number, url, password, textarea, select, radio, checkbox, switch, hidden, color, date, time, and range. The lazy map (`LAZY_FIELD_COMPONENTS`) contains the remaining ~25 fields as `React.lazy()` factories: all compound fields (combobox, block-padding, link, address, map, location), all WordPress fields (image, file, gallery, post-object, taxonomy, user, menu, wysiwyg, oembed), layout fields (children, repeater), and advanced UI fields (transfer-list, icon, slider, toggle-group, multi-select). FieldRenderer checks the eager map first, then falls back to the lazy map wrapped in a Suspense boundary with a FieldSkeleton fallback.

### Skeleton Fallback

A `FieldSkeleton` component using shadcn's Skeleton renders a field-shaped placeholder during lazy loading. It shows a label skeleton and an input skeleton matching the visual rhythm of a real field. An optional `variant` prop supports `single-line` (default) and `multi-line` (taller, for textarea/wysiwyg-shaped fields). This is used as the Suspense fallback for all lazy fields.

### Feature Flag System

A YAML configuration file defines which field groups and individual fields are included in a given build. Groups provide coarse control: `core-fields`, `compound-fields`, `wordpress-media`, `wordpress-relational`, `wordpress-content`, `google-maps`, `layout-fields`, `advanced-ui`. Per-field overrides allow granular tuning within or across groups. A Vite plugin reads the active flag config file at build time and injects compile-time constants via Vite's `define` option. The lazy field registry conditionally includes fields based on these constants. Vite's tree-shaking eliminates excluded fields and their dependencies from the output. Two build profile configs are created: a free profile (core fields plus a subset of extras) and a premium profile (everything enabled). npm scripts `build:free` and `build:premium` wire up the profiles.

## Architecture Overview

The lazy registry transforms the current static import pattern into a two-tier system. The eager map remains a `Record<string, ComponentType<TextFieldProps>>` with standard static imports — these fields are always present in the main chunk. The lazy map becomes a `Record<string, LazyExoticComponent<ComponentType<TextFieldProps>>>` populated with `React.lazy(() => import('./SomeField').then(m => ({ default: m.SomeField })))` calls. Vite automatically code-splits each dynamic import into a separate chunk.

The feature flag layer sits above this. A Vite plugin reads a YAML config file (path specified by environment variable or npm script) and replaces compile-time sentinel constants like `__FEATURE_COMPOUND_FIELDS__` and `__FEATURE_WORDPRESS_MEDIA__` with `true` or `false`. The lazy map entries are guarded by these constants:

```
if (__FEATURE_COMPOUND_FIELDS__) {
  lazyMap['link'] = lazy(() => import('./LinkField').then(...))
}
```

When a constant is `false`, Vite's Rollup-based tree-shaking eliminates the dead branch and the dynamic import reference, so the chunk is never generated in the build output.

For FieldRenderer, the lookup order is: check eager map, then check lazy map (wrapped in Suspense with FieldSkeleton fallback), then show an error for unknown field types. A field that was excluded by feature flags simply won't be in either map, and the error boundary will indicate the field type is unavailable.

### Alternatives Considered

Runtime feature flags (checking flags at render time and hiding disabled fields) were rejected because they don't reduce bundle size — the code still ships, it just doesn't render. Compile-time flags are strictly superior for the distribution use case.

Separate Vite config files per build profile were rejected in favor of a single config that reads a flag file path from an environment variable, keeping the build system DRY.

Per-field-type skeleton components were considered but deferred — a generic FieldSkeleton with single-line and multi-line variants covers the common cases, and the chunk load times should be fast enough that detailed skeletons aren't worth the maintenance.

## Data Models

### Feature Flag YAML Config

```yaml
# .claude/build-profiles/premium.yaml (or similar location)
groups:
  core-fields: true
  compound-fields: true
  wordpress-media: true
  wordpress-relational: true
  wordpress-content: true
  google-maps: true
  layout-fields: true
  advanced-ui: true

# Per-field overrides (optional, takes precedence over group)
fields: {}
```

```yaml
# .claude/build-profiles/free.yaml
groups:
  core-fields: true
  compound-fields: false
  wordpress-media: true
  wordpress-relational: false
  wordpress-content: false
  google-maps: false
  layout-fields: true
  advanced-ui: false

# Enable specific fields from disabled groups
fields:
  wysiwyg: true
```

### Field Group Membership

| Group | Fields |
|-------|--------|
| core-fields | text, email, number, url, password, textarea, select, radio, checkbox, switch, hidden, color, date, time, range |
| compound-fields | combobox, block-padding, link, address, map, location |
| wordpress-media | image, file, gallery |
| wordpress-relational | post-object, taxonomy, user, menu |
| wordpress-content | wysiwyg, oembed |
| google-maps | address, map, location (overlap with compound-fields — both group and google-maps must be enabled) |
| layout-fields | children, repeater, tabs |
| advanced-ui | transfer-list, icon, slider, toggle-group, multi-select |

### Compile-Time Constants

```
__FEATURE_CORE_FIELDS__: boolean
__FEATURE_COMPOUND_FIELDS__: boolean
__FEATURE_WORDPRESS_MEDIA__: boolean
__FEATURE_WORDPRESS_RELATIONAL__: boolean
__FEATURE_WORDPRESS_CONTENT__: boolean
__FEATURE_GOOGLE_MAPS__: boolean
__FEATURE_LAYOUT_FIELDS__: boolean
__FEATURE_ADVANCED_UI__: boolean
__FEATURE_FIELD_<FIELD_NAME>__: boolean  (per-field overrides)
```

## Testing Strategy

Unit tests for the Vite feature flag plugin: given a YAML config, verify the correct `define` constants are produced, including group-level and per-field override resolution.

Unit tests for the lazy field registry: verify that eager fields render synchronously without Suspense, lazy fields render after the Suspense boundary resolves, and flagged-out fields produce an appropriate error/fallback via the error boundary.

Unit tests for FieldSkeleton: verify both single-line and multi-line variants render the expected skeleton shapes.

PHP tests for the `script_loader_tag` filter: verify it adds `type="module"` to the plugin's script tag and doesn't affect other enqueued scripts.

Browser testing in the Docker WordPress environment: validate that the ESM entry point loads correctly, dynamic import chunks are fetched on demand when lazy fields are rendered, and the complete field editing flow works end-to-end.

Dev harness verification: confirm the harness loads and renders all field types correctly after the ESM migration.

Bundle size comparison: verify that `build:free` produces a meaningfully smaller bundle than `build:premium`, and that excluded field code is genuinely absent from the free output.

## Acceptance Criteria

The production build produces an ESM entry point plus dynamically-loaded chunks in the plugin's dist directory. WordPress loads the entry point with `type="module"` and chunks resolve correctly at runtime. Core fields (the 15 eager types) render immediately without any loading state. Lazy fields show a skeleton placeholder briefly, then render normally once their chunk loads. `npm run build:free` produces a smaller bundle than `npm run build:premium`, with excluded fields and their unique dependencies absent from the free output. The dev harness continues to work without changes (or with minimal adjustments). All existing tests continue to pass. The field editing flow works end-to-end in the WordPress Docker environment.

## Review Triggers

- After Phase 1 to validate ESM works correctly in WordPress before building lazy loading on top of it
- After Phase 3 to verify feature flags produce meaningfully different bundle sizes between free and premium
- When 3+ tasks deviate from plan
- User request

# Feature: Theme Integration

**Status**: Pending

## Problem Statement

The wp-component-editor plugin can save structured section data to post meta via its React editor, but this data never reaches the frontend. There is no rendering pipeline that takes the saved `_cf_sections` JSON and produces visible HTML on the site. Additionally, the plugin's `ConfigLoader` hardcodes config paths relative to its own directory (`configs/post-types/`, `configs/components/`), meaning themes cannot declare where their YAML configs live. And there is no developer tooling for scaffolding new section configs or managing post-type compositions — everything is done by hand.

This spec addresses three interrelated concerns. First, a `.wce.yml` file in the active theme root declares where post-type and section configs live, and `ConfigLoader` is updated to resolve configs from the theme directory using glob-based section discovery. Second, a Node.js CLI tool in the plugin provides three commands (`add-section`, `add-type`, `edit-type`) for scaffolding configs and interactively managing post-type section lists. Third, the Sage theme gets a frontend rendering pipeline — a Blade partial that loops through saved sections and includes their templates with field data — validated by converting four Relume component blocks into working editable sections with end-to-end data flow.

## Epistemic Humility

### What We Know (HIGH confidence)

The saved `_cf_sections` post meta already includes `templatePath` on each root section (e.g., `blocks.header-5`), alongside the section's `handle`, `id`, `order`, and `values` map. This means the rendering side has everything it needs without re-reading YAML configs at render time — it just loops through sections and includes each template with its data.

`ConfigLoader.php` is the single point that resolves configs. It currently takes a `baseDir` (the plugin directory) in its constructor and builds paths from there. Updating it to read `.wce.yml` from the active theme and resolve paths relative to the theme directory is a contained change.

The Sage theme uses Tailwind 4 (v4.0.9) with the CSS-first configuration approach (`@import "tailwindcss"` in `app.css`, no `tailwind.config.js`). It uses Vite with `@tailwindcss/vite` and `laravel-vite-plugin`. The `@source` directives in `app.css` already scan `resources/views/` and `app/` for class usage.

The four Relume blocks (header-5, cta-1, content-22, feature-layout-3) are raw HTML with Relume-specific `blocks-*` attributes that should be stripped. Each block uses Relume CSS utility classes (`padding-global`, `container-large`, `heading-style-h1`, etc.) that come from the `@relume_io/relume-tailwind` preset.

Blade dot notation template paths (e.g., `blocks.header-5`) resolve to `resources/views/blocks/header-5.blade.php` in Sage, which is the standard Laravel/Sage convention.

The JSON schemas for component and post-type configs already exist in `site/web/app/plugins/wp-component-editor/schemas/` and the CLI can reference them directly since it lives in the plugin directory.

### What We're Assuming (MEDIUM confidence)

The Relume Tailwind packages (`@relume_io/relume-ui`, `@relume_io/relume-tailwind`) can work with Tailwind 4. The published docs show Tailwind 3 config (`module.exports`, `presets: [require(...)]`), but Tailwind 4's CSS-first approach has a different mechanism for presets. The user reports having gotten this working with Tailwind 4 before. If the packages don't work directly, we may need to extract the relevant CSS utilities manually or use a Tailwind 4 compatibility layer.

Glob-based section discovery (`{sectionsPath}/**/*.yaml`) using PHP's `glob()` or a recursive directory scan will reliably find all YAML config files in the theme's sections directory, including those nested in subdirectories alongside Blade templates.

The `@inquirer/prompts` package (or similar) will provide a good interactive checkbox experience for the CLI's `add-type` and `edit-type` commands, including when invoked by AI agents. If the interactive mode is problematic for AI usage, a `--sections` flag could provide a non-interactive alternative.

WordPress's `get_post_meta()` in the frontend Blade template will return the `_cf_sections` JSON string reliably, and `json_decode` will produce the expected structure. The meta field is registered with `show_in_rest: false` and uses a string type, so it should come back as a raw JSON string.

### What We Don't Know (Questions to resolve)

Exactly how Relume's Tailwind preset integrates with Tailwind 4's CSS-first config. The `@plugin` or `@config` directives in Tailwind 4 may replace the old `presets` array, or we may need to import the Relume CSS directly. This needs hands-on testing.

Whether the Relume packages include all the CSS classes used in the four block templates, or whether some classes are project-specific from the Relume export. The blocks may reference classes that only exist in a Relume project's global stylesheet rather than the npm package.

How image fields should be rendered in Blade templates. The editor stores WordPress attachment IDs as strings. The Blade template needs to convert these to URLs or `<img>` tags using `wp_get_attachment_url()` or `wp_get_attachment_image()`. A helper function or Blade directive would keep templates clean.

Whether the CLI needs a non-interactive mode for AI agent usage. The interactive checkbox UI is great for humans but AI agents calling the CLI may need a `--sections hero,cta` flag to bypass the interactive prompt.

### How We'll Learn

The Relume + Tailwind 4 integration will be tested first in Phase 2, before any block conversion. If the packages don't work, we'll know early and can either extract the CSS manually or find an alternative approach.

The end-to-end rendering pipeline will be validated by browser testing: navigate to the test post frontend URL after filling in section data via the admin editor, and verify the rendered output contains the expected field values.

CLI usability will be validated by using it to scaffold the four Relume section configs and the test post-type config, proving the tool works for its intended purpose.

### Assumption Validation Log

| ID | Assumption | Initial Status | Current Status | Validated When | Validation Method | Outcome |
|---|---|---|---|---|---|---|
| A1 | Relume Tailwind packages work with Tailwind 4 CSS-first config | Assumed (medium confidence) | Pending | - | Phase 2: install packages, verify classes render | - |
| A2 | Glob-based section discovery finds all YAML files in nested subdirectories | Assumed (medium confidence) | Pending | - | Phase 1: PHPUnit test with nested directory structure | - |
| A3 | Interactive CLI prompts work for both humans and AI agents | Assumed (medium confidence) | Pending | - | Phase 3: test CLI commands manually and via shell | - |
| A4 | wp_get_attachment_url resolves attachment IDs stored as strings | Assumed (high confidence) | Pending | - | Phase 5: browser test with uploaded images | - |
| A5 | Relume npm packages include all CSS classes used in the four block templates | Assumed (medium confidence) | Pending | - | Phase 2: visual inspection after Tailwind build | - |

## Implementation Phases

| # | Phase | Description | Status | Depends | Plan |
|---|-------|-------------|--------|---------|------|
| 1 | Theme Config Bridge | `.wce.yml` format, `ConfigLoader` updates to read configs from active theme with glob-based section discovery, fallback to plugin configs, PHPUnit tests | pending | - | - |
| 2 | Relume CSS Integration | Install Relume packages in Sage theme, configure Tailwind 4 compatibility, verify utility classes render correctly | pending | - | - |
| 3 | CLI Scaffolding Tool | Node.js CLI in plugin `cli/` directory with `add-section`, `add-type`, `edit-type` commands, interactive section selection, `.wce.yml` reading, theme `package.json` integration | pending | 1 | - |
| 4 | Frontend Rendering Pipeline | Blade section renderer partial, helper functions for field value resolution (attachment IDs, repeaters), page template integration in Sage theme | pending | 1 | - |
| 5 | Block Conversion | Convert four Relume blocks to editable sections: clean up Blade templates with field interpolation, create co-located YAML configs, create post-type config for test page | pending | 2, 3, 4 | - |
| 6 | End-to-End Validation | Fill in section data on test post via wp-admin editor, verify frontend renders all four blocks with saved data, browser testing | pending | 5 | - |
| 7 | Review | Code review, test coverage assessment, documentation | pending | 6 | - |

## Requirements

### Theme Configuration (Phase 1)

The plugin reads `.wce.yml` from the active theme directory (`get_template_directory()`) on initialization. The file format is:

```yaml
postTypes: config/post-types
sections: resources/views/blocks
```

Both values are paths relative to the theme root. `postTypes` is a directory containing `{post-type-handle}.yaml` files (with `main.yaml` fallback, same as current behavior). `sections` is a base directory that gets globbed recursively for `**/*.yaml` files to discover section configs.

When `.wce.yml` does not exist in the active theme, `ConfigLoader` falls back to its current behavior (reading from the plugin's own `configs/` directory). This preserves backwards compatibility and the dev harness workflow.

The `loadComponent` method changes from a direct path lookup (`configs/components/{handle}.yaml`) to searching the glob results for a config whose `handle` field matches. This decouples the filename from the handle, allowing co-located configs like `resources/views/blocks/header-5/config.yaml` or `resources/views/blocks/header-5.yaml` — whatever the glob finds.

### CLI Scaffolding Tool (Phase 3)

A Node.js CLI located at `site/web/app/plugins/wp-component-editor/cli/` with a binary entry point. The Sage theme's `package.json` adds a script entry to invoke it (e.g., `"wce": "node ../../plugins/wp-component-editor/cli/bin.js"`).

Three commands:

`wce add-section <handle>` — Reads `.wce.yml` from the current working directory (or traverses up to find it), creates a YAML config stub at `{sectionsPath}/{handle}.yaml` with the handle, a default label (derived from the handle), placeholder `templatePath` (derived from the sections directory convention), `category`, and an empty `fields` array. Also creates a stub Blade template at `{handle}.blade.php` next to the config.

`wce add-type <handle>` — Scans for all available sections by globbing `{sectionsPath}/**/*.yaml`, reads each to extract the handle and label, presents an interactive checkbox list where the user selects which sections this post type should include, writes a post-type config at `{postTypesPath}/{handle}.yaml` with the selected section handles.

`wce edit-type <handle>` — Same as `add-type` but reads the existing post-type config first and pre-checks the sections that are already included. Saves the updated selections back to the file.

The CLI validates generated configs against the JSON schemas in `schemas/` before writing. It reads `.wce.yml` to resolve all paths.

### Frontend Rendering (Phase 4)

A Blade partial (e.g., `partials.wce-sections` or similar) that:

1. Retrieves `_cf_sections` from the current post's meta via `get_post_meta($post->ID, '_cf_sections', true)`
2. Decodes the JSON string into a PHP array
3. Sorts sections by `order`
4. Loops through each section, calling `@include($section['templatePath'], ['data' => $section['values']])` for each

A helper function (registered in the theme or provided by the plugin) for resolving field values that need WordPress API calls — primarily `wce_image($attachmentId)` or similar for converting stored attachment IDs to image URLs or `<img>` tags.

The `page.blade.php` template (or the relevant view for the test post type) is updated to use this section renderer instead of the default WordPress content output.

### Block Conversion (Phase 5)

Four Relume blocks converted to working editable sections:

**header-5** (Hero): Fields for heading (text), description paragraph (textarea), primary button text (text), primary button URL (url), secondary button text (text), secondary button URL (url), background image (image). `templatePath: blocks.header-5`

**cta-1** (Call to Action): Fields for heading (text), description (textarea), primary button text (text), primary button URL (url), secondary button text (text), secondary button URL (url), side image (image). `templatePath: blocks.cta-1`

**content-22** (Content with Meta Tags): Fields for heading (text), rich text content (wysiwyg or textarea), and a repeater for meta tags where each entry has a label (text) and value (text). `templatePath: blocks.content-22`

**feature-layout-3** (Feature Layout): Fields for heading (text), description (textarea), feature image (image). `templatePath: blocks.feature-layout-3`

Each block gets a YAML config file co-located with its Blade template in `resources/views/blocks/`. The Blade templates are cleaned up from the raw Relume HTML: `blocks-*` attributes removed, placeholder text replaced with `{{ $data['field_handle'] }}` interpolation, images resolved via the helper function, repeater data decoded and looped.

A post-type config is created (via the CLI or manually) listing all four sections for the test page's post type.

## Architecture Overview

The architecture introduces three new layers that connect the existing admin-side editor to the theme's frontend rendering.

**Config resolution** gains a theme-aware path: `ConfigLoader` checks for `.wce.yml` in the active theme before falling back to plugin-directory configs. Section discovery changes from flat file lookup to recursive glob, allowing co-located configs in any directory structure. The `ConfigLoader` constructor gains an optional theme directory parameter, or the plugin bootstrap detects the active theme and configures the loader accordingly.

**CLI tooling** is a standalone Node.js package within the plugin directory. It has no React dependencies — it reads YAML, writes YAML, reads JSON schemas for validation, and provides interactive prompts. The theme references it as a script in `package.json`. This keeps the CLI close to the schemas and config knowledge without duplicating anything into the theme.

**Frontend rendering** is entirely theme-side. The plugin stores data; the theme decides how to render it. The Blade section renderer is a simple partial that reads post meta and includes templates. Field value helpers (like image URL resolution) can be provided by the plugin as utility functions or by the theme directly. The key architectural decision is that the rendering partial does NOT re-read YAML configs — it uses the `templatePath` and `values` already present in the saved data.

### Data flow (complete round trip)

1. `.wce.yml` tells the plugin where to find configs in the theme
2. `ConfigLoader` reads post-type and section configs from the theme directory
3. The React editor renders fields based on the assembled config
4. User fills in field data, saves the post
5. `_cf_sections` JSON (with `templatePath`, `handle`, `values`) is stored in post meta
6. On frontend page load, the Blade partial reads `_cf_sections` from post meta
7. Each section's `templatePath` is used to `@include` the Blade template with `values` as `$data`
8. The Blade template renders HTML using the field data

## Data Models

### `.wce.yml` (Theme Configuration)

```yaml
postTypes: config/post-types    # relative path from theme root
sections: resources/views/blocks # relative path from theme root
```

### Section Config (YAML, unchanged format)

```yaml
label: Header 5
handle: header-5
templatePath: blocks.header-5
category: heroes
icon: layout
fields:
  - label: Heading
    handle: heading
    type: text
    validation:
      - type: required
        message: Heading is required
  - label: Background Image
    handle: background_image
    type: image
```

### Post-Type Config (YAML, unchanged format)

```yaml
sections:
  - header-5
  - cta-1
  - content-22
  - feature-layout-3
```

### Saved Section Data (JSON in post meta, unchanged format)

```json
{
  "id": "uuid",
  "handle": "header-5",
  "templatePath": "blocks.header-5",
  "order": 0,
  "values": {
    "heading": "Welcome to Our Site",
    "background_image": "42"
  }
}
```

## Testing Strategy

**PHPUnit tests** for the updated `ConfigLoader`: test `.wce.yml` reading, theme-directory config resolution, glob-based section discovery, fallback to plugin directory when no `.wce.yml` exists, handling of missing or malformed `.wce.yml`.

**CLI integration tests**: verify `add-section` creates valid YAML that passes schema validation, verify `add-type` and `edit-type` read and write correct post-type configs. These can be simple Node.js test scripts or vitest tests if the CLI is structured as importable modules.

**Browser testing** for the end-to-end round trip: navigate to the test post in wp-admin, verify sections render in the editor, fill in field data, save, navigate to the frontend URL, verify the rendered HTML contains the expected field values. This is the critical validation that the entire pipeline works. The `browser-testing-agent` and `agent-browser` CLI can automate this flow with screenshot checkpoints.

**Visual verification** of Relume CSS: after integrating the Relume packages with Tailwind 4, take a screenshot of the frontend rendering to confirm the blocks look correct with proper styling.

## Acceptance Criteria

The plugin reads `.wce.yml` from the active theme and resolves post-type and section configs from the theme directory. When `.wce.yml` is absent, the plugin falls back to its own `configs/` directory without errors.

The `wce add-section`, `wce add-type`, and `wce edit-type` CLI commands work from the Sage theme directory, reading `.wce.yml` for path resolution and generating valid YAML configs.

Four Relume blocks (header-5, cta-1, content-22, feature-layout-3) are available as editable sections in the wp-admin editor for the test post.

Saving the test post with field data filled in across all four sections persists the data correctly.

Viewing the test post on the frontend renders all four sections with the saved field data visible in the HTML output. Images display correctly (attachment IDs resolved to URLs). The repeater field in content-22 renders all meta tag entries. The Relume CSS classes style the blocks correctly.

## Review Triggers

- After Phase 1 (ConfigLoader changes are foundational — verify before building on top)
- After Phase 2 (Relume + Tailwind 4 compatibility is the highest-risk assumption)
- After Phase 5 (all blocks converted — review before end-to-end validation)
- When 3+ tasks deviate from plan
- User request

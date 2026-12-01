---
id: ti-3.5-1
title: Move CLI to top-level cli/ directory with its own package.json
phase: 3.5
status: passed
complexity: 1hr
dependencies: [ti-3-4]
validations: []
requires_human_review: false
failure_count: 0
last_failure_reason: 
---

Move the CLI source code from `site/web/app/plugins/wp-component-editor/cli/` to a top-level `cli/` directory at the project root. This gives the CLI its own dependency scope, separating CLI-only packages from the browser application.

### What to do

1. Create `cli/package.json` with:
   - `"name": "wce-cli"`
   - `"type": "module"` (ESM)
   - `"private": true`
   - Dependencies: `js-yaml`, `ajv`, `@inquirer/prompts`
   - Run `npm install` in `cli/` to create its own `node_modules`

2. Move all files from `site/web/app/plugins/wp-component-editor/cli/` → `cli/`:
   - `bin.js` → `cli/bin.js`
   - `lib/config.js` → `cli/lib/config.js`
   - `lib/sections.js` → `cli/lib/sections.js`
   - `commands/add-section.js` → `cli/commands/add-section.js`
   - `commands/add-type.js` → `cli/commands/add-type.js`
   - `commands/edit-type.js` → `cli/commands/edit-type.js`

3. Update `cli/lib/config.js`:
   - The `pluginDir` can no longer use `import.meta.dirname` relative to the CLI's location since it's no longer inside the plugin
   - Instead, compute it as a known relative path from the project root: `resolve(import.meta.dirname, '../site/web/app/plugins/wp-component-editor')`
   - Or better: resolve it relative to the `themeRoot` from `.wce.yml` since the theme and plugin are siblings under `web/app/`

4. Update `cli/commands/add-section.js`:
   - Schema path resolution uses `config.pluginDir` — should still work after the `pluginDir` fix above

5. Remove `@inquirer/prompts` from the root `package.json` dependencies (it was only there for the CLI)

6. Update the Sage theme's `wce` script in `site/web/app/themes/sage/package.json`:
   - Change from `node ../../plugins/wp-component-editor/cli/bin.js` to `node ../../../../../cli/bin.js` (relative from theme to project root cli/)
   - Or use a more maintainable approach — compute the correct relative path

7. Delete the old `site/web/app/plugins/wp-component-editor/cli/` directory (but NOT the `dist/` directory or anything else in the plugin)

### Files to examine
- `site/web/app/plugins/wp-component-editor/cli/lib/config.js` (pluginDir resolution needs updating)
- `site/web/app/themes/sage/package.json` (wce script path needs updating)
- `package.json` (root — remove @inquirer/prompts from dependencies)

### Testing considerations
- Run `node cli/bin.js --help` from project root — should print usage
- Run `cd site/web/app/themes/sage && npm run wce -- --help` — should still work
- Run `cd site/web/app/themes/sage && npm run wce -- add-section test-move && rm resources/views/blocks/test-move.yaml resources/views/blocks/test-move.blade.php` — verify config resolver still works

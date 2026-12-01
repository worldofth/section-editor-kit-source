---
id: ti-3.5-2
title: Add esbuild bundling to produce single-file CLI in plugin
phase: 3.5
status: passed
complexity: 1hr
dependencies: [ti-3.5-1]
validations: []
requires_human_review: false
failure_count: 0
last_failure_reason: 
---

Add an esbuild-based build step to the `cli/` directory that bundles the CLI source into a single JavaScript file inside the plugin's directory. This makes the CLI self-contained for production WordPress deployments where the monorepo structure doesn't exist.

### What to do

1. Add `esbuild` as a devDependency in `cli/package.json`

2. Create a build script (`cli/build.js` or an npm script) that:
   - Uses esbuild to bundle `cli/bin.js` → `site/web/app/plugins/wp-component-editor/cli/wce.js`
   - Targets `node20` (matching the project's engines requirement)
   - Format: ESM (`format: 'esm'`)
   - Platform: `node`
   - Bundle: `true` (inline all dependencies)
   - Banner: `#!/usr/bin/env node`
   - External: none (everything inlined so the bundled file is self-contained)

3. Add npm scripts to `cli/package.json`:
   - `"build": "node build.js"` (or `esbuild` CLI equivalent)

4. Add a root-level npm script (or update existing):
   - `"build:cli": "cd cli && npm run build"` in the root `package.json`

5. Add `site/web/app/plugins/wp-component-editor/cli/wce.js` to `.gitignore` (it's a build artifact, like `dist/`)
   - Or commit it so the plugin is immediately usable — discuss with team. For now, commit it so `npm run build:cli` produces the deployable artifact.

6. Test the bundled output:
   - Run `node site/web/app/plugins/wp-component-editor/cli/wce.js --help` — should work without any `node_modules` at the plugin level
   - Run `cd site/web/app/themes/sage && node ../../plugins/wp-component-editor/cli/wce.js add-section test-bundle --sections hero` — verify full functionality

### Files to examine
- `cli/bin.js` (entry point to bundle)
- `cli/package.json` (from ti-3.5-1)
- `vite.config.ts` (reference for how the main app bundles — different tool but similar concepts)

### Patterns to follow
- Keep the esbuild config minimal — a single build.js script or inline CLI command
- The bundled file should be a drop-in replacement for the source `bin.js`

### Testing considerations
- Run the bundled CLI from a directory outside the monorepo (e.g., `/tmp`) pointing to a theme with `.wce.yml` — should work without monorepo `node_modules`
- Verify `@inquirer/prompts` interactive mode works in the bundle (dynamic import should be resolved by esbuild)

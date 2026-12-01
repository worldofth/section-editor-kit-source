## Session 11 - 2026-02-25T17:00:00Z RETRY (Attempt 2/3)

### Task: wi-4-2 - Update Vite build to output to plugin directory
**Status**: passed
**Complexity**: 1hr
**Previous attempts**: 1
**Last failure**: ESLint failed due to vendor files in `site/` directory being linted

### What was different this time
The first attempt correctly configured the Vite build output but failed lint validation because the `site/` directory, which contains WordPress core files and Sage theme vendor JavaScript, was being processed by the project's ESLint config. The retry added `site` to ESLint's `globalIgnores` array, which resolved the 188 errors and 209 warnings that were all coming from vendor code rather than project source.

### Root cause analysis
The `site/` directory was recently added to git tracking as part of the Phase 3 gitignore fix (session-009, commit `b0dc95a`). Before that, the Sage theme source files and WordPress vendor code were not tracked, so ESLint never encountered them. Once they became visible to ESLint's file discovery, every vendor JS file in the Bedrock installation and Sage theme triggered lint errors. This was not a flaw in the task's implementation but a latent issue that surfaced at this point.

### What was done
The Vite build configuration was updated to output production bundles into the WordPress plugin directory. The `build` key in `vite.config.ts` now sets `outDir` to `site/web/app/plugins/wp-component-editor/dist`, enables Vite's `manifest: true` for asset manifest generation (which the plugin will later use to enqueue the correct hashed filenames), and specifies `src/main.tsx` as the explicit Rollup entry point via `rollupOptions.input`. A `build:watch` script was added to `package.json` for continuous rebuilds during WordPress development. Finally, `site` was added to `globalIgnores` in `eslint.config.js` to exclude the entire WordPress installation from linting.

### Decisions Made
The manifest option was enabled because WordPress asset enqueuing needs to resolve hashed filenames at runtime, and Vite's manifest.json provides exactly that mapping. This decision aligns with the spec's plan for the PHP enqueue task (wi-4-3) which will read from this manifest. The `build:watch` script uses Vite's native `--watch` flag rather than a separate file-watcher tool, keeping the toolchain simple. Adding `site` to ESLint ignores rather than configuring per-directory overrides was the right call since none of the files under `site/` are project source code.

### Validations
- Type-check: PASS
- Lint: PASS (after adding `site` to global ignores)
- Tests: PASS (832 tests across 56 files)
- Build: PASS

### Issues encountered and fixed
- **ESLint failing on vendor files**: 188 errors and 209 warnings from WordPress core and Sage theme vendor JavaScript.
  - Why it happened: The `site/` directory became git-tracked in session-009 but was never excluded from ESLint's scope.
  - How fixed: Added `'site'` to the `globalIgnores` array in `eslint.config.js`.
  - Learning: When adding large vendor directories to version control, always check whether linting and other static analysis tools need corresponding ignore rules.

### Learnings
The `manifest: true` setting generates a `.vite/manifest.json` file inside the output directory that maps original source paths to their hashed output filenames. This will be the bridge between the Vite build and WordPress's `wp_enqueue_script`/`wp_enqueue_style` functions in the upcoming PHP enqueue task.

### Next action
Task wi-4-3 should implement the PHP-side asset enqueuing that reads from the Vite manifest to register the correct script and style URLs in WordPress.

---

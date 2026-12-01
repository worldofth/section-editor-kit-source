## Session 15 - 2026-03-05T10:00:00Z DEVIATION SESSION

### Task: ti-3.5-2 - Add esbuild bundling to produce single-file CLI in plugin
**Status**: passed
**Complexity**: 1hr

### What was done

Created an esbuild-based build pipeline that bundles the CLI source from `cli/` into a single self-contained ESM file at `site/web/app/plugins/wp-component-editor/cli/wce.js`. The build script at `cli/build.js` uses esbuild to bundle `bin.js` with all runtime dependencies (js-yaml, ajv, @inquirer/prompts) into one file targeting Node 20. This means the plugin directory contains a fully portable CLI that works without `node_modules` or any monorepo structure.

The key architectural challenge was that `cli/lib/config.js` resolves `pluginDir` relative to its own filesystem location. When running from source, that path traverses up through the monorepo (`../../site/web/app/plugins/wp-component-editor`), but when running from the bundled output inside the plugin directory, the plugin root is simply one level up. The solution was a `__WCE_BUNDLED__` compile-time define that esbuild sets to `true`, allowing `config.js` to branch its path resolution accordingly.

Added `esbuild` as a devDependency in `cli/package.json` with a `"build"` script, and a convenience `"build:cli"` script in the root `package.json`. Updated the Sage theme's `wce` npm script to reference the bundled output path (`../../plugins/wp-component-editor/cli/wce.js`) instead of the source entry point.

The bundled `wce.js` is committed as a build artifact so the plugin works immediately after checkout.

### Deviations from Plan

**Expected approach:**
The task brief suggested using esbuild's `banner: { js: '#!/usr/bin/env node' }` option to add a shebang line to the bundled output.

**Reality required:**
Two adjustments were needed. First, `bin.js` already contains a shebang line, and esbuild preserves it through bundling, so adding a banner would have produced a duplicate shebang. Second, the `__WCE_BUNDLED__` compile-time define was not anticipated in the task brief but proved necessary because the bundled file lives at a fundamentally different filesystem position than the source. Without this branching, every CLI invocation from the bundled output would resolve `pluginDir` to a nonexistent monorepo-relative path.

**What assumption was wrong:**
The brief assumed the bundled file's shebang needed explicit configuration, when in fact esbuild handles it naturally. More significantly, the brief did not account for the path resolution difference between source and bundled contexts.

**What this teaches us:**
Bundling a CLI that uses filesystem-relative path resolution requires a build-time mechanism to distinguish execution contexts. The `define` option in esbuild is well-suited for this since it statically replaces identifiers at build time, producing clean branching with no runtime overhead.

**Impact on remaining tasks:**
No impact on remaining tasks. The `__WCE_BUNDLED__` pattern is self-contained in `config.js` and transparent to all commands.

### Validations

No formal validation suite for this task. Manual verification confirmed `node site/web/app/plugins/wp-component-editor/cli/wce.js --help` prints the expected usage output.

### Decisions Made

- Used esbuild `define` rather than environment variables for the bundled flag, because `define` performs static replacement at build time producing cleaner dead-code elimination.
- Committed the bundled `wce.js` as a tracked build artifact rather than adding it to `.gitignore`, ensuring the plugin directory is immediately functional after a git checkout without requiring a build step.

### Next action

- Proceed with ti-3.5-3 (next task in Phase 3.5).

---

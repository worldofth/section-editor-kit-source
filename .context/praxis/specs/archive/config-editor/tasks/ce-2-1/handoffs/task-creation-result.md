# Task Creation Result: ce-2-1

## Task overview

Task ce-2-1 is the sole implementation task in Phase 2 (mount integration). It adds a `renderEditPage()` method to the `AdminPages` class created in Phase 1, producing the same DOM contract that `MetaBox` uses for the content editor — a `.cf-section-editor` container with a config JSON script tag, hidden input, and root div — but without the `data-cms` script tag (no CMS context in the config editor). It also extends the `admin_enqueue_scripts` conditional to trigger on config editor screens, ensuring the React app's assets and the ESM module `script_loader_tag` filter apply. After this task, navigating to a config editor page mounts the React editor with a minimal test config. The real meta-config (Phase 3) and JSON-YAML transformation (Phase 5) build on this mount point.

## Template catalogue patterns referenced

The generator prompt adapts `generator/general.md` for PHP rendering and WordPress hook wiring. No React code is involved — this is purely server-side HTML output and hook conditional extension. The general template's structure (role statement, context loading, implementation sections, boundaries, output format) provides the backbone. The prompt adds task-specific sections for DOM contract replication, asset enqueuing extension, and predecessor awareness that aren't part of any catalogue template.

The evaluator adapts `evaluator/prompt.md` with two validations: `php-test` and `browser`. TypeScript checks (type-check, lint, build) are stripped since no TypeScript files are modified. The qualitative review section is custom-tuned to five specific concerns: DOM contract fidelity, asset enqueuing correctness, screen detection robustness, security (nonce, capability, escaping), and integration with Phase 1 code. The browser testing section includes three concrete scenarios: page load with React mount, hidden input sync on field change, and create page rendering.

Documentation uses `documentation/standard.md`. The task follows a well-established WordPress pattern (admin page rendering + asset enqueuing) with tight constraints from the existing DOM contract, so deviation is unlikely. The task references `architecture/overall-architecture.md` for diagram evaluation — the config editor adds a parallel mount path that the diagram should reflect.

## Validations rationale

- **php-test**: Included. The task adds PHP rendering methods and modifies `wp-component-editor.php`. Tests verify output structure (DOM contract elements), capability gating, and correct `ConfigFileManager` integration. Command confirmed in `.claude/config/commands.json` as `make test`.
- **browser**: Included. This is the critical validation for this task — proving the React editor actually mounts in the WordPress admin context. PHP unit tests verify HTML output structure, but only a browser test confirms the full chain: PHP renders HTML → assets enqueue → ESM module loads → React discovers container → editor mounts → hidden input syncs. The plan explicitly calls for browser testing for this task.
- **type-check, lint, build**: Excluded. No TypeScript files are modified.

## Prompt design choices

The prompt is optimised for DOM contract fidelity and predecessor awareness. Getting the DOM structure wrong means the React app silently fails to mount (no error, just no editor). Getting the asset enqueuing wrong means the JavaScript doesn't load. Both failures are only visible in the browser, not in PHP unit tests.

The prompt provides exact file:line references rather than static context files, matching the Phase 1 pattern established in ce-1-1 through ce-1-3. This works because the relevant patterns are concentrated in a few files with clear boundaries. The agent reads `MetaBox.php:22-59` for the DOM structure to replicate, `wp-component-editor.php` for the hook conditional to extend (with the explicit warning to read current state first), `AssetLoader.php` for the asset loading to reuse, and `main.tsx`/`App.tsx` for the React-side expectations.

The test config is intentionally minimal (two text fields) — just enough to verify the React editor renders. The prompt explicitly states the real meta-config comes in Phase 3, preventing the agent from trying to create something more elaborate.

The predecessor awareness section is the most important safety instruction. Three Phase 1 tasks have already modified `wp-component-editor.php`. The prompt warns the agent twice (in context loading and in a dedicated section) to read the current file state before editing, preventing overwrites of Phase 1 additions.

No prescribed lessons beyond `fix-all-errors`, which is embedded as a general instruction to fix any pre-existing validation errors encountered.

## Concerns and risks

The primary risk is the `admin_enqueue_scripts` conditional extension. The current hook returns early if `$screen->base !== 'post'`. The config editor pages have WordPress-generated screen IDs that depend on the menu slug registered by ce-1-2. If the agent doesn't correctly identify the config editor's screen base/ID, assets won't enqueue and the React app won't load. The browser test catches this, but the agent needs to either inspect the actual screen values or use a robust detection pattern (e.g., checking if the screen ID contains the page slug string).

The ESM module `script_loader_tag` filter is the second risk. It's currently registered inside the `admin_enqueue_scripts` callback, scoped to post screens. If the agent extends the enqueue conditional but forgets to also apply the filter on config editor screens, the script tag won't have `type="module"` and the React app will fail to load as an ES module. The prompt calls this out explicitly.

Browser testing depends on Phase 1 tasks having been completed successfully — the sections list page must exist and contain clickable edit links. If Phase 1 implementation left the list page in an incomplete state, the browser test scenarios may fail for reasons unrelated to ce-2-1's changes.

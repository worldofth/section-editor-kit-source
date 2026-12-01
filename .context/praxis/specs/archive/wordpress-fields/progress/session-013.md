## Session 13 - 2026-02-26T20:30:00Z

### Task: wf-3-5 - Browser-test media fields in WordPress and fix CMS provider integration
**Status**: passed
**Complexity**: 2hr

### What was done

Browser testing of media fields in the WordPress admin revealed two bugs that prevented image, file, and gallery fields from being interactive. Both were diagnosed and fixed in this session.

The first and most significant bug was in the Vite production build configuration. The Rollup config in `vite.config.ts` declared `external: ['wp']` with `output.globals: { wp: 'window.wp' }`, but nothing in the codebase actually imports `wp` as a module. Without an IIFE wrapper, all built code executed in the global scope, which meant the Terser minifier was free to assign any variable name it liked to internal constants. It chose `wp` for a Radix UI Collapsible string constant (`var wp="CollapsibleContent"`), which in the global scope directly overwrote `window.wp` and destroyed the entire WordPress JavaScript API surface. The fix removed the unnecessary `external` and `globals` entries and added `output.format: 'iife'` so the entire bundle runs inside an Immediately Invoked Function Expression, scoping all minified variable names away from the global namespace.

The second bug was a timing race in `src/contexts/WordPressProvider.tsx`. The component evaluated `!!window.wp?.media` once at mount time via `useMemo`, capturing the availability as a static value. Because the Vite-built script loads with `defer` and only declares `wp-api-fetch` as a WordPress script dependency (not the full media library), `window.wp.media` could still be undefined when React mounted. The fix introduced `useState` + `useEffect` polling that checks for `window.wp.media` and `window.wp.editor` every 100ms (up to 5 seconds) until they appear, then updates reactive state that feeds through the `useMemo` dependency arrays.

Files changed:
- `vite.config.ts` (5 lines changed) -- removed `external: ['wp']` and `output.globals`, added `output.format: 'iife'`
- `src/contexts/WordPressProvider.tsx` (32 lines changed) -- added reactive polling for `wp.media` and `wp.editor` availability
- `src/contexts/WordPressProvider.test.tsx` (92 lines added) -- 5 new tests covering reactive availability detection

### Decisions Made

- Chose IIFE output format over ES module format because WordPress admin loads scripts via standard `<script>` tags rather than `<script type="module">`, making IIFE the universally compatible option for this environment.
- Used 100ms polling with a 5-second timeout for detecting `wp.media` availability rather than a MutationObserver or script load event listener. Polling is simpler to reason about, the 100ms interval has negligible overhead, and 5 seconds provides ample margin for even slow WordPress installations where multiple scripts load sequentially.

### Validations
- Type-check: PASS
- Tests: PASS (906 tests across 63 files, 5 new)
- Build: PASS
- Browser: PASS (all 3 media fields interactive in WordPress admin)

### Issues encountered and fixed
- **Vite minifier overwrote `window.wp`**: The Terser minifier assigned the variable name `wp` to an internal Radix UI constant, and because the bundle had no IIFE wrapper, this overwrote the WordPress global.
  - Why it happened: The `external: ['wp']` config was cargo-culted from WordPress build guides but served no purpose since nothing imports `wp` as a module. The real danger was the lack of scope isolation.
  - How fixed: Removed the unused external/globals config and added `output.format: 'iife'` to wrap everything in a function scope.
  - Learning: Vite/Rollup `external` with `globals` does not prevent the minifier from reusing that same identifier as a local variable. In global-scope execution, any minified name can collide with browser globals.

- **React mounted before `wp.media` was loaded**: The `WordPressProvider` captured availability once via `useMemo` with no dependencies that could trigger recalculation.
  - Why it happened: The script's WordPress dependency list only included `wp-api-fetch`, not the media library scripts, so the deferred script could run before `wp.media` was defined.
  - How fixed: Added `useState` + `useEffect` with interval-based polling that updates reactive state when `wp.media` and `wp.editor` become available.
  - Learning: WordPress script dependencies control load order but not execution timing when `defer` is involved. Availability checks for optional WordPress APIs should be reactive, not static.

### Learnings
- Pattern discovered: IIFE wrapping is essential for any script running in WordPress admin to prevent global scope pollution from minified variable names. This should be the default for all WordPress-targeted Vite builds.
- Gotcha found: Terser's variable name compression is deterministic but unpredictable with respect to which short identifiers it picks. A two-letter name like `wp` is a prime candidate for reuse in large bundles.
- Integration point: The reactive availability pattern in `WordPressProvider` will be relevant for the rich text editor fields (wysiwyg, oEmbed) that depend on `wp.editor`, since those WordPress scripts also load asynchronously.

### Next action
- Phase 3 (media fields) is complete. Proceed to Phase 4 (relational fields) or conduct a phase review.

---

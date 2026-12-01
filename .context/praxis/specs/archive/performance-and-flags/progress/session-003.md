## Session 3 - 2026-03-02T00:20:00Z

### Task: pf-1-3 - Configure Vite base path for chunk URL resolution
**Status**: passed
**Complexity**: 30min

### What was done

Added `base: './'` to the Vite config at `vite.config.ts:9`. This single-line change ensures that all asset URLs emitted by Vite (including future dynamic `import()` chunk paths) will be resolved relative to the entry script's own directory rather than the document root. Since the plugin's JavaScript is served from `wp-content/plugins/wp-component-editor/`, root-relative chunk URLs would resolve against the WordPress site root and 404. Relative paths sidestep this entirely.

The current build still produces a single bundle with no dynamic imports, so the effect of this change is purely preparatory. It becomes load-bearing once Phase 2 introduces `React.lazy` code splitting, at which point Vite will emit separate chunk files and the runtime loader will need correct base path resolution to fetch them.

### Decisions Made

The `'./'` value was chosen over an absolute path or the WordPress `plugins_url()` approach because relative resolution is environment-agnostic. It works regardless of the site URL, subdirectory installs, or reverse-proxy configurations. This aligns with how the existing manifest-based asset enqueue already works in the PHP plugin loader.

### Validations
- Build: PASS (2.15s, manifest paths remain relative)
- Type-check: not required
- Lint: not required
- Tests: not required

### Issues encountered and fixed
None. This was a straightforward one-line configuration addition with no complications.

### Learnings

This is a common WordPress plugin gotcha: Vite defaults to `base: '/'` which works fine for single-bundle output (where all code is inlined) but breaks as soon as code splitting produces separate chunk files. Setting the base path early, before code splitting is introduced, avoids a debugging session later when chunks start 404ing in production.

### Next action

Continue with the next Phase 1 task, likely `pf-1-4` which should begin the ESM output format migration or another foundational configuration step.

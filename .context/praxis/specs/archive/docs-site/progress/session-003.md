## Session 3 - 2026-09-11T12:00:00Z

### Task: ds-1-3 - Netlify deploy pipeline (netlify.toml, base dir, build command, placeholder subdomain; custom domain deferred)

**Status**: passed
**Complexity**: 1hr

### What was done

The generator created a Netlify deploy configuration at the repo root (`netlify.toml`) that establishes the build topology for the docs-site Astro + Starlight project. The configuration sets the base directory to `docs-site`, the build command to `npm run build`, the publish directory to `dist` (resolved relative to base), and pins the Node version to `24.9.0` matching the repo's `.nvmrc`. The evaluator validated this configuration by cross-checking against the actual package.json, Astro config, and Node version pinning, confirming that a Netlify build would run `npm run build` from the docs-site-rooted working directory and publish the `dist/` output. The topology satisfies specification assumption A3 (relative import of `tokens.generated.css` resolves because Netlify checks out the whole repo and `cd`s into the base directory before building).

The placement decision deviates from the plan's initial intent (a co-located `docs-site/netlify.toml`) in favour of a root-level `netlify.toml`. The generator justified this by reading Netlify's own documentation: a root-level `netlify.toml` is discovered and self-configures the base directory automatically on site connection, requiring no manual UI setup, whereas a co-located toml would require an unversioned manual Netlify UI setting at site-connection time. This aligns with the repo's config-as-source-of-truth stance and was independently verified by the evaluator against the live Netlify docs.

The custom-domain binding to `docs.sectioneditorkit.com` (or similar) is deferred — the domain is not yet purchased — so this task configures only the placeholder Netlify-assigned subdomain (`<site-name>.netlify.app`). Both the placeholder subdomain and the future custom-domain binding are Netlify-site-level settings, not `netlify.toml` concerns, and are documented as deferred in the generator handoff.

### Decisions Made

**Root-level netlify.toml placement.** The initial plan called for co-locating the toml inside `docs-site/` to match the base directory. Reading Netlify's own "get-started" and "monorepos" guidance revealed that a root-level toml self-configures the base directory at site-connection time (via the `base` key), whereas a co-located toml requires manual Netlify UI configuration beforehand to be discovered at all. Since the repo's design thesis is config-as-source-of-truth with no out-of-band manual setup, the root-level placement eliminates a latent footgun for whoever connects the site later. This decision carries load-bearing audit evidence: the Netlify docs cited in the evaluator result.

**No `docs-site/.nvmrc`.** The build environment Node version is pinned via `[build.environment] NODE_VERSION = "24.9.0"` in the toml. This is Netlify's documented, sufficient mechanism; adding a second Node-pin file would be redundant and a source of drift. Consistent with the single-source-of-truth principle.

**Dry-run, not executed.** The task configures the topology but does not connect a live Netlify site (that is an operator step outside this task's scope). The evaluator validated the configuration by running the exact command Netlify would execute (`cd docs-site && npm run build`) locally, confirming exit code 0 and the expected `dist/` output structure. A live Netlify build will be the final verification once the site is connected.

### Validations

- docs-build: PASS (evaluator ran `cd docs-site && npm run build` with clean exit code 0, producing `dist/index.html`, `404.html`, `_astro/`, `pagefind/`)

### Issues encountered and fixed

None. The task completed as planned.

### Learnings

- Netlify's root-level `netlify.toml` is fully self-configuring for the base-directory topology on first site connection, unlike a co-located file which requires out-of-band manual UI setup. This aligns the deploy config with the repo's config-as-source-of-truth stance.
- The `publish` directory in `netlify.toml` is resolved relative to `base`, not relative to the repo root. This is a frequent source of path errors (doubling the base directory in the path, e.g. `docs-site/dist` instead of `dist`). The documentation and task handoff make this explicit.

### Lessons Applied

None prescribed for this task.

### Next action

ds-1-review (Phase 1 review) is the next task. All three tasks in Phase 1 are now complete (ds-1-1 ✓, ds-1-2 ✓, ds-1-3 ✓), and the review will assess the scaffold + skin + deploy phase as a whole.

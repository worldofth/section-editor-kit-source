## What was implemented

Created a Netlify deploy config for `docs-site/` — a static Astro + Starlight build — expressing the base-directory/build/publish/Node topology in a single `netlify.toml`.

**Topology:**

- **Base directory**: `docs-site` — set via `[build] base = "docs-site"`. Netlify checks out the whole repo, then `cd`s into `docs-site` before running the build, so ds-1-2's relative `@import "../../../src/styles/tokens.generated.css"` in `docs-site/src/styles/skin.css` resolves correctly (spec assumption A3, confirmed).
- **Build command**: `npm run build` — the exact script name confirmed by runtime-reading `docs-site/package.json` (`"build": "astro build"`); runs relative to the base directory, so it resolves to `docs-site`'s own `node_modules`/Astro install (the isolated Astro 7.3.2 pin from ds-1-1, not the repo root's Astro 6.4.8).
- **Publish directory**: `dist` — expressed relative to `base`, per Netlify's own docs ("`publish` is resolved relative to the base directory"). Confirmed `astro.config.mjs` sets no `outDir` override, so Astro's default `dist/` output applies; `dist` (not `docs-site/dist`) is therefore correct in the toml. Verified by running `cd docs-site && npm run build` locally: exit 0, `docs-site/dist/` produced with `index.html`, `404.html`, `_astro/`, `pagefind/` — matching ds-1-1's documented output shape exactly.
- **Node version**: pinned via `[build.environment] NODE_VERSION = "24.9.0"`, matching the repo's root `.nvmrc` (`v24.9.0`). Confirmed against Netlify's current docs as the standard mechanism for pinning the build image's Node version from within `netlify.toml`. No `docs-site/.nvmrc` was added — the toml's `NODE_VERSION` key is the documented, single-file mechanism, so a second Node-pin file would be redundant.

**Placement decision: repo root (`/netlify.toml`), not `docs-site/netlify.toml`.** This is a deliberate deviation from the plan's stated intent — see Deviations below for the docs-backed rationale.

**Placeholder subdomain / deferred custom domain**: The intended production domain (`docs.sectioneditorkit.com` or similar) is **not yet purchased**, so this task does not configure any custom-domain binding. Once the Netlify site is created from this repo (a manual/operator step — connecting the live site is explicitly out of this task's boundary), Netlify auto-assigns a placeholder subdomain of the form `<site-name>.netlify.app` (e.g. `sek-docs.netlify.app`, exact name depends on availability/what the operator names the site at creation time — Netlify does not let a config file pre-assign this). The custom-domain binding (`docs.sectioneditorkit.com` → this Netlify site) is deferred until the domain is purchased, per the spec's explicit "custom-domain binding deferred" note. No committed file encodes either the placeholder subdomain or the future custom domain — both are Netlify-site-level settings applied through the Netlify UI/DNS once the site exists and the domain is bought, not `netlify.toml` concerns.

**Dry-run statement** (no live Netlify site is connected in this session): Netlify would run `npm run build` from a `docs-site`-rooted working directory (after checking out the full repo and `cd`ing into `base`), producing `docs-site/dist/` (Netlify resolves this internally as `publish = "dist"` relative to `base = "docs-site"`), and publish that directory's contents as the deploy preview / production output. This was verified locally by running the identical command (`cd docs-site && npm run build`) rather than assumed — exit 0, `dist/` produced. The next manual step is: create/connect the Netlify site from this repo (repo-root `netlify.toml` is auto-discovered and self-configures the base directory with no manual UI setting required — see Deviations), trigger a deploy preview, and confirm the build succeeds in Netlify's actual build image.

## Files changed

- `/data/projects/wp-component-editor/netlify.toml` — new. `[build]` block (`base = "docs-site"`, `command = "npm run build"`, `publish = "dist"`) plus `[build.environment] NODE_VERSION = "24.9.0"`, with a header comment documenting the root-vs-subdirectory placement rationale and the A3 relative-import dependency.

## Deviations

**One deviation, docs-backed: `netlify.toml` placed at the repo root, not `docs-site/netlify.toml`.** The task prompt's default intent was `docs-site/netlify.toml` (co-located with the base directory), with explicit permission to deviate if the live Netlify docs showed that placement breaks base-directory resolution. They do, in a specific way:

- WebFetch against Netlify's `configure-builds/monorepos/` guidance: a `netlify.toml` placed *inside* a subdirectory used as the base is only discovered once Netlify already knows to look there — which requires the **Base directory** to be set manually via the Netlify site's UI/settings at site-connection time (or via the "Package directory" monorepo mechanism). That manual step is unversioned — it lives in Netlify's site config, not in the repo.
- WebFetch against Netlify's `configure-builds/get-started/` guidance returned the verbatim, load-bearing sentence: a **root-level** `netlify.toml`'s `base` key is read by Netlify *before* the base directory is otherwise known, and Netlify "will use that value to set the base directory when you first set up the site" — additionally, "a base directory specified in a root-level netlify.toml overrides the UI setting." This makes the root-level toml fully self-configuring: connecting the repo to a fresh Netlify site requires zero manual base-directory UI configuration, because the committed `base = "docs-site"` key does that automatically on first setup.
- Given this repo's own stated design ethos (`spec.md`: "SEK's own thesis is config-as-source-of-truth with no database drift"), leaving the base-directory topology dependent on an unversioned, manually-set Netlify UI field (required only if the toml lived inside `docs-site/`) would be inconsistent with that stance and a latent footgun for whoever connects the site later — they'd need to know, out-of-band, to set Base directory = `docs-site` in the Netlify UI before the co-located toml could ever be found. The root-level placement removes that dependency entirely.

`command`/`publish`/`NODE_VERSION` match the plan's intended shape exactly (`npm run build`, `dist` relative to base, `NODE_VERSION` pinned to `.nvmrc`'s `24.9.0`) — no deviation there.

No `docs-site/.nvmrc` was added; `[build.environment] NODE_VERSION` in the toml is the standard, sufficient mechanism per Netlify's current docs, and adding a second Node-pin file would be redundant duplication of the same value.

## Lessons applied

The task's `lessons` array is empty — no prescribed lessons to apply. `handoff-runtime-read` was followed as a matter of course per the task prompt's own "Predecessor Output" instruction: ds-1-1's and ds-1-2's `generator-result-1.md` handoffs were runtime-read to confirm the build-script name, the absence of an `outDir` override, and the exact relative `@import` path the deploy topology must support — see `process-reflection-generator.md`'s `predecessor_reads` for the explicit enumeration.

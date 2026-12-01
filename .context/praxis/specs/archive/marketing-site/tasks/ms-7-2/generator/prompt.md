# Generator: ms-7-2 — OG images + @astrojs/sitemap + robots.txt + netlify.toml

You are a generator implementing task ms-7-2 of the `marketing-site` spec (Phase 7, instrumentation + deploy-readiness). Your deliverable is four deploy-readiness artefacts: per-page Open Graph share images, a build-time sitemap, a robots policy, and a Netlify build config. All are deploy-ready with **no live account wiring** — the actual Netlify/DNS/domain wiring is a deferred follow-up spec.

Working directory: `/data/projects/wp-component-editor/`. All paths are relative to that root unless absolute.

## Mode-B self-contained astro brief

Empty `context[]` by design (see `generator/general.md` § "Self-Contained Prompt with Runtime-Read List" and the `self-contained-astro-subpackage` sub-profile). Read the live files in the runtime-read list below at session start; the live `marketing-site` tree is authoritative over any excerpt quoted here. Re-locate every edit site by structural marker (integration name, `Props` interface, `site` key), not by line number — any line number here is advisory (`handoff-runtime-read`, weight 5).

## Predecessor Output (read live before authoring)

Verify against the live tree:

- **`marketing-site/astro.config.mjs`** sets `site: process.env.SITE_URL ?? PLACEHOLDER_SITE_URL` (env var name is `SITE_URL`, read via `process.env` in the config context) and has `integrations: [buildKitZipIntegration]` — **only the build-kit-zip integration (ms-6-1); `@astrojs/sitemap` is NOT wired yet**. You add the sitemap integration alongside it, not replacing it.
- **`@astrojs/sitemap@^3.7.4` is already a declared dependency** in `marketing-site/package.json` (installed). You do NOT need to install it — only wire it.
- **`marketing-site/src/layouts/BaseLayout.astro`** already has an `ogImage?: string` prop on its `Props` interface ("Absolute or root-relative path to a 1200x630 share-card image") and emits a conditional `<meta property="og:image">` resolved via `new URL(ogImage, Astro.site)`. **Per-page OG wiring is just passing `ogImage="/og/<page>.png"` from each page** — the layout plumbing already exists.
- **`marketing-site/src/config/features.ts`** exports `SHOW_ARTICLES: boolean = false`. The `/article` route (`src/pages/article.astro`) is hidden/unlinked and `noindex`. **It must be excluded from the sitemap** (see Deliverable 1).
- **`marketing-site/src/config/urls.ts`** exports `siteUrl` (= `import.meta.env.SITE_URL ?? PLACEHOLDER_SITE_URL`) — earmarked at ms-1-4 for exactly this sitemap/OG work; the `site` value is the single domain swap point.
- **`sharp`** is present in `node_modules` transitively (via astro) but is NOT a declared dependency. If you use it in the OG one-shot script (Deliverable 2), declare it as an explicit `devDependency`.

Read the current state of every file you edit before changing it — do not assume contents from this prompt.

## Read first (runtime-read list — read the live files)

- `marketing-site/astro.config.mjs` — the `integrations` array, the `site` value, the import style for integrations (how `buildKitZipIntegration` is imported) to mirror.
- `marketing-site/src/layouts/BaseLayout.astro` — the `ogImage` prop and the `og:image` meta derivation (so you wire the per-page OG correctly).
- `marketing-site/src/config/features.ts` — the `SHOW_ARTICLES` flag (the reason `/article` is excluded from the sitemap).
- `marketing-site/src/config/urls.ts` + `marketing-site/src/config/placeholder-hosts.ts` — `siteUrl` and the `PLACEHOLDER_SITE_URL` it (and `astro.config.mjs`'s `site`) resolve through: the single domain swap point the sitemap and robots `Sitemap:` directive both derive from. Derive the domain from `site`/`Astro.site`, never the literal.
- The live pages under `marketing-site/src/pages/` — `index.astro` (Home), `starter-kit.astro`, `how-it-works.astro`, `compare.astro` (the four live marketing pages that get a per-page OG image), plus `privacy.astro`, `terms.astro` (legal — a default/site OG is fine), and `article.astro` (hidden — no custom OG).
- `marketing-site/src/styles/tokens.generated.css` (or `global.css`) — the `--sek-*` brand tokens (colours, the display font family) so the OG SVGs are brand-conformant.
- `docs-site/astro.config.mjs` — the integration-wiring pattern (how docs-site composes its integrations array) as a structural reference.
- `.context/praxis/research/marketing-site-research.md` — **§7** (sitemap/robots/OG idioms, the single-swap-point principle, and why build-time OG generators were rejected).

## Deliverables

### 1. Wire `@astrojs/sitemap` — `astro.config.mjs`

Import `@astrojs/sitemap` and add it to the `integrations` array (keep `buildKitZipIntegration`). The integration needs `site` set — it already is. **Add a `filter` that excludes the hidden `/article` route** (and any other `SHOW_ARTICLES`-gated article surface) so the unlinked, `noindex` page is not advertised:

```js
sitemap({ filter: (page) => !page.includes('/article') })
```

(Verify the exact `@astrojs/sitemap` option name against the installed package — read `node_modules/@astrojs/sitemap` or `npm view @astrojs/sitemap` — per `generator/general.md` § "Verifying framework specifics"; do not trust memory for the config shape.) `@astrojs/sitemap` silently emits nothing if `site` is unset, so confirm `site` resolves. The build should emit `dist/sitemap-index.xml`.

### 2. OG images — `public/og/*.png` + a one-shot generator script

The plan calls for **hand-made static PNGs** and explicitly rejects build-time generators (satori/og-canvas) as fragile CI deps. The approved approach (do not substitute a build-time generator): author one brand-conformant **SVG per live page** and rasterize it **once** to a 1200×630 PNG via a `marketing-site/scripts/build-og-images.mjs` one-shot using `sharp`, committing the resulting PNGs to `marketing-site/public/og/`.

- The script runs at authoring time (you run it now), NOT wired into `astro build` — the PNGs are static committed artefacts, so there is no build-time/CI dependency. Keep the script idempotent and re-runnable (it regenerates the committed PNGs from the SVGs).
- Declare `sharp` as an explicit `devDependency` in `marketing-site/package.json` (it is currently only transitive).
- Author a per-page OG for the four live marketing pages: Home, Starter kit, How it works, Compare. Each carries the page's title in the display face (Bitter), on a brand-conformant background using the `--sek-*` colour tokens, with the SEK wordmark. A single shared default OG (for legal pages and any page without its own) is fine. The hidden `/article` page gets no custom OG (it is `noindex`).
- Wire each live page to its image: pass `ogImage="/og/<page>.png"` to `BaseLayout` from that page's frontmatter. The layout already resolves it to an absolute `og:image` via `Astro.site`.
- Use `execFile`/args-array/no-shell if the script shells out at all (`subprocess-injection-via-args-array`); sharp is a library call, so no shell-out is expected.

### 3. robots policy — `src/pages/robots.txt.ts` endpoint

Author a `robots.txt` **endpoint** (not a static `public/robots.txt`) so the sitemap reference derives from the configured domain rather than hardcoding it — consistent with the spec's single-swap-point principle (nothing hardcodes the domain; every absolute URL derives from `Astro.site`). The endpoint reads the configured site URL and emits a `Sitemap:` directive pointing at the absolute `sitemap-index.xml`:

```
User-agent: *
Allow: /

Sitemap: {site}sitemap-index.xml
```

Derive `{site}` from the same source `BaseLayout`/the config uses (`Astro.site` / `siteUrl`), not a literal. Return it with `Content-Type: text/plain`. (This departs from the plan's literal "static `public/robots.txt`" wording — record it as a deviation; the endpoint is the single-swap-point-consistent choice.) Do NOT disallow anything the site wants indexed; `/article` is omitted from the sitemap but does not need a robots `Disallow` (it is already `noindex` and unlinked).

### 4. Netlify build config — `netlify.toml`

Author `marketing-site/netlify.toml` for a static Astro deploy, deploy-ready with no accounts wired:

- **Deploy model: marketing-site deploys as its OWN repo** (it is extracted to a standalone nested git repo at Phase 8; `spec.md` "docs-site and marketing-site are self-contained nested git repos"). So `marketing-site/` is the Netlify repo root, and `netlify.toml` sits at that root. The `[build]` block therefore carries **NO `base`** (or `base = "."`) — do NOT set `base = "marketing-site"`, which would make Netlify look for `marketing-site/marketing-site`. Set `command = "astro build"` (or `npm run build`) and `publish = "dist"` (relative to that root). Build from inside `marketing-site/` succeeds today precisely because that directory is the project root; the deploy mirrors that.
- There is no `docs-site/netlify.toml` precedent to copy (docs-site's Netlify config, if any, is not in this tree) — author this from the static-Astro shape above, not from a sibling file.
- No redirects/headers/plugins beyond what a static Astro site needs. No Netlify adapter (the site is static; research §7). No secrets or account IDs.

## Boundaries

- **Scope is the four deliverables above.** Do NOT touch the analytics module (ms-7-1's deliverable), `urls.ts`, `features.ts`, `global.css`, the component library, or page content beyond adding the one `ogImage` prop per live page.
- Do NOT wire a build-time OG generator (satori/og-canvas) — the PNGs are static committed artefacts produced once by the one-shot script.
- Do NOT hardcode the domain anywhere — the sitemap and robots both derive it from `site`/`Astro.site`.
- Do NOT add a Netlify adapter or any SSR runtime; the site is static.
- Do NOT run `git commit`/`git add` — the orchestrator owns commits (`agent-git-discipline`).

## Verify

```
cd marketing-site && npm run type-check
cd marketing-site && npm run build
```

Notes:

- `marketing-type-check` catches a broken `.astro` frontmatter from the per-page `ogImage` props and type-checks the `robots.txt.ts` endpoint. `marketing-build` must stay green. Run `marketing-test` too as cheap insurance (the per-page frontmatter edits are in the voice-gate scan roots).
- After `marketing-build`, confirm: `dist/sitemap-index.xml` exists and the sitemap does **not** list `/article` (grep the emitted `dist/sitemap-*.xml`); each live page's built HTML carries its `<meta property="og:image">` pointing at `/og/<page>.png`; every referenced `public/og/*.png` exists and is 1200×630 (check with `sharp`/`file`); the robots endpoint builds and its output carries the `Sitemap:` line with the configured host; `netlify.toml` is present and well-formed.
- `test-failures-never-out-of-scope` (weight 5): a red gate, a sitemap that silently emits nothing (because `site` wasn't resolved), or a sitemap that still lists `/article` is not a done state.

## Output

Return the generator-result handoff (`.context/praxis/templates/handoff/generator-result.md`): implementation summary; files created/changed (absolute paths); the **sitemap confirmation** (integration wired alongside build-kit-zip; `/article` excluded via the filter; `dist/sitemap-index.xml` emitted and verified not to list `/article`); the **OG-image manifest** (each live page → its committed PNG, dimensions confirmed 1200×630, the SVG→sharp one-shot recorded as the production method and a deviation from the literal "hand-made" wording); the **robots endpoint** output (recorded as a deviation from the plan's static-file wording, with the single-swap-point rationale); the **netlify.toml** shape; the `sharp` devDependency declaration; and lessons applied. Then write `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`, listing the config/layout/pages/research files you read under `predecessor_reads`.

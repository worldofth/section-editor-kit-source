# Session 25 - 2026-10-01T15:30:00Z DEVIATION SESSION

## Task: ms-7-2 - Hand-made OG images + @astrojs/sitemap + robots.txt + netlify.toml
**Status**: passed
**Complexity**: 3hr

## What was done

Four deploy-readiness artefacts were authored for the marketing-site with no live accounts wired:

1. **@astrojs/sitemap integration** — Wired the `sitemap` integration alongside the existing `buildKitZipIntegration` in `astro.config.mjs`, with a `filter` option that excludes `/article` from the emitted sitemap (keeping the hidden route crawlable by direct URL but unadvertised to search). Verified via `npm run build` that `sitemap-index.xml` is emitted and `/article` appears in zero matches across `sitemap-0.xml` and `sitemap-index.xml`.

2. **Per-page OG share images** — Five hand-authored 1200×630 SVGs live at `marketing-site/scripts/og-source/` (one per live marketing page plus one shared default for legal pages). Each SVG uses the exact `--sek-*` hex values from the design tokens and references Bitter/Manrope by name. A one-shot `scripts/build-og-images.mjs` script rasterizes each SVG to PNG via `sharp`. Five committed PNGs are the static deploy artefact; the script is NOT wired into the build hook (matching the "no build-time generator" constraint). Each live page now passes `ogImage` to `BaseLayout` from its frontmatter; the hidden `/article` page intentionally carries no `ogImage` prop.

3. **robots.txt endpoint** at `marketing-site/src/pages/robots.txt.ts` (an Astro `APIRoute`) — Derives the `Sitemap:` directive's absolute URL from `Astro.site`, allowing everything (`Allow: /`), and does not disallow `/article` (already `noindex` + sitemap-excluded). Built output resolves to the configured placeholder domain.

4. **netlify.toml** at the marketing-site repo root — A static Netlify build config with `command = "npm run build"` and `publish = "dist"`, no `base` key, no adapter, no redirects/headers/plugins, no secrets or account IDs.

Also declared `sharp` (`^0.35.5`) as an explicit `devDependency` in `marketing-site/package.json`, matching the version already resolved transitively, and added a `"build:og": "node scripts/build-og-images.mjs"` npm script.

## Deviations from Plan

**Expected approach:**
The plan's research doc (§7) called for "hand-made static PNGs" and a "static `public/robots.txt`" file.

**Reality required:**
Implementation used (1) SVG-authored OG images rasterized via `sharp` one-shot script, and (2) `robots.txt` as an Astro `APIRoute` endpoint deriving the sitemap URL from `Astro.site` rather than a static file.

**Why the deviations:**
- **OG images**: The task prompt's own Deliverable 2 section prescribes this exact shape — SVG-authored → `sharp`-rasterized, distinguished from a *build-time* generator like satori/og-canvas. The plan's original "hand-made" phrasing and the prompt's prescribed shape use identical terminology but the prompt clarifies what "hand-made" operationally means in this sandbox (SVG source + sharp one-shot, not image-editor UI).

- **robots.txt endpoint**: The task prompt explicitly directs the endpoint form ("Author a `robots.txt` **endpoint** (not a static `public/robots.txt` file)") for the single-swap-point rationale. A static file would hardcode the absolute `Sitemap:` URL, drifting from `SITE_URL`/`Astro.site` the moment the domain is bought and the env var set. The endpoint derives the URL live from the same `Astro.site` value every other absolute URL on the site derives from, so there is exactly one place (`SITE_URL`) to change when the domain is bought.

- **Font installation as environment setup**: To render the committed PNGs with the real brand faces (Bitter/Manrope) rather than generic-serif/sans-serif fallback, the two variable TTF families were downloaded from Google Fonts' OFL source and installed into `~/.local/share/fonts` + `fc-cache -f` before running the build script. This is a one-time environment-setup side effect, not a repo change — the script's header comment documents the caveat.

**What assumption was wrong:**
The original plan assumed a one-shot SVG-to-PNG conversion would use the system's already-installed fonts. This was incorrect — Bitter and Manrope were not present in the sandbox environment, requiring an explicit one-time install to produce on-brand output. The fallback contract (re-running the script in a font-less environment produces a generic-serif substitute, not an error) is documented inline and is acceptable for a one-shot build-time artefact.

**What this teaches us:**
Font rendering in sandboxed environments requires explicit environment setup when using system-level rendering pipelines (sharp → libvips → librsvg → Pango/fontconfig). The artefact itself (the committed PNGs) is self-contained and font-free; the environment setup is a prerequisite for re-runs, not a shipped dependency.

**Impact on remaining tasks:**
- **Phase 8 (ms-8-1/ms-8-2)**: When extraction happens, `scripts/build-og-images.mjs` is a one-shot script that should be re-run only when an SVG source changes. The committed PNG artefacts are the canonical static output. A future edit to an SVG source will require the same font-install step or acceptance of a generic-serif fallback; this is documented inline in the script's header comment.

- **Live domain wiring (follow-up spec)**: The `netlify.toml` + sitemap `site` config are deploy-ready but NOT live-wired. The live Netlify/DNS/domain wiring remains owned by the follow-up spec. COORDINATION-NOTE (closed: merged into the session-030 closure token): [ms-7-2] marketing-site netlify.toml and sitemap `site` are deploy-ready with no live wiring; domain configuration (buy domain, set DNS, wire Netlify) deferred to follow-up spec (deferred: live-infrastructure coordination outside ms-7-2 scope).

## Disposition Shifts

**Reinforced patterns:**
- Single-swap-point config surface pattern holds across OG URLs, robots sitemap reference, and canonical/OG URLs — every absolute URL source derives from `SITE_URL` env var or `Astro.site`.
- Deploy-artefacts-inert-without-secrets pattern reinforced: OG images are static files, robots endpoint produces static output, netlify.toml has no secrets.
- One-shot build script pattern (no `astro:build` hook wiring) precedented in `build-icons.mjs` and `build-kit-zip.mjs` carries forward cleanly.

**Challenged patterns:**
- Hand-drawn / hand-crafted language can be ambiguous in a build context. The plan's "hand-made static PNGs" phrase could be read as "created by hand in an image editor" but the task prompt's own "hand-made" meaning is "authored as source files (SVG, in this case) and rasterized deterministically, not generated by an image-generation AI/library." Clarity: the operative shape is deterministic-SVG-source-to-static-artefact, not UI-hand-authoring.

**New patterns emerged:**
- Astro `APIRoute` endpoints at build time are rendered to static output just like `.astro` pages, enabling config-driven absolute-URL endpoints (robots.txt, sitemap reference) without runtime overhead.
- Sharp library's sandbox rendering behaviour requires system-level font setup; the fallback contract (generic substitution, not error) is acceptable for build-time one-shots if documented.

## Validations

- Type-check: PASS (`cd marketing-site && npm run type-check` → 0 errors, 0 warnings, 0 hints)
- Lint: NOT-APPLICABLE (Isolated Sub-Package profile)
- Test: PASS (2 files, 53/53 tests passed; `npm run test` run as bonus insurance)
- Build: PASS (`npm run build` exit 0; 7 pages built in 479ms; `[@astrojs/sitemap]` hook confirmed firing + `[build-kit-zip]` hook confirmed firing alongside; sitemap-index.xml and all supporting files emitted to `dist/`)

All validations passed independently of the generator's results.

## Assumption Validation Log Audit

Per the task prompt instruction: "no A-row closes here. ms-7-2 is deploy-artefact authoring (sitemap/OG/robots/netlify) and validates no standing assumption. Leave the AVL as ms-7-1 left it (A5 Pending with its code side reconciled)."

The Assumption Validation Log in `spec.md` remains unchanged. No rows gain evidence or status changes this phase:
- **A1–A4**: Not touched by this phase (pre-Phase 7 assumptions, already Confirmed or Pending).
- **A5 (Cookieless PostHog)**: Left Pending as directed; code-side reconciliation (ms-7-1) confirmed but live key + runtime data wiring deferred to follow-up spec. The ongoing COORDINATION-NOTE from ms-7-1 is re-carried forward.
- **A6**: Confirmed; no change.

## Coordination Notes

COORDINATION-NOTE (closed: superseded by session-028): [ms-7-1] analytics-posture code-side cookieless config reconciled against Privacy Notice in ms-7-1; live key + runtime data wiring still owned by follow-up spec (deferred: live-key wiring requires account provisioning and cross-infrastructure coordination, outside ms-7-1 scope).

COORDINATION-NOTE (closed: merged into the session-030 closure token): [ms-7-2] marketing-site netlify.toml and sitemap `site` are deploy-ready with no live wiring; domain configuration (buy domain, set DNS, wire Netlify) deferred to follow-up spec (deferred: live-infrastructure coordination outside ms-7-2 scope).

COORDINATION-NOTE (closed: superseded by session-028): [ms-6-2, re-carried] starter-kit README mentions manual wp.org plugin prerequisite via placeholder URL; live wp.org swap deferred to Phase 8 (deferred: wp.org account setup outside this spec's scope; kit README URL-swap is a mechanical edit once wp.org plugin is live). (superseded: session-028 corrected the owner from Phase 8 to the plugin-directory-submission spec; the single live copy is the `[ms-6-2, re-carried → plugin-directory-submission]` note in session-028.md; flipped by ms-8-review review-fix L1c)

## Lessons Applied

- **verify-framework-specifics-against-installed-source** (weight 5) — The generator re-read the `@astrojs/sitemap` package's `.d.ts` files live (`node_modules/@astrojs/sitemap/dist/index.d.ts` and `schema.d.ts`) before wiring the config, verifying the `filter` option name and signature rather than trusting memory. This prevented the common mis-guess (`filters` plural or wrong function signature).

- **test-failures-never-out-of-scope** (weight 5) — Ran `marketing-type-check`, `marketing-build`, and `marketing-test` before considering the task done. The build surfaced a bug: sharp/librsvg rejected a `--sek-*` literal inside an SVG `<!-- -->` comment as an invalid XML comment (XML comments cannot contain `--`). The generator fixed the SVG comments by removing the literal before committing the PNG artefacts.

- **spec-assumption-verification** (weight 5) — The task prompt explicitly instructs not to trust memory for config shapes; every claim about `@astrojs/sitemap` options was verified against the installed package source before authoring.

- **handoff-runtime-read** (weight 5) — The generator re-read every file in the prompt's "Read first" list live (BaseLayout.astro, astro.config.mjs, placeholder-hosts.ts, the research doc §7, docs-site/astro.config.mjs, etc.) before authoring, consistent with the Mode-B self-contained-astro-subpackage profile the task declared, rather than trusting the prompt's inline excerpts.

- **schema-generation-invariant** (weight 3) — The committed PNG artefacts under `public/og/` are documented (in `build-og-images.mjs`'s header comment) as generated-only, never hand-edited, mirroring the existing `build-icons.mjs` and `build-kit-zip.mjs` precedents in the same `scripts/` directory.

## Next Action

- ms-7-review: Phase 7 review task to approve both ms-7-1 and ms-7-2 before proceeding.

---

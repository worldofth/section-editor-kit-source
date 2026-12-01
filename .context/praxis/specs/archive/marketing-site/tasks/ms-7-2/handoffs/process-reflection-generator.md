agent_step: generator
predecessor_reads:
  - task_id: "ms-1-4"
    handoff: "marketing-site/src/config/urls.ts (live source, not a handoff file)"
    notes: "ms-1-4 earmarked siteUrl specifically for this task's sitemap/OG work per its own header comment; read live rather than via a handoffs/ file since ms-1-4 predates the handoffs convention being load-bearing here."
  - task_id: "ms-3-1 / ms-3-2 / ms-3-3"
    handoff: "live page sources (index.astro, starter-kit.astro, how-it-works.astro, compare.astro, privacy.astro, terms.astro, article.astro)"
    notes: "Mode-B self-contained-astro-subpackage profile — context[] was empty by design, so every predecessor page's current BaseLayout call-site was re-read live rather than trusted from the task prompt's excerpts, per handoff-runtime-read."
  - task_id: "ms-6-1"
    handoff: "marketing-site/scripts/build-kit-zip.mjs + build-icons.mjs (live source)"
    notes: "Read both existing scripts/*.mjs one-shot generators as structural style/convention references (no-semicolon style, file-header comment shape, schema-generation-invariant framing) before authoring build-og-images.mjs."
tool_friction:
  - pattern: "SVG rasterization pipeline discovery (sharp import path, then font rendering)"
    detail: "sharp is only a transitive dependency today — had to find the actual installed entry point (node_modules/sharp/dist/index.mjs via package.json's exports field) rather than assuming node_modules/sharp/lib/index.js (astro-era layout). Then discovered the sandbox had neither Bitter nor Manrope installed as system fonts (fc-list had zero hits), so the first rasterized test PNG would have silently fallen back to a generic serif/sans. Resolved by downloading both families' variable TTFs from the upstream google/fonts GitHub OFL source and installing them via fc-cache before running the real build — confirmed via fc-list showing named weight instances per family."
    count: 1
  - pattern: "XML-comment double-hyphen rejection"
    detail: "build-og-images.mjs's first real run failed with a glib XML parse error ('Comment must not contain --') because one SVG source file's header comment referenced the literal token `--sek-*` inside an XML `<!-- -->` comment. Fixed by rewording the comment (sek-* without the leading double-dash) rather than suppressing the error."
    count: 1
clean_runs:
  - "@astrojs/sitemap's option shape (SitemapOptions.filter) matched the task prompt's suggested snippet exactly on the first read of the installed package's dist/index.d.ts and dist/schema.d.ts — no iteration needed on the astro.config.mjs wiring."
  - "astro check / astro build / vitest run all passed clean on the first attempt after all six files (astro.config.mjs, the six pages, robots.txt.ts, netlify.toml, package.json) were in place — no type-check or build iteration was needed."
  - "robots.txt.ts's APIRoute shape (destructuring `site` from the context param) worked first time against the installed astro@7.3.5 type definitions."
suggestions:
  - "For any future task asking for brand-conformant SVG-to-PNG rasterization via sharp/librsvg, the task prompt could save a discovery cycle by noting upfront that SVG text rendering depends on system-installed fonts (fontconfig), not the project's own self-hosted Fonts-API font files — this is a non-obvious gap between 'the site self-hosts Bitter/Manrope' (true for the browser) and 'the OG-image rasterizer can use Bitter/Manrope' (false unless the rasterizing environment separately has them installed)."

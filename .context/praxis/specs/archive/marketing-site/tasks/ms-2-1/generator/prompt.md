# Generator: ms-2-1 — Lift the 5 elements + wire the icon sprite

You are a generator implementing task ms-2-1 of the `marketing-site` spec, the first task of Phase 2 (component lift + hardening). You re-derive the five shared elements from the playground design into the standalone `marketing-site/` tree, and stand up a self-contained icon sprite so the `Icon` element resolves at runtime.

Working directory: `/data/projects/wp-component-editor/`. All paths are relative to that root unless absolute.

This is a **lift-and-supersede** task, not a port: you copy the design intent from the playground once into a production-shaped tree and leave the playground untouched. The playground is a disposable design-gate source, not a sync target.

## Mode-B self-contained astro brief

This task uses the self-contained-astro shape (see `generator/general.md` § "Mode-B: self-contained astro/config/test brief"): the `context[]` array is empty by design. Read the live files named in the runtime-read list below at the start of your session and treat the live `playground/` and `marketing-site/` trees as authoritative over any excerpt quoted in this prompt. Do not wait for staged `context/` snapshots — there are none.

## Predecessor Output (what Phase 1 actually built — read live before editing)

This task depends on Phase 1 (ms-1-4 in particular). Phase 1 is complete; the standalone skeleton exists. The current surface the elements will live inside:

- `marketing-site/src/layouts/BaseLayout.astro` — the shared shell. `export interface Props { title: string; description: string; ogImage?: string; noindex?: boolean; }`; default `<slot />` for body, named `<slot name="head" />`; imports `../styles/global.css` at layout level; two `<Font>` tags self-host Bitter (display) + Manrope (body). You are NOT wiring pages to the layout in this task — you are only adding element components.
- `marketing-site/src/styles/global.css` — `@import "tailwindcss"` → local `./tokens.generated.css` → a `:root` block pointing `--sek-font-family-display`/`-body` at the self-hosted font cssVariables → a `@theme` map exposing six colour tokens as utilities (`--color-primary`/`-on-primary`/`-secondary`/`-on-secondary`/`-surface`/`-on-surface`). The full `--sek-*` token set is available as CSS custom properties.
- `marketing-site/src/config/urls.ts` — exports `siteUrl`/`docsUrl`/`wpOrgUrl`/`freemiumUrl` (env-driven, placeholder defaults). Elements that emit an external `href` must route through this module, never hardcode a URL. Most of the five elements are presentational; wire through `urls.ts` only where an element genuinely emits an external product URL.
- `marketing-site/package.json` — astro `^7.3.2` line (installed 7.3.5), `@tailwindcss/vite`, `@astrojs/sitemap`; devDeps `@astrojs/check`, `typescript`, `vitest`. You will add sprite-build devDeps here (see Deliverable 2).

Read the current state of these files before making changes — do not assume original contents. Re-locate by structural marker (interface name, export name, `@theme` block), not by line number.

## Read first (runtime-read list — read the live files)

- `playground/src/components/elements/Button.astro`, `.../Card.astro`, `.../ContentCard.astro`, `.../ArrowLink.astro`, `.../Icon.astro` — the five source components to re-derive. All five use the sanctioned `{expr}` form; keep it.
- `scripts/build-icons.mjs` — the icon-sprite build pattern to reproduce (svgstore concatenation into one external `sprite.svg`, each icon `foo` → `<symbol id="icon-foo">`, `fill:none`/`stroke:currentColor`/`stroke-width:2`/round caps+joins stamped per symbol, cache-buster written to a generated file). Read it to understand the mechanism you are porting.
- `playground/src/icons/manifest.json` — the 12-icon name→Tabler-glyph map (arrow-right, arrow-up, arrow-up-right, check, chevron-down, code, download, heart-handshake, map-pin, palette, player-play, sparkles). This is the icon set the marketing site needs.
- `.context/praxis/research/marketing-site-research.md` — §8 component catalogue (elements) and the motion/asset notes, for design-parity context.

## Deliverables

1. **The five element components** under `marketing-site/src/components/elements/`:
   - `Button.astro`, `Card.astro`, `ContentCard.astro`, `ArrowLink.astro`, `Icon.astro`.
   - Re-derive each faithfully from its playground source: same markup structure, same classes, same props, same sanctioned `{expr}`. These reproduce the design; do not redesign them.
   - Drop any playground-only design-gate scaffolding if present (there is none expected in the elements — no `determinism.css`, no static-subset fence). If an element references a playground-scoped path or asset that does not exist under `marketing-site/`, adapt the reference to the marketing-site tree.
   - `Icon.astro` references the sprite via `<use href="/icons/sprite.svg#icon-{name}">` (an external sprite reference resolved from `public/`), matching the playground idiom.

2. **A self-contained, regenerable icon sprite** inside the marketing-site tree (this is the architectural point of the task — the sprite must be regenerable from within `marketing-site/` so it survives the Phase 8 extraction, and it must be a script-emitted artefact, never hand-assembled, per the `schema-generation-invariant` lesson):
   - `marketing-site/scripts/build-icons.mjs` — a marketing-site-local port of the repo-root sprite build. Resolve icon sources from the same Tabler outline set the root script uses (`@tabler/icons`) with support for local `src/icons/*.svg` overrides if the source script has them; emit ONE external sprite to `marketing-site/public/icons/sprite.svg` with the same per-symbol normalisation. If the root script writes a cache-buster version file, mirror that into the marketing tree (e.g. `src/generated/icon-version.js`). Do not reach outside the marketing-site tree for sources or output.
   - `marketing-site/src/icons/manifest.json` — the same 12-icon manifest (copy the name set from the playground manifest; keep the local→Tabler mapping).
   - `marketing-site/package.json` — add a `build:icons` script that runs the local build, add `@tabler/icons` and `svgstore` (and any other build-only dep the script needs) as devDependencies. Verify exact published versions against the registry (`npm view <pkg> version`) rather than guessing; run `npm install` (with `--legacy-peer-deps` only if an `ERESOLVE` surfaces, and document it if so).
   - Run `build:icons` to emit the committed `marketing-site/public/icons/sprite.svg`. The sprite must exist and contain a `<symbol id="icon-{name}">` for each of the 12 manifest icons before you declare done.

## Boundaries

- Do NOT lift any section components (`Footer`, `SiteHeader`, `CtaBand`, etc.) — those are ms-2-2 / ms-2-3 / ms-2-5.
- Do NOT assemble any page or wire elements into `BaseLayout` — that is Phase 3.
- Do NOT copy `determinism.css`, the static-subset fence, or any `.sek-editor`/`.sek-admin` scoping wrapper — those are design-gate / editor artefacts.
- Do NOT hand-edit `sprite.svg` — it is a generated artefact; produce it by running the build script.
- Do NOT hardcode an external URL in any element; route through `src/config/urls.ts` if an element emits one.

## Verify

```
cd marketing-site && npm run type-check
cd marketing-site && npm run build
```

Both must exit green before you declare done (per `test-failures-never-out-of-scope`, weight 5 — a red gate is not a done state, even if you judge the failure pre-existing). `type-check` (astro check) is the load-bearing gate for the element props and is non-optional. Also confirm the sprite emitted: `ls marketing-site/public/icons/sprite.svg` and a grep confirming all 12 `icon-*` symbols are present.

## Output

Return your result in the generator-result handoff format at `.context/praxis/templates/handoff/generator-result.md`: what was implemented, files changed (absolute paths), deviations ("None." if you followed the task exactly; if you chose the lighter committed-artifact sprite path instead of the self-contained regen, record that as a deviation with rationale), lessons applied (name `schema-generation-invariant` if the sprite build applied it). Then write a process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`, listing the Phase-1 files and playground sources you read under `predecessor_reads`.

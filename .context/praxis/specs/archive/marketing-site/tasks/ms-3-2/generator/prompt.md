# Generator: ms-3-2 — Assemble Starter kit, How it works, Compare

You are a generator implementing task ms-3-2 of the `marketing-site` spec (Phase 3, page assembly + routing). You compose three routes — `starter-kit.astro`, `how-it-works.astro`, `compare.astro` — from the hardened Phase-2 component library, reproducing their canonical playground designs under the shared `BaseLayout`.

Working directory: `/data/projects/wp-component-editor/`. All paths relative to that root unless absolute.

## Mode-B self-contained astro brief

Empty `context[]` by design (see `generator/general.md` § "Mode-B: self-contained astro/config/test brief"). Read the live files in the runtime-read list below at session start; the live trees are authoritative over any excerpt quoted here. Re-locate by structural marker, not line number.

## Predecessor Output (read live before editing — the reality differs from older handoff prose)

This task composes the Phase-2 library the same way ms-3-1 composed Home. The same load-bearing facts apply — verify each against live source:

- **`BaseLayout` owns the single shared `<Lightbox/>` (ms-2-review M1).** Pages do NOT import or mount `Lightbox`; wrapping in `BaseLayout` provides the dialog. `LivePreview.astro` (the starter-kit media section) and `ProductShowcase.astro` already emit only their trigger `<button>`s — they self-mount nothing. Any screenshot enlarger you add follows the same `data-lightbox-full`/`data-lightbox-alt` trigger contract (read `marketing-site/src/components/Lightbox.astro`'s header comment); do not invent a scheme.
- **Imports are RELATIVE paths only — no path aliases** (no `@/`). From `src/pages/*.astro`: sections `../components/sections/X.astro`, elements `../components/elements/X.astro`, config `../config/urls`, layout `../layouts/BaseLayout.astro`.
- **`BaseLayout` props**: `{ title: string; description: string; ogImage?: string; noindex?: boolean }`. Pass `title` + `description` per page; leave `ogImage` for Phase 7.
- **These routes light up SiteHeader's active-route.** `SiteHeader.astro` hardcodes in-site nav links `/how-it-works` and `/compare` (plus `docsUrl`), and computes `aria-current="page"` server-side from `Astro.url.pathname` (exact-match, trailing-slash-normalized). Creating `how-it-works.astro` and `compare.astro` at exactly those paths is what makes the active state light up. `starter-kit.astro` is the Download-CTA destination (its route name matters for the Phase-6 CTA wiring).
- **Section composition surface** (read each live before composing — most are no-prop/slot-based): the signature sections these pages use include `StarterKitHero`, `LivePreview`, `CompareMatrix`, `MechanismSpine` plus the shared simple sections (`CtaBand`, `ConvertBand`, `ProseBand`, `ProseCardDark`, `CardGrid`, `MechanismGrid`, `Footer`) and elements (`Button`, `Card`, `ContentCard`, `ArrowLink`, `Icon`). Each playground variant source names exactly which it composes and in what order — follow the source, compose via the slot API each component exposes (verify against the live component).
- **`src/config/urls.ts`** exports `siteUrl`, `docsUrl`, `wpOrgUrl`, `freemiumUrl`. Route any external product `href` through these named exports; keep in-site links relative. Full site-wide nav/footer/CTA threading is ms-3-3 — here, just do not hardcode an external host.

Read the current state of these files before making changes — do not assume original contents.

## Read first (runtime-read list — read the live files)

- The three canonical playground design sources:
  - `playground/src/pages/website/pages/starter-kit/designs/variant-c.astro`
  - `playground/src/pages/website/pages/how-it-works/designs/variant-c.astro`
  - `playground/src/pages/website/pages/compare/designs/variant-b.astro`
  Each carries its own `<!doctype>`/`<head>`/Google-Fonts `@import`/`playground.css` import (static-subset design-gate artefacts you DROP — BaseLayout owns the shell + fonts + global.css) and may carry checkbox-hack enlargers (convert to the lightbox trigger contract + `astro:assets` where a screenshot is shown).
- `marketing-site/src/layouts/BaseLayout.astro` — the shell you wrap each page in.
- `marketing-site/src/components/Lightbox.astro` — the trigger contract (header comment).
- `marketing-site/src/components/sections/ProductShowcase.astro` and `LivePreview.astro` — worked examples of the astro:assets `<Image>` + lightbox-trigger-button pattern already in the tree; mirror their shape for any enlarger these pages need.
- The Phase-2 section/element components each variant composes, under `marketing-site/src/components/`.
- `marketing-site/src/pages/index.astro` — if ms-3-1 has landed, read it as the established page-assembly pattern to mirror (BaseLayout wrap, relative imports, trigger buttons, metadata shape).

## Deliverables

Three assembled routes under `marketing-site/src/pages/`:

1. **`starter-kit.astro`** — from `starter-kit/designs/variant-c.astro`.
2. **`how-it-works.astro`** — from `how-it-works/designs/variant-c.astro`.
3. **`compare.astro`** — from `compare/designs/variant-b.astro`.

For each page:
- Wrap the whole page in `<BaseLayout title="…" description="…">` with concise, brand-appropriate, gate-passing metadata (deep editorial copy is Phase 4).
- Compose `SiteHeader`, the page-owned parts, the shared/signature sections, and `Footer` in the order and framing the variant source specifies. Import each via its relative path; compose via the slot API each component exposes.
- **Port each page's inline page-owned parts** (heroes, page-specific inline blocks) verbatim from the source, INCLUDING the source's own inline `prefers-reduced-motion` handling. Do not carry `determinism.css` or the static-subset fence.
- Where the source shows an enlargeable screenshot, use the shared Lightbox trigger contract (a real `<button>` + `astro:assets` `<Image>`, full-size via `shot.src`) — reuse the media section that already handles it (e.g. `LivePreview` on starter-kit) rather than re-implementing, if the design composes that section. If a page-owned inline screenshot needs converting and its PNG is not yet under `src/assets/screenshots/`, copy it from `playground/public/screenshots/` and import it (self-contained). No absolute `/screenshots/` path may remain in `src/`.

## Boundaries

- Do NOT mount a `Lightbox` in any page — `BaseLayout` already does. Emit only trigger buttons.
- Do NOT re-implement or restyle the shared sections/elements — compose the Phase-2 components as-is via their slots.
- Do NOT assemble Home (ms-3-1) or build the Article route / `SHOW_ARTICLES` flag / full site-wide URL threading (ms-3-3).
- Do NOT carry `determinism.css`, the Google-Fonts `@import`, the static-subset `<!doctype>`/`<head>`, or the `playground.css` import into any page.
- Do NOT redesign — reproduce each canonical variant faithfully.
- Do NOT run `git commit`/`git add` — the orchestrator owns commits (`agent-git-discipline`).

## Verify

```
cd marketing-site && npm run type-check
cd marketing-site && npm run test
cd marketing-site && npm run build
cd marketing-site && npm run preview   # serve dist/ for the browser check
```

All four gates green before handoff (`test-failures-never-out-of-scope`, weight 5). Notes:

- **`npm run test` (the voice gate) is non-optional** — `astro check`/`astro build` do NOT run it. It scans `src/pages` (all three new files) and reads whole files including `.astro` comments. Hold it green mechanically as copy lands: substitute U+2014 em dashes with ASCII ` - `, reword bare banned marketing terms (`simple`, `easy`, `powerful`, `seamless`, `solution`, `page builder`, bare `component`/`block`/`custom`, etc.), and for a genuine Tailwind `block` display-utility collision on a class string add a per-line `BANNED_TERM_ALLOWLIST` entry in `src/lib/__checks__/no-emdash.test.ts` with an inline reason (mirror the ms-2-5 entries). The DEEP editorial reshaping (concern-unification lead, parallel-doors CTAs, italics→weight, proper-noun casing, strip social proof) is Phase 4 — here only keep the gate mechanically green.
- Residual-path sweep (must be zero absolute hits): `rg -n "['\"(]/screenshots/" marketing-site/src ; echo "SWEEP exit=$?"` → `SWEEP exit=1` (no absolute hits; sanctioned relative `astro:assets` import specifiers are not matched). No checkbox-hack remnants in any new page: `rg -n 'lb-toggle|for="lb-|id="lb-' marketing-site/src/pages` → zero.
- Because `browser` is in validations, road-test all THREE routes against `npm run preview` of the built `dist/` (NOT the `.astro` source) with `agent-browser` at viewport 1280×900: each page renders end-to-end; navigating to `/how-it-works` and `/compare` lights up `aria-current="page"` on the matching SiteHeader nav item; any screenshot enlarger opens the shared Lightbox (open → focus in dialog → Escape restores focus). Reduced motion: `set media reduced-motion` FIRST, then confirm page-owned motion is suppressed. Screenshots use ABSOLUTE output paths under `handoffs/screenshots/`. `snapshot -i` first, then `@ref`. Stop any backgrounded preview server afterward and confirm via port-probe (curl → connection refused), NOT `pgrep`.

## Output

Return the generator-result handoff (`.context/praxis/templates/handoff/generator-result.md`): implementation summary, files changed (absolute paths), per-page composition notes (which sections composed, which page-owned parts ported), any screenshot conversions, the voice-gate disposition (substitutions/rewordings/allowlist entries), the browser road-test evidence with screenshot paths for all three routes, deviations ("None." if followed exactly), and lessons applied. Then write `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`, listing the ms-3-1 (if landed), ms-2-review, and ms-2-5 handoffs and the three playground sources you read under `predecessor_reads`.

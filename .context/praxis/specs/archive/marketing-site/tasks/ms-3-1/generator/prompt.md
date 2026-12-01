# Generator: ms-3-1 — Assemble Home at /

You are a generator implementing task ms-3-1 of the `marketing-site` spec (Phase 3, page assembly + routing), the first page-assembly task. You compose the Home route at `marketing-site/src/pages/index.astro` from the hardened Phase-2 component library, reproducing the playground's editorial home design under the shared `BaseLayout`.

Working directory: `/data/projects/wp-component-editor/`. All paths relative to that root unless absolute.

## Mode-B self-contained astro brief

Empty `context[]` by design (see `generator/general.md` § "Mode-B: self-contained astro/config/test brief"). Read the live files in the runtime-read list below at session start; the live trees are authoritative over any excerpt quoted here. Re-locate by structural marker, not line number.

## Predecessor Output (read live before editing — the reality differs from older handoff prose)

This task composes the Phase-2 library. Three facts about that library are load-bearing and supersede any conflicting older handoff text — verify each against live source before you rely on it:

- **`BaseLayout` owns the single shared `<Lightbox/>` (ms-2-review finding M1).** `marketing-site/src/layouts/BaseLayout.astro` mounts `<Lightbox />` exactly once, after its default `<slot />`. Pages do NOT import or mount `Lightbox` — wrapping the page in `BaseLayout` gives it the dialog for free. The ms-2-5 generator handoff's "each media section mounts its own `<Lightbox/>`" text is STALE; the section self-mounts were removed by the review. Your page mounts no Lightbox.
- **The Lightbox trigger contract.** Any element carrying `data-lightbox-full="<full-size img src>"` (required) plus `data-lightbox-alt="<alt text>"` (optional) is a trigger, and it MUST be a real keyboard-operable `<button type="button">`. A delegated document-level click handler (`.closest('[data-lightbox-full]')`) opens the shared dialog; focus restores to the trigger on close. Read `marketing-site/src/components/Lightbox.astro`'s header comment for the exact contract — do NOT invent an attribute scheme.
- **The split-pane home-hero screenshot was DELETED from the marketing tree (ms-2-review finding L1).** ms-2-5 landed only `editor-fullscreen-midedit.png` and `editor-live-preview-midedit.png` under `marketing-site/src/assets/screenshots/`; `editor-live-preview-split-pane.png` was added then removed as unreferenced. The home hero uses exactly that split-pane image, so THIS task re-copies it from the canonical source `playground/public/screenshots/editor-live-preview-split-pane.png` into `marketing-site/src/assets/screenshots/` and converts it to an `astro:assets` import.

Other predecessor facts (verify live):

- **Imports are RELATIVE paths only — no path aliases exist** (no `@/`, no `paths` in tsconfig). From `src/pages/index.astro`: sections are `../components/sections/X.astro`, elements `../components/elements/X.astro`, config `../config/urls`, the layout `../layouts/BaseLayout.astro`.
- **`BaseLayout` props**: `export interface Props { title: string; description: string; ogImage?: string; noindex?: boolean }`. It owns the `<head>`, self-hosted fonts, and `global.css`. Pass `title` + `description`; leave `ogImage` for Phase 7.
- **Component composition surface** (read each before composing — most are no-prop, slot-based): `SiteHeader.astro` (no props; self-contained nav, already emits server-rendered `aria-current`), `Footer.astro` (named slot `links` + default), `CtaBand.astro` (named slots `framing`, `support`), `ProseBand.astro` (named slots `eyebrow`, `statement`, `support`, `link`), `ProseCardDark.astro` (named slots `eyebrow`, `heading`, `body`, `link`), `MechanismGrid.astro` (default slot; composes `Card` + `ArrowLink`), `ArticlesTeaser.astro` (default slot; composes `ContentCard`), `ProductShowcase.astro` (no props; emits its own lightbox trigger button + `astro:assets` `<Image>`), `ArrowLink.astro` (`href`/`class`/`stretch` props, label via slot). The home design-c source names exactly which of these it composes and in what order — follow the source.
- **`src/config/urls.ts`** exports `siteUrl`, `docsUrl`, `wpOrgUrl`, `freemiumUrl` (all `string`, env-overridable). Route any external product `href` in the hero/CTAs through these named exports. In-site links stay relative (`/`, `/how-it-works`, `/compare`, `/starter-kit`). Full nav/footer/CTA threading across the whole site is ms-3-3's job; here, do not hardcode an external host — use the `urls.ts` export if an external link is unavoidable at this point.

Read the current state of these files before making changes — do not assume original contents.

## Read first (runtime-read list — read the live files)

- `playground/src/pages/website/pages/home/designs/design-c.astro` — the composition to reproduce (asymmetric editorial hero + magazine section rhythm). Note its own `<!doctype>`/`<head>`/Google-Fonts `@import` and its `../../../../../../playground.css` import are static-subset design-gate artefacts you DROP (BaseLayout owns the shell + fonts + global.css). Its checkbox-hack hero enlarger (`<input type="checkbox" id="lb-hero">` + `<label for="lb-hero">` + `<img src="/screenshots/editor-live-preview-split-pane.png">`) becomes a real lightbox trigger button + `astro:assets` `<Image>`.
- `.context/frontend/subjects/wp-component-editor/targets/website/pages/home/SESSION-NOTES.md` — the home design intent (why design-c, what the hero/section rhythm is doing). Orienting context; the `.astro` source is authoritative for markup.
- `marketing-site/src/layouts/BaseLayout.astro` — the shell you wrap the page in (props + the mounted Lightbox).
- `marketing-site/src/components/Lightbox.astro` — the trigger contract (header comment).
- The Phase-2 section/element components the design composes, under `marketing-site/src/components/` — the live API to compose against.
- `marketing-site/src/components/sections/ProductShowcase.astro` — the canonical worked example of the astro:assets `<Image>` + lightbox-trigger-button pattern already in the tree; mirror its shape for the hero enlarger.
- `marketing-site/src/pages/index.astro` — the current Phase-1 scaffold placeholder you REPLACE.

## Deliverables

1. **`marketing-site/src/pages/index.astro`** — the assembled Home route, replacing the placeholder.
   - Wrap the whole page in `<BaseLayout title="…" description="…">`. Author a concise, brand-appropriate `title` and `description` (the deep editorial copy pass is Phase 4; here, land sensible metadata that passes the voice gate).
   - Compose `SiteHeader`, the page-owned hero, the shared sections, `ArticlesTeaser`, and `Footer` in the order and with the framing the design-c source specifies. Import each via its relative path; compose via the slot API each component exposes (verify against the live component, not this prompt's summary).
   - **Port the page-owned inline hero** (the asymmetric display-copy-left / product-visual-right block) and its inline entrance-motion classes/`<style>` verbatim from the source, INCLUDING the source's own `prefers-reduced-motion` handling. The hero is page-owned (not a shared section), so it lives inline in the page. Do not carry `determinism.css` or the static-subset fence.
   - **Build `ArticlesTeaser` into the page** but do NOT add any hide mechanism — leave it rendering. ms-3-3 introduces the single `SHOW_ARTICLES` flag that gates it. Do not pre-empt that flag here.

2. **Re-copy + convert the hero screenshot to `astro:assets`**:
   - Copy `playground/public/screenshots/editor-live-preview-split-pane.png` into `marketing-site/src/assets/screenshots/editor-live-preview-split-pane.png` (committed into the marketing tree — self-contained).
   - In the hero, replace the checkbox-hack enlarger with: `import { Image } from 'astro:assets'` + `import heroShot from '../assets/screenshots/editor-live-preview-split-pane.png'`, an `<Image src={heroShot} alt="…" />` for the displayed thumbnail (preserve the source's alt text and sizing classes), wrapped in / paired with a real `<button type="button" data-lightbox-full={heroShot.src} data-lightbox-alt="…" aria-label="Enlarge screenshot">` trigger that opens the shared lightbox. Mirror `ProductShowcase.astro`'s existing shape. After this task, NO absolute `/screenshots/` path remains in the page.

## Boundaries

- Do NOT mount a `Lightbox` in the page — `BaseLayout` already does (ms-2-review M1). Emit only the trigger button.
- Do NOT re-implement or restyle the shared sections/elements — compose the Phase-2 components as-is via their slots.
- Do NOT assemble the other pages (ms-3-2) or build the Article route / hide flag / full URL threading (ms-3-3).
- Do NOT carry `determinism.css`, the Google-Fonts `@import`, the static-subset `<!doctype>`/`<head>`, or the `playground.css` import.
- Do NOT add a second screenshot or redesign the hero — reproduce design-c faithfully.
- Do NOT run `git commit`/`git add` — the orchestrator owns commits (`agent-git-discipline`).

## Verify

```
cd marketing-site && npm run type-check
cd marketing-site && npm run test
cd marketing-site && npm run build
cd marketing-site && npm run preview   # serve dist/ for the browser check
```

All four gates green before handoff (`test-failures-never-out-of-scope`, weight 5). Notes:

- **`npm run test` (the voice gate) is non-optional and easy to skip** — `astro check`/`astro build` do NOT run it. The gate scans `src/pages` (this file) and reads whole files including `.astro` comments. Any U+2014 em dash or bare banned term (`simple`, `easy`, `powerful`, `seamless`, `solution`, `page builder`, bare `component`/`block`/`custom`, etc.) trips it. Hold it green mechanically as you land copy: substitute em dashes with ASCII ` - ` (the established Phase-1/2 precedent), reword bare banned marketing terms, and for a genuine Tailwind `block` display-utility collision on a class string add a per-line `BANNED_TERM_ALLOWLIST` entry in `src/lib/__checks__/no-emdash.test.ts` with an inline reason (mirror the four ms-2-5 entries). The DEEP editorial reshaping (concern-unification lead, parallel-doors CTAs, italics→weight, proper-noun casing, strip social proof) is Phase 4 — here you only keep the gate mechanically green.
- **`npm run build` validates the `astro:assets` import** — a bad screenshot import path fails the build.
- Residual-path sweep (must be zero absolute hits): `rg -n "['\"(]/screenshots/" marketing-site/src ; echo "SWEEP exit=$?"`. The pattern is attribute-scoped (a `/screenshots/` preceded by a quote or `url(` paren), so the sanctioned relative `astro:assets` import specifier into `src/assets/screenshots/` is NOT matched — a clean conversion genuinely returns `SWEEP exit=1` (no hits). Also confirm no checkbox-hack remnant survived: `rg -n 'lb-toggle|for="lb-|id="lb-' marketing-site/src/pages/index.astro` → zero.
- Because `browser` is in validations, road-test `/` against `npm run preview` of the built `dist/` (NOT the `.astro` source, which is inert until build) with `agent-browser` at viewport 1280×900: the page renders with the hero + sections, the hero screenshot resolves (a broken image is a finding), activating the enlarge button opens the shared Lightbox (open → focus in dialog → Escape restores focus to the button), and `aria-current="page"` is present on the Home nav item. Reduced motion: `set media reduced-motion` FIRST, then confirm the hero entrance motion is suppressed. Screenshots use ABSOLUTE output paths under `handoffs/screenshots/`. `snapshot -i` first, then `@ref`. Stop any backgrounded preview server afterward and confirm via port-probe (curl → connection refused), NOT `pgrep`.

## Output

Return the generator-result handoff (`.context/praxis/templates/handoff/generator-result.md`): implementation summary, files changed (absolute paths), the screenshot re-copy + conversion result (one import, zero residual absolute paths), the lightbox wiring (which trigger contract you consumed), the voice-gate disposition (any em-dash substitutions / rewordings / allowlist entries added), the browser road-test evidence with screenshot paths, deviations ("None." if followed exactly — but the split-pane re-copy and any hero-lift adaptation are the likely deviation surface, so record them precisely), and lessons applied. Then write `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`, listing the ms-2-review, ms-2-4, ms-2-5 handoffs and the playground home source you read under `predecessor_reads`.

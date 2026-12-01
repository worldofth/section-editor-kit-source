# Generator: ms-2-5 — Lift signature/media sections; convert screenshots to astro:assets; port motion

You are a generator implementing task ms-2-5 of the `marketing-site` spec (Phase 2, component lift + hardening), the last implementation task of the phase. You lift the seven signature/media section components, convert the product screenshots to optimized `astro:assets` images, wire the shared Lightbox into the media sections, and port each component's motion behind `prefers-reduced-motion`.

Working directory: `/data/projects/wp-component-editor/`. All paths relative to that root unless absolute.

## Mode-B self-contained astro brief

Empty `context[]` by design (see `generator/general.md` § "Mode-B"). Read the live files in the runtime-read list at session start; the live trees are authoritative. Re-locate by structural marker, not line number.

## Predecessor Output (read live before editing)

Depends on ms-2-4 (the shared Lightbox). It also builds on ms-2-1 (elements) and ms-2-2 (simple sections). Read at runtime before editing:

- `.context/praxis/specs/marketing-site/tasks/ms-2-4/handoffs/generator-result-*.md` (latest iteration) — **the Lightbox trigger contract is load-bearing here.** Read the exact `data-*` attribute names and the expected trigger markup ms-2-4 shipped, and the `Lightbox` component's import path. Wire `ProductShowcase`/`LivePreview` to that contract — do NOT invent your own attribute scheme.
- `.context/praxis/specs/marketing-site/tasks/ms-2-1/handoffs/generator-result-*.md` — element API for any element these sections compose.

Phase-1 surface:
- `marketing-site/src/styles/global.css` — the `--sek-*` tokens + the vertical-rhythm system (folded in by ms-2-2) are available site-wide.
- `marketing-site/src/config/urls.ts` — route any external product `href` in these sections through this module.

## Read first (runtime-read list — read the live files)

- The seven source sections under `playground/src/components/sections/`: `ProductShowcase.astro`, `LivePreview.astro`, `StarterKitHero.astro`, `MechanismSpine.astro`, `CompareMatrix.astro`, `ArticleHero.astro`, `ArticleReadingBody.astro`.
- `playground/public/screenshots/` — the three source PNGs: `editor-fullscreen-midedit.png`, `editor-live-preview-midedit.png`, `editor-live-preview-split-pane.png`. These move from `public/` (absolute-path `<img src="/screenshots/...">`) into `src/assets/` (imported, optimized).
- `.context/praxis/research/marketing-site-research.md` — §7 (astro:assets `<Image>` at build) and §8 (motion + assets note).

## Deliverables

1. **The seven section components** under `marketing-site/src/components/sections/`:
   `ProductShowcase.astro`, `LivePreview.astro`, `StarterKitHero.astro`, `MechanismSpine.astro`, `CompareMatrix.astro`, `ArticleHero.astro`, `ArticleReadingBody.astro`.
   - Re-derive each faithfully (markup, classes, props, sanctioned `{expr}`); import ms-2-1 elements where the source composes them.
   - **Port each component's own `prefers-reduced-motion` block** verbatim from its source; drop nothing motion-related, add no `determinism.css`.

2. **Convert the three product screenshots to `astro:assets`**:
   - Copy the three PNGs from `playground/public/screenshots/` into `marketing-site/src/assets/screenshots/` (committed into the marketing tree — self-contained).
   - In every section that displayed a screenshot, replace the absolute `<img src="/screenshots/....png">` with an imported `astro:assets` `<Image>` (`import { Image } from 'astro:assets'` + `import shot from '../../assets/screenshots/....png'` + `<Image src={shot} alt="..." />`), so the images are optimized at build with sharp. Preserve the alt text and any width/height/sizing the design used. After this task, NO absolute `/screenshots/` path should remain in `src/`.

3. **Wire the Lightbox into `ProductShowcase` and `LivePreview`**:
   - Import the `Lightbox` component (ms-2-4) and add one instance where appropriate (typically once per page/section that enlarges a screenshot).
   - Make the enlargeable screenshots open the lightbox using ms-2-4's documented trigger contract: the screenshot's enlarge affordance is a real `<button>` carrying the trigger `data-*` attributes (full-size src + alt) ms-2-4 defined. This replaces the checkbox-hack enlarge mechanism from the playground source.
   - The full-size image the lightbox shows can be the same imported asset (use its `.src`) or a dedicated full-size import — match the design intent.

## Boundaries

- Do NOT re-implement the lightbox — consume ms-2-4's component + trigger contract.
- Do NOT assemble pages (Phase 3 composes these sections into routes).
- Do NOT leave any screenshot as an absolute `public/` path — all three convert to `astro:assets`.
- Do NOT carry `determinism.css` or the static-subset fence; do NOT redesign.

## Verify

```
cd marketing-site && npm run type-check
cd marketing-site && npm run build
cd marketing-site && npm run preview   # serve dist/ for the browser spot-check
```

`type-check` + `build` green (`test-failures-never-out-of-scope`, weight 5) — the build is where `astro:assets` image imports are validated (a bad import path fails the build). Confirm zero residual absolute screenshot paths: `rg -n "['\"(]/screenshots/" marketing-site/src ; echo "SWEEP exit=$?"` (zero hits). The pattern is attribute-scoped (a `/screenshots/` preceded by a quote or `url(` paren - i.e. an absolute `public/`-style `src=`/`href=`/`url()` reference) so it is self-certifying: the mandated relative `astro:assets` import specifiers into `src/assets/screenshots/` are NOT matched, so a clean conversion genuinely returns zero hits rather than needing a hand reconcile. Because `browser` is in validations, spot-check ONE media section against `npm run preview` of the built `dist/` with `agent-browser` at viewport 1280×900: the section renders its optimized screenshot, and activating the enlarge button opens the Lightbox (open → focus in dialog → Escape/close restores focus). Reduced-motion: `set media reduced-motion` FIRST, then confirm the section's motion is suppressed. Screenshots use ABSOLUTE paths. Stop any backgrounded preview server and confirm via port-probe (curl → refused), not `pgrep`.

## Output

Return the generator-result handoff (`.context/praxis/templates/handoff/generator-result.md`): implementation, files changed (absolute paths), the screenshot-conversion result (three imports, zero residual absolute paths), the Lightbox wiring (which trigger contract you consumed), the browser spot-check evidence, deviations ("None." if followed exactly), lessons applied. Then write `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`, listing the ms-2-4 + ms-2-1 handoffs and playground sources you read under `predecessor_reads`.

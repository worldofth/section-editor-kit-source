# Generator: ms-2-2 — Lift the shared simple sections + site-wide vertical rhythm

You are a generator implementing task ms-2-2 of the `marketing-site` spec (Phase 2, component lift + hardening). You re-derive the eight shared "simple" section components from the playground into `marketing-site/`, and you own the site-wide vertical-rhythm system by folding it into the global stylesheet.

Working directory: `/data/projects/wp-component-editor/`. All paths relative to that root unless absolute.

This is a lift-and-supersede task: reproduce the design faithfully, drop the design-gate scaffolding.

## Mode-B self-contained astro brief

Empty `context[]` by design (see `generator/general.md` § "Mode-B: self-contained astro/config/test brief"). Read the live files in the runtime-read list at session start; the live `playground/` and `marketing-site/` trees are authoritative over any excerpt here. Re-locate by structural marker, not line number.

## Predecessor Output (read live before editing)

Depends on ms-2-1 (elements). ms-2-1 lifted the five elements into `marketing-site/src/components/elements/` and stood up the icon sprite at `marketing-site/public/icons/sprite.svg`. **Read `.context/praxis/specs/marketing-site/tasks/ms-2-1/handoffs/generator-result-*.md` (latest iteration) at runtime** to confirm the actual element file paths, prop shapes, and the `Icon` reference form before composing any section that uses an element — line numbers and any prop details in this prompt are advisory (`handoff-runtime-read`, weight 5).

Phase-1 surface these sections live inside:
- `marketing-site/src/layouts/BaseLayout.astro` — imports `../styles/global.css` site-wide (this is why folding the rhythm block into `global.css` reaches every page).
- `marketing-site/src/styles/global.css` — `@import "tailwindcss"` → local tokens → `:root` font wiring → `@theme` colour map. The full `--sek-*` token set is available as custom properties. **This is the file the vertical-rhythm block folds into.**
- `marketing-site/src/config/urls.ts` — `siteUrl`/`docsUrl`/`wpOrgUrl`/`freemiumUrl`. `Footer` and `CtaBand`/`ConvertBand` will carry outbound links; route any external product `href` through this module. (Fuller CTA/nav URL threading is ms-3-3; here, wire through `urls.ts` where a lifted section already emits a real external URL, and leave in-site `#`/relative placeholders for Phase 3.)

## Read first (runtime-read list — read the live files)

- The eight source sections under `playground/src/components/sections/`: `Footer.astro`, `CtaBand.astro`, `ConvertBand.astro`, `ProseBand.astro`, `ProseCardDark.astro`, `CardGrid.astro`, `MechanismGrid.astro`, `ArticlesTeaser.astro`.
- `playground/src/components/sections/SiteHeader.astro` — **read only the `is:global` `<style>` block** (the vertical-rhythm system: `:root` tokens `--sek-section-gap`/`--sek-strip-pad`/`--sek-header-gap` with the `max-width:48rem` mobile override, and the `.section`/`.background-strip` margin/padding rules). You are extracting THAT block into `global.css`; you are NOT lifting the SiteHeader component itself (that is ms-2-3). Note: `SiteHeader.astro` mentions `determinism` only in a code comment — there is no `determinism.css` import to carry or drop.
- `.context/praxis/research/marketing-site-research.md` — §8 catalogue + the motion note, for design-parity context.

## Deliverables

1. **The eight section components** under `marketing-site/src/components/sections/`:
   `Footer.astro`, `CtaBand.astro`, `ConvertBand.astro`, `ProseBand.astro`, `ProseCardDark.astro`, `CardGrid.astro`, `MechanismGrid.astro`, `ArticlesTeaser.astro`.
   - Re-derive each faithfully (markup, classes, props, sanctioned `{expr}`). Where a section composes an element (Card, ContentCard, ArrowLink, Icon, Button), import it from `marketing-site/src/components/elements/` (confirm the path from ms-2-1's handoff).
   - **Port each component's own `prefers-reduced-motion` block** verbatim from its source. Per-component reduced-motion is the production motion model; do NOT carry `determinism.css` or the design-gate determinism mechanism.
   - Route any external product `href` through `src/config/urls.ts`.

2. **Fold the site-wide vertical-rhythm system into `marketing-site/src/styles/global.css`**:
   - Move the vertical-rhythm `:root` tokens (`--sek-section-gap`/`--sek-strip-pad`/`--sek-header-gap` + the `max-width:48rem` mobile override) and the `.section` / `.background-strip` rules from the playground `SiteHeader`'s `is:global` block into `global.css`, so every page inheriting `BaseLayout` gets the rhythm without importing `SiteHeader`. Preserve the values and the mobile override exactly. Place them in `global.css` in a way that coexists cleanly with the existing token import / `:root` font wiring / `@theme` map (do not disturb those).
   - This makes ms-2-2 the single owner of site-wide rhythm; ms-2-3 will lift `SiteHeader` WITHOUT re-adding this block.

## Boundaries

- Do NOT lift `SiteHeader` (ms-2-3), the signature/media sections `ProductShowcase`/`LivePreview`/`StarterKitHero`/`MechanismSpine`/`CompareMatrix`/`ArticleHero`/`ArticleReadingBody` (ms-2-5), or the Lightbox (ms-2-4).
- Do NOT assemble any page (Phase 3).
- Do NOT copy `determinism.css`, the static-subset fence, or `.sek-editor`/`.sek-admin` scoping.
- Do NOT redesign — reproduce the playground design.

## Verify

```
cd marketing-site && npm run type-check
cd marketing-site && npm run build
```

Both green before done (`test-failures-never-out-of-scope`, weight 5). `type-check` is non-optional. Confirm the eight section files exist and that the rhythm tokens/rules now live in `global.css` (`rg -n 'sek-section-gap|background-strip' marketing-site/src/styles/global.css`).

## Output

Return the generator-result handoff (`.context/praxis/templates/handoff/generator-result.md`): implementation, files changed (absolute paths), deviations ("None." if followed exactly; note anything about the rhythm relocation that diverged), lessons applied. Then write `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`, listing the ms-2-1 handoff + playground sources you read under `predecessor_reads`.

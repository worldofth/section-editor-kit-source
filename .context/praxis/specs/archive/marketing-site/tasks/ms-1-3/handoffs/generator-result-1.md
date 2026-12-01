# Generator Result — ms-1-3 (iteration 1)

## What was implemented

Self-hosted the two brand typefaces — Bitter (display) and Manrope (body) — via Astro's
built-in Fonts API with the Fontsource provider, and pointed the existing
`--sek-font-family-display`/`--sek-font-family-body` tokens at the API's emitted
`cssVariable`s, so every component reading those tokens (via the
`font-[family-name:var(--sek-font-family-display)]` Tailwind arbitrary-value idiom the
playground already established) resolves to a self-hosted `@font-face`, with zero request
to `fonts.googleapis.com`/`fonts.gstatic.com` at runtime.

Before writing anything I read the live predecessor handoffs
(`ms-1-2/handoffs/generator-result-1.md` and `ms-1-4/handoffs/generator-result-1.md`) to
confirm where the `--sek-font-family-*` tokens live (`marketing-site/src/styles/global.css`,
imported after the local `tokens.generated.css` copy, no `@theme` font-family mapping — font
tokens are consumed via Tailwind's arbitrary-value `var()` idiom, not `@theme`) and the exact
shape of `BaseLayout.astro`'s `<head>` (a `<!-- ms-1-3 adds <Font> tags here. -->` marker
comment directly above `<slot name="head" />`, per ms-1-4's own forward note). I then read
the live `marketing-site/astro.config.mjs`, `BaseLayout.astro`, and `global.css` directly and
confirmed they matched both handoffs' descriptions exactly.

**This is the first Fonts-API user in the repo**, so per the task's explicit instruction and
the `verify-framework-specifics-against-installed-source` lesson, I did not trust model
memory or the research doc's prose for exact identifiers. I read ground truth:

- `npm view astro version --json` → `"7.3.5"` (within the pinned `^7.3.2` line).
- `marketing-site/node_modules/astro/dist/types/public/config.d.ts` — confirmed the config
  key is `fonts` (an array of `FontFamily` objects), and read the full `FontFamily` type in
  `.../dist/assets/fonts/types.d.ts` for the exact field names (`provider`, `name`,
  `cssVariable`, `weights`).
- `.../dist/assets/fonts/providers/index.d.ts` — confirmed `fontProviders.fontsource()` is a
  real exported built-in provider (alongside `google`, `bunny`, `local`, etc.), and confirmed
  the config-comment JSDoc's own worked example imports it as
  `import { defineConfig, fontProviders } from 'astro/config';` — the exact import path used.
- `marketing-site/node_modules/astro/client.d.ts` — confirmed `astro:assets` re-exports
  `Font` (`export const Font: typeof import('./components/Font.astro').default;`) and its
  `Props` shape (`cssVariable`, `preload?`) by reading `astro/components/Font.astro` directly.
- `marketing-site/node_modules/unifont/dist/index.mjs` (`prepareWeights` and the Fontsource
  provider's `getFontDetails`) — confirmed that an input weight string containing a space
  (`'400 700'`) is treated as a variable-axis range only when the target font is variable
  (`hasVariableWeights`), and that the Fontsource provider then fetches **one** variable woff2
  per requested style covering the font's full published weight axis — this is why the built
  `@font-face` rules below show `font-weight:100 900` (Bitter) / `font-weight:200 800`
  (Manrope) rather than `400 700`: Astro/unifont don't clip the descriptor to the requested
  sub-range for variable fonts, they report the file's actual full axis. The `weights: ['400
  700']` config value's job is only to select the variable-file code path, not to constrain
  the served range — I record this precisely so a future reader doesn't mistake the built
  descriptor for a config bug.
- `.../dist/assets/fonts/core/filter-preloads.js` and `core/collect-component-data.js` —
  confirmed the `preload` prop's array-filter shape (`[{ weight?, style?, subset? }]`) and
  that the `<Font>` component emits `:root { --font-x: <family>, <fallback>, ...; }` plus
  `@font-face` rules unconditionally (via inline `<style set:html>`), independent of whether
  any page content actually applies the resulting font-family — i.e. the self-hosting
  evidence does not depend on page content, which matters because this task must not author
  page content.

**`astro.config.mjs`** — added a `fonts` array with two entries, both using
`fontProviders.fontsource()`: Bitter (`cssVariable: '--font-bitter'`) and Manrope
(`cssVariable: '--font-manrope'`), each `weights: ['400 700']` (the variable-range form,
matching the task's named syntax and verified against installed source as above).

**`BaseLayout.astro`** — imported `{ Font } from 'astro:assets'` and replaced the
`ms-1-4`-left marker comment with two `<Font>` tags, one per registered family:
`<Font cssVariable="--font-bitter" preload={[{ style: 'normal' }]} />` and the Manrope
equivalent. I scoped `preload` to `style: 'normal'` rather than `preload={true}`: reading the
Fontsource provider's `resolveFont` (unifont source, above) showed that with the default
`styles: ['normal', 'italic']`, each family resolves to one `@font-face` per style Fontsource
actually publishes for it (Bitter has both; Manrope's Fontsource metadata only has `normal`,
confirmed by the build output below emitting exactly one Manrope `@font-face`). The current
placeholder hero content (`<h1>Marketing Site</h1>`) is plain, non-italic text, so preloading
Bitter's `italic` face would block initial paint on a font file the page doesn't render;
scoping to `normal` implements the task's "preload the hero faces only... not every weight"
instruction literally (the styles NOT used above the fold stay registered — available for a
future page that needs italic — but load lazily instead of via `<link rel=preload>`).

**`global.css`** — added a `:root` block, positioned after the `tokens.generated.css` import
(so its declarations win the cascade over that file's defaults) and before the `@theme`
block, overriding just the two font-family custom properties:
`--sek-font-family-display: var(--font-bitter, Bitter, serif);` and
`--sek-font-family-body: var(--font-manrope, Manrope, sans-serif);`. I did not hand-edit
`tokens.generated.css` itself (`schema-generation-invariant`) — that file keeps its generated
`Bitter, serif` / `Manrope, sans-serif` fallback-stack defaults untouched; this override block
in `global.css` (a hand-authored file, not a generated artefact) is the correct edit site. The
trailing `Bitter, serif` / `Manrope, sans-serif` fallback arguments inside each `var()` call
are a defensive fallback matching the original generated stack, for the
should-never-happen case where `--font-bitter`/`--font-manrope` are undefined.

## Files changed

- `/data/projects/wp-component-editor/marketing-site/astro.config.mjs` — added
  `fontProviders` to the `astro/config` import and a new `fonts` array registering variable
  Bitter and Manrope via `fontProviders.fontsource()`, each with `weights: ['400 700']` and a
  distinct `cssVariable` (`--font-bitter`, `--font-manrope`). Inline comment documents the
  variable-range verification finding (config doesn't clip the served weight axis).
- `/data/projects/wp-component-editor/marketing-site/src/layouts/BaseLayout.astro` — added
  `import { Font } from 'astro:assets';` to the frontmatter; replaced the ms-1-4 marker
  comment with two `<Font>` tags (`--font-bitter`, `--font-manrope`), each `preload={[{
  style: 'normal' }]}`. No other structural change to the layout (per Boundaries).
- `/data/projects/wp-component-editor/marketing-site/src/styles/global.css` — added a `:root`
  override block (after the `tokens.generated.css` import, before `@theme`) pointing
  `--sek-font-family-display`/`--sek-font-family-body` at the new `var(--font-bitter, ...)`/
  `var(--font-manrope, ...)` chains. `tokens.generated.css` itself is untouched.

## Deviations

None. The Astro Fonts API on the installed `astro@7.3.5` line behaved exactly as the research
doc's §7 described (Fontsource provider, variable faces, `cssVariable` mechanism, `<Font>`
component from `astro:assets`) once verified against installed source — the documented
Fontsource-package fallback (`@fontsource-variable/{bitter,manrope}`) was not needed.

One implementation judgment call beyond the letter of the three numbered deliverables: the
`preload` prop's exact filter (`[{ style: 'normal' }]}` rather than `true` or an unfiltered
default) required inspecting `filter-preloads.js`/the Fontsource provider's per-style
resolution to determine what "hero faces only, not every weight" concretely maps to for a
variable font whose `weights` value is a single range rather than a discrete list — see "What
was implemented" above for the full reasoning chain.

## Coordination notes

`BaseLayout.astro` is ms-1-4's deliverable; this task only replaced the marker comment
ms-1-4 explicitly left for it (`<!-- ms-1-3 adds <Font> tags here. -->`) with two `<Font>`
tags and added the one `astro:assets` import line — no other part of the layout (Props
interface, meta tags, slots) was touched, per the task's Boundaries section.

`global.css` is ms-1-2's deliverable; this task added one new `:root` block between the file's
existing import comments and its `@theme` block, touching no other line of that file.

No other in-flight task in this phase touches `astro.config.mjs`, `BaseLayout.astro`, or
`global.css` per the two predecessor handoffs' own Coordination notes sections.

## Verify

Ran the task's named build gate plus the sibling gates, all from `marketing-site/`:

- `npm run build` (`astro build`): green — `[build] ✓ Completed`, `1 page(s) built in
  1.24s`, `[build] Complete!`. The build log shows `[assets] Copying fonts (3 files)...`,
  confirming the Fonts API actually fetched and emitted font files during the build rather
  than silently no-op'ing.
- `rg -n 'fonts.googleapis.com|fonts.gstatic.com' dist/ ; echo "SWEEP exit=$?"` → no matches,
  `SWEEP exit=1`. Zero Google Fonts references anywhere in the built output.
- Positive self-hosting evidence (the check the task explicitly warns is necessary alongside
  the negative sweep): `find dist -iname '*.woff2'` lists three self-hosted files under
  `dist/_astro/fonts/` (`0601f74383b27b92.woff2`, `63f5964299ed5f9e.woff2`,
  `c5139aa36cac7768.woff2`). Inspecting `dist/index.html` directly shows the full chain
  resolved: inline `<style>@font-face{font-family:Bitter-148ccc58658b6215;src:url("/_astro/
  fonts/c5139aa36cac7768.woff2")...}</style>` (and the equivalent for the italic face and for
  Manrope), followed by `:root{--font-bitter:Bitter-148ccc58658b6215,"Bitter-...fallback:
  Arial",sans-serif;}`, followed by exactly two `<link rel="preload" href="/_astro/fonts/
  ...woff2" as="font" type="font/woff2" crossorigin>` tags (Bitter-normal and Manrope-normal
  only — Bitter's italic face is present as `@font-face` but correctly absent from the
  preload links, confirming the `style: 'normal'` filter took effect). Inspecting
  `dist/_astro/index.*.css` confirms the token override compiled through:
  `--sek-font-family-display:var(--font-bitter,Bitter, serif);--sek-font-family-body:
  var(--font-manrope,Manrope, sans-serif);` sits in the same `:root` rule as the rest of the
  copied `--sek-*` tokens — the full chain from the Fonts API's `cssVariable` through the
  design-token override to the compiled CSS artefact is present, not merely parsed-and-
  discarded.
- `npm run type-check` (`astro check`): `Result (7 files): 0 errors, 0 warnings, 0 hints`.
- `npm run test` (`vitest run`): exits 1, "No test files found" — identical pre-existing
  condition already flagged by both ms-1-2's and ms-1-4's handoffs (`vitest.config.ts`
  scaffolded by ms-1-1 with no test files ever created; this task's own diff adds no testable
  logic). Not a regression; per `test-failures-never-out-of-scope` I re-ran and re-confirmed
  the identical failure mode rather than silently skipping the check, and am not the first
  task to flag it as a structural gap for a future task/human decision.

## Lessons applied

- `verify-framework-specifics-against-installed-source` (weight 3, task-prescribed) — the
  task's central discipline. Every exact identifier used (the `fonts` config key, the
  `fontProviders` import path and `.fontsource()` member, the `weights` array-of-range-string
  syntax, the `astro:assets` `Font` export and its `Props` shape, the `preload` filter's
  `{weight?, style?, subset?}` object shape) was confirmed by reading the installed
  `marketing-site/node_modules/astro` (and, one layer deeper, `node_modules/unifont`) source
  directly rather than trusting the research doc's prose or model memory. This surfaced one
  finding the research doc doesn't mention: for variable fonts, the Fontsource provider
  serves the font's full published weight axis regardless of the `weights` range requested —
  documented inline in `astro.config.mjs` and above so it isn't mistaken for a defect later.
- `handoff-runtime-read` (weight 5) — read both `ms-1-2/handoffs/generator-result-1.md` and
  `ms-1-4/handoffs/generator-result-1.md` at session start per the task prompt's explicit
  Predecessor context instruction (two predecessors named), then verified the live files
  matched both handoffs' descriptions before editing.
- `test-failures-never-out-of-scope` (weight 5) — ran all three available gates (`build`,
  `type-check`, `test`); `build` and `type-check` are green (this task's own gates), `test`
  is red but pre-existing and already flagged twice by predecessor handoffs; re-confirmed the
  identical failure mode rather than silently omitting the check.
- `acceptance-criteria` — did not stop at "build exits green." The task explicitly warns a
  green build is necessary but not sufficient; I ran the negative sweep (`SWEEP exit=1`) and,
  separately, confirmed positive self-hosting evidence (actual `.woff2` files under `dist/`,
  `@font-face` rules and the `--sek-font-family-*` override chain present in the built HTML/
  CSS) so a false-pass ("build succeeds but emits nothing font-related") is ruled out, not
  just the Google-Fonts leak.
- `spec-assumption-verification` — did not assume the research doc's §7 prose (Fontsource
  provider, `cssVariable` mechanism) was byte-accurate on the exact config-key/import-path
  identifiers; treated it as an intent statement and verified every identifier against
  installed source before writing code, per the task's own explicit instruction to do so.

## Process reflection

See `handoffs/process-reflection-generator.md`.

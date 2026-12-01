# Research: token pipeline and colour tooling

Produced during `sek-brand-application` spec creation (2026-07-09) by a web-research agent. Confidence high throughout (APIs verified against source).

## DTCG tokens.json → Tailwind 4

Tool landscape (mid-2026): Style Dictionary v5.5 (DTCG-native aliases `{a.b.c}`, ESM-only, Node >= 22, stable DTCG 2025.10 spec support still "work in progress"); Terrazzo 2.4 (`@terrazzo/cli` + `@terrazzo/plugin-css`, most spec-current, stricter parsing). Gotcha: DTCG 2025.10 made color `$value` an OBJECT (`{colorSpace, components, hex}`); hex-string `$value` (our tokens.json dialect) is legacy-draft format — tools still accept it but it is active churn. A bespoke reader sidesteps dialect risk entirely.

RECOMMENDATION (adopted): bespoke Node script `generate:tokens` (~100-150 lines): read tokens.json, walk `$value`/`$type`, resolve `{a.b.c}` aliases (recursive lookup + cycle guard), emit generated CSS. Mirrors the existing `generate:schema` + freshness-test precedent; DTCG file remains the portable interface (migrating to Terrazzo later costs nothing).

Tailwind 4 `@theme` mechanics:
- Namespaces generate utilities: `--color-*` → bg-/text-/border-*; `--font-*`; `--text-*` (sizes); `--font-weight-*`; `--radius-*`; `--ease-*` (cubic-bezier fully supported); `--animate-*` (keyframes definable inside @theme).
- NO `--duration-*` namespace exists. `duration-<number>` is bare-value. For the 8 brand durations: emit plain custom properties (`--sek-duration-*`) and consume via `duration-(--sek-duration-fast)` shorthand, or define `@utility` rules.
- `@theme inline` is REQUIRED for var-referencing tokens: plain `@theme { --color-primary: var(--sek-green-40) }` emits utilities containing var(--color-primary) which can mis-resolve through the cascade in nested scopes (ours is nested under the mount class); `@theme inline` inlines the referenced value. This is the documented shadcn wiring pattern.
- Two-layer shape: generated tokens css defines `:root { --sek-* }` (raw + semantic), app stylesheet does `@theme inline { --color-primary: var(--sek-color-primary); … }`.

## CAM16/HCT regeneration (@material/material-color-utilities 0.4.0)

API verified against TypeScript source:

```js
import { Hct, TonalPalette, argbFromHex, hexFromArgb, Contrast } from '@material/material-color-utilities';
const seed  = Hct.fromInt(argbFromHex('#1B3629'));            // hue ~165, chroma ~19, tone ~20
const green = TonalPalette.fromHueAndChroma(seed.hue, seed.chroma); // custom chroma supported
for (const t of [10,20,30,40,80,90]) hexFromArgb(green.tone(t));
```

- `Hct.from(hue, chroma, tone)`, `Hct.fromInt(argb)`; `TonalPalette.fromHueAndChroma` / `fromHct` / `fromInt`; `tone(t)` returns ARGB int, cached.
- Gamut behaviour: solver may return LOWER chroma than requested (max chroma varies by hue and tone); hue/tone preserved. Expected that regenerated hexes shift slightly from the Lab-approximated values — that is the point of the certainty work.
- Contrast: `Contrast.ratioOfTones(a,b)` (1-21); `Contrast.lighter/darker(tone, ratio)` return nearest achieving tone or -1 (`lighterUnsafe`/`darkerUnsafe` always in-bounds). `Contrast.darker(bgTone, 4.5)` IS the "tones move instead of exceptions" operation.
- Tone-delta rule (Material docs, load-bearing): tone difference >= 40 guarantees >= 3.0:1; >= 50 guarantees >= 4.5:1, regardless of hue/chroma (HCT tone is CIE L*). Encode semantic pairings as tone-delta rules and AA holds by construction.
- Belt-and-braces: also compute WCAG relative luminance from emitted sRGB hexes (8-bit quantization can nudge boundaries) and FAIL THE BUILD on any declared fg/bg pair below 4.5:1 (text) / 3:1 (large text/UI).

## Adopted pipeline shape

`scripts/generate-tokens.mjs`: (1) regenerate six palettes via TonalPalette.fromHueAndChroma; (2) cross-check/patch tokens.json (DTCG hex dialect) — the write-back that removes the Lab-approximated caveat; (3) resolve aliases; (4) assert AA on all declared fg/bg pairs, hard fail; (5) emit `src/styles/tokens.generated.css` (`:root { --sek-* }` + `@theme inline` mapping for --color-/--font-/--text-/--font-weight-/--radius-/--ease-*; durations as plain --sek-duration-* vars). Wire as `generate:tokens` npm script + freshness Vitest, mirroring generate:schema.

Sources: styledictionary.com/info/dtcg/, terrazzo.app/docs/integrations/css/, tailwindcss.com/docs/theme, tailwindcss.com/docs/transition-duration, github.com/tailwindlabs/tailwindcss/discussions/18560 (@theme vs @theme inline), npmjs.com/package/@material/material-color-utilities, material-foundation/material-color-utilities TS source (hct.ts, tonal_palette.ts, contrast.ts), m3.material.io/blog/science-of-color-design, designtokens.org 2025.10 stable announcement.

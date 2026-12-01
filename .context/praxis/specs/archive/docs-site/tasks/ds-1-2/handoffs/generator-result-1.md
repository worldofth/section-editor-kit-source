## What was implemented

Created `docs-site/src/styles/skin.css`, a single light-scheme brand skin that imports the committed `src/styles/tokens.generated.css` by relative path and remaps Starlight's documented `--sl-*` theme custom properties onto the `--sek-*` tokens, then wired it into `docs-site/astro.config.mjs`'s Starlight `customCss` array. Starlight's default layout, sidebar, Pagefind search, and asides/badges are untouched — only theme variables (plus one small, justified exception for headings, explained below) are re-pointed.

**Confirming the `--sl-*` names against live source (not the prompt's table alone).** WebFetch against Starlight's prose "CSS & styling" docs page (`/guides/css-and-tailwind/`) returned only the Tailwind `@theme` aliases (`--color-accent-*`, `--font-sans`, `--font-mono`), not the plain-CSS `--sl-*` names — that page documents the Tailwind integration, not the vanilla-CSS variable contract this task needs. The docs page itself names the actual source of truth: `packages/starlight/src/style/props.css` on GitHub. Fetched that file directly (both via WebFetch and a raw `curl`), then diffed it against the exact installed version tag (`@astrojs/starlight@0.42.0`, confirmed via `docs-site/node_modules/@astrojs/starlight/package.json`) and against the locally-installed copy in `node_modules` — all three are byte-identical. This gave the verbatim, version-exact variable set rather than a paraphrase.

**Key findings from source that shaped the mapping:**
- `--sl-color-white` / `--sl-color-black` and the `--sl-color-gray-1`…`-7` ramp are **role-inverted per theme**, not absolute-lightness constants: in Starlight's dark scope (`:root, ::backdrop`), `gray-1` is the *lightest* stop (94% L) and `gray-6` the *darkest* (16% L); in the light scope (`:root[data-theme='light']`), the direction flips — `gray-1` is darkest (16% L, ink-adjacent) through `gray-7` lightest (97% L, bg-adjacent; light mode has a 7th gray stop dark mode doesn't). The skin only overrides the light scope, and maps `gray-1` (darkest) → `--sek-color-neutral-10` down to `gray-7` (lightest) → `--sek-color-neutral-95`, using the five `--sek-color-neutral-variant-*` stops (30/50/60/80/90) for the middle five steps — exactly enough SEK stops exist for the 7-step ramp.
- **Starlight has no native heading-font custom property.** Read `reset.css` (`body { font-family: var(--__sl-font) }`, `code { font-family: var(--__sl-font-mono) }`) and `markdown.css` (`.sl-markdown-content :is(h1..h6) { color: var(--sl-color-white); line-height: ...; font-weight: 600 }` — no `font-family`). Headings simply inherit the body's font-family; there is no `--sl-font-headings` hook to remap. See Deviations.
- `--sl-color-accent-low`/`-high` are consumed by `--sl-color-text-accent`, `--sl-color-bg-accent`, and general accent usage — NOT by the aside/badge colour system (asides use their own `--sl-color-{blue,purple,orange,red}` triad, confirmed by reading `asides.css`), so remapping the accent ramp does not touch asides/badges, matching the task's "keep asides/badges" instruction.

**Mapping applied** (all scoped to `:root[data-theme='light']` only — see the light-scheme decision below):

| Starlight variable | SEK token |
|---|---|
| `--sl-color-accent-low` | `--sek-color-primary-container` |
| `--sl-color-accent` | `--sek-color-primary` |
| `--sl-color-accent-high` | `--sek-color-on-primary-container` |
| `--sl-color-bg` | `--sek-color-surface` |
| `--sl-color-text` | `--sek-color-on-surface` |
| `--sl-color-text-accent` | `--sek-color-primary` |
| `--sl-color-white` (ink role in light mode) | `--sek-color-on-surface` |
| `--sl-color-black` (bg role in light mode) | `--sek-color-surface` |
| `--sl-color-gray-1` … `--sl-color-gray-7` | `--sek-color-neutral-10`, `neutral-variant-30/50/60/80/90`, `neutral-95` (light→dark) |
| `--sl-font` | `--sek-font-family-body` (Manrope) |
| `--sl-font-mono` | `--sek-font-family-mono` (Roboto Mono) |
| headings (`.sl-markdown-content :is(h1..h6)` `font-family` only) | `--sek-font-family-display` (Bitter) |

**Light-scheme decision: (i), light-scheme only.** `tokens.generated.css` ships the SEK light scheme only. The skin maps ONLY `:root[data-theme='light']`; Starlight's own default dark theme (`:root, ::backdrop` in `props.css`) is left completely untouched, so dark mode still renders correctly with Starlight's stock blue-accent/dark-gray theme rather than a fabricated SEK dark ramp. The font-hook overrides and the heading font-family rule are likewise scoped to light mode only — this keeps dark mode 100% vanilla Starlight (colours AND fonts) rather than a half-branded mix (SEK fonts on Starlight's stock dark colours), which would have looked like an unfinished skin rather than a deliberate scope boundary.

## Files changed

- `/data/projects/wp-component-editor/docs-site/src/styles/skin.css` — new. `@import "../../../src/styles/tokens.generated.css"` as the first rule, followed by a `:root[data-theme='light'] { … }` block containing the full `--sl-*` → `--sek-*` remap above, and one small scoped rule (`:root[data-theme='light'] .sl-markdown-content :is(h1, h2, h3, h4, h5, h6):not(:where(.not-content *)) { font-family: var(--sek-font-family-display); }`) to give headings the Bitter display font since no native Starlight variable exists for it.
- `/data/projects/wp-component-editor/docs-site/astro.config.mjs` — added `customCss: ['./src/styles/skin.css']` to the `starlight({ … })` integration options, immediately after `title`. No other config changed; the array did not previously exist (confirmed by runtime-reading the live file, which ds-1-1's handoff also states — `customCss` was absent).

## Deviations

**One departure from the mapping table, pre-existing in the table's own framing and resolved via source-verification, not invented.** The table's row `--sl-font-system / headings font hook → --sek-font-family-display for headings` assumes Starlight exposes a heading-specific font variable. It does not (verified against `reset.css` and `markdown.css` from the live-installed `@astrojs/starlight@0.42.0` source: headings get only `color`/`line-height`/`font-weight` from `markdown.css`; `font-family` is inherited from `body`, which is driven solely by `--__sl-font`/`--sl-font`). Two options were available: (a) skip a distinct heading font entirely — headings would then render in the same Manrope body font, losing the Bitter+Manrope pairing the project's brand system deliberately calls for wherever titles exist; or (b) add one minimal, font-family-only CSS rule scoped to the exact selector `markdown.css` itself uses for heading styling (`.sl-markdown-content :is(h1..h6):not(:where(.not-content *))`), touching no other property. Chose (b) — it stays within the "remap tokens, don't restyle components" boundary (only `font-family` is set; no color/spacing/size touched, and the selector is copied verbatim from Starlight's own heading rule rather than invented) while satisfying the mapping table's explicit intent. Documented inline in `skin.css` with the source citation.

No other deviations — the `@import` relative path matched the prompt's suggested `../../../src/styles/tokens.generated.css` exactly (verified by segment-counting: `docs-site/src/styles/skin.css` → `../` (styles) → `../../` (src) → `../../../` (docs-site) → repo root, then `src/styles/tokens.generated.css`), and `customCss: ['./src/styles/skin.css']` matches the Starlight-documented array-of-relative-paths form.

## Acceptance-gate self-checks (all run and passing)

1. `cd docs-site && npm run build` → exit 0, `dist/` emitted (2 pages, Pagefind index built). Also confirmed the skin's actual effect on the compiled CSS: `rg -o "sl-color-accent:[^;]+;|sl-font:[^;]+;|sl-color-bg:[^;]+;|sl-color-text:[^;]+;" dist/_astro/common.*.css` shows the light-scope overrides (`sl-color-accent:var(--sek-color-primary)`, `sl-font:var(--sek-font-family-body)`, etc.) compiled in alongside Starlight's own untouched dark-scope defaults, and the heading rule (`font-family:var(--sek-font-family-display)`) is present verbatim.
2. `rg -n '@import' docs-site/src/styles/skin.css` → line 25, the tokens import, first rule in the file.
3. `rg -n 'skin.css' docs-site/astro.config.mjs` → line 9, `customCss: ['./src/styles/skin.css']`.
4. `rg -Fn 'playground.css' docs-site/` → zero matches. `rg --files docs-site/src/styles/` → only `skin.css` (no committed token mirror).
5. `git status --porcelain` → `M docs-site/astro.config.mjs`, `?? docs-site/src/styles/` (contains only the new `skin.css`), plus this task's handoff bookkeeping under `.context/praxis/specs/docs-site/tasks/ds-1-2/`. No other files touched.

## Lessons applied

The task's `lessons` array is empty — no prescribed lessons to apply. (The `handoff-runtime-read` discipline was followed as a matter of course per the task prompt's own "Predecessor Output" instruction: ds-1-1's `generator-result-1.md` was runtime-read for the resolved Starlight version and confirmed `astro.config.mjs` shape before editing.)

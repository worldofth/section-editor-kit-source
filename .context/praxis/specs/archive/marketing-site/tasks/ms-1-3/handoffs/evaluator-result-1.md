# Evaluator Result: ms-1-3

# Mechanical Results
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: passed
  browser: not-applicable
  overall: passed

# Notes on scope
- Profile: Isolated Sub-Package. Root `type-check`/`lint`/`test`/`build` tokens are `not-applicable` — the repo-root suites do not cover the isolated `marketing-site` package.
- `validations` for ms-1-3 is `[marketing-build]`; only that token was run.
- `browser` is not in `validations` for this task — `not-applicable`, no agent-browser phase.

## marketing-build

Command: `cd marketing-site && npm run build` (`astro build`)
Exit code: 0

```
> build
> astro build

15:18:26 [types] Generated 42ms
15:18:26 [build] output: "static"
15:18:26 [build] mode: "static"
15:18:26 [build] directory: /data/projects/wp-component-editor/marketing-site/dist/
15:18:26 [build] Collecting build info...
15:18:26 [build] ✓ Completed in 78ms.
15:18:26 [build] Building static entrypoints...
15:18:26 [assets] Copying fonts (3 files)...
15:18:26 [vite] ✓ built in 176ms
15:18:26 [vite] ✓ built in 30ms
15:18:26 [build] Rearranging server assets...

 generating static routes 
15:18:26   ├─ /index.html (+9ms) 
15:18:26 ✓ Completed in 17ms.

15:18:26 [build] ✓ Completed in 255ms.
15:18:26 [build] 1 page(s) built in 335ms
15:18:26 [build] Complete!
```

`node_modules` was already present; no fresh install was required.

## Self-hosting verification (Phase 2, load-bearing gate)

Negative sweep — no Google Fonts request anywhere in the built output:

```
cd marketing-site && rg -n 'fonts.googleapis.com|fonts.gstatic.com' dist/ ; echo "SWEEP exit=$?"
SWEEP exit=1
```

Zero matches. Clean pass.

Positive self-hosting evidence (mandatory alongside the negative sweep, so a clean sweep isn't a false pass from emitting no fonts at all):

```
find dist -iname '*.woff2'
dist/_astro/fonts/0601f74383b27b92.woff2
dist/_astro/fonts/c5139aa36cac7768.woff2
dist/_astro/fonts/63f5964299ed5f9e.woff2

rg -n '@font-face' dist/ -c
dist/index.html:1
```

Three self-hosted `.woff2` files under `dist/_astro/fonts/`, and `@font-face` declarations present inline in `dist/index.html`. The self-hosting chain is confirmed end-to-end, not merely a green build.

## No Google `@import` residue in source

```
cd marketing-site && rg -n 'googleapis' src/
(no matches) — exit=1
```

The playground's Google Fonts `@import` was not carried into any marketing-site source file.

# Qualitative Review

**Fonts config** (`astro.config.mjs`): Astro Fonts API path taken (not the Fontsource-package fallback). `fontProviders` imported from `astro/config`; `fonts` array registers Bitter and Manrope, both via `fontProviders.fontsource()`, both `weights: ['400 700']`, each with a distinct `cssVariable` (`--font-bitter`, `--font-manrope`). Matches the task's named syntax.

**`<Font>` tags scoped to `<head>`** (`BaseLayout.astro`): the diff is minimal and precisely scoped — one new import line (`import { Font } from 'astro:assets';`) and the `<!-- ms-1-3 adds <Font> tags here. -->` marker comment (left by ms-1-4 for this exact purpose) replaced with two `<Font>` tags, both inside `<head>`. No other part of the layout (Props interface, meta tags, slots, body) was touched — confirmed directly via `git diff`. `preload` is scoped to `[{ style: 'normal' }]` per family rather than `true`/unfiltered — limited to the hero-relevant style, not every weight/style combination; the build output confirms exactly two preload links emitted (Bitter-normal, Manrope-normal) with Bitter's italic `@font-face` present but correctly excluded from preload.

**Token wiring** (`global.css`): a new `:root` block sits after the `tokens.generated.css` import and before the `@theme` block, overriding `--sek-font-family-display: var(--font-bitter, Bitter, serif);` and `--sek-font-family-body: var(--font-manrope, Manrope, sans-serif);`. `tokens.generated.css` itself is untouched (confirmed via diff — only `global.css` changed, no diff against the generated file). Fallback arguments inside `var()` preserve the original generated stack for the undefined-custom-property case. Components reading `--sek-font-family-*` (via the `font-[family-name:var(...)]` Tailwind idiom) now resolve to the self-hosted faces with no code change on their end.

**No Google `@import` residue**: confirmed above — clean.

**Deviation recorded if fallback taken**: not applicable — the generator's Deviations section states "None," and the Fonts-API path was used successfully (no Fontsource-package fallback dependency appears in `package.json`, consistent with this). No pre-flagged A2 divergence to verify.

No High+ findings. The diff is tightly scoped to the three files the task's Boundaries name (`astro.config.mjs`, `BaseLayout.astro`, `global.css`), each change matches what the generator's handoff describes verbatim, and both the negative and positive self-hosting checks pass.

# Verdict
verdict: pass
iteration: 1

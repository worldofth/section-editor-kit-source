# Generator: ms-1-3 — Self-host Bitter + Manrope via the Astro Fonts API

You are a generator implementing task ms-1-3 of the `marketing-site` spec. You self-host the two brand typefaces — Bitter (display/titles) and Manrope (body) — via the Astro Fonts API, and wire them into the `--sek-font-family-*` design tokens so the built site serves fonts from its own origin with no request to Google Fonts.

Working directory: `/data/projects/wp-component-editor/`. All paths are relative to that root unless absolute.

## This is the first Astro Fonts API user in this repo — verify against installed source

The Astro Fonts API on the pinned `astro@^7.3.2` line is a surface no existing project code exercises. Do NOT trust model memory or a prose docs page for the exact API shape (the config key name, the `fontProviders` import path, the `<Font>` component import and props, the `cssVariable` mechanism). Read ground truth before writing:

- `npm view astro version --json` to confirm the installed line, then inspect the installed package source under `marketing-site/node_modules/astro/` for the Fonts API surface (the `astro:assets` `<Font>` export and the config `fonts` schema). `node -e "..."` against the installed package to confirm an export is a valid confirmation technique.
- `.context/praxis/research/marketing-site-research.md` §7 — the settled Fonts-API decisions (Fontsource provider, variable faces, preload the hero faces only). Read for intent; verify the exact identifiers against installed source.

See lesson `verify-framework-specifics-against-installed-source` (weight 3).

## Documented fallback (pre-flagged deviation)

If the Fonts API on the installed `7.x` line does not behave as the research documents — the `fontProviders.fontsource()` provider is unavailable, the `<Font>` component surface differs, or the build does not actually self-host — fall back to installing the `@fontsource-variable/bitter` and `@fontsource-variable/manrope` packages and importing them directly, then wire the same `--sek-font-family-*` tokens. This is a pre-approved divergence (spec assumption A2 is explicitly "medium confidence"); if you take it, record it clearly in the Deviations section with what failed about the API path and why the Fontsource-package path was chosen.

## Predecessor context

This task depends on ms-1-2 (tokens + `global.css`) and ms-1-4 (`BaseLayout.astro` + the `<head>`). Read both predecessors' latest generator-result handoffs at the start of your session:

- `.context/praxis/specs/marketing-site/tasks/ms-1-2/handoffs/generator-result-*.md` — where the `--sek-font-family-*` tokens live in `global.css` and how the `@theme` map is shaped.
- `.context/praxis/specs/marketing-site/tasks/ms-1-4/handoffs/generator-result-*.md` — the actual shape of `BaseLayout.astro` and its `<head>`, where the `<Font>` tags go.

Then read the live `marketing-site/src/layouts/BaseLayout.astro`, `marketing-site/astro.config.mjs`, and `marketing-site/src/styles/global.css` — re-locate edit sites by structural marker (the `<head>` block, the token declarations), not by any line number quoted here.

## Deliverables

1. `marketing-site/astro.config.mjs` — add the `fonts` configuration block:
   - Provider: `fontProviders.fontsource()` (the exact import path verified against installed source).
   - Register variable Bitter and variable Manrope with `weights: ['400 700']` (the variable-range form) — confirm the weights syntax the installed API expects.
   - Assign each a `cssVariable` so the API emits a CSS custom property you can point the tokens at.

2. `marketing-site/src/layouts/BaseLayout.astro` — add the `<Font>` tags into the `<head>` (imported from `astro:assets` or the path installed source confirms), one per registered family. `preload` the hero faces only (the faces the above-the-fold content uses), not every weight.

3. `marketing-site/src/styles/global.css` — point `--sek-font-family-display` at the Bitter `cssVariable` and `--sek-font-family-body` at the Manrope `cssVariable`, so every component that reads the `--sek-font-family-*` tokens (and the `@theme` utilities derived from them) resolves to the self-hosted faces.

## Verify self-hosting (the load-bearing check)

A green build is necessary but not sufficient — the acceptance bar is that the built output self-hosts, with no Google Fonts request:

```
cd marketing-site && npm run build
```

Then grep the built `dist/` for any Google Fonts reference — there must be zero:

```
cd marketing-site && rg -n 'fonts.googleapis.com|fonts.gstatic.com' dist/ ; echo "SWEEP exit=$?"
```

A clean run prints `SWEEP exit=1` (zero matches); any match is a real leak that fails the self-hosting requirement. Confirm the built output actually contains the self-hosted font files / `@font-face` rules. Record how you confirmed self-hosting in your handoff. Per `test-failures-never-out-of-scope`, do not declare done on a red build or a non-empty Google-Fonts grep.

## Boundaries

- Do not restructure `BaseLayout.astro` beyond adding the `<Font>` tags — its shell and props are ms-1-4's deliverable.
- Do not author page content or other components.
- Do not carry over the playground's Google Fonts `@import` — replacing it with self-hosting is the whole point.

## Output

Return your result in the generator-result handoff format at `.context/praxis/templates/handoff/generator-result.md`: what was implemented, files changed (absolute paths), Deviations (record the Fontsource-package fallback here if you took it, or "None." if the Fonts API path worked as documented), and lessons applied. Then write a process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md` — enumerate the ms-1-2 and ms-1-4 predecessor handoffs you read under `predecessor_reads`.
